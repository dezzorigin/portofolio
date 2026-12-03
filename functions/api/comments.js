const MAX_NAME_LEN = 40;
const MAX_MESSAGE_LEN = 400;
const MAX_RETURNED = 100;
const MAX_STORED = 200;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_POSTS = 5;
const KV_KEY = "guestbook:comments";
const EDGE_CACHE_URL = "https://nabil.ai.id/__internal/guestbook-store.json";

let d1SchemaReady = false;
let edgeMemoryMirror = null;

const BASE_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: BASE_HEADERS
  });
}

function sanitizeText(value, allowNewlines) {
  if (typeof value !== "string") return "";
  let cleaned = value.replace(/\r\n?/g, "\n");
  // Strip ASCII control characters except space (0x20) and optionally newline (0x0A)
  cleaned = allowNewlines
    ? cleaned.replace(/[\x00-\x09\x0B-\x1F\x7F]/g, "")
    : cleaned.replace(/[\x00-\x1F\x7F]/g, " ");
  if (!allowNewlines) {
    cleaned = cleaned.replace(/\s+/g, " ");
  } else {
    cleaned = cleaned.replace(/\n{3,}/g, "\n\n");
  }
  return cleaned.trim();
}

function validatePayload(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const name = sanitizeText(raw.name, false);
  const message = sanitizeText(raw.message, true);

  if (name.length < 1 || name.length > MAX_NAME_LEN) {
    return {
      ok: false,
      error: `Name must be between 1 and ${MAX_NAME_LEN} characters.`
    };
  }
  if (message.length < 1 || message.length > MAX_MESSAGE_LEN) {
    return {
      ok: false,
      error: `Message must be between 1 and ${MAX_MESSAGE_LEN} characters.`
    };
  }
  return { ok: true, name, message };
}

function parseAfterId(urlString) {
  try {
    const url = new URL(urlString);
    const raw = url.searchParams.get("after");
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

async function hashIp(request) {
  const cfIp = request.headers.get("CF-Connecting-IP");
  const xff = request.headers.get("X-Forwarded-For");
  const rawIp = (cfIp || (xff ? xff.split(",")[0] : "") || "anonymous").trim();
  const data = new TextEncoder().encode(rawIp);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function toPublicComment(row) {
  return {
    id: Number(row.id),
    name: String(row.name),
    message: String(row.message),
    created_at: String(row.created_at)
  };
}

function isRateLimitedInList(items, ipHash, nowMs) {
  const cutoff = nowMs - RATE_LIMIT_WINDOW_MS;
  let recent = 0;
  for (const item of items) {
    if (item.ip_hash === ipHash) {
      const ts = Date.parse(item.created_at);
      if (Number.isFinite(ts) && ts >= cutoff) {
        recent += 1;
        if (recent >= RATE_LIMIT_MAX_POSTS) return true;
      }
    }
  }
  return false;
}

/* ==========================================================================
   Storage Tier 1: Cloudflare D1
   ========================================================================== */

async function ensureD1Schema(db) {
  if (d1SchemaReady) return;
  await db
    .prepare(
      "CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL, ip_hash TEXT NOT NULL DEFAULT '')"
    )
    .run();
  d1SchemaReady = true;
}

function createD1Store(db) {
  return {
    name: "d1",
    async list(afterId) {
      await ensureD1Schema(db);
      const rowsQuery =
        afterId > 0
          ? db
              .prepare(
                "SELECT id, name, message, created_at FROM comments WHERE id > ? ORDER BY id DESC LIMIT ?"
              )
              .bind(afterId, MAX_RETURNED)
          : db
              .prepare(
                "SELECT id, name, message, created_at FROM comments ORDER BY id DESC LIMIT ?"
              )
              .bind(MAX_RETURNED);

      const statsQuery = db.prepare(
        "SELECT COUNT(*) AS total, COALESCE(MAX(id), 0) AS latestId FROM comments"
      );

      const [rowsRes, statsRes] = await Promise.all([
        rowsQuery.all(),
        statsQuery.first()
      ]);

      const comments = (rowsRes.results || []).map(toPublicComment);
      const total = Number(statsRes?.total || 0);
      const latestId = Number(statsRes?.latestId || 0);
      return { comments, total, latestId };
    },
    async insert({ name, message, ipHash }) {
      await ensureD1Schema(db);
      const cutoffIso = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();
      const rateRow = await db
        .prepare(
          "SELECT COUNT(*) AS cnt FROM comments WHERE ip_hash = ? AND created_at >= ?"
        )
        .bind(ipHash, cutoffIso)
        .first();

      if (Number(rateRow?.cnt || 0) >= RATE_LIMIT_MAX_POSTS) {
        return { rateLimited: true };
      }

      const createdAt = new Date().toISOString();
      const insertRes = await db
        .prepare(
          "INSERT INTO comments (name, message, created_at, ip_hash) VALUES (?, ?, ?, ?)"
        )
        .bind(name, message, createdAt, ipHash)
        .run();

      const id = Number(insertRes.meta?.last_row_id || 0);
      return {
        rateLimited: false,
        comment: { id, name, message, created_at: createdAt }
      };
    }
  };
}

/* ==========================================================================
   Storage Tier 2: Cloudflare KV
   ========================================================================== */

function createKvStore(kv) {
  async function readAll() {
    const raw = await kv.get(KV_KEY, "json");
    return Array.isArray(raw) ? raw : [];
  }

  return {
    name: "kv",
    async list(afterId) {
      const all = await readAll();
      const filtered = afterId > 0 ? all.filter((c) => Number(c.id) > afterId) : all;
      const comments = filtered.slice(0, MAX_RETURNED).map(toPublicComment);
      const latestId = all.length > 0 ? Number(all[0].id) : 0;
      return { comments, total: all.length, latestId };
    },
    async insert({ name, message, ipHash }) {
      const all = await readAll();
      const nowMs = Date.now();
      if (isRateLimitedInList(all, ipHash, nowMs)) {
        return { rateLimited: true };
      }

      const nextId = all.length > 0 ? Number(all[0].id) + 1 : 1;
      const entry = {
        id: nextId,
        name,
        message,
        created_at: new Date(nowMs).toISOString(),
        ip_hash: ipHash
      };
      const updated = [entry, ...all].slice(0, MAX_STORED);
      await kv.put(KV_KEY, JSON.stringify(updated));
      return { rateLimited: false, comment: toPublicComment(entry) };
    }
  };
}

/* ==========================================================================
   Storage Tier 3: Cloudflare Edge Cache Fallback (caches.default)
   ========================================================================== */

function createEdgeCacheStore() {
  const cacheKey = new Request(EDGE_CACHE_URL, { method: "GET" });

  async function readAll() {
    if (typeof caches !== "undefined" && caches.default) {
      try {
        const hit = await caches.default.match(cacheKey);
        if (hit) {
          const parsed = await hit.json();
          if (Array.isArray(parsed)) {
            if (!edgeMemoryMirror || parsed.length >= edgeMemoryMirror.length) {
              edgeMemoryMirror = parsed;
            }
          }
        }
      } catch {
        // Fall back to isolate mirror if cache read is unavailable
      }
    }
    return Array.isArray(edgeMemoryMirror) ? edgeMemoryMirror : [];
  }

  async function writeAll(items) {
    edgeMemoryMirror = items;
    if (typeof caches !== "undefined" && caches.default) {
      try {
        const resp = new Response(JSON.stringify(items), {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "public, max-age=604800"
          }
        });
        await caches.default.put(cacheKey, resp);
      } catch {
        // Isolate mirror remains updated
      }
    }
  }

  return {
    name: "edge",
    async list(afterId) {
      const all = await readAll();
      const filtered = afterId > 0 ? all.filter((c) => Number(c.id) > afterId) : all;
      const comments = filtered.slice(0, MAX_RETURNED).map(toPublicComment);
      const latestId = all.length > 0 ? Number(all[0].id) : 0;
      return { comments, total: all.length, latestId };
    },
    async insert({ name, message, ipHash }) {
      const all = await readAll();
      const nowMs = Date.now();
      if (isRateLimitedInList(all, ipHash, nowMs)) {
        return { rateLimited: true };
      }

      const nextId = all.length > 0 ? Number(all[0].id) + 1 : 1;
      const entry = {
        id: nextId,
        name,
        message,
        created_at: new Date(nowMs).toISOString(),
        ip_hash: ipHash
      };
      const updated = [entry, ...all].slice(0, MAX_STORED);
      await writeAll(updated);
      return { rateLimited: false, comment: toPublicComment(entry) };
    }
  };
}

function resolveStore(env) {
  if (env && env.DB && typeof env.DB.prepare === "function") {
    return createD1Store(env.DB);
  }
  if (env && env.GUESTBOOK_KV && typeof env.GUESTBOOK_KV.get === "function") {
    return createKvStore(env.GUESTBOOK_KV);
  }
  return createEdgeCacheStore();
}

/* ==========================================================================
   Cloudflare Pages Functions Handlers
   ========================================================================== */

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: BASE_HEADERS });
}

export async function onRequestGet({ request, env }) {
  try {
    const store = resolveStore(env);
    const afterId = parseAfterId(request.url);
    const { comments, total, latestId } = await store.list(afterId);
    return jsonResponse({
      ok: true,
      storage: store.name,
      comments,
      total,
      latestId
    });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: "Failed to load comments." },
      500
    );
  }
}

export async function onRequestPost({ request, env }) {
  let rawBody;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  const parsed = validatePayload(rawBody);
  if (!parsed.ok) {
    return jsonResponse({ ok: false, error: parsed.error }, 400);
  }

  try {
    const store = resolveStore(env);
    const ipHash = await hashIp(request);
    const result = await store.insert({
      name: parsed.name,
      message: parsed.message,
      ipHash
    });

    if (result.rateLimited) {
      return jsonResponse(
        { ok: false, error: "Too many notes. Please wait a minute and try again." },
        429
      );
    }

    return jsonResponse({ ok: true, comment: result.comment }, 201);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: "Failed to save comment." },
      500
    );
  }
}
