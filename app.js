(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const ICONS = {
    github:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.58 2 12.26C2 16.8 4.87 20.65 8.84 22.01C9.34 22.1 9.52 21.79 9.52 21.52C9.52 21.28 9.51 20.47 9.51 19.62C7 20.09 6.35 18.99 6.15 18.42C6.04 18.13 5.55 17.24 5.12 17C4.77 16.81 4.27 16.34 5.11 16.33C5.9 16.32 6.47 17.07 6.66 17.38C7.57 18.94 9.02 18.5 9.6 18.23C9.69 17.56 9.95 17.11 10.24 16.85C8.02 16.59 5.7 15.72 5.7 11.81C5.7 10.7 6.09 9.78 6.73 9.07C6.63 8.81 6.28 7.76 6.83 6.34C6.83 6.34 7.67 6.07 9.58 7.39C10.38 7.16 11.23 7.05 12.08 7.05C12.93 7.05 13.78 7.16 14.58 7.39C16.49 6.06 17.33 6.34 17.33 6.34C17.88 7.76 17.53 8.81 17.43 9.07C18.07 9.78 18.46 10.69 18.46 11.81C18.46 15.73 16.13 16.59 13.91 16.85C14.28 17.17 14.6 17.79 14.6 18.75C14.6 20.13 14.59 21.24 14.59 21.52C14.59 21.79 14.77 22.11 15.28 22.01C19.24 20.65 22.1 16.8 22.1 12.26C22.1 6.58 17.52 2 12 2Z"/></svg>',
    arrowUpRight:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>',
    mail:
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><polyline points="3 7 12 13 21 7"></polyline></svg>',
    githubLarge:
      '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.58 2 12.26C2 16.8 4.87 20.65 8.84 22.01C9.34 22.1 9.52 21.79 9.52 21.52C9.52 21.28 9.51 20.47 9.51 19.62C7 20.09 6.35 18.99 6.15 18.42C6.04 18.13 5.55 17.24 5.12 17C4.77 16.81 4.27 16.34 5.11 16.33C5.9 16.32 6.47 17.07 6.66 17.38C7.57 18.94 9.02 18.5 9.6 18.23C9.69 17.56 9.95 17.11 10.24 16.85C8.02 16.59 5.7 15.72 5.7 11.81C5.7 10.7 6.09 9.78 6.73 9.07C6.63 8.81 6.28 7.76 6.83 6.34C6.83 6.34 7.67 6.07 9.58 7.39C10.38 7.16 11.23 7.05 12.08 7.05C12.93 7.05 13.78 7.16 14.58 7.39C16.49 6.06 17.33 6.34 17.33 6.34C17.88 7.76 17.53 8.81 17.43 9.07C18.07 9.78 18.46 10.69 18.46 11.81C18.46 15.73 16.13 16.59 13.91 16.85C14.28 17.17 14.6 17.79 14.6 18.75C14.6 20.13 14.59 21.24 14.59 21.52C14.59 21.79 14.77 22.11 15.28 22.01C19.24 20.65 22.1 16.8 22.1 12.26C22.1 6.58 17.52 2 12 2Z"/></svg>',
    linkedinLarge:
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M8.34 17.34V10.17H5.95V17.34H8.34M7.15 9.19A1.39 1.39 0 0 0 8.54 7.8A1.39 1.39 0 0 0 7.15 6.41A1.39 1.39 0 0 0 5.76 7.8A1.39 1.39 0 0 0 7.15 9.19M18.05 17.34V13.4C18.05 11.29 16.92 10.31 15.42 10.31C14.21 10.31 13.67 10.97 13.37 11.44V10.17H10.99C11.02 10.84 10.99 17.34 10.99 17.34H13.37V13.33C13.37 13.11 13.39 12.9 13.45 12.75C13.62 12.32 14.01 11.88 14.66 11.88C15.51 11.88 15.85 12.53 15.85 13.48V17.34H18.05Z"/></svg>'
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function padTwo(num) {
    return String(num).padStart(2, "0");
  }

  function renderDividerMarquees() {
    document.querySelectorAll("[data-marquee-word]").forEach((track) => {
      const word = track.getAttribute("data-marquee-word");
      const items = Array.from({ length: 10 })
        .map(
          () =>
            `<span class="section-marquee-word">${escapeHtml(word)}</span><span class="section-marquee-dot"></span>`
        )
        .join("");
      track.innerHTML = `<div class="section-marquee-group">${items}</div><div class="section-marquee-group">${items}</div>`;
    });
  }

  let activeProjectCategory = "all";

  function renderProjectTabs() {
    const tabsEl = document.getElementById("projectTabs");
    tabsEl.innerHTML = data.projectCategories
      .map((cat) => {
        const isActive = cat.id === activeProjectCategory;
        return `
          <button
            type="button"
            class="category-tab${isActive ? " is-active" : ""}"
            role="tab"
            aria-selected="${isActive}"
            data-category="${escapeHtml(cat.id)}"
          >
            <span class="category-tab-title">${escapeHtml(cat.title)}</span>
            <span class="category-tab-desc">${escapeHtml(cat.description)}</span>
          </button>
        `;
      })
      .join("");

    tabsEl.querySelectorAll(".category-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeProjectCategory = btn.getAttribute("data-category");
        renderProjectTabs();
        renderProjectsGrid();
      });
    });
  }

  function renderProjectsGrid() {
    const grid = document.getElementById("projectsGrid");
    const filtered =
      activeProjectCategory === "all"
        ? data.projects
        : data.projects.filter((proj) => proj.category === activeProjectCategory);

    grid.innerHTML = filtered
      .map((proj) => {
        const img = proj.images && proj.images.length > 0 ? proj.images[0] : null;
        const statusClass = proj.status === "LIVE" ? "status-pill--live" : "status-pill--opensource";
        const badgeHtml = proj.badge ? `<span class="project-badge">${escapeHtml(proj.badge)}</span>` : "";

        let mediaHtml = "";
        const displayHost = proj.live
          ? proj.live.replace(/^https?:\/\//, "").replace(/\/$/, "")
          : proj.github
          ? proj.github.replace(/^https?:\/\//, "")
          : proj.id;
        const logoBadgeHtml = proj.logo
          ? `<img class="project-browser-logo" src="${escapeHtml(proj.logo)}" alt="" width="16" height="16" loading="lazy" decoding="async" />`
          : "";

        if (img && img.isLogo) {
          mediaHtml = `
            <div class="project-media project-media--logo">
              <div class="project-logo-pedestal">
                <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy" />
              </div>
              ${badgeHtml}
            </div>`;
        } else if (img) {
          mediaHtml = `
            <div class="project-media project-media--browser">
              <div class="project-browser-bar" aria-hidden="true">
                <span class="project-browser-dots"><span></span><span></span><span></span></span>
                <span class="project-browser-url">${escapeHtml(displayHost)}</span>
                ${logoBadgeHtml}
              </div>
              <div class="project-browser-viewport">
                <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" width="960" height="600" loading="lazy" decoding="async" />
                ${badgeHtml}
              </div>
            </div>`;
        } else {
          const monogram = proj.monogram || proj.title.slice(0, 2).toUpperCase();
          mediaHtml = `
            <div class="project-media project-media--browser project-media--monogram">
              <div class="project-browser-bar" aria-hidden="true">
                <span class="project-browser-dots"><span></span><span></span><span></span></span>
                <span class="project-browser-url">${escapeHtml(displayHost)}</span>
              </div>
              <div class="project-browser-viewport project-monogram-viewport">
                <span class="project-monogram-glyph" aria-hidden="true">${escapeHtml(monogram)}</span>
                <span class="project-monogram-sub" aria-hidden="true">REAL-TIME HAND GESTURE FX</span>
                ${badgeHtml}
              </div>
            </div>`;
        }

        const stackHtml = proj.stack
          .map((tech) => `<span class="tech-pill">${escapeHtml(tech)}</span>`)
          .join("");

        const actions = [];
        if (proj.github) {
          actions.push(
            `<a class="card-btn card-btn-github" href="${escapeHtml(proj.github)}" target="_blank" rel="noopener noreferrer">${ICONS.github}<span>GitHub</span></a>`
          );
        }
        if (proj.live) {
          actions.push(
            `<a class="card-btn card-btn-live" href="${escapeHtml(proj.live)}" target="_blank" rel="noopener noreferrer"><span>Live</span>${ICONS.arrowUpRight}</a>`
          );
        }

        return `
          <article class="project-card">
            ${mediaHtml}
            <div class="project-body">
              <div class="project-head">
                <h3 class="project-title">${escapeHtml(proj.title)}</h3>
                <span class="status-pill ${statusClass}">${escapeHtml(proj.status)}</span>
              </div>
              <p class="project-desc">${escapeHtml(proj.description)}</p>
              <div class="tech-pills">${stackHtml}</div>
              <div class="project-actions">${actions.join("")}</div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderExperienceAndSkills() {
    const totalSkills = data.skillGroups.reduce((acc, g) => acc + g.skills.length, 0);
    document.getElementById("expTabWorkTitle").textContent = `Work & Leadership (${data.experiences.length})`;
    document.getElementById("expTabSkillsTitle").textContent = `Skills & Stack (${totalSkills})`;

    const workPanel = document.getElementById("experienceWorkPanel");
    workPanel.innerHTML = data.experiences
      .map((exp, idx) => {
        const periodLine = exp.location ? `${exp.period} · ${exp.location}` : exp.period;
        const actionHtml = exp.url
          ? `<a class="exp-arrow-btn" href="${escapeHtml(exp.url)}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${escapeHtml(exp.org)}" title="Visit ${escapeHtml(exp.org)}">↗</a>`
          : `<span class="exp-arrow-btn exp-arrow-btn--static" aria-hidden="true">↗</span>`;

        return `
          <article class="exp-row">
            <span class="exp-row-num">${padTwo(idx + 1)}</span>
            <div class="exp-row-main">
              <h3 class="exp-role">${escapeHtml(exp.role)}</h3>
              <div class="exp-org-meta">
                <span class="exp-org-pill">${escapeHtml(exp.org)}</span>
                <span class="exp-period">${escapeHtml(periodLine)}</span>
              </div>
            </div>
            <p class="exp-summary">${escapeHtml(exp.summary)}</p>
            <div class="exp-row-action">${actionHtml}</div>
          </article>
        `;
      })
      .join("");

    const skillIcons = window.SKILL_ICONS || {};
    const skillsPanel = document.getElementById("experienceSkillsPanel");
    skillsPanel.innerHTML = data.skillGroups
      .map(
        (group) => `
          <article class="skill-card">
            <div class="skill-card-head">
              <h3 class="skill-card-title">${escapeHtml(group.title)}</h3>
              <span class="skill-count">${group.skills.length}</span>
            </div>
            <div class="tech-pills">
              ${group.skills
                .map((skill) => {
                  const iconSvg = skillIcons[skill] || "";
                  return `<span class="tech-pill skill-pill"><span class="skill-pill-icon" aria-hidden="true">${iconSvg}</span><span class="skill-pill-label">${escapeHtml(skill)}</span></span>`;
                })
                .join("")}
            </div>
          </article>
        `
      )
      .join("");

    const tabButtons = document.querySelectorAll("[data-exp-tab]");
    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-exp-tab");
        tabButtons.forEach((b) => {
          const active = b.getAttribute("data-exp-tab") === target;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        workPanel.classList.toggle("is-hidden", target !== "work");
        skillsPanel.classList.toggle("is-hidden", target !== "skills");
      });
    });
  }

  function renderCertifications() {
    const certs = Array.isArray(data.certifications) ? data.certifications : [];
    const categories = Array.isArray(data.certificationCategories) ? data.certificationCategories : [];
    const categoryLabelById = Object.fromEntries(categories.map((c) => [c.id, c.label]));

    const DEFAULT_LIMIT = 12;
    let activeCategory = "all";
    let activeIssuer = "";
    let proofOnly = false;
    let searchQuery = "";
    let expanded = false;

    const eyebrow = document.getElementById("certsEyebrow");
    const searchInput = document.getElementById("certsSearchInput");
    const searchClear = document.getElementById("certsSearchClear");
    const tabsEl = document.getElementById("certsTabs");
    const issuersEl = document.getElementById("certsIssuers");
    const resultCountEl = document.getElementById("certsResultCount");
    const resetBtn = document.getElementById("certsResetFilters");
    const gridEl = document.getElementById("certsGrid");
    const moreWrap = document.getElementById("certsMoreWrap");
    const moreBtn = document.getElementById("certsMoreBtn");

    const modalEl = document.getElementById("certModal");
    const modalBackdrop = document.getElementById("certModalBackdrop");
    const modalClose = document.getElementById("certModalClose");
    const modalIssuer = document.getElementById("certModalIssuer");
    const modalCategory = document.getElementById("certModalCategory");
    const modalTitle = document.getElementById("certModalTitle");
    const modalImg = document.getElementById("certModalImg");
    let lastModalTrigger = null;

    function openCertModal(trigger) {
      if (!modalEl || !modalImg) return;
      const preview = trigger.getAttribute("data-cert-preview");
      const title = trigger.getAttribute("data-cert-title") || "";
      const issuer = trigger.getAttribute("data-cert-issuer") || "";
      const category = trigger.getAttribute("data-cert-category") || "";
      if (!preview) return;

      lastModalTrigger = trigger;
      modalIssuer.textContent = issuer;
      modalCategory.textContent = category;
      modalTitle.textContent = title;
      modalImg.src = preview;
      modalImg.alt = `${title} — ${issuer} certificate`;
      modalEl.hidden = false;
      document.body.classList.add("is-modal-open");
      if (modalClose) modalClose.focus();
    }

    function closeCertModal() {
      if (!modalEl || modalEl.hidden) return;
      modalEl.hidden = true;
      document.body.classList.remove("is-modal-open");
      if (modalImg) modalImg.removeAttribute("src");
      if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
        lastModalTrigger.focus();
      }
      lastModalTrigger = null;
    }

    if (modalClose) modalClose.addEventListener("click", closeCertModal);
    if (modalBackdrop) modalBackdrop.addEventListener("click", closeCertModal);
    document.addEventListener("keydown", (event) => {
      if (!modalEl || modalEl.hidden) return;
      if (event.key === "Escape") {
        closeCertModal();
        return;
      }
      if (event.key === "Tab") {
        const focusables = Array.from(
          modalEl.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (focusables.length === 1 || !modalEl.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    if (eyebrow) {
      eyebrow.textContent = `04 — VERIFIED CREDENTIALS (${certs.length})`;
    }

    const proofCount = certs.filter((c) => Boolean(c.preview)).length;

    // Count top issuers once
    const issuerCounts = new Map();
    certs.forEach((c) => {
      issuerCounts.set(c.issuer, (issuerCounts.get(c.issuer) || 0) + 1);
    });
    const topIssuers = Array.from(issuerCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 11);

    function getCategoryCount(catId) {
      if (catId === "all") return certs.length;
      return certs.filter((c) => c.category === catId).length;
    }

    function getFilteredCerts() {
      const q = searchQuery.trim().toLowerCase();
      const matched = certs.filter((c) => {
        if (proofOnly && !c.preview) return false;
        if (activeCategory !== "all" && c.category !== activeCategory) return false;
        if (activeIssuer && c.issuer !== activeIssuer) return false;
        if (q) {
          const hay = `${c.title} ${c.issuer} ${categoryLabelById[c.category] || ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      const withPreview = [];
      const withoutPreview = [];
      matched.forEach((c) => {
        if (c.preview) withPreview.push(c);
        else withoutPreview.push(c);
      });
      return withPreview.concat(withoutPreview);
    }

    function renderCertTabs() {
      tabsEl.innerHTML = categories
        .map((cat) => {
          const count = getCategoryCount(cat.id);
          const isActive = cat.id === activeCategory;
          return `
            <button
              type="button"
              class="cert-tab-btn${isActive ? " is-active" : ""}"
              role="tab"
              aria-selected="${isActive}"
              data-cert-cat="${escapeHtml(cat.id)}"
            >
              ${escapeHtml(cat.label)} (${count})
            </button>
          `;
        })
        .join("");

      tabsEl.querySelectorAll(".cert-tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCategory = btn.getAttribute("data-cert-cat");
          expanded = false;
          updateCertView();
        });
      });
    }

    function renderIssuerChips() {
      const proofChipHtml = proofCount > 0
        ? `
            <button
              type="button"
              class="issuer-chip issuer-chip--proof${proofOnly ? " is-active" : ""}"
              aria-pressed="${proofOnly}"
              data-proof-only="true"
            >
              Verified Proof (${proofCount})
            </button>
          `
        : "";

      issuersEl.innerHTML =
        proofChipHtml +
        topIssuers
          .map(([issuer, count]) => {
            const isActive = issuer === activeIssuer;
            return `
              <button
                type="button"
                class="issuer-chip${isActive ? " is-active" : ""}"
                aria-pressed="${isActive}"
                data-issuer="${escapeHtml(issuer)}"
              >
                ${escapeHtml(issuer)} · ${count}
              </button>
            `;
          })
          .join("");

      const proofChip = issuersEl.querySelector("[data-proof-only]");
      if (proofChip) {
        proofChip.addEventListener("click", () => {
          proofOnly = !proofOnly;
          expanded = false;
          updateCertView();
        });
      }

      issuersEl.querySelectorAll("[data-issuer]").forEach((chip) => {
        chip.addEventListener("click", () => {
          const chosen = chip.getAttribute("data-issuer");
          activeIssuer = activeIssuer === chosen ? "" : chosen;
          expanded = false;
          updateCertView();
        });
      });
    }

    function updateCertView() {
      renderCertTabs();
      renderIssuerChips();

      const filtered = getFilteredCerts();
      const visible = expanded ? filtered : filtered.slice(0, DEFAULT_LIMIT);
      const hasActiveFilter =
        proofOnly || activeCategory !== "all" || activeIssuer !== "" || searchQuery.trim() !== "";

      searchClear.classList.toggle("is-hidden", searchQuery.trim() === "");
      resetBtn.classList.toggle("is-hidden", !hasActiveFilter);

      if (filtered.length === 0) {
        resultCountEl.textContent = `0 of ${certs.length} credentials match`;
        gridEl.innerHTML = `
          <div class="certs-empty">
            No certifications matched your current filter. Try clearing the search or issuer filter.
          </div>
        `;
        moreWrap.classList.add("is-hidden");
        return;
      }

      resultCountEl.textContent = `Showing ${visible.length} of ${filtered.length} credentials${
        filtered.length !== certs.length ? ` (filtered from ${certs.length})` : ""
      }`;

      gridEl.innerHTML = visible
        .map((cert, idx) => {
          const catLabel = categoryLabelById[cert.category] || cert.category;
          const thumbHtml = cert.preview
            ? `<button
                type="button"
                class="cert-card-thumb"
                data-cert-preview="${escapeHtml(cert.preview)}"
                data-cert-title="${escapeHtml(cert.title)}"
                data-cert-issuer="${escapeHtml(cert.issuer)}"
                data-cert-category="${escapeHtml(catLabel)}"
                aria-label="View certificate: ${escapeHtml(cert.title)}"
              >
                <img
                  src="${escapeHtml(cert.preview)}"
                  alt="${escapeHtml(cert.title)} — ${escapeHtml(cert.issuer)} certificate"
                  width="480"
                  height="300"
                  loading="lazy"
                  decoding="async"
                />
                <span class="cert-thumb-pill" aria-hidden="true">VIEW PROOF ↗</span>
              </button>`
            : "";
          const proofBtnHtml = cert.preview
            ? `<button
                type="button"
                class="cert-proof-btn"
                data-cert-preview="${escapeHtml(cert.preview)}"
                data-cert-title="${escapeHtml(cert.title)}"
                data-cert-issuer="${escapeHtml(cert.issuer)}"
                data-cert-category="${escapeHtml(catLabel)}"
              >View Proof ↗</button>`
            : "";

          return `
            <article class="cert-card${cert.preview ? " cert-card--verified" : ""}">
              ${thumbHtml}
              <div class="cert-card-top">
                <span class="cert-issuer-badge">${escapeHtml(cert.issuer)}</span>
                <span class="cert-num">${padTwo(idx + 1)}</span>
              </div>
              <h3 class="cert-title">${escapeHtml(cert.title)}</h3>
              <div class="cert-card-foot">
                <span class="cert-cat-tag">${escapeHtml(catLabel)}</span>
                ${proofBtnHtml}
              </div>
            </article>
          `;
        })
        .join("");

      if (filtered.length > DEFAULT_LIMIT) {
        moreWrap.classList.remove("is-hidden");
        moreBtn.textContent = expanded ? "Show Less (12)" : `Show All (${filtered.length})`;
      } else {
        moreWrap.classList.add("is-hidden");
      }
    }

    gridEl.addEventListener("click", (event) => {
      const btn = event.target.closest(".cert-card-thumb, .cert-proof-btn");
      if (btn) openCertModal(btn);
    });

    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      expanded = false;
      updateCertView();
    });

    searchClear.addEventListener("click", () => {
      searchQuery = "";
      searchInput.value = "";
      expanded = false;
      updateCertView();
      searchInput.focus();
    });

    resetBtn.addEventListener("click", () => {
      activeCategory = "all";
      activeIssuer = "";
      proofOnly = false;
      searchQuery = "";
      searchInput.value = "";
      expanded = false;
      updateCertView();
    });

    moreBtn.addEventListener("click", () => {
      expanded = !expanded;
      updateCertView();
    });

    updateCertView();
  }

  function renderContact() {
    const iconById = {
      email: ICONS.mail,
      github: ICONS.githubLarge,
      linkedin: ICONS.linkedinLarge
    };

    const circlesEl = document.getElementById("contactCircles");
    circlesEl.innerHTML = data.contacts
      .map((contact) => {
        const isExternal = contact.href.startsWith("http");
        return `
          <a
            class="contact-circle-btn"
            href="${escapeHtml(contact.href)}"
            aria-label="${escapeHtml(contact.label)} (${escapeHtml(contact.display)})"
            title="${escapeHtml(contact.label)}"
            ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""}
          >
            ${iconById[contact.id] || ""}
          </a>
        `;
      })
      .join("");

    const copyBtn = document.getElementById("copyEmailBtn");
    const copyLabel = document.getElementById("copyEmailLabel");
    const email = data.profile.email;
    const defaultLabel = `${email} — Click to copy`;
    copyBtn.setAttribute("data-email", email);
    copyLabel.textContent = defaultLabel;

    let resetTimer = null;
    copyBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        }
        copyBtn.classList.add("is-copied");
        copyLabel.textContent = "Copied to clipboard!";
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyBtn.classList.remove("is-copied");
          copyLabel.textContent = defaultLabel;
        }, 2000);
      } catch (_) {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  function setupNavigation() {
    const desktopNav = document.getElementById("floatingNavDesktop");
    const mobileNav = document.getElementById("mobileNav");
    const openBtn = document.getElementById("mobileNavToggle");
    const closeBtn = document.getElementById("mobileNavClose");
    const heroSection = document.getElementById("EssenceSection");
    const allNavLinks = document.querySelectorAll(".nav-link");

    function setMobileOpen(open) {
      if (!mobileNav || !openBtn) return;
      mobileNav.classList.toggle("is-open", open);
      openBtn.setAttribute("aria-expanded", String(open));
    }

    if (openBtn) openBtn.addEventListener("click", () => setMobileOpen(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setMobileOpen(false));

    if (mobileNav) {
      mobileNav.querySelectorAll(".nav-link").forEach((link) => {
        link.addEventListener("click", () => setMobileOpen(false));
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileNav && mobileNav.classList.contains("is-open")) {
        setMobileOpen(false);
        if (openBtn) openBtn.focus();
      }
    });

    function updateFloatingNavVisibility() {
      if (!heroSection) return;
      const rect = heroSection.getBoundingClientRect();
      const pastHero = rect.bottom <= 96;
      if (desktopNav) desktopNav.classList.toggle("is-revealed", pastHero);
      if (mobileNav) {
        mobileNav.classList.toggle("is-revealed", pastHero);
        if (!pastHero && mobileNav.classList.contains("is-open")) {
          setMobileOpen(false);
        }
      }
    }

    updateFloatingNavVisibility();
    window.addEventListener("scroll", updateFloatingNavVisibility, { passive: true });
    window.addEventListener("resize", updateFloatingNavVisibility);

    const sectionIds = [
      "EssenceSection",
      "ProjectsSection",
      "ExperienceSection",
      "CertificationsSection",
      "ContactSection"
    ];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

    function setActiveNav(id) {
      allNavLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("data-section") === id);
      });
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible.length > 0) {
            setActiveNav(visible[0].target.id);
          }
        },
        {
          rootMargin: "-25% 0px -45% 0px",
          threshold: [0.08, 0.25, 0.5]
        }
      );

      sections.forEach((section) => observer.observe(section));
    }
  }

  function setupCustomCursor() {
    const cursor = document.getElementById("customCursor");
    const heroSection = document.getElementById("EssenceSection");
    if (!cursor) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = null;

    function tick() {
      curX += (mouseX - curX) * 0.22;
      curY += (mouseY - curY) * 0.22;
      cursor.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      if (Math.abs(mouseX - curX) > 0.2 || Math.abs(mouseY - curY) > 0.2) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    document.addEventListener("mousemove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      const inHeroDesktop =
        heroSection &&
        window.innerWidth >= 1024 &&
        heroSection.contains(event.target);
      cursor.classList.toggle("is-visible", !inHeroDesktop);
      if (!rafId) rafId = requestAnimationFrame(tick);
    });

    document.addEventListener("mouseleave", () => {
      cursor.classList.remove("is-visible");
    });

    const interactiveSelector = "a, button, input, .project-card, .exp-row, .cert-card";
    document.addEventListener("mouseover", (event) => {
      if (event.target.closest(interactiveSelector)) {
        cursor.classList.add("is-expanded");
      }
    });

    document.addEventListener("mouseout", (event) => {
      if (event.target.closest(interactiveSelector)) {
        cursor.classList.remove("is-expanded");
      }
    });
  }

  renderDividerMarquees();
  renderProjectTabs();
  renderProjectsGrid();
  renderExperienceAndSkills();
  renderCertifications();
  renderContact();
  setupNavigation();
  setupCustomCursor();
})();
