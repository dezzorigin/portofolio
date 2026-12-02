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
    mailSmall:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><polyline points="3 7 12 13 21 7"></polyline></svg>',
    githubLarge:
      '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.58 2 12.26C2 16.8 4.87 20.65 8.84 22.01C9.34 22.1 9.52 21.79 9.52 21.52C9.52 21.28 9.51 20.47 9.51 19.62C7 20.09 6.35 18.99 6.15 18.42C6.04 18.13 5.55 17.24 5.12 17C4.77 16.81 4.27 16.34 5.11 16.33C5.9 16.32 6.47 17.07 6.66 17.38C7.57 18.94 9.02 18.5 9.6 18.23C9.69 17.56 9.95 17.11 10.24 16.85C8.02 16.59 5.7 15.72 5.7 11.81C5.7 10.7 6.09 9.78 6.73 9.07C6.63 8.81 6.28 7.76 6.83 6.34C6.83 6.34 7.67 6.07 9.58 7.39C10.38 7.16 11.23 7.05 12.08 7.05C12.93 7.05 13.78 7.16 14.58 7.39C16.49 6.06 17.33 6.34 17.33 6.34C17.88 7.76 17.53 8.81 17.43 9.07C18.07 9.78 18.46 10.69 18.46 11.81C18.46 15.73 16.13 16.59 13.91 16.85C14.28 17.17 14.6 17.79 14.6 18.75C14.6 20.13 14.59 21.24 14.59 21.52C14.59 21.79 14.77 22.11 15.28 22.01C19.24 20.65 22.1 16.8 22.1 12.26C22.1 6.58 17.52 2 12 2Z"/></svg>',
    linkedinLarge:
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M8.34 17.34V10.17H5.95V17.34H8.34M7.15 9.19A1.39 1.39 0 0 0 8.54 7.8A1.39 1.39 0 0 0 7.15 6.41A1.39 1.39 0 0 0 5.76 7.8A1.39 1.39 0 0 0 7.15 9.19M18.05 17.34V13.4C18.05 11.29 16.92 10.31 15.42 10.31C14.21 10.31 13.67 10.97 13.37 11.44V10.17H10.99C11.02 10.84 10.99 17.34 10.99 17.34H13.37V13.33C13.37 13.11 13.39 12.9 13.45 12.75C13.62 12.32 14.01 11.88 14.66 11.88C15.51 11.88 15.85 12.53 15.85 13.48V17.34H18.05Z"/></svg>',
    pause:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1"></rect><rect x="13.5" y="4" width="4.5" height="16" rx="1"></rect></svg>',
    play:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>'
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderProfile() {
    const p = data.profile;
    document.getElementById("heroGreeting").textContent = p.greeting;
    document.getElementById("statusRibbon").querySelector("span").textContent = p.statusRibbon;
    document.getElementById("heroBio").textContent = p.bio;
    document.getElementById("heroLinkedinBtn").href = p.linkedin;
    document.getElementById("identityLocation").textContent = p.location;
    document.getElementById("identityName").textContent = p.name.toUpperCase();
    document.getElementById("identityRole").textContent = p.roleTagline;
    document.getElementById("identityFocus").textContent = p.identityFocus;

    const rolesEl = document.getElementById("identityRoles");
    rolesEl.innerHTML = p.identityRoles
      .map((role) => `<span class="identity-role-pill">${escapeHtml(role)}</span>`)
      .join("");
  }

  function buildHeroMarqueeGroup(isClone) {
    const p = data.profile;
    const previewProjects = data.projects.filter((item) => !item.images[0].isLogo).slice(0, 2);
    const circleId = isClone ? "ctaCirclePathClone" : "ctaCirclePathMain";

    const thumbsHtml = previewProjects
      .map(
        (proj) =>
          `<img class="mq-thumb" src="${escapeHtml(proj.images[0].src)}" alt="${escapeHtml(proj.images[0].alt)}" loading="lazy" />`
      )
      .join("");

    const expAvatarsHtml = data.marqueeExperiences
      .map((exp) => {
        if (exp.logo) {
          return `<span class="mq-exp-avatar" title="${escapeHtml(exp.name)}"><img src="${escapeHtml(exp.logo)}" alt="${escapeHtml(exp.name)}" loading="lazy" /></span>`;
        }
        return `<span class="mq-exp-avatar" title="${escapeHtml(exp.name)}">${escapeHtml(exp.monogram)}</span>`;
      })
      .join("");

    return `
      <div class="marquee-group"${isClone ? ' aria-hidden="true"' : ""}>
        <div class="mq-stack-cards">
          <div class="mq-pill-card">
            <span class="mq-pill-title">${escapeHtml(p.org.name)}</span>
            <span class="mq-pill-sub">${escapeHtml(p.org.role)}</span>
          </div>
          <div class="mq-pill-card mq-pill-card--offset">
            <span class="mq-pill-title">${escapeHtml(p.university.name)}</span>
            <span class="mq-pill-sub">${escapeHtml(p.university.major)} · ${escapeHtml(p.university.city)}</span>
          </div>
        </div>

        <a class="mq-projects-card" href="#ProjectsSection"${isClone ? ' tabindex="-1"' : ""}>
          <div class="mq-thumbs">${thumbsHtml}</div>
          <div class="mq-projects-meta">
            <span class="mq-projects-title">Projects</span>
            <span class="mq-projects-link">Learn More</span>
          </div>
          <span class="mq-arrow-circle">${ICONS.arrowUpRight}</span>
        </a>

        <a class="mq-exp-block" href="#ExperienceSection"${isClone ? ' tabindex="-1"' : ""}>
          <span class="mq-exp-label">Work Experiences</span>
          <div class="mq-exp-avatars">${expAvatarsHtml}</div>
        </a>

        <a class="mq-cta-badge" href="#ContactSection" aria-label="Contact Nabil"${isClone ? ' tabindex="-1"' : ""}>
          <svg class="mq-cta-ring" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <path id="${circleId}" d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
            </defs>
            <text>
              <textPath href="#${circleId}">LET'S BUILD SOMETHING AMAZING! · </textPath>
            </text>
          </svg>
          <span class="mq-cta-center">${ICONS.mailSmall}</span>
        </a>
      </div>
    `;
  }

  function renderHeroMarquee() {
    const track = document.getElementById("heroMarqueeTrack");
    track.innerHTML = buildHeroMarqueeGroup(false) + buildHeroMarqueeGroup(true);

    const marquee = document.getElementById("heroMarquee");
    const toggleBtn = document.getElementById("marqueeToggle");
    const toggleIcon = document.getElementById("marqueeToggleIcon");
    const toggleText = document.getElementById("marqueeToggleText");

    toggleBtn.addEventListener("click", () => {
      const paused = marquee.classList.toggle("is-paused");
      toggleBtn.setAttribute("aria-pressed", String(paused));
      toggleBtn.setAttribute("aria-label", paused ? "Play hero marquee" : "Pause hero marquee");
      toggleIcon.innerHTML = paused ? ICONS.play : ICONS.pause;
      toggleText.textContent = paused ? "Play" : "Pause";
    });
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
        const img = proj.images[0];
        const statusClass = proj.status === "LIVE" ? "status-pill--live" : "status-pill--opensource";
        const mediaHtml = img.isLogo
          ? `<div class="project-media project-media--logo">
               <div class="project-logo-pedestal">
                 <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy" />
               </div>
               ${proj.badge ? `<span class="project-badge">${escapeHtml(proj.badge)}</span>` : ""}
             </div>`
          : `<div class="project-media project-media--screenshot">
               <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy" />
               ${proj.badge ? `<span class="project-badge">${escapeHtml(proj.badge)}</span>` : ""}
             </div>`;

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
                <h4 class="project-title">${escapeHtml(proj.title)}</h4>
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
      .map((exp) => {
        const avatarContent = exp.logo
          ? `<img src="${escapeHtml(exp.logo)}" alt="${escapeHtml(exp.org)} logo" loading="lazy" />`
          : escapeHtml(exp.monogram);
        const periodLine = exp.location ? `${exp.period} · ${exp.location}` : exp.period;
        const linkHtml = exp.url
          ? `<a class="exp-link" href="${escapeHtml(exp.url)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(exp.url.replace(/^https?:\/\//, ""))}</span>${ICONS.arrowUpRight}</a>`
          : "";

        return `
          <article class="exp-card">
            <div class="exp-card-head">
              <div class="exp-avatar">${avatarContent}</div>
              <div class="exp-meta">
                <h4 class="exp-role">${escapeHtml(exp.role)}</h4>
                <div class="exp-org-row">
                  <span class="exp-org-pill">${escapeHtml(exp.org)}</span>
                  <span class="exp-period">${escapeHtml(periodLine)}</span>
                </div>
              </div>
            </div>
            <p class="exp-summary">${escapeHtml(exp.summary)}</p>
            ${linkHtml}
          </article>
        `;
      })
      .join("");

    const skillsPanel = document.getElementById("experienceSkillsPanel");
    skillsPanel.innerHTML = data.skillGroups
      .map(
        (group) => `
          <article class="skill-card">
            <div class="skill-card-head">
              <h4 class="skill-card-title">${escapeHtml(group.title)}</h4>
              <span class="skill-count">${group.skills.length}</span>
            </div>
            <div class="tech-pills">
              ${group.skills.map((skill) => `<span class="tech-pill">${escapeHtml(skill)}</span>`).join("")}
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
    copyBtn.setAttribute("data-email", email);
    copyLabel.textContent = `Copy ${email}`;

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
          copyLabel.textContent = `Copy ${email}`;
        }, 2000);
      } catch (_) {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  function setupNavigation() {
    const mobileNav = document.getElementById("mobileNav");
    const openBtn = document.getElementById("mobileNavToggle");
    const closeBtn = document.getElementById("mobileNavClose");
    const allNavLinks = document.querySelectorAll(".nav-link");

    function setMobileOpen(open) {
      mobileNav.classList.toggle("is-open", open);
      openBtn.setAttribute("aria-expanded", String(open));
    }

    openBtn.addEventListener("click", () => setMobileOpen(true));
    closeBtn.addEventListener("click", () => setMobileOpen(false));

    mobileNav.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => setMobileOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileNav.classList.contains("is-open")) {
        setMobileOpen(false);
        openBtn.focus();
      }
    });

    const sectionIds = ["EssenceSection", "ProjectsSection", "ExperienceSection", "ContactSection"];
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
          threshold: [0.1, 0.35, 0.6]
        }
      );

      sections.forEach((section) => observer.observe(section));
    }
  }

  renderProfile();
  renderHeroMarquee();
  renderDividerMarquees();
  renderProjectTabs();
  renderProjectsGrid();
  renderExperienceAndSkills();
  renderContact();
  setupNavigation();
})();
