#!/usr/bin/env python3
"""Zero-dependency pre-deploy verification script for nabil.ai.id portfolio."""

from __future__ import annotations

import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent


def check_data_js() -> tuple[bool, str]:
    path = ROOT / "data.js"
    raw = path.read_text(encoding="utf-8").strip()
    match = re.match(r"^window\.PORTFOLIO_DATA\s*=\s*(\{[\s\S]*\})\s*;?$", raw)
    if not match:
        return False, "Could not strip window.PORTFOLIO_DATA wrapper"
    try:
        data = json.loads(match.group(1))
    except json.JSONDecodeError as exc:
        return False, f"Invalid JSON in data.js: {exc}"

    certs = data.get("certifications", [])
    if len(certs) != 93:
        return False, f"Expected 93 certifications, found {len(certs)}"

    with_preview = [c for c in certs if c.get("preview")]
    if len(with_preview) != 12:
        return False, f"Expected 12 certs with preview, found {len(with_preview)}"

    missing: list[str] = []
    non_webp: list[str] = []
    for cert in with_preview:
        rel = cert["preview"]
        if not rel.endswith(".webp"):
            non_webp.append(rel)
        if not (ROOT / rel).is_file():
            missing.append(rel)

    if non_webp or missing:
        return False, f"Invalid preview files (non_webp={non_webp}, missing={missing})"

    projects = data.get("projects", [])
    proj_img_refs: list[str] = []
    missing_proj_imgs: list[str] = []
    for proj in projects:
        for img in proj.get("images", []):
            src = img.get("src", "")
            if src and not src.startswith(("http://", "https://", "data:")):
                proj_img_refs.append(src)
                if not (ROOT / src).is_file():
                    missing_proj_imgs.append(src)
    if missing_proj_imgs:
        return False, f"Missing project image assets: {missing_proj_imgs}"
    if len(proj_img_refs) < 9:
        return False, f"Expected >= 9 local project preview assets, found {len(proj_img_refs)}"

    return True, f"Valid JSON, {len(certs)} certs ({len(with_preview)} .webp), {len(proj_img_refs)} local project previews exist"


def check_skill_icons() -> tuple[bool, str]:
    data_raw = (ROOT / "data.js").read_text(encoding="utf-8").strip()
    match = re.match(r"^window\.PORTFOLIO_DATA\s*=\s*(\{[\s\S]*\})\s*;?$", data_raw)
    if not match:
        return False, "Could not parse data.js"
    data = json.loads(match.group(1))
    all_skills = [
        skill
        for group in data.get("skillGroups", [])
        for skill in group.get("skills", [])
    ]
    if len(all_skills) != 39:
        return False, f"Expected 39 skills in data.js, found {len(all_skills)}"

    icons_path = ROOT / "skill-icons.js"
    if not icons_path.is_file():
        return False, "skill-icons.js does not exist"

    node_bin = find_node_binary()
    if not node_bin:
        return False, "node binary not found to validate skill-icons.js"

    script = (
        "const fs = require('fs');"
        "const vm = require('vm');"
        "const ctx = { window: {} };"
        f"vm.runInNewContext(fs.readFileSync({json.dumps(str(icons_path))}, 'utf8'), ctx);"
        "const icons = ctx.window.SKILL_ICONS || {};"
        "console.log(JSON.stringify(Object.keys(icons).filter(k => typeof icons[k] === 'string' && icons[k].includes('<svg'))));"
    )
    res = subprocess.run([node_bin, "-e", script], capture_output=True, text=True)
    if res.returncode != 0:
        return False, f"Failed to evaluate skill-icons.js: {res.stderr.strip()}"
    try:
        icon_keys = set(json.loads(res.stdout.strip()))
    except json.JSONDecodeError as exc:
        return False, f"Invalid key list from skill-icons.js: {exc}"

    missing = [s for s in all_skills if s not in icon_keys]
    if missing:
        return False, f"Missing SVG icons for skills: {missing}"
    return True, f"All {len(all_skills)} skills in data.js have SVG icons in skill-icons.js"


def check_webp_savings() -> tuple[bool, str]:
    pairs = [
        ("assets/portrait-elias.png", "assets/portrait-elias.webp"),
        ("assets/portrait-avatar.png", "assets/portrait-avatar.webp"),
        ("assets/og-banner.png", "assets/og-banner.webp"),
    ]
    details: list[str] = []
    for png_rel, webp_rel in pairs:
        png_p = ROOT / png_rel
        webp_p = ROOT / webp_rel
        if not png_p.is_file() or not webp_p.is_file():
            return False, f"Missing file in pair: {png_rel} / {webp_rel}"
        png_sz = png_p.stat().st_size
        webp_sz = webp_p.stat().st_size
        saving = (1.0 - webp_sz / png_sz) * 100.0
        details.append(f"{webp_p.name} -{saving:.1f}%")
        if saving < 60.0:
            return False, f"{webp_rel} saving {saving:.1f}% < 60%"
    return True, ", ".join(details)


def check_google_fonts(index_html: str) -> tuple[bool, str]:
    urls = re.findall(r'href="(https://fonts\.googleapis\.com/css2\?[^"]+)"', index_html)
    if not urls:
        return False, "No Google Fonts css2 stylesheet link found"
    families: list[str] = []
    for url in urls:
        qs = parse_qs(urlparse(html.unescape(url)).query)
        families.extend(qs.get("family", []))
    names = [f.split(":")[0] for f in families]
    if len(names) > 4:
        return False, f"Found {len(names)} Google Font families (>4): {', '.join(names)}"
    return True, f"{len(names)} families: {', '.join(names)}"


def check_jsonld_and_faq(index_html: str) -> tuple[bool, str]:
    ld_match = re.search(
        r'<script\s+type="application/ld\+json">\s*([\s\S]*?)\s*</script>',
        index_html,
    )
    if not ld_match:
        return False, "No application/ld+json script found"
    try:
        ld = json.loads(ld_match.group(1))
    except json.JSONDecodeError as exc:
        return False, f"Invalid JSON-LD: {exc}"

    graph = ld.get("@graph", [])
    types = {node.get("@type") for node in graph if isinstance(node, dict)}
    required = {"Person", "WebSite", "ProfilePage", "ItemList", "FAQPage"}
    missing_types = sorted(required - types)
    if missing_types:
        return False, f"Missing @graph types: {missing_types}"

    faq_node = next((n for n in graph if n.get("@type") == "FAQPage"), None)
    qa_pairs = [
        (
            item.get("name", ""),
            (item.get("acceptedAnswer") or {}).get("text", ""),
        )
        for item in (faq_node or {}).get("mainEntity", [])
        if isinstance(item, dict)
    ]
    if not qa_pairs:
        return False, "FAQPage has no questions"

    faq_sec_match = re.search(
        r'<section[^>]*id="FaqSection"[^>]*>([\s\S]*?)</section>',
        index_html,
    )
    if not faq_sec_match:
        return False, "#FaqSection not found in index.html"

    faq_text = re.sub(r"\s+", " ", html.unescape(faq_sec_match.group(1)))
    missing_q = [q for q, _ in qa_pairs if re.sub(r"\s+", " ", q).strip() not in faq_text]
    if missing_q:
        return False, f"FAQ questions missing verbatim in #FaqSection: {missing_q}"

    missing_a = [q for q, a in qa_pairs if not a or re.sub(r"\s+", " ", a).strip() not in faq_text]
    if missing_a:
        return False, f"FAQ answers missing verbatim in #FaqSection for: {missing_a}"

    return True, f"@graph valid ({len(required)} required types), all {len(qa_pairs)} FAQ questions & answers verbatim in #FaqSection"


def check_local_assets(index_html: str) -> tuple[bool, str]:
    refs: list[str] = []
    # img src
    refs.extend(re.findall(r'<img[^>]*\bsrc="([^"]+)"', index_html))
    # script src
    refs.extend(re.findall(r'<script[^>]*\bsrc="([^"]+)"', index_html))
    # source srcset (may have descriptors like "path 1x")
    for srcset in re.findall(r'<source[^>]*\bsrcset="([^"]+)"', index_html):
        for part in srcset.split(","):
            token = part.strip().split()[0]
            if token:
                refs.append(token)
    # link href
    refs.extend(re.findall(r'<link[^>]*\bhref="([^"]+)"', index_html))
    # local anchor href (e.g. CV PDF or local files)
    refs.extend(re.findall(r'<a[^>]*\bhref="([^"]+)"', index_html))

    local_refs = [
        r.split("?", 1)[0].split("#", 1)[0]
        for r in refs
        if not r.startswith(("http://", "https://", "mailto:", "tel:", "data:", "#", "/"))
    ]
    local_refs = [r for r in local_refs if r]
    missing = sorted({r for r in local_refs if not (ROOT / r).is_file()})
    if missing:
        return False, f"Missing local assets: {missing}"
    return True, f"All {len(set(local_refs))} unique local asset references exist on disk"


def check_dom_ids(index_html: str) -> tuple[bool, str]:
    html_ids = set(re.findall(r'\bid="([^"]+)"', index_html))
    js_files = ["app.js", "elias-hero.js", "fluid-type.js", "guestbook.js"]
    referenced: set[str] = set()
    for name in js_files:
        text = (ROOT / name).read_text(encoding="utf-8")
        for m in re.findall(r'getElementById\(\s*["\']([^"\']+)["\']\s*\)', text):
            referenced.add(m)
    missing = sorted(referenced - html_ids)
    if missing:
        return False, f"getElementById IDs missing from index.html: {missing}"
    return True, f"All {len(referenced)} getElementById IDs exist in index.html"


def find_node_binary() -> str | None:
    found = shutil.which("node")
    if found:
        return found
    home = Path.home()
    candidates = sorted(
        home.glob(".nvm/versions/node/*/bin/node"),
        reverse=True,
    )
    candidates.extend([
        home / ".volta/bin/node",
        home / ".fnm/aliases/default/bin/node",
        Path("/usr/local/bin/node"),
    ])
    for cand in candidates:
        if cand.is_file():
            return str(cand)
    return None


def check_node_syntax() -> tuple[bool, str]:
    node_bin = find_node_binary()
    if not node_bin:
        return False, "node binary not found in PATH or ~/.nvm"

    js_files = [
        "data.js",
        "skill-icons.js",
        "app.js",
        "elias-hero.js",
        "fluid-type.js",
        "guestbook.js",
        "functions/api/comments.js",
    ]
    failed: list[str] = []
    for rel in js_files:
        res = subprocess.run(
            [node_bin, "--check", str(ROOT / rel)],
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            failed.append(f"{rel}: {res.stderr.strip()}")
    if failed:
        return False, "; ".join(failed)
    return True, f"node --check passed on all {len(js_files)} JS files"


def check_css_braces() -> tuple[bool, str]:
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    # Strip comments and string literals before counting braces
    css_clean = re.sub(r"/\*[\s\S]*?\*/", "", css)
    css_clean = re.sub(r'"(?:\\.|[^"\\])*"', '""', css_clean)
    css_clean = re.sub(r"'(?:\\.|[^'\\])*'", "''", css_clean)
    opens = css_clean.count("{")
    closes = css_clean.count("}")
    depth = 0
    for ch in css_clean:
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth < 0:
                return False, f"Unmatched closing brace (opens={opens}, closes={closes})"
    if opens != closes or depth != 0:
        return False, f"Unbalanced braces (opens={opens}, closes={closes})"
    return True, f"Balanced braces ({opens} pairs)"


def main() -> int:
    index_html = (ROOT / "index.html").read_text(encoding="utf-8")
    checks = [
        ("1. data.js schema, 12 cert WebPs & 9 project previews", check_data_js()),
        ("2. Portrait WebP savings >= 60%", check_webp_savings()),
        ("3. Google Fonts <= 4 families", check_google_fonts(index_html)),
        ("4. JSON-LD @graph & #FaqSection verbatim", check_jsonld_and_faq(index_html)),
        ("5. Local assets exist on disk", check_local_assets(index_html)),
        ("6. JS getElementById IDs in index.html", check_dom_ids(index_html)),
        ("7. node --check on all JS files", check_node_syntax()),
        ("8. styles.css balanced braces", check_css_braces()),
        ("9. All 39 skills have SVG icons", check_skill_icons()),
    ]

    all_ok = True
    for label, (ok, detail) in checks:
        status = "PASS" if ok else "FAIL"
        print(f"[{status}] {label} — {detail}")
        if not ok:
            all_ok = False

    return 0 if all_ok else 1


if __name__ == "__main__":
    sys.exit(main())
