window.PORTFOLIO_DATA = {
  profile: {
    name: "Nabil Aulia Dika",
    greeting: "HOLA, I'M NABIL 👋🏼",
    roleTagline: "Software Engineer & Founder",
    statusRibbon: "OPEN TO WORK",
    bio: "I'm a software engineer and founder. I built Regesit, an event registration platform with QR check-in, and SiBERSIH, an on-demand cleaning service in Banda Aceh. I work as a Software Engineer at Alignerr and lead marketing at MyAgents, an AI agent that writes and sends job applications. My focus is cybersecurity and applied AI.",
    email: "nblauliadka@gmail.com",
    github: "https://github.com/dezzorigin",
    linkedin: "https://www.linkedin.com/in/nabilauliadika/",
    location: "Banda Aceh, Indonesia",
    university: {
      name: "Syiah Kuala University",
      major: "Computer Science",
      city: "Banda Aceh"
    },
    org: {
      name: "BEM FMIPA USK",
      role: "External Relations Staff"
    },
    identityRoles: ["Alignerr", "Regesit", "SiBERSIH", "MyAgents"],
    identityFocus: "Cybersecurity · Applied AI · USK"
  },

  projectCategories: [
    {
      id: "all",
      title: "All Projects",
      description: "Every venture, product, and open-source tool shipped so far."
    },
    {
      id: "ventures",
      title: "Ventures & Products",
      description: "Founded startups and commercial platforms built for real users."
    },
    {
      id: "opensource",
      title: "Open Source & Tools",
      description: "Browser-native utilities and geospatial apps built in public."
    }
  ],

  projects: [
    {
      id: "rapihword",
      category: "opensource",
      title: "rapihword",
      status: "OPEN SOURCE",
      badge: "BROWSER-NATIVE DOCX",
      description: "Rapikan format makalah & skripsi DOCX otomatis, langsung di browser.",
      images: [
        {
          src: "https://raw.githubusercontent.com/dezzorigin/rapihword/main/docs/screenshots/landing-desktop.png",
          alt: "rapihword desktop landing page"
        }
      ],
      stack: ["TypeScript", "DOCX", "Web App"],
      github: "https://github.com/dezzorigin/rapihword"
    },
    {
      id: "lokakos",
      category: "opensource",
      title: "lokakos",
      status: "OPEN SOURCE",
      badge: "208 VERIFIED KOS",
      description: "Cari kos di Banda Aceh & Aceh Besar lewat peta, 208 kos nyata.",
      images: [
        {
          src: "https://raw.githubusercontent.com/dezzorigin/lokakos/main/docs/screenshots/02-peta-desktop.png",
          alt: "lokakos interactive map of Banda Aceh"
        }
      ],
      stack: ["Next.js", "Interactive Map", "Banda Aceh"],
      github: "https://github.com/dezzorigin/lokakos"
    },
    {
      id: "regesit",
      category: "ventures",
      title: "Regesit",
      status: "LIVE",
      badge: "CO-FOUNDER & CEO",
      description: "Event registration platform with QR check-in.",
      images: [
        {
          src: "assets/logos/regesit.png",
          alt: "Regesit logo",
          isLogo: true
        }
      ],
      stack: ["Event Tech", "QR Check-in", "SaaS"],
      live: "https://regesit.com"
    },
    {
      id: "sibersih",
      category: "ventures",
      title: "SiBERSIH",
      status: "LIVE",
      badge: "FOUNDER & CEO",
      description: "On-demand cleaning service in Banda Aceh.",
      images: [
        {
          src: "assets/logos/sibersih.png",
          alt: "SiBERSIH logo",
          isLogo: true
        }
      ],
      stack: ["On-Demand", "Operations", "Banda Aceh"],
      live: "https://sibersih.net"
    },
    {
      id: "myagents",
      category: "ventures",
      title: "MyAgents",
      status: "LIVE",
      badge: "CMO · AI AGENT",
      description: "AI agent that writes and sends job applications.",
      images: [
        {
          src: "assets/logos/myagents.png",
          alt: "MyAgents logo",
          isLogo: true
        }
      ],
      stack: ["AI Agents", "LLM", "Automation"],
      live: "https://myagents.ai.id"
    },
    {
      id: "talbiya",
      category: "ventures",
      title: "Talbiya",
      status: "LIVE",
      badge: "TRAVEL TECH",
      description: "Umrah guide app for travel agencies.",
      images: [
        {
          src: "assets/logos/talbiya.png",
          alt: "Talbiya logo",
          isLogo: true
        }
      ],
      stack: ["Mobile", "Umrah Guide", "B2B"],
      live: "https://talbiya.id"
    }
  ],

  marqueeExperiences: [
    { name: "Regesit", logo: "assets/logos/regesit.png", monogram: "RG" },
    { name: "SiBERSIH", logo: "assets/logos/sibersih.png", monogram: "SB" },
    { name: "MyAgents", logo: "assets/logos/myagents.png", monogram: "MA" },
    { name: "Talbiya", logo: "assets/logos/talbiya.png", monogram: "TB" },
    { name: "Alignerr", monogram: "AL" },
    { name: "Outlier AI", monogram: "OA" }
  ],

  experiences: [
    {
      id: "alignerr",
      role: "Software Engineer",
      org: "Alignerr",
      period: "Jun 2026 — Present",
      location: "Remote",
      summary: "Remote software engineering at Alignerr (San Francisco, California, United States).",
      monogram: "AL"
    },
    {
      id: "regesit",
      role: "Co-Founder and CEO",
      org: "Regesit",
      period: "Jun 2026 — Present",
      summary: "Event registration platform with QR check-in.",
      url: "https://regesit.com",
      logo: "assets/logos/regesit.png",
      monogram: "RG"
    },
    {
      id: "sibersih",
      role: "Founder and CEO",
      org: "SiBERSIH",
      period: "Aug 2026 — Present",
      location: "Banda Aceh",
      summary: "On-demand cleaning service in Banda Aceh.",
      url: "https://sibersih.net",
      logo: "assets/logos/sibersih.png",
      monogram: "SB"
    },
    {
      id: "myagents",
      role: "Chief Marketing Officer",
      org: "MyAgents",
      period: "Nov 2026 — Present",
      summary: "AI agent that writes and sends job applications.",
      url: "https://myagents.ai.id",
      logo: "assets/logos/myagents.png",
      monogram: "MA"
    },
    {
      id: "bem-fmipa-usk",
      role: "External Relations Staff",
      org: "BEM FMIPA USK",
      period: "Apr 2026 — Present",
      location: "Banda Aceh",
      summary: "Student executive board, Faculty of Mathematics and Natural Sciences, Universitas Syiah Kuala.",
      monogram: "BM"
    },
    {
      id: "infest",
      role: "Hackathon Committee",
      org: "INFEST",
      period: "May 2026 — Nov 2026",
      summary: "Organizing committee for the informatics festival and hackathon.",
      monogram: "IN"
    },
    {
      id: "outlier-ai",
      role: "Quality Evaluator",
      org: "Outlier AI",
      period: "Jun 2026 — Aug 2026",
      location: "Remote",
      summary: "Evaluated AI model outputs for quality and correctness.",
      monogram: "OA"
    }
  ],

  skillGroups: [
    {
      id: "development",
      title: "Development",
      skills: [
        "Rust",
        "Python",
        "TypeScript",
        "JavaScript",
        "React.js",
        "Next.js",
        "Flutter",
        "Java",
        "Go",
        "SQL",
        "Node.js",
        "REST APIs"
      ]
    },
    {
      id: "ai-agents",
      title: "AI & Agents",
      skills: [
        "AI Agents",
        "Agentic AI",
        "Multi-Agent Systems",
        "Large Language Models (LLM)",
        "Prompt Engineering",
        "Generative AI",
        "Machine Learning",
        "Chatbot Development",
        "Workflow Automation"
      ]
    },
    {
      id: "data",
      title: "Data",
      skills: ["Data Analytics", "Neo4j", "MongoDB", "Supabase"]
    },
    {
      id: "infra-devops",
      title: "Infra & DevOps",
      skills: ["Cloudflare", "Docker", "Linux", "Kubernetes", "DevOps"]
    },
    {
      id: "security",
      title: "Security",
      skills: [
        "Cybersecurity",
        "OSINT",
        "Threat Hunting",
        "Vulnerability Management",
        "Digital Forensics",
        "Penetration Testing"
      ]
    },
    {
      id: "product-business",
      title: "Product & Business",
      skills: ["Product Management", "Quality Assurance", "Digital Marketing"]
    }
  ],

  contacts: [
    {
      id: "email",
      label: "Email",
      href: "mailto:nblauliadka@gmail.com",
      display: "nblauliadka@gmail.com"
    },
    {
      id: "github",
      label: "GitHub",
      href: "https://github.com/dezzorigin",
      display: "github.com/dezzorigin"
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/nabilauliadika/",
      display: "linkedin.com/in/nabilauliadika"
    }
  ]
};
