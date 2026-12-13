export const NAV_LINKS = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "internships", label: "Internships" },
  { id: "certs", label: "Certs" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" }
];

export const SKILLS = [
  { 
    cat: "AI, Multimodal & ML", 
    items: ["OpenAI CLIP", "PyTorch", "Google Gemini API", "Hugging Face", "Scikit-Learn", "BFS / A* / Minimax"], 
    level: "Production",
    usage: "4+ AI/ML Apps",
    color: "#8b5cf6",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a5 5 0 0 1 5 5v2a5 5 0 0 1-5 5a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z"/>
        <path d="M12 14v6"/>
        <path d="M9 17h6"/>
        <path d="M6 8h12"/>
      </svg>
    )
  },
  { 
    cat: "Full-Stack Engineering", 
    items: ["React 19", "Next.js 16", "TypeScript", "FastAPI", "Node.js / Express", "Flask", "Python", "Vite"], 
    level: "Core Stack",
    usage: "6 Projects",
    color: "#3b82f6",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="12" x="3" y="4" rx="2" ry="2"/>
        <line x1="2" x2="22" y1="20" y2="20"/>
        <line x1="12" x2="12" y1="16" y2="20"/>
      </svg>
    )
  },
  { 
    cat: "Backend, Data & Realtime", 
    items: ["PostgreSQL", "Supabase & RLS", "SQLAlchemy", "Celery & Redis", "WebSockets", "REST APIs", "Pandas / EDA"], 
    level: "Production",
    usage: "5+ Backends",
    color: "#0ea5e9",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3"/>
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
        <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>
      </svg>
    )
  },
  { 
    cat: "Cybersecurity & Auth", 
    items: ["CLLMSP", "JWT & Google OAuth", "OWASP", "Rate Limiting", "MIME / PIL Safety", "Linux"], 
    level: "Certified",
    usage: "2nd @ Hackathon",
    color: "#ef4444",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    )
  },
  { 
    cat: "Cloud, DevOps & Testing", 
    items: ["Docker & Compose", "GitHub Actions CI", "Pytest (62+)", "Vercel", "Nginx", "Git"], 
    level: "Production",
    usage: "CI/CD Ready",
    color: "#10b981",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.5 19A3.5 3.5 0 0 0 21 15.5c0-2.79-2.54-4.5-5-4.5-.42-1.01-1.04-1.88-1.8-2.58A5.99 5.99 0 0 0 6 12c0 .34.03.67.09 1-.9.64-1.59 1.58-1.93 2.66A3.5 3.5 0 0 0 7.5 19h10z"/>
      </svg>
    )
  },
  { 
    cat: "UI/UX, Maps & 3D", 
    items: ["Tailwind CSS v4", "shadcn/ui", "Framer Motion", "Leaflet & OSM", "3D Canvas", "Web Speech API", "PWA"], 
    level: "Core Stack",
    usage: "6 Projects",
    color: "#ec4899",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"/>
        <path d="M12 8A4 4 0 1 0 12 16A4 4 0 1 0 12 8Z"/>
      </svg>
    )
  }
];

export const PROJECTS = [
  {
    title: "UDANPATH",
    subtitle: "AI Career Counselor & Exam Navigator",
    category: "AI / ML",
    impact: "50+ Exams · 1-Click Guest Demo · Gemini AI",
    desc: "Personalized AI career counselor and exam eligibility navigator for Indian aspirants. Features a multi-dimensional 0–100% eligibility engine, 50+ national/state exams, Student DNA & ATS scanner, Gemini AI guide, RBAC portals, and 1-click Guest Demo.",
    tech: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "Supabase", "PostgreSQL", "Google Gemini AI", "Framer Motion", "PWA"],
    color: "#f97316",
    glow: "#f59e0b",
    badge: "AI EDTECH PLATFORM",
    portalTrigger: "details",
    details: {
      headline: "UDANPATH (उड़ान पथ) — AI Career Counselor & Exam Navigator",
      summary: "Bridging the ambition gap for millions of Indian students navigating higher education, engineering, medical, civil services, banking, and government career pathways with an explainable 0–100% eligibility engine and 1-click Guest Demo.",
      kpis: [
        { value: "0–100%", label: "Explainable Eligibility Match Score" },
        { value: "50+ Exams", label: "National & State Competitive Catalog" },
        { value: "1-Click", label: "Instant Guest Demo (Preloaded Profile)" },
      ],
      features: [
        { title: "Eligibility Engine", desc: "Evaluates 10th/12th percentages, PCM/PCB/PCMB subjects, degree/CGPA, quotas (GEN/OBC/SC/ST/EWS), domicile, and age relaxations." },
        { title: "Student DNA & ATS Scanner", desc: "Interactive completeness ring, competency matrix, vertical academic roadmap, bio ATS scanner, and instant PDF print export." },
        { title: "Gemini AI Career Guide", desc: "24/7 AI counselor with phase-by-phase roadmaps, recommended books, and deadline/admit card notifications." },
        { title: "Role-Based Portals (RBAC)", desc: "Dedicated Student (/student), Exam Coordinator (/exam-coordinator), and Administrator (/admin) workspaces." },
      ],
      highlights: [
        "Offline master dataset fallback activates automatically when no remote Supabase DB is configured.",
        "Preloaded 1-Click Guest Demo with B.Tech CSE (8.75 CGPA) matching GATE CS, UPSC CSE, and SSC CGL.",
        "PWA-ready with Apple Touch Icons, Web App Manifest, and Vercel Global Edge CDN caching.",
      ],
      architecture: [
        { layer: "Framework & UI", tech: "Next.js 16 (App Router + Turbopack), React 19, Tailwind CSS v4, Framer Motion, Lucide React" },
        { layer: "Backend & AI", tech: "Supabase (PostgreSQL, Row-Level Security, Auth) + Google Gemini API (@google/generative-ai)" },
        { layer: "Edge & PWA", tech: "Vercel Global Edge Network (RFC 9213 CDN-Cache-Control), Web App Manifest, Offline Fallback" },
      ],
      accounts: [
        { role: "Guest Demo", creds: "1-Click (No Password)", access: "Full student portal, GATE/UPSC matches, bookmarks, ATS scanner" },
        { role: "Student", creds: "student@udanpath.in / Student@123", access: "Complete student portal, personal onboarding & profile" },
        { role: "Coordinator", creds: "coordinator@udanpath.in / Coord@123", access: "Exam Catalog management, deadline editor, eligibility rules" },
        { role: "Administrator", creds: "admin@udanpath.in / Admin@123", access: "Master database, user roles, system metrics" },
      ],
    },
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
        <path d="M6 12v5c3 3 9 3 12 0v-5"/>
      </svg>
    ),
    demoLink: "https://udanpath.vercel.app/",
    githubLink: "https://github.com/gauswamiashih/UDANPATH",
  },
  {
    title: "FindIt AI",
    subtitle: "Smart Multimodal Lost & Found Platform",
    category: "AI / ML",
    impact: "62/62 Pytest · CLIP ViT-B/32 · Haversine",
    desc: "An intelligent full-stack Lost & Found platform connecting owners and finders using OpenAI CLIP ViT-B/32 multimodal embeddings, Haversine geolocation search, Celery/Redis async matching, QR item tags, and real-time WebSocket chat.",
    tech: ["React 19", "FastAPI", "PyTorch CLIP", "PostgreSQL", "Supabase Auth", "Celery", "Redis", "WebSockets", "Leaflet", "Docker"],
    color: "#06b6d4",
    glow: "#10b981",
    badge: "AI & VISION PLATFORM",
    portalTrigger: "findit",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.3-4.3"/>
        <path d="M11 8v6"/>
        <path d="M8 11h6"/>
      </svg>
    ),
    demoLink: "https://find-it-ai-liard.vercel.app/",
    githubLink: "https://github.com/gauswamiashih?tab=repositories&q=FindIt",
  },
  {
    title: "NagrikSetu",
    subtitle: "Smart Civic Management Platform",
    category: "Full-Stack",
    impact: "Live Civic SaaS · Leaflet Geolocation",
    desc: "A full-stack civic SaaS platform for complaint reporting and tracking. Key capabilities include complaint reporting/tracking, role-based dashboards, real-time updates, geolocation tracking, notifications, analytics, and secure data handling.",
    tech: ["HTML", "React", "Vite", "TypeScript", "Tailwind CSS", "shadcn/ui", "React Router", "Supabase", "PostgreSQL", "OpenStreetMap", "Leaflet", "Geolocation", "REST APIs"],
    color: "#3b82f6",
    glow: "#1d4ed8",
    portalTrigger: "details",
    details: {
      headline: "NagrikSetu — Smart Civic Management SaaS Platform",
      summary: "A full-stack civic SaaS platform built for streamlined citizen complaint reporting, real-time status tracking, interactive geolocation mapping, and role-based municipal dashboards.",
      kpis: [
        { value: "Real-Time", label: "Complaint Lifecycle & Notifications" },
        { value: "Leaflet + OSM", label: "Interactive Civic Geolocation Pinning" },
        { value: "RBAC", label: "Citizen & Authority Dashboards" },
      ],
      features: [
        { title: "Complaint Reporting & Tracking", desc: "Citizens submit geo-tagged civic issues with real-time status updates from submission to resolution." },
        { title: "Geolocation & Map View", desc: "OpenStreetMap and Leaflet integration pinpoints exact complaint coordinates across city zones." },
        { title: "Role-Based Dashboards", desc: "Separate views for citizens and municipal administrators with analytics and priority filtering." },
      ],
      highlights: [
        "Secure Supabase PostgreSQL storage with REST APIs and role-based access control.",
        "Responsive modern UI crafted with React, TypeScript, Tailwind CSS, and shadcn/ui.",
        "Live production deployment on Vercel at nagriksetu-main.vercel.app.",
      ],
      architecture: [
        { layer: "Frontend", tech: "React, Vite, TypeScript, Tailwind CSS, shadcn/ui, React Router" },
        { layer: "Maps & Geo", tech: "OpenStreetMap, Leaflet, Browser Geolocation API" },
        { layer: "Backend & DB", tech: "Supabase, PostgreSQL, REST APIs, Vercel Deployment" },
      ],
    },
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
        <polyline points="3.29 7 12 12 20.71 7"/>
        <line x1="12" x2="12" y1="22" y2="12"/>
      </svg>
    ),
    demoLink: "https://nagriksetu-main.vercel.app/",
    githubLink: "https://github.com/gauswamiashih?tab=repositories&q=Nagrik",
  },
  {
    title: "ZENiX AI",
    subtitle: "AI-Powered Voice & 3D Assistant",
    category: "AI / ML",
    impact: "3D Voice Orb · Sentiment AI · OS Control",
    desc: "An intelligent multi-platform assistant integrating a 3D Siri + Alexa hybrid visual orb, speech sentiment recognition, OS task automation, and live interactive voice playground.",
    tech: ["React", "Python", "Flask", "FastAPI", "3D Canvas", "Web Speech API", "PyAutoGUI", "Hugging Face"],
    color: "#a855f7",
    glow: "#ec4899",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
        <line x1="12" x2="12" y1="19" y2="22"/>
      </svg>
    ),
    demoLink: "zenix-trigger",
    githubLink: "https://github.com/gauswamiashih?tab=repositories&q=ZENiX",
  },
  {
    title: "Brotherhood Clothing",
    subtitle: "Luxury Multi-Vendor Fashion Marketplace",
    category: "Full-Stack",
    impact: "Multi-Vendor · Google OAuth · Admin Portal",
    desc: "A full-stack luxury fashion marketplace connecting premium boutiques across Palanpur, featuring vendor registration, Google OAuth authentication, admin approval, shop profiles, follow system, analytics, and secure REST APIs.",
    tech: ["React.js", "TypeScript", "Tailwind CSS", "Node.js", "Express.js", "Supabase", "PostgreSQL", "JWT", "Google OAuth", "Vercel"],
    color: "#D4AF37",
    glow: "#8B5CF6",
    portalTrigger: "details",
    details: {
      headline: "Brotherhood Clothing — Luxury Multi-Vendor Fashion Marketplace",
      summary: "A full-stack luxury fashion marketplace connecting curated boutiques across Palanpur with multi-vendor onboarding, admin approval workflows, shop profiles, follow systems, and vendor analytics.",
      kpis: [
        { value: "Multi-Vendor", label: "Curated Boutique Storefronts" },
        { value: "Google OAuth", label: "JWT & Secure Auth Flow" },
        { value: "Admin Portal", label: "Vendor Approval & Analytics" },
      ],
      features: [
        { title: "Vendor Registration & Approval", desc: "Boutiques apply to join the marketplace and are verified through an admin approval pipeline." },
        { title: "Shop Profiles & Follow System", desc: "Customers browse luxury collections, follow favorite boutiques, and explore curated apparel." },
        { title: "Vendor Analytics", desc: "Real-time store metrics and inventory insights backed by secure Express.js REST APIs." },
      ],
      highlights: [
        "JWT and Google OAuth authentication protecting vendor and admin endpoints.",
        "Full-stack Node.js + Express.js backend paired with Supabase PostgreSQL.",
        "Deployed live at brotherhood-ebon-omega.vercel.app.",
      ],
      architecture: [
        { layer: "Frontend", tech: "React.js, TypeScript, Tailwind CSS, Vercel" },
        { layer: "Backend API", tech: "Node.js, Express.js, REST APIs, JWT Authentication" },
        { layer: "Database & Auth", tech: "Supabase, PostgreSQL, Google OAuth" },
      ],
    },
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
        <line x1="3" x2="21" y1="6" y2="6"/>
        <path d="M16 10a4 4 0 0 1-8 0"/>
      </svg>
    ),
    demoLink: "https://brotherhood-ebon-omega.vercel.app/",
    githubLink: "https://github.com/gauswamiashih?tab=repositories&q=Brotherhood",
  },
  {
    title: "Planto.",
    subtitle: "Premium Plant E-Commerce Storefront",
    category: "UI / 3D",
    impact: "Glassmorphic UI · Canvas Leaf Particles",
    desc: "A stunning e-commerce landing page featuring forest-green aesthetics, glassmorphic card overlays, active review banners, and an interactive plant carousel widget.",
    tech: ["React", "Vite", "CSS Glassmorphism", "Micro-Interactions", "Canvas Leaf Particles"],
    color: "#abd667",
    glow: "#0e3c23",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8z"/>
        <path d="M12 6c-3.3 0-6 2.7-6 6s2.7 6 6 6 6-2.7 6-6-2.7-6-6-6zm0 10c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z"/>
      </svg>
    ),
    demoLink: "planto-trigger",
    githubLink: "https://github.com/gauswamiashih?tab=repositories&q=Planto",
  },
];

export const INTERNSHIPS = [
  {
    company: "Pynexia Tech Cohort",
    role: "AI & Machine Learning Intern",
    status: "In Progress",
    phase: "Phase 1 · Active",
    desc: "Hands-on AI & Machine Learning internship focused on Classical AI Foundations, State-Space Search (BFS, A*), Rule-Based Systems, and Minimax Game AI in Python.",
    milestones: [
      { label: "Classical AI & State-Space Search (BFS, A*)", state: "done" },
      { label: "Rule-Based Systems & Minimax Game AI", state: "active" },
      { label: "Applied ML & Model Evaluation Modules", state: "pending" }
    ],
    tech: ["Python", "BFS / A* Search", "Minimax AI", "Rule-Based Systems"],
    repo: "https://github.com/gauswamiashih/Pynexia",
    color: "#3b82f6"
  },
  {
    company: "SWYNEX",
    role: "Data Science & ML Pipeline Intern",
    status: "In Progress",
    phase: "Phase 1 · Active",
    desc: "End-to-end exploratory data analysis (EDA), data cleaning, feature engineering, and a leak-free scikit-learn preprocessing pipeline on the Telco Customer Churn dataset.",
    milestones: [
      { label: "Exploratory Data Analysis & Data Cleaning", state: "done" },
      { label: "Feature Engineering & Leak-Free Scikit-Learn Pipeline", state: "active" },
      { label: "Predictive Modeling & Deployment", state: "pending" }
    ],
    tech: ["Jupyter Notebook", "Python", "Scikit-Learn", "EDA & Preprocessing"],
    repo: "https://github.com/gauswamiashih/SWYNEX-Dataset-Exploration-Preprocessing",
    color: "#f97316"
  }
];

export const CERTS = [
  { title: "Certified LLM Security Professional (CLLMSP)", org: "Red Team Leaders (June 22, 2026)", icon: "🛡️", color: "#ef4444", link: "https://drive.google.com/file/d/1xlaFwDrUHWNfEhDnaNQ2lMFtffuzlwqN/view?usp=drive_link" },
  { title: "Gen AI on AWS", org: "AWS Student Builder Groups, Ganpat University", icon: "✦", color: "#f97316", link: "https://drive.google.com/file/d/13Lih68iN1IrwwpOMOXkhl_mOPLQIyujH/view?usp=drivesdk" },
  { title: "2nd Position — Cyber Hackathon", org: "UVPCE / Ganpat University TechVerse 2026", icon: "🏆", color: "#3b82f6", link: "https://drive.google.com/file/d/1sTe9kr1RO046HAJnqFF-FnhG_K97x19-/view?usp=drivesdk" },
  { title: "AI Impact Summit 2026", org: "Mission Upskill India Participant", icon: "◉", color: "#10b981", link: "https://drive.google.com/file/d/14gIowMQdKeXcMKMljfoe9sNn6f1qBaxv/view?usp=drivesdk" },
  { title: "Startovate Participation Certificate", org: "IEEE Gujarat Section & IEEE India Council", icon: "◈", color: "#8b5cf6", link: "https://drive.google.com/file/d/1YRJUp4aPU83S1cAIQX-DM_12HrXDndGe/view?usp=drivesdk" }
];
