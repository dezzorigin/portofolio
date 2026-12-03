(function () {
  const hero = document.getElementById("EssenceSection");
  if (!hero) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;

  /* ========================================================================
     Data Models
     ======================================================================== */

  const BUILDS = [
    {
      id: "regesit",
      title: "REGESIT",
      subtitle: "Event Tech / QR SaaS",
      art: "sunrise",
      chapter: "Build 01",
      heading: "3-Second Check-In",
      text: "Co-founded an event registration platform engineered to check in attendees in 3 seconds flat."
    },
    {
      id: "sibersih",
      title: "SiBERSIH",
      subtitle: "On-Demand / Operations",
      art: "lamp",
      chapter: "Build 02",
      heading: "Banda Aceh Ops",
      text: "Founded an on-demand home and commercial cleaning service operating across Banda Aceh and Aceh Besar."
    },
    {
      id: "myagents",
      title: "MyAgents",
      subtitle: "AI Agents / LLM",
      art: "path",
      chapter: "Build 03",
      heading: "Autonomous Outreach",
      text: "Leading growth for an autonomous AI agent that tailors, writes, and sends job applications."
    },
    {
      id: "lokakos",
      title: "LokaKos",
      subtitle: "Geospatial / TypeScript",
      art: "days",
      chapter: "Build 04",
      heading: "208 Verified Kos",
      text: "Map-first boarding house directory indexing 208 real kos listings across Banda Aceh & Aceh Besar."
    }
  ];

  const LETTERS = [
    {
      salutation: "Note 01 — Ship Fast",
      body: "Build the thing that removes friction in 3 seconds. Measure the real bottleneck, cut the noise, ship before noon.",
      stamp: "SHIPPED"
    },
    {
      salutation: "Note 02 — Stay Secure",
      body: "Security is architecture, not a last-minute checklist. Threat-model early, validate boundaries, verify every deploy.",
      stamp: "SHIPPED"
    },
    {
      salutation: "Note 03 — Applied AI",
      body: "Agents only matter when they finish real work end-to-end. Ground every prompt in deterministic tools and real metrics.",
      stamp: "SHIPPED"
    },
    {
      salutation: "Note 04 — Banda Aceh",
      body: "From campus labs at USK to global engineering teams. Keep building software that earns trust on day one.",
      stamp: "SHIPPED"
    }
  ];

  /* ========================================================================
     1. Opening InkSplash
     ======================================================================== */

  function initSplash() {
    const splash = document.getElementById("eliasSplash");
    if (!splash) {
      hero.classList.add("elias-entered");
      return;
    }

    if (prefersReducedMotion) {
      splash.classList.add("is-done");
      hero.classList.add("elias-entered");
      return;
    }

    const outlineClip = document.getElementById("eaSplashOutlineRect");
    const floodCircle = document.getElementById("eaSplashFloodCircle");
    let finished = false;
    let holeStarted = false;
    let rafId = null;

    const startTime = performance.now();
    const TRACE_MS = 680;
    const FLOOD_START = 520;
    const FLOOD_MS = 640;
    const AUTO_OPEN_MS = 1350;
    const HOLE_MS = 620;

    function finishSplash() {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      splash.classList.add("is-done");
      hero.classList.add("elias-entered");
      window.removeEventListener("keydown", handleSkip);
      splash.removeEventListener("click", handleSkip);
    }

    function openRadialHole(immediateStart) {
      if (holeStarted || finished) return;
      holeStarted = true;
      hero.classList.add("elias-entered");

      const holeStartTime = performance.now();
      const maxRadius = Math.hypot(window.innerWidth, window.innerHeight) * 0.65;
      const duration = immediateStart ? 360 : HOLE_MS;

      function animateHole(now) {
        if (finished) return;
        const t = Math.min(1, (now - holeStartTime) / duration);
        // Cubic ease-in-out for dramatic opening
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const radius = eased * maxRadius;
        const inner = Math.max(0, radius - 2);
        const maskVal = `radial-gradient(circle at 50% 50%, transparent ${inner.toFixed(1)}px, #000 ${radius.toFixed(1)}px)`;
        splash.style.webkitMaskImage = maskVal;
        splash.style.maskImage = maskVal;

        if (t < 1) {
          rafId = requestAnimationFrame(animateHole);
        } else {
          finishSplash();
        }
      }

      rafId = requestAnimationFrame(animateHole);
    }

    function handleSkip() {
      if (finished) return;
      if (!holeStarted) {
        openRadialHole(true);
      } else {
        finishSplash();
      }
    }

    splash.addEventListener("click", handleSkip);
    window.addEventListener("keydown", handleSkip);

    function animateIntro(now) {
      if (finished || holeStarted) return;
      const elapsed = Math.max(0, now - startTime);

      // Phase 1: Left-to-right outline trace
      const traceT = Math.min(1, elapsed / TRACE_MS);
      const traceEased = 1 - Math.pow(1 - traceT, 3);
      if (outlineClip) {
        outlineClip.setAttribute("width", String((traceEased * 1040).toFixed(1)));
      }

      // Phase 2: Sweeping circle solid flood
      if (elapsed >= FLOOD_START && floodCircle) {
        const floodT = Math.min(1, (elapsed - FLOOD_START) / FLOOD_MS);
        const floodEased = 1 - Math.pow(1 - floodT, 3);
        floodCircle.setAttribute("r", String((floodEased * 1180).toFixed(1)));
      }

      if (elapsed >= AUTO_OPEN_MS) {
        openRadialHole(false);
        return;
      }

      rafId = requestAnimationFrame(animateIntro);
    }

    rafId = requestAnimationFrame(animateIntro);
  }

  /* ========================================================================
     2. Giant Split-Letter Display Name (Base + Twin Spotlight Layer)
     ======================================================================== */

  function populateSplitLetters() {
    const firstLine = "NABIL";
    const secondLine = "AULIA DIKA";

    function buildChars(text, baseDelay, step) {
      return Array.from(text)
        .map((ch, idx) => {
          if (ch === " ") {
            return '<span class="ea-char-space" aria-hidden="true">&nbsp;</span>';
          }
          const delay = (baseDelay + idx * step).toFixed(3);
          return `<span class="ea-char-mask"><span class="ea-char" style="--char-delay:${delay}s">${ch}</span></span>`;
        })
        .join("");
    }

    const baseL1 = document.getElementById("eaWordFirst");
    const baseL2 = document.getElementById("eaWordSecond");
    const spotL1 = document.getElementById("eaSpotWordFirst");
    const spotL2 = document.getElementById("eaSpotWordSecond");

    const l1Html = buildChars(firstLine, 0.08, 0.045);
    const l2Html = buildChars(secondLine, 0.22, 0.032);

    if (baseL1) baseL1.innerHTML = l1Html;
    if (baseL2) baseL2.innerHTML = l2Html;
    if (spotL1) spotL1.innerHTML = l1Html;
    if (spotL2) spotL2.innerHTML = l2Html;
  }

  /* ========================================================================
     3. Mouse Parallax + Ink-Spotlight + Custom Hero Cursor
     ======================================================================== */

  function initPointerEffects() {
    const cursorEl = document.getElementById("eliasCursor");
    const cursorLabel = document.getElementById("eliasCursorLabel");
    const headlineWrap = hero.querySelector(".ea-headline-wrap");
    const duotoneImg = hero.querySelector(".ea-portrait-img--duotone");
    if (!isFinePointer || prefersReducedMotion) return;

    const SPOT_RADIUS = 145;
    let activeDesktop = window.innerWidth >= 1024;
    let insideHero = false;
    let targetPx = 0;
    let targetPy = 0;
    let curPx = 0;
    let curPy = 0;
    let targetTx = -300;
    let targetTy = -300;
    let curTx = -300;
    let curTy = -300;
    let targetIx = -300;
    let targetIy = -300;
    let curIx = -300;
    let curIy = -300;
    let curSr = 0;
    let targetSr = 0;
    let clientX = -200;
    let clientY = -200;
    let smoothCx = -200;
    let smoothCy = -200;
    let rafId = null;

    function updateDesktopFlag() {
      activeDesktop = window.innerWidth >= 1024;
      hero.classList.toggle("ea-custom-cursor-active", activeDesktop);
      if (!activeDesktop) {
        targetSr = 0;
        if (cursorEl) cursorEl.classList.remove("is-visible");
      }
    }

    updateDesktopFlag();
    window.addEventListener("resize", updateDesktopFlag);

    function startLoop() {
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    function tick() {
      curPx += (targetPx - curPx) * 0.1;
      curPy += (targetPy - curPy) * 0.1;
      curTx += (targetTx - curTx) * 0.24;
      curTy += (targetTy - curTy) * 0.24;
      curIx += (targetIx - curIx) * 0.24;
      curIy += (targetIy - curIy) * 0.24;
      curSr += (targetSr - curSr) * 0.16;
      smoothCx += (clientX - smoothCx) * 0.24;
      smoothCy += (clientY - smoothCy) * 0.24;

      hero.style.setProperty("--px", curPx.toFixed(4));
      hero.style.setProperty("--py", curPy.toFixed(4));
      hero.style.setProperty("--tx", `${curTx.toFixed(1)}px`);
      hero.style.setProperty("--ty", `${curTy.toFixed(1)}px`);
      hero.style.setProperty("--ix", `${curIx.toFixed(1)}px`);
      hero.style.setProperty("--iy", `${curIy.toFixed(1)}px`);
      hero.style.setProperty("--sr", `${curSr.toFixed(1)}px`);

      if (cursorEl && activeDesktop) {
        cursorEl.style.transform = `translate3d(${smoothCx.toFixed(1)}px, ${smoothCy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      const settled =
        Math.abs(targetPx - curPx) < 0.001 &&
        Math.abs(targetPy - curPy) < 0.001 &&
        Math.abs(targetTx - curTx) < 0.3 &&
        Math.abs(targetTy - curTy) < 0.3 &&
        Math.abs(targetIx - curIx) < 0.3 &&
        Math.abs(targetIy - curIy) < 0.3 &&
        Math.abs(targetSr - curSr) < 0.4 &&
        Math.abs(clientX - smoothCx) < 0.3 &&
        Math.abs(clientY - smoothCy) < 0.3;

      if (!settled || insideHero) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    hero.addEventListener("pointermove", (e) => {
      if (!activeDesktop) return;
      const rect = hero.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;

      const textRect = headlineWrap ? headlineWrap.getBoundingClientRect() : rect;
      const imgRect = duotoneImg ? duotoneImg.getBoundingClientRect() : rect;
      const nextTx = e.clientX - textRect.left;
      const nextTy = e.clientY - textRect.top;
      const nextIx = e.clientX - imgRect.left;
      const nextIy = e.clientY - imgRect.top;

      if (!insideHero) {
        insideHero = true;
        curTx = nextTx;
        curTy = nextTy;
        curIx = nextIx;
        curIy = nextIy;
        smoothCx = e.clientX;
        smoothCy = e.clientY;
        if (cursorEl) cursorEl.classList.add("is-visible");
      }

      targetTx = nextTx;
      targetTy = nextTy;
      targetIx = nextIx;
      targetIy = nextIy;
      targetPx = (relX / Math.max(1, rect.width) - 0.5) * 2;
      targetPy = (relY / Math.max(1, rect.height) - 0.5) * 2;
      targetSr = SPOT_RADIUS;
      clientX = e.clientX;
      clientY = e.clientY;
      startLoop();
    });

    hero.addEventListener("pointerleave", () => {
      insideHero = false;
      targetPx = 0;
      targetPy = 0;
      targetSr = 0;
      if (cursorEl) {
        cursorEl.classList.remove("is-visible", "is-ring", "is-click");
      }
      startLoop();
    });

    hero.addEventListener("mouseover", (e) => {
      if (!cursorEl || !activeDesktop) return;
      const bookHit = e.target.closest("#eaBookCard");
      const linkHit = e.target.closest("a, button");
      if (bookHit) {
        cursorEl.classList.add("is-click");
        cursorEl.classList.remove("is-ring");
        if (cursorLabel) cursorLabel.textContent = bookHit.classList.contains("is-open") ? "NEXT" : "CLICK";
      } else if (linkHit) {
        cursorEl.classList.add("is-ring");
        cursorEl.classList.remove("is-click");
      } else {
        cursorEl.classList.remove("is-ring", "is-click");
      }
    });

    hero.addEventListener("mouseout", (e) => {
      if (!cursorEl || !activeDesktop) return;
      const related = e.relatedTarget;
      if (!related || !hero.contains(related)) return;
      const bookHit = related.closest && related.closest("#eaBookCard");
      const linkHit = related.closest && related.closest("a, button");
      if (bookHit) {
        cursorEl.classList.add("is-click");
        cursorEl.classList.remove("is-ring");
      } else if (linkHit) {
        cursorEl.classList.add("is-ring");
        cursorEl.classList.remove("is-click");
      } else {
        cursorEl.classList.remove("is-ring", "is-click");
      }
    });
  }

  /* ========================================================================
     4. Top-Right 3D Interactive Hardcover Card (FeaturedBook)
     ======================================================================== */

  function getBookArtSvg(artType) {
    switch (artType) {
      case "sunrise":
        return `
          <svg class="ea-book-art-svg" viewBox="0 0 160 110" fill="none" aria-hidden="true">
            <rect width="160" height="110" fill="#FDE7D4"/>
            <circle cx="80" cy="78" r="34" fill="#FF3B00"/>
            <path d="M0 78 H160 V110 H0 Z" fill="#171412"/>
            <line x1="20" y1="86" x2="140" y2="86" stroke="#F6F4F0" stroke-width="1.5" stroke-opacity="0.45"/>
            <line x1="36" y1="94" x2="124" y2="94" stroke="#FF3B00" stroke-width="1.5" stroke-opacity="0.7"/>
            <line x1="56" y1="102" x2="104" y2="102" stroke="#F6F4F0" stroke-width="1" stroke-opacity="0.35"/>
          </svg>`;
      case "lamp":
        return `
          <svg class="ea-book-art-svg" viewBox="0 0 160 110" fill="none" aria-hidden="true">
            <rect width="160" height="110" fill="#DDE6DC"/>
            <path d="M58 34 L102 34 L118 86 L42 86 Z" fill="#FFF7E2" fill-opacity="0.75"/>
            <line x1="80" y1="0" x2="80" y2="26" stroke="#171412" stroke-width="2"/>
            <path d="M54 34 C54 22 106 22 106 34 Z" fill="#171412"/>
            <circle cx="80" cy="36" r="5" fill="#FF3B00"/>
            <rect x="0" y="86" width="160" height="24" fill="#2A3A2E"/>
          </svg>`;
      case "path":
        return `
          <svg class="ea-book-art-svg" viewBox="0 0 160 110" fill="none" aria-hidden="true">
            <rect width="160" height="110" fill="#E6E0F3"/>
            <path d="M68 110 C72 80 76 58 80 34 C84 58 88 80 92 110 Z" fill="#171412"/>
            <circle cx="80" cy="24" r="9" fill="#FF3B00"/>
            <path d="M12 68 Q80 44 148 68" stroke="#171412" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.45"/>
            <path d="M0 92 Q80 72 160 92" stroke="#171412" stroke-width="1.2" opacity="0.25"/>
          </svg>`;
      case "days":
      default:
        return `
          <svg class="ea-book-art-svg" viewBox="0 0 160 110" fill="none" aria-hidden="true">
            <rect width="160" height="110" fill="#D8E8F4"/>
            <circle cx="118" cy="30" r="14" fill="#FF3B00"/>
            <path d="M0 84 Q42 54 84 74 T160 66 V110 H0 Z" fill="#171412"/>
            <circle cx="48" cy="70" r="4" fill="#F6F4F0"/>
            <circle cx="88" cy="76" r="4" fill="#FF3B00"/>
            <circle cx="122" cy="72" r="4" fill="#F6F4F0"/>
          </svg>`;
    }
  }

  function initFeaturedBook() {
    const bookCard = document.getElementById("eaBookCard");
    if (!bookCard) return;

    const artEl = document.getElementById("eaBookArt");
    const titleEl = document.getElementById("eaBookTitle");
    const subEl = document.getElementById("eaBookSubtitle");
    const spineTitleEl = document.getElementById("eaBookSpineTitle");
    const chapterEl = document.getElementById("eaBookChapter");
    const headingEl = document.getElementById("eaBookHeading");
    const textEl = document.getElementById("eaBookText");
    const dotsEl = document.getElementById("eaBookDots");
    const cursorLabel = document.getElementById("eliasCursorLabel");

    let currentIdx = 0;
    let isOpen = false;
    let isHovered = false;
    let cycleTimer = null;

    function renderBook(idx) {
      const b = BUILDS[idx];
      if (!b) return;
      bookCard.setAttribute("data-art", b.art);
      if (artEl) artEl.innerHTML = getBookArtSvg(b.art);
      if (titleEl) titleEl.textContent = b.title;
      if (subEl) subEl.textContent = b.subtitle;
      if (spineTitleEl) spineTitleEl.textContent = b.title;
      if (chapterEl) chapterEl.textContent = b.chapter;
      if (headingEl) headingEl.textContent = b.heading;
      if (textEl) textEl.textContent = b.text;

      if (dotsEl) {
        dotsEl.innerHTML = BUILDS.map(
          (item, i) =>
            `<span class="ea-book-dot${i === idx ? " is-active" : ""}" aria-hidden="true"></span>`
        ).join("");
      }
    }

    function setOpen(open) {
      isOpen = open;
      bookCard.classList.toggle("is-open", open);
      bookCard.setAttribute("aria-expanded", String(open));
      if (cursorLabel) cursorLabel.textContent = open ? "NEXT" : "CLICK";
    }

    function advanceBook() {
      bookCard.classList.add("is-switching");
      setTimeout(() => {
        currentIdx = (currentIdx + 1) % BUILDS.length;
        renderBook(currentIdx);
        bookCard.classList.remove("is-switching");
      }, 210);
    }

    function startCycle() {
      if (cycleTimer) clearInterval(cycleTimer);
      if (prefersReducedMotion) return;
      cycleTimer = setInterval(() => {
        if (!isHovered && !isOpen) {
          advanceBook();
        }
      }, 3500);
    }

    bookCard.addEventListener("click", () => {
      if (!isOpen) {
        setOpen(true);
      } else {
        setOpen(false);
        setTimeout(() => {
          advanceBook();
        }, 320);
      }
    });

    bookCard.addEventListener("mouseenter", () => {
      isHovered = true;
    });

    bookCard.addEventListener("mouseleave", () => {
      isHovered = false;
      bookCard.style.setProperty("--tilt-x", "0deg");
      bookCard.style.setProperty("--tilt-y", "0deg");
    });

    bookCard.addEventListener("pointermove", (e) => {
      if (!isFinePointer || prefersReducedMotion || isOpen) return;
      const rect = bookCard.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      bookCard.style.setProperty("--tilt-x", `${(-ny * 14).toFixed(2)}deg`);
      bookCard.style.setProperty("--tilt-y", `${(nx * 16).toFixed(2)}deg`);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) {
        setOpen(false);
      }
    });

    renderBook(currentIdx);
    startCycle();
  }

  /* ========================================================================
     5. Bottom-Right Self-Writing Letter (TomorrowLetter — "Note to Tomorrow")
     ======================================================================== */

  function initTomorrowLetter() {
    const widget = document.getElementById("eaLetterWidget");
    if (!widget) return;

    const salutationEl = document.getElementById("eaLetterSalutation");
    const typedEl = document.getElementById("eaLetterTyped");
    const stampEl = document.getElementById("eaLetterStamp");
    const postmarkEl = document.getElementById("eaEnvelopeDate");

    const tomorrow = new Date(Date.now() + 86400000);
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const postmarkDate = `${String(tomorrow.getDate()).padStart(2, "0")} ${months[tomorrow.getMonth()]} ${tomorrow.getFullYear()}`;
    if (postmarkEl) postmarkEl.textContent = postmarkDate;

    if (prefersReducedMotion) {
      if (salutationEl) salutationEl.textContent = LETTERS[0].salutation;
      if (typedEl) typedEl.textContent = LETTERS[0].body;
      if (stampEl) {
        stampEl.textContent = LETTERS[0].stamp;
        stampEl.classList.add("is-stamped");
      }
      return;
    }

    let letterIdx = 0;
    let charIdx = 0;
    let timerId = null;

    function runCycle() {
      const note = LETTERS[letterIdx];
      widget.classList.remove("is-folding", "is-sealed", "is-envelope");
      if (stampEl) {
        stampEl.textContent = note.stamp;
        stampEl.classList.remove("is-stamped");
      }
      if (salutationEl) salutationEl.textContent = note.salutation;
      if (typedEl) typedEl.textContent = "";
      charIdx = 0;

      function typeNext() {
        if (charIdx <= note.body.length) {
          if (typedEl) typedEl.textContent = note.body.slice(0, charIdx);
          charIdx += 1;
          timerId = setTimeout(typeNext, 26);
        } else {
          // Stamp it
          timerId = setTimeout(() => {
            if (stampEl) stampEl.classList.add("is-stamped");
            // Fold into 3D envelope
            timerId = setTimeout(() => {
              widget.classList.add("is-envelope");
              timerId = setTimeout(() => {
                widget.classList.add("is-folding");
                timerId = setTimeout(() => {
                  widget.classList.add("is-sealed");
                  // Hold sealed envelope then loop
                  timerId = setTimeout(() => {
                    letterIdx = (letterIdx + 1) % LETTERS.length;
                    runCycle();
                  }, 2200);
                }, 460);
              }, 260);
            }, 1250);
          }, 340);
        }
      }

      typeNext();
    }

    runCycle();

    window.addEventListener("beforeunload", () => {
      if (timerId) clearTimeout(timerId);
    });
  }

  populateSplitLetters();
  initSplash();
  initPointerEffects();
  initFeaturedBook();
  initTomorrowLetter();
})();
