import { useState, useEffect, useRef } from "react";
import "./StudioMode.css";
import StudioSkillsArc from "./StudioSkillsArc.jsx";
import StudioCertificatesBook from "./StudioCertificatesBook.jsx";
import StudioAiBuddy from "./StudioAiBuddy.jsx";
import { submitContactMessage } from "../services/contactService.js";
import {
  PROFILE,
  PROOF_STRIP,
  SKILL_GROUPS,
  PROJECT_FILTERS,
  PROJECTS,
  HIGHLIGHTS,
  INTERNSHIPS,
  CERTIFICATIONS,
} from "../data/portfolioData.jsx";

const TYPEWRITER_ROLES = [
  "SOFTWARE ENGINEER",
  "AI / ML DEVELOPER",
  "CYBERSECURITY BUILDER",
  "FULL-STACK ARCHITECT",
];

const EDITORIAL_PILLARS = [
  {
    title: "Full-Stack Systems",
    descriptions: [
      "Production React, Next.js, TypeScript, and Node/FastAPI architectures shipped on Vercel.",
      "Relational PostgreSQL schemas backed by Supabase Auth & Row-Level Security.",
    ],
  },
  {
    title: "Multimodal AI & Agents",
    descriptions: [
      "PyTorch CLIP embeddings, Gemini API reasoning, and grounded retrieval pipelines.",
      "Async Celery/Redis inference workers and regional Gujarati agricultural AI.",
    ],
  },
  {
    title: "Cloud & Security",
    descriptions: [
      `${PROOF_STRIP[1].value} in Google Cloud (${PROOF_STRIP[1].detail}).`,
      `${CERTIFICATIONS[1]?.title || "Certified LLM Security Professional (CLLMSP)"} & ${PROOF_STRIP[0].value} ${PROOF_STRIP[0].label}.`,
    ],
  },
];

const SLIDES = [
  { id: "st-hero", label: "Hero" },
  { id: "st-work", label: "Projects" },
  { id: "st-skills", label: "Skills" },
  { id: "st-experience", label: "Experience" },
  { id: "st-certificates", label: "Certificates" },
  { id: "st-contact", label: "Contact" },
  { id: "st-closing", label: "Closing" },
];

function RotatingBullet({ pillar, staggerMs, isPaused, reducedMotion }) {
  const [index, setIndex] = useState(0);
  const [animState, setAnimState] = useState("visible");
  const descriptions = pillar.descriptions;

  useEffect(() => {
    if (reducedMotion) return;
    let intervalId;
    const initialTimer = setTimeout(() => {
      intervalId = setInterval(() => {
        if (!isPaused) {
          setAnimState("exiting");
          setTimeout(() => {
            setIndex((prev) => (prev + 1) % descriptions.length);
            setAnimState("entering");
            requestAnimationFrame(() => {
              requestAnimationFrame(() => setAnimState("visible"));
            });
          }, 280);
        }
      }, 5000);
    }, staggerMs);

    return () => {
      clearTimeout(initialTimer);
      if (intervalId) clearInterval(intervalId);
    };
  }, [descriptions.length, isPaused, reducedMotion, staggerMs]);

  const textStyle = {
    fontSize: "12px",
    color: "var(--st-cream-70)",
    lineHeight: 1.45,
    transition: reducedMotion ? "none" : "opacity 300ms ease, transform 300ms ease",
    opacity: reducedMotion ? 0.72 : animState === "visible" ? 0.72 : 0,
    transform: reducedMotion
      ? "none"
      : animState === "exiting"
        ? "translateY(-8px)"
        : animState === "entering"
          ? "translateY(8px)"
          : "translateY(0)",
  };

  return (
    <div className="st-pillar-item">
      <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>
        <span style={{ color: "var(--st-crimson-hi)", marginRight: "6px" }}>+</span>
        {pillar.title}
      </div>
      <div style={{ minHeight: "36px", overflow: "hidden" }}>
        <p style={textStyle}>{descriptions[reducedMotion ? 0 : index]}</p>
      </div>
    </div>
  );
}

function useTypewriter(roles, reducedMotion) {
  const [display, setDisplay] = useState(reducedMotion ? roles[0] : "");
  const [showCaret, setShowCaret] = useState(true);

  useEffect(() => {
    if (reducedMotion) return;
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let pausing = false;
    let timeoutId;

    const tick = () => {
      const current = roles[roleIdx];
      if (pausing) {
        pausing = false;
        deleting = true;
        timeoutId = setTimeout(tick, 280);
        return;
      }
      if (!deleting) {
        charIdx += 1;
        setDisplay(current.slice(0, charIdx));
        if (charIdx === current.length) {
          pausing = true;
          timeoutId = setTimeout(tick, 1750);
        } else {
          timeoutId = setTimeout(tick, 68);
        }
      } else {
        charIdx -= 1;
        setDisplay(current.slice(0, charIdx));
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          timeoutId = setTimeout(tick, 120);
        } else {
          timeoutId = setTimeout(tick, 38);
        }
      }
    };

    timeoutId = setTimeout(tick, 350);
    return () => clearTimeout(timeoutId);
  }, [roles, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const id = setInterval(() => setShowCaret((v) => !v), 530);
    return () => clearInterval(id);
  }, [reducedMotion]);

  return { display: reducedMotion ? roles[0] : display, showCaret };
}

function CountUpStat({ target, suffix = "", isDecimal = false, reducedMotion }) {
  const [value, setValue] = useState(() =>
    reducedMotion ? (isDecimal ? target.toFixed(2) : String(target)) : isDecimal ? "0.00" : "0"
  );
  const ref = useRef(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const start = performance.now();
          const duration = 1100;
          const step = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            const cur = target * eased;
            setValue(isDecimal ? cur.toFixed(2) : String(Math.floor(cur)));
            if (p < 1) requestAnimationFrame(step);
            else setValue(isDecimal ? target.toFixed(2) : String(target));
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, isDecimal, reducedMotion]);

  const shown = reducedMotion ? (isDecimal ? target.toFixed(2) : String(target)) : value;

  return (
    <div ref={ref} className="st-font-display st-stat-num">
      {shown}
      {suffix}
    </div>
  );
}

function StudioCursor({ reducedMotion }) {
  const glowRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) return;
    if (window.matchMedia?.("(pointer: coarse)").matches) return;
    const el = glowRef.current;
    if (!el) return;

    let cx = -1000;
    let cy = -1000;
    let tx = -1000;
    let ty = -1000;
    let rafId = 0;
    let visible = false;

    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        cx = tx;
        cy = ty;
        el.style.opacity = "1";
        visible = true;
      }
    };

    const tick = () => {
      cx += (tx - cx) * 0.32;
      cy += (ty - cy) * 0.32;
      el.style.transform = `translate3d(${cx - 220}px, ${cy - 220}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return <div ref={glowRef} className="st-cursor-glow" aria-hidden="true" />;
}

export default function StudioMode({
  onSelectProject,
  onOpenPortal,
  onOpenRoleFit,
  onSwitchToClassic,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSlide, setActiveSlide] = useState("st-hero");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [buddyOpen, setBuddyOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [bulletsHovered, setBulletsHovered] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "", botField: "" });
  const [contactStatus, setContactStatus] = useState("idle");
  const [contactFeedback, setContactFeedback] = useState("");
  const [avatarError, setAvatarError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSlide(entry.target.id);
          }
        }
      },
      { threshold: 0.35 }
    );
    for (const s of SLIDES) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const revealEls = document.querySelectorAll("[data-st-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-st-reveal", "true");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [activeFilter]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (document.body.style.overflow === "hidden") return;

      const idx = SLIDES.findIndex((s) => s.id === activeSlide);
      let nextIdx = -1;
      if (e.key === "PageDown") nextIdx = Math.min((idx === -1 ? 0 : idx) + 1, SLIDES.length - 1);
      else if (e.key === "PageUp") nextIdx = Math.max((idx === -1 ? 0 : idx) - 1, 0);

      if (nextIdx !== -1 && nextIdx !== idx) {
        e.preventDefault();
        document.getElementById(SLIDES[nextIdx].id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSlide]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const { display: roleDisplay, showCaret } = useTypewriter(TYPEWRITER_ROLES, reducedMotion);

  const liveAppCount = PROJECTS.filter((p) => Boolean(p.liveUrl)).length;
  const cgpaValue = Number.parseFloat(PROFILE.education?.cgpa) || 7.36;
  const cloudBadgeCount = Number.parseInt(PROOF_STRIP[1]?.value, 10) || 10;
  const hackathonRank = Number.parseInt(PROOF_STRIP[0]?.value, 10) || 2;
  const brandParts = PROFILE.name.split(" ");
  const firstName = brandParts.length > 1 ? `${brandParts[0]} ` : "";
  const lastName = brandParts.length > 1 ? brandParts.slice(1).join(" ") : PROFILE.name;

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };

  const filteredProjects =
    activeFilter === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.categories.includes(activeFilter));

  const featuredProject = filteredProjects[0];
  const secondaryProjects = filteredProjects.slice(1);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      // ignore clipboard errors
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (contactStatus === "submitting") return;
    setContactStatus("submitting");
    setContactFeedback("");
    try {
      const res = await submitContactMessage(contactForm);
      if (res.success) {
        setContactStatus("success");
        setContactFeedback(res.message || "Thanks, your message is on its way.");
        setContactForm({ name: "", email: "", message: "", botField: "" });
      } else {
        setContactStatus("error");
        setContactFeedback(res.error || `Unable to send. Please email ${PROFILE.email}.`);
      }
    } catch {
      setContactStatus("error");
      setContactFeedback(`Unable to send right now. Please email ${PROFILE.email}.`);
    }
  };

  const formatNum = (n) => (n < 9 ? `0${n + 1}` : `${n + 1}`);

  return (
    <div className="studio-mode">
      <StudioCursor reducedMotion={reducedMotion} />

      {/* Background Film Grain & Crimson Glows */}
      <div className="st-bg-fx" aria-hidden="true">
        <div className="st-grain" />
        <div className="st-glow-tl" />
        <div className="st-glow-mr" />
        <div className="st-glow-bc" />
      </div>

      {/* Editorial Sticky Header */}
      <header className={`st-header ${scrolled ? "scrolled" : ""}`}>
        <div className="st-container st-header-inner">
          <a
            href="#st-hero"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("st-hero");
            }}
            className="st-brand"
            aria-label="Gauswami Ashish Home"
          >
            <span className="st-font-mono st-brand-meta">
              <span className="st-ping-dot" aria-hidden="true" />
              <span>
                Open<span className="st-hide-mobile"> for Roles</span> · 2026
              </span>
            </span>
            <span className="st-brand-name">
              {firstName && <span className="st-brand-first">{firstName}</span>}
              {lastName}
            </span>
          </a>

          <nav className="st-nav" aria-label="Studio navigation">
            {SLIDES.slice(1, 6).map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(item.id);
                }}
                className={`st-font-mono st-nav-link ${activeSlide === item.id ? "active" : ""}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="st-header-actions">
            <button
              type="button"
              className="st-pill-btn st-font-mono"
              onClick={onSwitchToClassic}
              aria-label="Switch back to Classic Monochrome layout mode"
              title="Switch Layout Mode"
            >
              <span aria-hidden="true">◐</span>
              <span>
                Classic<span className="st-hide-mobile"> Mode</span>
              </span>
            </button>

            <button
              type="button"
              className="st-pill-btn st-font-mono"
              onClick={() => setBuddyOpen((v) => !v)}
              aria-label="Ask AI about Gauswami Ashish"
            >
              <span aria-hidden="true">✦</span>
              <span>Ask AI</span>
            </button>

            <button
              type="button"
              className="st-mobile-toggle"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle Studio menu"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            style={{
              background: "rgba(11, 11, 11, 0.98)",
              borderTop: "1px solid var(--st-border)",
              padding: "18px 18px 24px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              maxHeight: "calc(100dvh - 64px)",
              overflowY: "auto",
            }}
          >
            {SLIDES.slice(1, 6).map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className="st-font-display"
                style={{
                  background: "transparent",
                  border: "none",
                  borderBottom: "1px solid rgba(245,242,237,0.08)",
                  color: "var(--st-cream)",
                  fontSize: "26px",
                  textTransform: "uppercase",
                  textAlign: "left",
                  padding: "8px 0",
                  minHeight: "44px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <span>{item.label}</span>
                <span className="st-font-mono" style={{ fontSize: "12px", color: "var(--st-crimson-hi)" }}>
                  0{idx + 1}
                </span>
              </button>
            ))}
            <button
              type="button"
              className="st-btn-crimson"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenRoleFit();
              }}
            >
              Check Role Fit (HR)
            </button>
          </div>
        )}
      </header>

      {/* Right-Edge Vertical Slide Indicator */}
      <nav className="st-slide-dots" aria-label="Section slide navigation">
        {SLIDES.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`st-slide-dot ${activeSlide === s.id ? "active" : ""}`}
            onClick={() => scrollTo(s.id)}
            aria-label={`Jump to ${s.label}`}
          />
        ))}
      </nav>

      <main>
        {/* 1. MONUMENTAL HERO */}
        <section id="st-hero" className="st-hero">
          <div className="st-watermark" aria-hidden="true">
            <span className="st-font-display st-watermark-text">ASHISH</span>
          </div>

          <div className="st-container st-hero-grid">
            {/* Left Column */}
            <div>
              <span className="st-font-script st-script-greeting">Hello, I&apos;m</span>
              <h1 className="st-font-display st-hero-h1">
                GAUSWAMI
                <span style={{ display: "block", color: "rgba(245,242,237,0.9)" }}>ASHISH</span>
              </h1>

              <div className="st-font-mono st-typewriter-row" aria-label={`Role: ${roleDisplay}`}>
                <span className="st-ping-dot" aria-hidden="true" />
                <span>
                  {roleDisplay}
                  <span style={{ opacity: showCaret ? 1 : 0, marginLeft: "2px" }}>|</span>
                </span>
              </div>

              <p className="st-hero-pitch">{PROFILE.headline}</p>

              <div className="st-font-mono st-location-tag">
                <span style={{ color: "var(--st-crimson-hi)" }}>⌖</span>
                <span>BASED IN {PROFILE.location.toUpperCase()}</span>
              </div>

              <div className="st-cta-row">
                <a
                  href="#st-work"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("st-work");
                  }}
                  className="st-btn-crimson st-font-mono"
                >
                  View My Work
                </a>
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="st-btn-outline st-font-mono"
                >
                  Download Resume ↗
                </a>
              </div>

              <div className="st-social-circles">
                <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="st-circle-link" aria-label="GitHub">
                  GH
                </a>
                <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" className="st-circle-link" aria-label="LinkedIn">
                  IN
                </a>
                <a href={PROFILE.credlyUrl} target="_blank" rel="noopener noreferrer" className="st-circle-link" aria-label="Credly">
                  CR
                </a>
              </div>
            </div>

            {/* Center Column: Editorial Studio Portrait with Crimson Backlight */}
            <div className="st-portrait-col">
              <div className="st-portrait-glow" aria-hidden="true" />
              <div className="st-portrait-wrap">
                {!avatarError ? (
                  <picture>
                    <source srcSet="/avatar-studio.avif" type="image/avif" />
                    <source srcSet="/avatar-studio.webp" type="image/webp" />
                    <img
                      src="/avatar-studio.png"
                      alt="Gauswami Ashish editorial studio cutout portrait"
                      width="864"
                      height="1152"
                      decoding="async"
                      fetchPriority="high"
                      onError={() => setAvatarError(true)}
                    />
                  </picture>
                ) : (
                  <div
                    role="img"
                    aria-label="Gauswami Ashish initials portrait"
                    className="st-font-display"
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "72px",
                      fontWeight: 900,
                      color: "var(--st-crimson-hi)",
                      background: "var(--st-card)",
                    }}
                  >
                    GA
                  </div>
                )}
                <div className="st-portrait-fade" aria-hidden="true" />
              </div>
            </div>

            {/* Right Column: Philosophy + Rotating Pillars */}
            <div
              className="st-pillars-col"
              onMouseEnter={() => setBulletsHovered(true)}
              onMouseLeave={() => setBulletsHovered(false)}
            >
              <div className="st-philosophy-card">
                <div className="st-font-mono" style={{ fontSize: "10px", color: "var(--st-crimson-hi)", textTransform: "uppercase", letterSpacing: "0.14em", marginBottom: "6px" }}>
                  + Philosophy
                </div>
                <p style={{ fontSize: "13px", color: "rgba(245,242,237,0.9)", lineHeight: 1.55 }}>
                  &ldquo;Building AI-driven, secure, full-stack products that ship fast.&rdquo;
                </p>
              </div>

              {EDITORIAL_PILLARS.map((pillar, i) => (
                <RotatingBullet
                  key={pillar.title}
                  pillar={pillar}
                  staggerMs={i * 1500}
                  isPaused={bulletsHovered}
                  reducedMotion={reducedMotion}
                />
              ))}
            </div>
          </div>

          {/* Hero Bottom Bar */}
          <div className="st-container st-hero-bottom st-font-mono">
            <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
              <span>{PROFILE.education?.college || "Ganpat University"} ({PROFILE.education?.years || "2023 – 2027"})</span>
              <span style={{ color: "var(--st-crimson-hi)" }}>•</span>
              <span>{PROOF_STRIP[1].value} · {PROOF_STRIP[1].label}</span>
            </div>
            <a
              href="#st-work"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("st-work");
              }}
              style={{ color: "var(--st-cream-70)", textDecoration: "none", textTransform: "uppercase", letterSpacing: "0.14em", fontSize: "11px" }}
            >
              Explore Selected Works ↓
            </a>
          </div>
        </section>

        {/* 2. SELECTED WORKS */}
        <section id="st-work" className="st-section">
          <div className="st-container">
            <div className="st-section-header">
              <div>
                <span className="st-font-mono st-eyebrow">01. SELECTED WORKS</span>
                <h2 className="st-font-display st-h2">PROJECTS</h2>
              </div>

              <div className="filter-tabs" role="tablist" aria-label="Filter projects">
                {PROJECT_FILTERS.map((f) => {
                  const count =
                    f === "All"
                      ? PROJECTS.length
                      : PROJECTS.filter((p) => p.categories.includes(f)).length;
                  return (
                    <button
                      key={f}
                      type="button"
                      role="tab"
                      aria-selected={activeFilter === f}
                      onClick={() => setActiveFilter(f)}
                      className={`st-font-mono ${activeFilter === f ? "st-btn-crimson" : "st-btn-outline"}`}
                      style={{ minHeight: "44px", padding: "0 16px" }}
                    >
                      {f} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {featuredProject && (
              <div
                data-st-reveal="false"
                className="st-featured-card"
                onClick={() => onSelectProject(featuredProject)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectProject(featuredProject);
                  }
                }}
                role="button"
                tabIndex={0}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "14px", marginBottom: "18px", borderBottom: "1px solid var(--st-border)", flexWrap: "wrap", gap: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span className="st-font-display st-num">01</span>
                    <span className="st-font-mono st-crimson-badge">FEATURED · {featuredProject.badge}</span>
                  </div>
                  <span className="st-font-mono" style={{ fontSize: "12px", color: "var(--st-cream-70)" }}>
                    Explore Architecture ↗
                  </span>
                </div>

                <div className={featuredProject.previewImage ? "st-featured-split" : undefined}>
                  <div>
                    <h3 className="st-font-display" style={{ fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, textTransform: "uppercase", marginBottom: "8px", overflowWrap: "anywhere" }}>
                      {featuredProject.title}
                    </h3>
                    <p style={{ fontSize: "15px", color: "var(--st-cream-70)", lineHeight: 1.6, marginBottom: "16px", maxWidth: "780px" }}>
                      {featuredProject.tagline}
                    </p>

                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "18px", fontSize: "13px", color: "var(--st-cream-70)" }}>
                      <div><strong style={{ color: "var(--st-crimson-hi)" }}>• Problem:</strong> {featuredProject.caseStudy.problem}</div>
                      <div><strong style={{ color: "var(--st-crimson-hi)" }}>• Solution:</strong> {featuredProject.caseStudy.solution}</div>
                      <div><strong style={{ color: "var(--st-crimson-hi)" }}>• Impact:</strong> {featuredProject.caseStudy.impact}</div>
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "18px" }}>
                      {featuredProject.tech.map((t) => (
                        <span key={t} className="st-font-mono st-tag">{t}</span>
                      ))}
                    </div>

                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }} onClick={(e) => e.stopPropagation()}>
                      {featuredProject.liveUrl && (
                        <a href={featuredProject.liveUrl} target="_blank" rel="noopener noreferrer" className="st-btn-crimson st-font-mono">
                          Live Demo ↗
                        </a>
                      )}
                      {!featuredProject.liveUrl && featuredProject.portalId && (
                        <button
                          type="button"
                          onClick={() => onOpenPortal?.(featuredProject.portalId)}
                          className="st-btn-crimson st-font-mono"
                        >
                          Interactive Demo ↗
                        </button>
                      )}
                      {featuredProject.githubUrl && !featuredProject.githubUrl.startsWith("YOUR_") && (
                        <a href={featuredProject.githubUrl} target="_blank" rel="noopener noreferrer" className="st-btn-outline st-font-mono">
                          GitHub ⌥
                        </a>
                      )}
                    </div>
                  </div>

                  {featuredProject.previewImage && (
                    <div className="st-featured-preview">
                      <picture>
                        <source srcSet={featuredProject.previewImage.replace(/\.(webp|jpg|png)$/i, ".avif")} type="image/avif" />
                        <source srcSet={featuredProject.previewImage} type="image/webp" />
                        <img
                          src={featuredProject.previewImage.replace(/\.(webp|avif)$/i, ".jpg")}
                          alt={`${featuredProject.title} live application interface preview`}
                          width="1200"
                          height="529"
                          loading="lazy"
                          decoding="async"
                        />
                      </picture>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="st-grid-2">
              {secondaryProjects.map((project, idx) => (
                <article
                  key={project.id}
                  data-st-reveal="false"
                  className="st-card clickable"
                  onClick={() => onSelectProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectProject(project);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "10px", borderBottom: "1px solid var(--st-border)" }}>
                    <span className="st-font-display st-num">{formatNum(idx + 1)}</span>
                    <span className="st-font-mono st-crimson-badge">{project.badge}</span>
                  </div>

                  {project.previewImage && (
                    <div className="st-card-preview">
                      <picture>
                        <source srcSet={project.previewImage.replace(/\.(webp|jpg|png)$/i, ".avif")} type="image/avif" />
                        <source srcSet={project.previewImage} type="image/webp" />
                        <img
                          src={project.previewImage.replace(/\.(webp|avif)$/i, ".jpg")}
                          alt={`${project.title} interactive interface showcase`}
                          width="1200"
                          height="675"
                          loading="lazy"
                          decoding="async"
                        />
                      </picture>
                    </div>
                  )}

                  <h3 className="st-font-display" style={{ fontSize: "clamp(24px, 5.5vw, 28px)", fontWeight: 800, textTransform: "uppercase", overflowWrap: "anywhere" }}>
                    {project.title}
                  </h3>
                  <p className="st-tagline-clamp">
                    {project.tagline}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {project.tech.slice(0, 5).map((t) => (
                      <span key={t} className="st-font-mono st-tag">{t}</span>
                    ))}
                  </div>

                  <div style={{ marginTop: "auto", paddingTop: "12px", borderTop: "1px solid var(--st-border)", display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }} onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="st-font-mono"
                      style={{ background: "transparent", border: "none", color: "var(--st-crimson-hi)", cursor: "pointer", minHeight: "44px", padding: "0 4px", fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}
                    >
                      Case Study →
                    </button>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="st-btn-crimson st-font-mono" style={{ minHeight: "44px", padding: "0 14px" }}>
                          Live ↗
                        </a>
                      )}
                      {!project.liveUrl && project.portalId && (
                        <button
                          type="button"
                          onClick={() => onOpenPortal?.(project.portalId)}
                          className="st-btn-crimson st-font-mono"
                          style={{ minHeight: "44px", padding: "0 14px" }}
                        >
                          Demo ↗
                        </button>
                      )}
                      <a
                        href={project.githubUrl && !project.githubUrl.startsWith("YOUR_") ? project.githubUrl : PROFILE.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="st-btn-outline st-font-mono"
                        style={{ minHeight: "44px", padding: "0 14px" }}
                      >
                        GitHub ⌥
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. SKILLS & METRICS */}
        <section id="st-skills" className="st-section">
          <div className="st-container">
            <div className="st-section-header">
              <div>
                <span className="st-font-mono st-eyebrow">02. CAPABILITIES</span>
                <h2 className="st-font-display st-h2">SKILLS &amp; METRICS</h2>
              </div>
              <button type="button" className="st-btn-outline st-font-mono" onClick={onOpenRoleFit}>
                Check Role Fit (HR)
              </button>
            </div>

            <div data-st-reveal="false">
              <StudioSkillsArc reducedMotion={reducedMotion} />
            </div>

            <div className="st-grid-3" style={{ marginBottom: "20px" }}>
              {SKILL_GROUPS.map((group) => (
                <div key={group.title} data-st-reveal="false" className="st-card">
                  <h3 className="st-font-display" style={{ fontSize: "24px", textTransform: "uppercase" }}>
                    {group.title}
                  </h3>
                  <p style={{ fontSize: "12.5px", color: "var(--st-cream-50)", marginTop: "-6px" }}>{group.subtitle}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {group.items.map((item) => (
                      <span key={item} className="st-font-mono st-tag">{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div data-st-reveal="false" className="st-card">
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", paddingBottom: "10px", borderBottom: "1px solid var(--st-border)" }}>
                <span className="st-font-mono" style={{ fontSize: "12px", color: "var(--st-crimson-hi)", fontWeight: 700, textTransform: "uppercase" }}>
                  VERIFIED METRICS
                </span>
                <span className="st-font-mono" style={{ fontSize: "11px", color: "var(--st-cream-50)" }}>
                  {PROOF_STRIP[2].detail}
                </span>
              </div>
              <div className="st-grid-4">
                <div className="st-stat-tile">
                  <CountUpStat target={hackathonRank} suffix="nd" reducedMotion={reducedMotion} />
                  <div className="st-font-mono" style={{ fontSize: "11.5px", color: "var(--st-cream-70)" }}>
                    {PROOF_STRIP[0].label.toUpperCase()} ({PROOF_STRIP[0].detail.toUpperCase()})
                  </div>
                </div>
                <div className="st-stat-tile">
                  <CountUpStat target={cloudBadgeCount} suffix="" reducedMotion={reducedMotion} />
                  <div className="st-font-mono" style={{ fontSize: "11.5px", color: "var(--st-cream-70)" }}>
                    {PROOF_STRIP[1].label.toUpperCase()}
                  </div>
                </div>
                <div className="st-stat-tile">
                  <CountUpStat target={cgpaValue} isDecimal reducedMotion={reducedMotion} />
                  <div className="st-font-mono" style={{ fontSize: "11.5px", color: "var(--st-cream-70)" }}>
                    B.TECH CE CGPA ({(PROFILE.education?.college || "Ganpat University").toUpperCase()})
                  </div>
                </div>
                <div className="st-stat-tile">
                  <CountUpStat target={liveAppCount} suffix="+" reducedMotion={reducedMotion} />
                  <div className="st-font-mono" style={{ fontSize: "11.5px", color: "var(--st-cream-70)" }}>
                    LIVE PRODUCTION APPS ON VERCEL
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. EXPERIENCE & CREDENTIALS */}
        <section id="st-experience" className="st-section">
          <div className="st-container">
            <div className="st-section-header">
              <div>
                <span className="st-font-mono st-eyebrow">03. BACKGROUND</span>
                <h2 className="st-font-display st-h2">EXPERIENCE &amp; CREDENTIALS</h2>
              </div>
            </div>

            <div className="st-grid-2">
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {INTERNSHIPS.map((intern) => (
                  <div key={intern.company} data-st-reveal="false" className="st-card" style={{ height: "auto" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                      <strong style={{ fontSize: "17px" }}>{intern.role}</strong>
                      <span className="st-font-mono st-crimson-badge">{intern.status}</span>
                    </div>
                    <div className="st-font-mono" style={{ fontSize: "12px", color: "var(--st-crimson-hi)" }}>
                      {intern.company}
                    </div>
                    <p style={{ fontSize: "13.5px", color: "var(--st-cream-70)", lineHeight: 1.55 }}>{intern.summary}</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
                      {intern.certificateUrl && (
                        <a href={intern.certificateUrl} target="_blank" rel="noopener noreferrer" className="st-btn-crimson st-font-mono" style={{ width: "fit-content", minHeight: "44px", padding: "0 16px" }}>
                          Certificate ↗
                        </a>
                      )}
                      <a href={intern.repoUrl} target="_blank" rel="noopener noreferrer" className="st-btn-outline st-font-mono" style={{ width: "fit-content", minHeight: "44px", padding: "0 16px" }}>
                        View Repository ↗
                      </a>
                    </div>
                  </div>
                ))}

                <div data-st-reveal="false" className="st-card" style={{ height: "auto", flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                    <strong style={{ fontSize: "17px" }}>{PROFILE.education?.degree}</strong>
                    <span className="st-font-mono st-crimson-badge">{PROFILE.education?.years}</span>
                  </div>
                  <div className="st-font-mono" style={{ fontSize: "12px", color: "var(--st-crimson-hi)" }}>
                    {PROFILE.education?.college}
                  </div>
                  <p style={{ fontSize: "13.5px", color: "var(--st-cream-70)", lineHeight: 1.55, marginTop: "auto" }}>
                    CGPA: <strong style={{ color: "var(--st-cream)" }}>{PROFILE.education?.cgpa}</strong>
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {CERTIFICATIONS.map((c) => (
                  <a
                    key={c.title}
                    href={c.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-st-reveal="false"
                    className="st-card clickable"
                    style={{ height: "auto", textDecoration: "none", color: "var(--st-cream)", flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "15px", fontWeight: 600, overflowWrap: "break-word" }}>{c.title}</div>
                      <div style={{ fontSize: "12.5px", color: "var(--st-cream-50)", overflowWrap: "break-word" }}>{c.issuer}</div>
                    </div>
                    <span style={{ color: "var(--st-crimson-hi)", fontWeight: 700, flexShrink: 0 }}>↗</span>
                  </a>
                ))}

                <div data-st-reveal="false" className="st-card" style={{ height: "auto", flex: 1 }}>
                  <div className="st-font-mono" style={{ fontSize: "11px", color: "var(--st-crimson-hi)", textTransform: "uppercase" }}>
                    Verified Simulations &amp; Certificates
                  </div>
                  <ul style={{ paddingLeft: "18px", fontSize: "13px", color: "var(--st-cream-70)", display: "flex", flexDirection: "column", gap: "6px" }}>
                    {HIGHLIGHTS.slice(2).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4B. INTERACTIVE 3D CERTIFICATES BOOK */}
        <section id="st-certificates" className="st-section">
          <div className="st-container">
            <div className="st-section-header">
              <div>
                <span className="st-font-mono st-eyebrow">04. CERTIFICATES</span>
                <h2 className="st-font-display st-h2">CREDENTIALS ARCHIVE</h2>
              </div>
              <span className="st-font-mono" style={{ fontSize: "11.5px", color: "var(--st-cream-50)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                3D Flip Book · Click cover or pages to inspect
              </span>
            </div>

            <div data-st-reveal="false">
              <StudioCertificatesBook reducedMotion={reducedMotion} />
            </div>
          </div>
        </section>

        {/* 5. CONTACT */}
        <section id="st-contact" className="st-section">
          <div className="st-container">
            <div className="st-section-header">
              <div>
                <span className="st-font-mono st-eyebrow">05. DIRECT LINE</span>
                <h2 className="st-font-display st-h2">CONTACT</h2>
              </div>
              <div className="st-contact-actions" style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                <button
                  type="button"
                  className="st-btn-crimson st-font-mono"
                  onClick={handleCopyEmail}
                  aria-label={`Copy ${PROFILE.email}`}
                >
                  {copiedEmail ? "Copied Email ✓" : "Copy Email"}
                </button>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="st-btn-outline st-font-mono"
                  style={{ textTransform: "none", letterSpacing: "0.02em" }}
                >
                  {PROFILE.email}
                </a>
                <button type="button" className="st-btn-outline st-font-mono" onClick={onOpenRoleFit}>
                  Check Role Fit (HR)
                </button>
              </div>
            </div>

            <form onSubmit={handleContactSubmit} data-st-reveal="false" className="st-card" style={{ maxWidth: "720px" }}>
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
                <div style={{ padding: "12px 14px", borderRadius: "10px", border: "1px solid var(--st-crimson)", background: "rgba(139,13,26,0.16)", fontSize: "13.5px" }}>
                  {contactFeedback}
                </div>
              )}
              <div className="st-grid-2">
                <input
                  type="text"
                  placeholder="Your Name"
                  aria-label="Your Name"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  required
                  style={{ width: "100%", minWidth: 0, minHeight: "46px", padding: "12px 14px", borderRadius: "10px", border: "1px solid var(--st-border)", background: "#0b0b0b", color: "var(--st-cream)", fontSize: "16px" }}
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  aria-label="Your Email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  required
                  style={{ width: "100%", minWidth: 0, minHeight: "46px", padding: "12px 14px", borderRadius: "10px", border: "1px solid var(--st-border)", background: "#0b0b0b", color: "var(--st-cream)", fontSize: "16px" }}
                />
              </div>
              <textarea
                rows={4}
                placeholder="Tell me about the role or collaboration..."
                aria-label="Message"
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                required
                style={{ width: "100%", minWidth: 0, padding: "12px 14px", borderRadius: "10px", border: "1px solid var(--st-border)", background: "#0b0b0b", color: "var(--st-cream)", resize: "vertical", fontSize: "16px" }}
              />
              <button type="submit" className="st-btn-crimson st-font-mono st-submit-btn" style={{ width: "fit-content" }} disabled={contactStatus === "submitting"}>
                {contactStatus === "submitting" ? "Sending…" : "Send Message ↗"}
              </button>
            </form>
          </div>
        </section>

        {/* 6. MONUMENTAL CLOSING */}
        <section id="st-closing" className="st-closing">
          <div className="st-closing-glow" aria-hidden="true" />
          <div className="st-container" style={{ position: "relative", zIndex: 2 }}>
            <h2 className="st-font-display st-closing-title">GAUSWAMI ASHISH</h2>
            <div className="st-closing-line" />
            <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginBottom: "22px" }}>
              <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="st-circle-link" aria-label="GitHub">GH</a>
              <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" className="st-circle-link" aria-label="LinkedIn">IN</a>
              <a href={PROFILE.credlyUrl} target="_blank" rel="noopener noreferrer" className="st-circle-link" aria-label="Credly">CR</a>
              <a href={`mailto:${PROFILE.email}`} className="st-circle-link" aria-label="Email">@</a>
            </div>
            <p style={{ fontStyle: "italic", fontSize: "19px", color: "var(--st-cream)", marginBottom: "8px" }}>
              &ldquo;Shipping AI-driven, secure software from idea to production.&rdquo;
            </p>
            <p className="st-font-mono" style={{ fontSize: "11.5px", color: "var(--st-cream-50)", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "32px" }}>
              {PROFILE.location}
            </p>
            <div style={{ paddingTop: "20px", paddingLeft: "68px", borderTop: "1px solid var(--st-border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", fontSize: "12px", color: "var(--st-cream-50)" }} className="st-font-mono">
              <span>© {new Date().getFullYear()} {PROFILE.name}.</span>
              <button
                type="button"
                onClick={() => scrollTo("st-hero")}
                style={{ background: "transparent", border: "none", color: "var(--st-cream-70)", cursor: "pointer", minHeight: "44px", fontFamily: "inherit", letterSpacing: "0.12em" }}
              >
                BACK TO TOP ↑
              </button>
            </div>
          </div>
        </section>
      </main>

      <StudioAiBuddy
        isOpen={buddyOpen}
        onToggle={() => setBuddyOpen((v) => !v)}
        onClose={() => setBuddyOpen(false)}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}
