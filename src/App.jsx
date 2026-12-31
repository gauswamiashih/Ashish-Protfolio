import { useState, useEffect, useRef, useCallback, lazy, Suspense } from "react";
import "./App.css";

const StudioMode = lazy(() => import("./modes/StudioMode.jsx"));
const PlantoPortal = lazy(() => import("./portals/Planto.jsx"));
const ZenixPortal = lazy(() => import("./portals/Zenix.jsx"));
const CaseStudyDrawer = lazy(() => import("./components/CaseStudyDrawer.jsx"));
const AskAshishDrawer = lazy(() => import("./components/AskAshishDrawer.jsx"));
const RoleFitModal = lazy(() => import("./components/RoleFitModal.jsx"));
const StarfieldBackground = lazy(() => import("./components/StarfieldBackground.jsx"));
import { submitContactMessage } from "./services/contactService.js";
import {
  PROFILE,
  NAV_LINKS,
  PROOF_STRIP,
  SKILL_GROUPS,
  PROJECT_FILTERS,
  PROJECTS,
  HIGHLIGHTS,
  INTERNSHIPS,
  CERTIFICATIONS,
} from "./data/portfolioData.jsx";

function RevealBlock({ children, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal-block ${visible ? "is-visible" : ""} ${className}`}>
      {children}
    </div>
  );
}

export default function App() {
  const [layoutMode, setLayoutMode] = useState(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("portfolio-layout-mode") : null;
    return saved === "classic" || saved === "studio" ? saved : "studio";
  });
  const [themeMode, setThemeMode] = useState(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("portfolio-theme-mode") : null;
    return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
  });
  const [systemPrefersDark, setSystemPrefersDark] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : true
  );
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => setSystemPrefersDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const resolvedTheme = themeMode === "system" ? (systemPrefersDark ? "dark" : "light") : themeMode;

  useEffect(() => {
    localStorage.setItem("portfolio-layout-mode", layoutMode);
    document.documentElement.dataset.layout = layoutMode;
    document.documentElement.style.backgroundColor = "";
  }, [layoutMode]);

  useEffect(() => {
    localStorage.setItem("portfolio-theme-mode", themeMode);
    const activeTheme = layoutMode === "studio" ? "dark" : resolvedTheme;
    document.documentElement.dataset.theme = activeTheme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", layoutMode === "studio" ? "#0b0b0b" : activeTheme === "light" ? "#fafafa" : "#09090b");
    }
  }, [themeMode, resolvedTheme, layoutMode]);

  const switchLayoutMode = (nextMode) => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    setLayoutMode(nextMode);
  };

  useEffect(() => {
    const loader = document.getElementById("site-preloader");
    if (!loader) return;

    const bar = document.getElementById("site-preloader-bar");
    const pctEl = document.getElementById("site-preloader-pct");
    const statusEl = document.getElementById("site-preloader-status");
    const skipBtn = document.getElementById("site-preloader-skip");

    let dismissed = false;
    let rafId = 0;
    let lockTimer = 0;
    let removeTimer = 0;

    const finish = () => {
      if (dismissed) return;
      dismissed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(lockTimer);
      if (bar) bar.style.width = "100%";
      if (pctEl) pctEl.textContent = "100%";
      if (statusEl) statusEl.textContent = "SYSTEM READY";
      loader.classList.add("is-done");
      removeTimer = window.setTimeout(() => loader.remove(), 760);
    };

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      lockTimer = window.setTimeout(finish, 120);
      return () => {
        clearTimeout(lockTimer);
        clearTimeout(removeTimer);
      };
    }

    const onKey = (e) => {
      if (e.key === "Escape" || e.key === "Enter") finish();
    };
    skipBtn?.addEventListener("click", finish);
    window.addEventListener("keydown", onKey);

    const startTime = performance.now();
    const duration = 920;

    const tick = (now) => {
      if (dismissed) return;
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.round(12 + eased * 88);

      if (bar) bar.style.width = `${pct}%`;
      if (pctEl) pctEl.textContent = `${String(pct).padStart(2, "0")}%`;
      if (statusEl) {
        if (pct >= 88) statusEl.textContent = "SYSTEM READY";
        else if (pct >= 45) statusEl.textContent = "LOADING AI & PROJECTS";
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        lockTimer = window.setTimeout(finish, 150);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(lockTimer);
      clearTimeout(removeTimer);
      skipBtn?.removeEventListener("click", finish);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  const [activeProject, setActiveProject] = useState(null);
  const [activePortal, setActivePortal] = useState(() => {
    if (typeof window === "undefined") return null;
    const demo = new URLSearchParams(window.location.search).get("demo");
    return demo === "planto" || demo === "zenix" ? demo : null;
  });
  const [askOpen, setAskOpen] = useState(false);

  const openPortal = useCallback((portalId) => {
    if (portalId !== "planto" && portalId !== "zenix") return;
    setActiveProject(null);
    setActivePortal(portalId);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("demo", portalId);
      window.history.replaceState({}, "", url.toString());
    } catch {
      // Ignore URL update restriction
    }
  }, []);

  const closePortal = useCallback(() => {
    setActivePortal(null);
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("demo")) {
        url.searchParams.delete("demo");
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      }
    } catch {
      // Ignore URL update restriction
    }
  }, []);

  useEffect(() => {
    if (!activePortal) return;
    const onKey = (e) => {
      if (e.key === "Escape") closePortal();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activePortal, closePortal]);
  const [roleFitOpen, setRoleFitOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [copiedToast, setCopiedToast] = useState(false);
  const [showMessageForm, setShowMessageForm] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "", botField: "" });
  const [contactStatus, setContactStatus] = useState("idle");
  const [contactFeedback, setContactFeedback] = useState("");
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    const updateScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  const filteredProjects =
    activeFilter === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.categories.includes(activeFilter));

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      // Fallback if clipboard API is unavailable
    }
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2200);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (contactStatus === "submitting") return;
    setContactStatus("submitting");
    setContactFeedback("");

    try {
      const result = await submitContactMessage(contactForm);
      if (result.success) {
        setContactStatus("success");
        setContactFeedback(result.message || "Message received. I'll reply shortly.");
        setContactForm({ name: "", email: "", message: "", botField: "" });
      } else {
        setContactStatus("error");
        setContactFeedback(result.error || "Unable to send message. Please use Copy Email above.");
      }
    } catch {
      setContactStatus("error");
      setContactFeedback("Unable to send message. Please use Copy Email above.");
    }
  };

  return (
    <>
      {layoutMode === "studio" ? (
        <Suspense fallback={<div style={{ minHeight: "100vh", background: "#0b0b0b" }} aria-hidden="true" />}>
          <StudioMode
            onSelectProject={setActiveProject}
            onOpenPortal={openPortal}
            onOpenAsk={() => setAskOpen(true)}
            onOpenRoleFit={() => setRoleFitOpen(true)}
            onSwitchToClassic={() => switchLayoutMode("classic")}
          />
        </Suspense>
      ) : (
        <div className="portfolio-shell">
          {/* Theme-Aware Starfield Background */}
          <Suspense fallback={null}>
            <StarfieldBackground theme={resolvedTheme} />
          </Suspense>

      {/* Subtle Top Scroll Progress Bar */}
      <div className="reading-progress" style={{ width: `${scrollPct}%` }} aria-hidden="true" />

      {/* Sticky Top Header */}
      <header className="top-nav">
        <div className="container top-nav-inner">
          <a href="#top" className="brand-link" aria-label="Gauswami Ashish Home">
            <span className="brand-dot" aria-hidden="true" />
            <span>
              <span className="brand-name-first">Gauswami </span>Ashish
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <a key={link.id} href={`#${link.id}`} className="nav-item">
                {link.label}
              </a>
            ))}
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-resume-btn"
              aria-label="Download Resume"
            >
              Resume ↗
            </a>
          </nav>

          <div className="header-controls">
            <div className="theme-switcher" role="group" aria-label="Color theme mode">
              {[
                { id: "light", icon: "☀", label: "Light" },
                { id: "dark", icon: "☾", label: "Dark" },
                { id: "system", icon: "◐", label: "Auto" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`theme-opt-btn ${themeMode === opt.id ? "active" : ""}`}
                  onClick={() => setThemeMode(opt.id)}
                  aria-pressed={themeMode === opt.id}
                  aria-label={`Use ${opt.label} theme`}
                  title={`Theme: ${opt.label}`}
                >
                  <span aria-hidden="true">{opt.icon}</span>
                  <span className="theme-opt-label">{opt.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="nav-resume-btn mode-switch-btn"
              onClick={() => switchLayoutMode("studio")}
              aria-label="Switch to Editorial Studio layout mode"
              title="Switch to Editorial Studio"
            >
              <span aria-hidden="true">✦</span>
              <span>Studio</span>
            </button>

            <button
              type="button"
              className="nav-ai-btn"
              onClick={() => setAskOpen(true)}
              aria-label="Ask AI about Gauswami Ashish"
            >
              <span className="status-dot" aria-hidden="true" />
              <span>Ask AI</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* ABOVE-THE-FOLD HERO */}
        <section className="hero container" aria-labelledby="hero-name">
          <div className="hero-grid">
            <div>
              <div className="status-pill">
                <span className="status-dot" aria-hidden="true" />
                <span>{PROFILE.status}</span>
              </div>

              <h1 id="hero-name" className="hero-h1">
                {PROFILE.name}
                <span className="sr-only"> — AI/ML, Python, Cybersecurity &amp; Full-Stack Developer</span>
              </h1>

              <p className="hero-lead">{PROFILE.headline}</p>

              <div className="hero-ctas">
                <a href="#projects" className="btn-primary">
                  View Selected Work
                </a>
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  Download Resume ↗
                </a>
              </div>
            </div>

            <div className="hero-portrait-wrap">
              <div className="hero-portrait-frame">
                {!avatarError ? (
                  <picture>
                    <source srcSet="/avatar.avif" type="image/avif" />
                    <source srcSet="/avatar.webp" type="image/webp" />
                    <img
                      src="/avatar.jpg"
                      alt="Gauswami Ashish — AI/ML, Python, Cybersecurity and Full-Stack Developer portrait"
                      width="280"
                      height="350"
                      decoding="async"
                      fetchPriority="high"
                      onError={() => setAvatarError(true)}
                    />
                  </picture>
                ) : (
                  <div
                    role="img"
                    aria-label="Gauswami Ashish initials avatar"
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "48px",
                      fontWeight: 800,
                      color: "var(--accent)",
                      background: "var(--surface)",
                    }}
                  >
                    GA
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* PROOF STRIP / ABOUT HIGHLIGHTS */}
        <section id="about" className="proof-strip container" aria-labelledby="about-heading">
          <h2 id="about-heading" className="sr-only">
            About Gauswami Ashish — Key Credentials
          </h2>
          <div className="proof-grid">
            {PROOF_STRIP.map((item) => (
              <div key={item.label} className="proof-card">
                <div className="proof-val">{item.value}</div>
                <div className="proof-label">{item.label}</div>
                <div className="proof-detail">{item.detail}</div>
              </div>
            ))}
          </div>
        </section>

        {/* SELECTED WORK */}
        <section id="projects" className="section-block container" aria-labelledby="projects-heading">
          <div className="section-head">
            <div>
              <p className="section-eyebrow">Selected Work</p>
              <h2 id="projects-heading" className="section-heading">
                Production &amp; AI Projects
              </h2>
            </div>

            <div className="filter-tabs" role="tablist" aria-label="Filter projects by domain">
              {PROJECT_FILTERS.map((filter) => {
                const count =
                  filter === "All"
                    ? PROJECTS.length
                    : PROJECTS.filter((p) => p.categories.includes(filter)).length;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === filter}
                    className={`filter-tab ${activeFilter === filter ? "active" : ""}`}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <RevealBlock>
            <div className="projects-grid">
              {filteredProjects.map((project) => {
                const isPlaceholderGithub =
                  !project.githubUrl || project.githubUrl.startsWith("YOUR_");
                return (
                  <article
                    key={project.id}
                    className="project-card"
                    onClick={() => setActiveProject(project)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveProject(project);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Open case study for ${project.title}`}
                  >
                    <div className="project-card-top">
                      <span className="mono-badge">{project.badge}</span>
                      <span className="mono-badge">{project.categories[0]}</span>
                    </div>

                    {project.previewImage && (
                      <div className="project-card-preview">
                        <picture>
                          <source srcSet={project.previewImage.replace(/\.(webp|jpg|png)$/i, ".avif")} type="image/avif" />
                          <source srcSet={project.previewImage} type="image/webp" />
                          <img
                            src={project.previewImage.replace(/\.(webp|avif)$/i, ".jpg")}
                            alt={`${project.title} homepage interface preview`}
                            width="1200"
                            height="675"
                            loading="lazy"
                            decoding="async"
                          />
                        </picture>
                      </div>
                    )}

                    <h3 className="project-title">{project.title}</h3>
                    <p className="project-tagline">{project.tagline}</p>

                    <div className="tag-list">
                      {project.tech.slice(0, 5).map((t) => (
                        <span key={t} className="tech-tag">
                          {t}
                        </span>
                      ))}
                      {project.tech.length > 5 && (
                        <span className="tech-tag">+{project.tech.length - 5}</span>
                      )}
                    </div>

                    <div className="project-card-footer">
                      <button
                        type="button"
                        className="card-action-link card-case-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveProject(project);
                        }}
                      >
                        Case Study →
                      </button>

                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="card-action-link"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Open live demo for ${project.title}`}
                          >
                            Live ↗
                          </a>
                        )}
                        {!project.liveUrl && project.portalId && (
                          <button
                            type="button"
                            className="card-action-link"
                            style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
                            onClick={(e) => {
                              e.stopPropagation();
                              openPortal(project.portalId);
                            }}
                            aria-label={`Launch interactive demo for ${project.title}`}
                          >
                            Demo ↗
                          </button>
                        )}
                        {!isPlaceholderGithub && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="card-action-link"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Open GitHub repository for ${project.title}`}
                          >
                            Code ⌥
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </RevealBlock>
        </section>

        {/* RECRUITER-READY SKILLS MATRIX */}
        <section id="skills" className="section-block container" aria-labelledby="skills-heading">
          <div className="section-head">
            <div>
              <p className="section-eyebrow">Core Capabilities</p>
              <h2 id="skills-heading" className="section-heading">
                Technical Stack
              </h2>
            </div>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => setRoleFitOpen(true)}
              aria-label="Check Role Fit (HR)"
            >
              Check Role Fit (HR)
            </button>
          </div>

          <RevealBlock>
            <div className="skills-grid-3">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title} className="skill-card">
                  <h3 className="skill-card-title">{group.title}</h3>
                  <p className="skill-card-sub">{group.subtitle}</p>
                  <div className="tag-list">
                    {group.items.map((item) => (
                      <span key={item} className="tech-tag">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </RevealBlock>
        </section>

        {/* EXPERIENCE, EDUCATION & CREDENTIALS */}
        <section id="experience" className="section-block container" aria-labelledby="exp-heading">
          <div className="section-head">
            <div>
              <p className="section-eyebrow">Background</p>
              <h2 id="exp-heading" className="section-heading">
                Experience &amp; Credentials
              </h2>
            </div>
          </div>

          <RevealBlock>
            <div className="exp-grid">
              {/* Left Column: Active Internships + Degree */}
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {INTERNSHIPS.map((intern) => (
                  <div key={intern.company} className="exp-card">
                    <div className="project-card-top">
                      <h3 style={{ fontSize: "16px", fontWeight: 700 }}>{intern.role}</h3>
                      <span className="mono-badge">{intern.status}</span>
                    </div>
                    <div style={{ fontSize: "13px", color: "var(--accent)", fontWeight: 600 }}>
                      {intern.company}
                    </div>
                    <p style={{ fontSize: "13.5px", color: "var(--text-muted)", lineHeight: 1.55 }}>
                      {intern.summary}
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
                      {intern.certificateUrl && (
                        <a
                          href={intern.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="card-action-link"
                          style={{ width: "fit-content", borderColor: "var(--accent)", color: "var(--accent)" }}
                        >
                          Certificate ↗
                        </a>
                      )}
                      <a
                        href={intern.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="card-action-link"
                        style={{ width: "fit-content" }}
                      >
                        View Repository ↗
                      </a>
                    </div>
                  </div>
                ))}

                <div className="exp-card">
                  <div className="project-card-top">
                    <h3 style={{ fontSize: "16px", fontWeight: 700 }}>{PROFILE.education.degree}</h3>
                    <span className="mono-badge">{PROFILE.education.years}</span>
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                    {PROFILE.education.college}
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--text)", fontWeight: 600 }}>
                    CGPA: {PROFILE.education.cgpa}
                  </div>
                </div>
              </div>

              {/* Right Column: Verified Certifications & Highlights */}
              <div className="cert-list">
                {CERTIFICATIONS.map((cert) => (
                  <a
                    key={cert.title}
                    href={cert.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cert-row"
                    aria-label={`View credential for ${cert.title}`}
                  >
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 600 }}>{cert.title}</div>
                      <div style={{ fontSize: "12.5px", color: "var(--text-subtle)" }}>
                        {cert.issuer}
                      </div>
                    </div>
                    <span style={{ color: "var(--accent)", fontSize: "14px", fontWeight: 600 }}>
                      ↗
                    </span>
                  </a>
                ))}

                <div className="exp-card" style={{ marginTop: "6px" }}>
                  <h3 style={{ fontSize: "14px", fontWeight: 700 }}>Verified Highlights &amp; Simulations</h3>
                  <ul className="gaps-list" style={{ marginTop: "4px" }}>
                    {HIGHLIGHTS.slice(2).map((hl) => (
                      <li key={hl}>{hl}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </RevealBlock>
        </section>

        {/* DIRECT CONTACT BAR */}
        <section id="contact" className="section-block container" aria-labelledby="contact-heading">
          <div className="section-head">
            <div>
              <p className="section-eyebrow">Connect</p>
              <h2 id="contact-heading" className="section-heading">
                Direct Contact
              </h2>
            </div>
          </div>

          <div className="contact-bar">
            <div>
              <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "4px" }}>
                {PROFILE.email}
              </h3>
              <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                {PROFILE.location} · Fast response for internships &amp; engineering roles.
              </div>
            </div>

            <div className="contact-links">
              <button
                type="button"
                className="btn-primary"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
              >
                {copiedToast ? "Copied!" : "Copy Email"}
              </button>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                GitHub ↗
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                LinkedIn ↗
              </a>
              {PROFILE.credlyUrl.startsWith("http") ? (
                <a
                  href={PROFILE.credlyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  Credly ↗
                </a>
              ) : (
                <a
                  href={PROFILE.credlyUrl}
                  className="btn-secondary"
                  aria-label="Credly profile placeholder"
                >
                  Credly ↗
                </a>
              )}
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setRoleFitOpen(true)}
              >
                Check Role Fit (HR)
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowMessageForm((prev) => !prev)}
                aria-expanded={showMessageForm}
              >
                {showMessageForm ? "Hide Form" : "Send Note"}
              </button>
            </div>
          </div>

          {showMessageForm && (
            <form onSubmit={handleContactSubmit} className="contact-form">
              <input
                type="text"
                name="botField"
                value={contactForm.botField}
                onChange={(e) => setContactForm({ ...contactForm, botField: e.target.value })}
                style={{ display: "none" }}
                tabIndex={-1}
                autoComplete="off"
              />
              {contactFeedback && (
                <div
                  style={{
                    marginBottom: "14px",
                    padding: "12px 14px",
                    borderRadius: "10px",
                    fontSize: "13.5px",
                    border: `1px solid ${contactStatus === "success" ? "var(--accent-border)" : "rgba(239,68,68,0.4)"}`,
                    background: contactStatus === "success" ? "var(--accent-soft)" : "rgba(239,68,68,0.1)",
                    color: "var(--text)",
                  }}
                >
                  {contactFeedback}
                </div>
              )}
              <div className="form-grid">
                <input
                  type="text"
                  className="field-input"
                  placeholder="Your Name"
                  aria-label="Your Name"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  disabled={contactStatus === "submitting"}
                  required
                />
                <input
                  type="email"
                  className="field-input"
                  placeholder="Your Email"
                  aria-label="Your Email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  disabled={contactStatus === "submitting"}
                  required
                />
              </div>
              <textarea
                className="field-input"
                rows={4}
                placeholder="Brief note about the role or project..."
                aria-label="Message"
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                disabled={contactStatus === "submitting"}
                style={{ marginBottom: "14px", resize: "vertical" }}
                required
              />
              <button
                type="submit"
                className="btn-primary"
                disabled={contactStatus === "submitting"}
              >
                {contactStatus === "submitting" ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="container footer-inner">
          <span>{PROFILE.name} · {PROFILE.role}</span>
          <span>{PROFILE.location} · {new Date().getFullYear()}</span>
        </div>
      </footer>

      {/* STICKY MOBILE BOTTOM QUICK-ACTION BAR */}
      <nav className="mobile-bottom-bar" aria-label="Mobile quick actions">
        <a href="#projects" className="mobile-bar-btn">
          Projects
        </a>
        <a
          href={PROFILE.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mobile-bar-btn accent"
        >
          Resume ↗
        </a>
        <a href="#contact" className="mobile-bar-btn">
          Contact
        </a>
      </nav>

          {/* COPY TOAST */}
          {copiedToast && (
            <div className="copy-toast" role="status" aria-live="polite">
              Copied! {PROFILE.email}
            </div>
          )}
        </div>
      )}

      {/* LAZY-LOADED OVERLAYS & MODALS */}
      <Suspense fallback={null}>
        {activeProject && (
          <CaseStudyDrawer
            project={activeProject}
            onClose={() => setActiveProject(null)}
            onOpenPortal={openPortal}
          />
        )}

        {activePortal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePortal === "planto" ? "Planto interactive storefront demo" : "ZENiX AI interactive portal"}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 99990,
              overflowY: "auto",
              background: activePortal === "planto" ? "#070e0a" : "#050816",
            }}
          >
            {activePortal === "planto" && <PlantoPortal onViewChange={closePortal} />}
            {activePortal === "zenix" && <ZenixPortal onClose={closePortal} />}
          </div>
        )}

        {askOpen && (
          <AskAshishDrawer
            isOpen={askOpen}
            onClose={() => setAskOpen(false)}
            email={PROFILE.email}
          />
        )}

        {roleFitOpen && (
          <RoleFitModal
            isOpen={roleFitOpen}
            onClose={() => setRoleFitOpen(false)}
            email={PROFILE.email}
          />
        )}
      </Suspense>
    </>
  );
}
