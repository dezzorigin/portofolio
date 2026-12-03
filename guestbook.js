(function () {
  const section = document.getElementById("GuestbookSection");
  const canvas = document.getElementById("gbMoundCanvas");
  const nameInput = document.getElementById("gbNameInput");
  const messageInput = document.getElementById("gbMessageInput");
  const micBtn = document.getElementById("gbMicBtn");
  const sendBtn = document.getElementById("gbSendBtn");
  const statusPill = document.getElementById("gbStatusPill");
  const statusText = document.getElementById("gbStatusText");
  const feedbackEl = document.getElementById("gbFeedback");
  const charCountEl = document.getElementById("gbCharCount");
  const historyList = document.getElementById("gbHistoryList");
  const countEl = document.getElementById("gbCount");
  const syncStatusEl = document.getElementById("gbSyncStatus");
  const variantBtns = Array.from(document.querySelectorAll(".gb-variant-btn"));

  if (!section || !canvas || !nameInput || !messageInput || !sendBtn || !historyList) {
    return;
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const API_URL = "/api/comments";
  const POLL_INTERVAL_MS = 3000;
  const MAX_MESSAGE_LEN = 400;

  /* ==========================================================================
     1. GlyphMound Canvas Engine (ported from glyph-mound-voice-input.tsx)
     ========================================================================== */

  const TIERS = [
    ".,:;~-=+'",
    "()/|1?ijltfrxvnuczj",
    "JUYXCLQ0Zmwqpdbkhao",
    "*#%&8$BMW@"
  ];

  const ctx = canvas.getContext("2d");
  const moundState = {
    variant: "glyph", // "glyph" | "dots"
    energy: 0.16,
    targetEnergy: 0.16,
    isFocused: false,
    isRecording: false,
    isSending: false,
    isVisible: true,
    rafId: null,
    width: 580,
    height: 112,
    dpr: 1,
    particles: []
  };

  function fract(x) {
    return x - Math.floor(x);
  }

  // Fast deterministic shimmer hash for living ASCII sand
  function hn(col, row, step) {
    return fract(Math.sin(col * 127.1 + row * 311.7 + step * 19.19) * 43758.5453123);
  }

  // Gently breathing sand-pile center across horizontal axis u in [0, 1]
  function moundCentre(t) {
    return 0.5 + Math.sin(t * 0.62) * 0.038 + Math.cos(t * 0.31) * 0.018;
  }

  // Sand-pile silhouette height in [0, 1] for horizontal position u in [0, 1]
  function shape(u, t, energy) {
    const cx = moundCentre(t);
    const spread = 0.25 + energy * 0.12;
    const dx = (u - cx) / spread;
    const bell = Math.exp(-(dx * dx) * 1.45);
    const shoulder = Math.exp(-Math.pow((u - cx) / (spread * 1.65), 2)) * 0.26;
    const ripple =
      (Math.sin(u * 15.0 - t * 2.4) * 0.055 +
        Math.cos(u * 24.0 + t * 1.9) * 0.035) *
      (0.35 + energy * 0.9);
    const height = (bell * 0.84 + shoulder) * (0.34 + energy * 0.66) + ripple * bell;
    return Math.max(0, Math.min(1, height));
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(200, Math.floor(rect.width));
    const h = Math.max(84, Math.floor(rect.height));
    moundState.width = w;
    moundState.height = h;
    moundState.dpr = dpr;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    if (prefersReducedMotion) {
      drawMoundFrame(performance.now());
    }
  }

  function pulseMound(boost) {
    moundState.targetEnergy = Math.min(1.0, Math.max(moundState.targetEnergy, boost));
    if (prefersReducedMotion) {
      drawMoundFrame(performance.now());
    }
  }

  function spawnBurstParticles() {
    if (prefersReducedMotion) return;
    const count = 34;
    const cx = moundState.width * 0.5;
    const baseY = moundState.height * 0.78;
    const pool = TIERS[2] + TIERS[3];
    for (let i = 0; i < count; i++) {
      const spreadX = (Math.random() - 0.5) * moundState.width * 0.52;
      const hot = Math.random() > 0.35;
      moundState.particles.push({
        x: cx + spreadX,
        y: baseY - Math.random() * 24,
        vx: (Math.random() - 0.5) * 0.9 + (spreadX / moundState.width) * 0.6,
        vy: -(1.4 + Math.random() * 2.4),
        life: 1.0,
        decay: 0.016 + Math.random() * 0.018,
        ch: pool[Math.floor(Math.random() * pool.length)],
        size: 1.6 + Math.random() * 2.2,
        hot
      });
    }
  }

  function drawMoundFrame(now) {
    if (!ctx) return;
    const t = now * 0.001;
    const w = moundState.width;
    const h = moundState.height;
    const dpr = moundState.dpr;

    // Smooth energy relaxation
    const idleFloor = moundState.isRecording
      ? 0.62 + Math.sin(t * 7.5) * 0.14 + Math.cos(t * 11.3) * 0.08
      : moundState.isSending
      ? 0.82
      : moundState.isFocused
      ? 0.28 + Math.sin(t * 1.8) * 0.04
      : 0.16 + Math.sin(t * 1.1) * 0.03;

    moundState.targetEnergy += (idleFloor - moundState.targetEnergy) * 0.055;
    moundState.energy += (moundState.targetEnergy - moundState.energy) * 0.14;
    const energy = prefersReducedMotion ? 0.36 : moundState.energy;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Subtle warm base glow under the mound crest
    const glowCx = w * moundCentre(t);
    const glowGrad = ctx.createRadialGradient(
      glowCx,
      h * 0.96,
      4,
      glowCx,
      h * 0.96,
      w * (0.34 + energy * 0.18)
    );
    glowGrad.addColorStop(0, `rgba(255, 59, 0, ${(0.18 + energy * 0.24).toFixed(3)})`);
    glowGrad.addColorStop(0.55, `rgba(255, 94, 43, ${(0.06 + energy * 0.08).toFixed(3)})`);
    glowGrad.addColorStop(1, "rgba(11, 11, 11, 0)");
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, 0, w, h);

    const cellW = moundState.variant === "glyph" ? 9.5 : 10;
    const cellH = moundState.variant === "glyph" ? 11.5 : 10;
    const cols = Math.floor(w / cellW);
    const rows = Math.floor((h - 6) / cellH);
    const offsetX = (w - cols * cellW) * 0.5;
    const shimmerStep = prefersReducedMotion ? 1 : Math.floor(t * (7 + energy * 9));

    const hotCells = [];

    if (moundState.variant === "glyph") {
      ctx.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
    }

    for (let r = 0; r < rows; r++) {
      // v = 0 at bottom, 1 at top
      const v = 1 - (r + 0.5) / rows;
      const y = h - 4 - v * (h - 10);

      for (let c = 0; c < cols; c++) {
        const u = (c + 0.5) / cols;
        const crest = shape(u, t, energy);
        if (v > crest) continue;

        const depth = 1 - v / Math.max(0.001, crest); // 0 at edge, 1 deep in core
        const noise = hn(c, r, shimmerStep);
        const density = Math.max(0, Math.min(1, depth * 0.85 + noise * 0.32 - 0.08));
        if (density < 0.08) continue;

        const x = offsetX + (c + 0.5) * cellW;
        const alpha = Math.min(0.95, 0.16 + density * 0.78);
        const isHot = density > 0.66 || (moundState.isRecording && density > 0.52);

        if (moundState.variant === "glyph") {
          const tierIdx = Math.min(3, Math.floor(density * 4));
          const tierStr = TIERS[tierIdx];
          const ch = tierStr[Math.floor(hn(c + 7, r + 13, shimmerStep) * tierStr.length)];

          if (isHot) {
            ctx.fillStyle = `rgba(255, 114, 68, ${alpha.toFixed(3)})`;
            hotCells.push({ x, y, ch, r: 0, alpha });
          } else if (density > 0.36) {
            ctx.fillStyle = `rgba(244, 244, 244, ${(alpha * 0.78).toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(161, 161, 170, ${(alpha * 0.58).toFixed(3)})`;
          }
          ctx.fillText(ch, x, y);
        } else {
          const radius = 0.7 + density * 2.55;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          if (isHot) {
            ctx.fillStyle = `rgba(255, 86, 36, ${alpha.toFixed(3)})`;
            hotCells.push({ x, y, ch: "", r: radius * 1.25, alpha });
          } else if (density > 0.36) {
            ctx.fillStyle = `rgba(244, 244, 244, ${(alpha * 0.74).toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(161, 161, 170, ${(alpha * 0.5).toFixed(3)})`;
          }
          ctx.fill();
        }
      }
    }

    // Additive soft glow pass over hot core glyphs/dots
    if (hotCells.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      if ("filter" in ctx) {
        ctx.filter = "blur(4px)";
      }
      if (moundState.variant === "glyph") {
        ctx.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (let i = 0; i < hotCells.length; i += 2) {
          const cell = hotCells[i];
          ctx.fillStyle = `rgba(255, 59, 0, ${(cell.alpha * 0.42).toFixed(3)})`;
          ctx.fillText(cell.ch, cell.x, cell.y);
        }
      } else {
        for (let i = 0; i < hotCells.length; i += 2) {
          const cell = hotCells[i];
          ctx.beginPath();
          ctx.arc(cell.x, cell.y, cell.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 59, 0, ${(cell.alpha * 0.44).toFixed(3)})`;
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Streaming burst particles peeling upward on submit
    if (moundState.particles.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = moundState.particles.length - 1; i >= 0; i--) {
        const p = moundState.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy *= 0.985;
        p.life -= p.decay;

        if (p.life <= 0 || p.y < -8) {
          moundState.particles.splice(i, 1);
          continue;
        }

        const color = p.hot
          ? `rgba(255, 86, 36, ${p.life.toFixed(3)})`
          : `rgba(247, 247, 245, ${(p.life * 0.9).toFixed(3)})`;
        ctx.fillStyle = color;

        if (moundState.variant === "glyph") {
          ctx.fillText(p.ch, p.x, p.y);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function animateMound(now) {
    moundState.rafId = null;
    if (!moundState.isVisible) return;
    drawMoundFrame(now);
    if (!prefersReducedMotion) {
      moundState.rafId = requestAnimationFrame(animateMound);
    }
  }

  function startMoundLoop() {
    if (prefersReducedMotion) {
      drawMoundFrame(performance.now());
      return;
    }
    if (!moundState.rafId && moundState.isVisible) {
      moundState.rafId = requestAnimationFrame(animateMound);
    }
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        moundState.isVisible = entries[0] ? entries[0].isIntersecting : true;
        if (moundState.isVisible) {
          startMoundLoop();
        }
      },
      { threshold: 0.02 }
    );
    io.observe(section);
  }

  variantBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.getAttribute("data-variant");
      if (next !== "glyph" && next !== "dots") return;
      moundState.variant = next;
      variantBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      pulseMound(0.55);
    });
  });

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  startMoundLoop();

  /* ==========================================================================
     2. Status Pill & Feedback Helpers
     ========================================================================== */

  let feedbackTimer = null;
  let statusResetTimer = null;

  function setStatus(label, mode) {
    if (statusText) statusText.textContent = label;
    if (statusPill) {
      statusPill.classList.remove("is-recording", "is-sending", "is-posted", "is-error");
      if (mode) statusPill.classList.add(`is-${mode}`);
    }
  }

  function showFeedback(text, isError) {
    if (!feedbackEl) return;
    if (feedbackTimer) clearTimeout(feedbackTimer);
    feedbackEl.textContent = text;
    feedbackEl.classList.toggle("is-error", Boolean(isError));
    feedbackEl.classList.toggle("is-visible", Boolean(text));
    if (text) {
      feedbackTimer = setTimeout(() => {
        feedbackEl.classList.remove("is-visible");
      }, 4200);
    }
  }

  function updateCharCounter() {
    if (!charCountEl) return;
    const len = messageInput.value.length;
    charCountEl.textContent = `${len}/${MAX_MESSAGE_LEN}`;
    charCountEl.classList.toggle("is-near-limit", len > 350);
  }

  nameInput.addEventListener("focus", () => {
    moundState.isFocused = true;
    pulseMound(0.38);
  });
  nameInput.addEventListener("blur", () => {
    moundState.isFocused = document.activeElement === messageInput;
  });
  nameInput.addEventListener("input", () => {
    pulseMound(0.46);
  });

  messageInput.addEventListener("focus", () => {
    moundState.isFocused = true;
    pulseMound(0.42);
  });
  messageInput.addEventListener("blur", () => {
    moundState.isFocused = document.activeElement === nameInput;
  });
  messageInput.addEventListener("input", () => {
    updateCharCounter();
    pulseMound(0.68);
  });
  messageInput.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      submitComment();
    }
  });

  /* ==========================================================================
     3. Voice Dictation (SpeechRecognition with graceful fallback)
     ========================================================================== */

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let recognition = null;
  let recTimerId = null;
  let recSeconds = 0;
  let baseDraftBeforeRec = "";

  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function stopRecording() {
    moundState.isRecording = false;
    if (recTimerId) {
      clearInterval(recTimerId);
      recTimerId = null;
    }
    if (micBtn) {
      micBtn.classList.remove("is-recording");
      micBtn.setAttribute("aria-pressed", "false");
    }
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors when already stopped
      }
      recognition = null;
    }
    if (!moundState.isSending) {
      setStatus("LIVE", null);
    }
  }

  function startRecording() {
    if (!SpeechRec) {
      messageInput.focus();
      pulseMound(0.72);
      showFeedback("Type your note below", false);
      return;
    }

    try {
      recognition = new SpeechRec();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = navigator.language || "en-US";

      baseDraftBeforeRec = messageInput.value.trim();
      recSeconds = 0;
      moundState.isRecording = true;

      if (micBtn) {
        micBtn.classList.add("is-recording");
        micBtn.setAttribute("aria-pressed", "true");
      }
      setStatus(formatTimer(0), "recording");
      pulseMound(0.82);

      recTimerId = setInterval(() => {
        recSeconds += 1;
        setStatus(formatTimer(recSeconds), "recording");
      }, 1000);

      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        const combined = baseDraftBeforeRec
          ? `${baseDraftBeforeRec} ${transcript.trim()}`
          : transcript.trim();
        messageInput.value = combined.slice(0, MAX_MESSAGE_LEN);
        updateCharCounter();
        pulseMound(0.95);
      };

      recognition.onerror = () => {
        stopRecording();
        messageInput.focus();
        showFeedback("Voice unavailable — type your note below", false);
      };

      recognition.onend = () => {
        if (moundState.isRecording) {
          stopRecording();
        }
      };

      recognition.start();
    } catch {
      stopRecording();
      messageInput.focus();
      pulseMound(0.72);
      showFeedback("Type your note below", false);
    }
  }

  if (micBtn) {
    micBtn.addEventListener("click", () => {
      if (moundState.isRecording) {
        stopRecording();
      } else {
        startRecording();
      }
    });
  }

  /* ==========================================================================
     4. Strict XSS-Safe Live Realtime History Feed + BroadcastChannel
     ========================================================================== */

  const seenIds = new Set();
  const commentsById = new Map();
  let latestId = 0;
  let totalComments = 0;
  let pollTimerId = null;

  const channel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel("nabil-guestbook")
      : null;

  function formatRelativeTime(isoString) {
    const ts = Date.parse(isoString);
    if (!Number.isFinite(ts)) return "just now";
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 10) return "just now";
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 14) return `${diffDay}d ago`;
    return new Date(ts).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function updateCountLabel() {
    if (!countEl) return;
    const count = Math.max(totalComments, seenIds.size);
    countEl.textContent = count === 1 ? "1 note" : `${count} notes`;
  }

  function ensureEmptyState() {
    const existingEmpty = historyList.querySelector(".gb-empty-state");
    if (seenIds.size === 0) {
      if (!existingEmpty) {
        const empty = document.createElement("p");
        empty.className = "gb-empty-state";
        empty.textContent = "No notes yet — be the first to sign the live guestbook.";
        historyList.appendChild(empty);
      }
    } else if (existingEmpty) {
      existingEmpty.remove();
    }
  }

  // Strictly DOM-constructed with .textContent ONLY (zero innerHTML for user strings)
  function buildCommentCard(comment, animateIn) {
    const article = document.createElement("article");
    article.className = animateIn ? "gb-comment-card is-new" : "gb-comment-card";
    article.dataset.commentId = String(comment.id);

    const header = document.createElement("div");
    header.className = "gb-comment-header";

    const author = document.createElement("span");
    author.className = "gb-comment-author";
    author.textContent = comment.name;

    const meta = document.createElement("span");
    meta.className = "gb-comment-meta";

    const dot = document.createElement("span");
    dot.className = "gb-comment-dot";
    dot.setAttribute("aria-hidden", "true");

    const timeEl = document.createElement("time");
    timeEl.className = "gb-comment-time";
    timeEl.dateTime = comment.created_at;
    timeEl.textContent = formatRelativeTime(comment.created_at);

    meta.appendChild(dot);
    meta.appendChild(timeEl);
    header.appendChild(author);
    header.appendChild(meta);

    const body = document.createElement("p");
    body.className = "gb-comment-body";
    body.textContent = comment.message;

    article.appendChild(header);
    article.appendChild(body);
    return article;
  }

  function ingestComments(comments, options) {
    if (!Array.isArray(comments) || comments.length === 0) {
      ensureEmptyState();
      updateCountLabel();
      return;
    }

    const animateIn = Boolean(options && options.animateIn);
    // Sort ascending by id so prepending puts newest at top
    const ordered = [...comments].sort((a, b) => Number(a.id) - Number(b.id));
    let added = 0;

    for (const c of ordered) {
      const id = Number(c.id);
      if (!Number.isFinite(id) || seenIds.has(id)) continue;
      seenIds.add(id);
      commentsById.set(id, c);
      if (id > latestId) latestId = id;

      const card = buildCommentCard(c, animateIn);
      if (options && options.initialLoad) {
        historyList.insertBefore(card, historyList.firstChild);
      } else {
        historyList.insertBefore(card, historyList.firstChild);
      }
      added += 1;
    }

    if (added > 0 && animateIn) {
      pulseMound(0.58);
    }

    ensureEmptyState();
    updateCountLabel();
  }

  function refreshTimestamps() {
    const timeEls = historyList.querySelectorAll(".gb-comment-time");
    timeEls.forEach((el) => {
      if (el.dateTime) {
        el.textContent = formatRelativeTime(el.dateTime);
      }
    });
  }

  async function fetchComments(incremental) {
    if (document.hidden && incremental) return;
    const url = incremental && latestId > 0 ? `${API_URL}?after=${latestId}` : API_URL;
    try {
      const res = await fetch(url, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store"
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || !data.ok) throw new Error(data?.error || "Bad response");

      if (typeof data.total === "number") {
        totalComments = Math.max(totalComments, data.total);
      }
      if (typeof data.latestId === "number" && data.latestId > latestId) {
        latestId = data.latestId;
      }

      ingestComments(data.comments || [], {
        animateIn: incremental,
        initialLoad: !incremental
      });

      if (syncStatusEl) {
        syncStatusEl.textContent = "Synced";
        syncStatusEl.classList.remove("is-offline");
      }
    } catch {
      ensureEmptyState();
      if (syncStatusEl) {
        syncStatusEl.textContent = "Reconnecting...";
        syncStatusEl.classList.add("is-offline");
      }
    }
  }

  function startPolling() {
    if (pollTimerId) clearInterval(pollTimerId);
    pollTimerId = setInterval(() => {
      if (!document.hidden) {
        fetchComments(true);
      }
    }, POLL_INTERVAL_MS);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      fetchComments(true);
    }
  });

  if (channel) {
    channel.addEventListener("message", (event) => {
      const msg = event.data;
      if (msg && msg.type === "new-comment" && msg.comment) {
        totalComments = Math.max(totalComments + 1, seenIds.size + 1);
        ingestComments([msg.comment], { animateIn: true, initialLoad: false });
      }
    });
  }

  /* ==========================================================================
     5. Submit Comment Flow
     ========================================================================== */

  async function submitComment() {
    if (moundState.isSending) return;
    if (moundState.isRecording) stopRecording();

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!name) {
      showFeedback("Please enter your name first.", true);
      nameInput.focus();
      pulseMound(0.45);
      return;
    }
    if (!message) {
      showFeedback("Write a short note or tap the mic first.", true);
      messageInput.focus();
      pulseMound(0.45);
      return;
    }

    moundState.isSending = true;
    sendBtn.disabled = true;
    setStatus("sending...", "sending");
    pulseMound(0.92);
    showFeedback("", false);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({ name, message })
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.ok || !data.comment) {
        const errMsg = (data && data.error) || "Could not post note. Please try again.";
        throw new Error(errMsg);
      }

      // Persist visitor's name locally for convenience
      try {
        localStorage.setItem("nabil-guestbook-name", name);
      } catch {
        // Ignore storage errors
      }

      messageInput.value = "";
      updateCharCounter();
      spawnBurstParticles();
      pulseMound(1.0);

      totalComments = Math.max(totalComments + 1, seenIds.size + 1);
      ingestComments([data.comment], { animateIn: true, initialLoad: false });

      if (channel) {
        channel.postMessage({ type: "new-comment", comment: data.comment });
      }

      setStatus("posted", "posted");
      if (statusResetTimer) clearTimeout(statusResetTimer);
      statusResetTimer = setTimeout(() => {
        if (!moundState.isRecording && !moundState.isSending) {
          setStatus("LIVE", null);
        }
      }, 2400);
    } catch (err) {
      setStatus("error", "error");
      showFeedback(err.message || "Failed to send note.", true);
      if (statusResetTimer) clearTimeout(statusResetTimer);
      statusResetTimer = setTimeout(() => {
        if (!moundState.isRecording && !moundState.isSending) {
          setStatus("LIVE", null);
        }
      }, 3000);
    } finally {
      moundState.isSending = false;
      sendBtn.disabled = false;
    }
  }

  sendBtn.addEventListener("click", submitComment);

  // Restore saved name if present
  try {
    const savedName = localStorage.getItem("nabil-guestbook-name");
    if (savedName && !nameInput.value) {
      nameInput.value = savedName.slice(0, 40);
    }
  } catch {
    // Ignore storage errors
  }

  updateCharCounter();
  fetchComments(false);
  startPolling();
  setInterval(refreshTimestamps, 30000);
})();
