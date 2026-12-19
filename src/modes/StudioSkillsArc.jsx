import { useEffect, useRef, useState } from "react";
import {
  SiPython,
  SiJavascript,
  SiTypescript,
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiSupabase,
  SiFirebase,
  SiVercel,
  SiGit,
  SiGooglecloud,
  SiLinux,
} from "react-icons/si";
import {
  Database,
  Sparkles,
  Bot,
  Eye,
  Mic,
  Cpu,
  ShieldAlert,
  KeyRound,
  BellRing,
  Server,
  Terminal,
  Code2,
} from "lucide-react";
import { SKILL_GROUPS } from "../data/portfolioData.jsx";

const SKILL_META = {
  Python: { label: "Python", desc: "Backend APIs, FastAPI, PyTorch CLIP inference & AI automation." },
  JavaScript: { label: "JavaScript", desc: "Interactive ES6+ browser applications and asynchronous workflows." },
  TypeScript: { label: "TypeScript", desc: "Type-safe full-stack React, Next.js 16, and API contracts." },
  React: { label: "React", desc: "Component architectures across React 19, hooks, and rich interactive UI." },
  "Next.js": { label: "Next.js", desc: "App Router, SSR/API routes, and Vercel edge deployments." },
  "Node.js": { label: "Node.js", desc: "REST API services, JWT auth middleware, and Express servers." },
  Supabase: { label: "Supabase", desc: "PostgreSQL schemas, Auth OAuth providers, and Row-Level Security." },
  Firebase: { label: "Firebase", desc: "Real-time cloud persistence and authentication workflows." },
  Vercel: { label: "Vercel", desc: "Zero-config CI/CD frontend & serverless API deployments." },
  Render: { label: "Render", desc: "Production container & Python/FastAPI service hosting." },
  SQL: { label: "SQL", desc: "Relational database modeling, indexing, and PostgreSQL queries." },
  Git: { label: "Git", desc: "Version control, branching workflows, and collaborative delivery." },
  "AI Agents": { label: "AI Agents", desc: "Tool-calling Gemini & multi-step reasoning pipelines with guardrails." },
  "Prompt Engineering": { label: "Prompts", desc: "Structured JSON outputs, system-grounded instructions, and evals." },
  "Cloud Vision API": { label: "Vision AI", desc: "Automated image labeling, OCR, and visual pipeline integration." },
  "Cloud Speech-to-Text API": { label: "Speech AI", desc: "Real-time audio transcription and multilingual voice processing." },
  "AI-assisted full-stack prototyping": { label: "AI Proto", desc: "Rapid end-to-end product iteration from schema to live deployment." },
  "Google Cloud (GKE)": { label: "GCP GKE", desc: "10 Google Cloud Skill Badges across Kubernetes microservices & cloud IAM." },
  "Ethical Hacking": { label: "Security", desc: "Vulnerability assessment, input hardening, and red-team thinking." },
  "Identity & Access Management (IAM)": { label: "IAM", desc: "Role-based access policies, least privilege, and token verification." },
  Linux: { label: "Linux", desc: "CLI administration, shell scripting, and hardened server environments." },
  "Security & Breach Notification": { label: "Compliance", desc: "Incident preparedness, security documentation, and response protocols." },
};

const SKILL_ICONS = {
  Python: SiPython,
  JavaScript: SiJavascript,
  TypeScript: SiTypescript,
  React: SiReact,
  "Next.js": SiNextdotjs,
  "Node.js": SiNodedotjs,
  Supabase: SiSupabase,
  Firebase: SiFirebase,
  Vercel: SiVercel,
  Render: Server,
  SQL: Database,
  Git: SiGit,
  "AI Agents": Bot,
  "Prompt Engineering": Sparkles,
  "Cloud Vision API": Eye,
  "Cloud Speech-to-Text API": Mic,
  "AI-assisted full-stack prototyping": Cpu,
  "Google Cloud (GKE)": SiGooglecloud,
  "Ethical Hacking": ShieldAlert,
  "Identity & Access Management (IAM)": KeyRound,
  Linux: SiLinux,
  "Security & Breach Notification": BellRing,
};

const ALL_SKILLS = SKILL_GROUPS.flatMap((group) =>
  group.items.map((name) => ({
    name,
    label: SKILL_META[name]?.label || name.split(" ")[0].slice(0, 9),
    desc: SKILL_META[name]?.desc || group.subtitle,
    category: group.title,
  }))
);

const CATEGORIES = SKILL_GROUPS.map((g) => g.title);

export default function StudioSkillsArc({ reducedMotion }) {
  const [active, setActive] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [clickPaused, setClickPaused] = useState(false);
  const [radius, setRadius] = useState(380);

  const pauseTimerRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const isDebouncingRef = useRef(false);
  const touchStartX = useRef(null);
  const n = ALL_SKILLS.length;

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      if (w < 640) setRadius(136);
      else if (w < 1024) setRadius(250);
      else setRadius(380);
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const registerClick = (idx) => {
    if (isDebouncingRef.current) return;
    isDebouncingRef.current = true;
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      isDebouncingRef.current = false;
    }, 320);
    setActive(idx);
    setClickPaused(true);
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = setTimeout(() => setClickPaused(false), 4000);
  };

  useEffect(() => {
    if (isHovered || clickPaused || reducedMotion) return;
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % n);
    }, 2500);
    return () => clearInterval(id);
  }, [isHovered, clickPaused, reducedMotion, n]);

  useEffect(() => {
    return () => {
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const handleTabClick = (catTitle) => {
    const idx = ALL_SKILLS.findIndex((s) => s.category === catTitle);
    if (idx !== -1) registerClick(idx);
  };

  const small = radius < 200;
  const medium = radius >= 200 && radius < 320;
  const size = small ? 48 : medium ? 60 : 72;
  const W = radius * 2 + (small ? 64 : medium ? 110 : 160);
  const centerY = radius + (small ? 34 : 46);
  const R_inner = small ? radius * 0.62 : radius * 0.68;
  const centerContentTop = centerY - R_inner + (small ? 10 : 24);
  const H = centerY + (small ? 96 : 74);

  const activeSkill = ALL_SKILLS[active] || ALL_SKILLS[0];
  const CenterIcon = SKILL_ICONS[activeSkill?.name] || Code2 || Terminal;

  return (
    <div
      onMouseEnter={() => {
        setIsHovered(true);
        if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setClickPaused(true);
        if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
        pauseTimerRef.current = setTimeout(() => setClickPaused(false), 3500);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") registerClick((active + 1) % n);
        if (e.key === "ArrowLeft") registerClick((active - 1 + n) % n);
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 35) {
          if (dx < 0) registerClick((active + 1) % n);
          else registerClick((active - 1 + n) % n);
        }
      }}
      tabIndex={0}
      aria-label="Interactive Orbital Skills Arc"
      style={{
        position: "relative",
        margin: "0 auto 28px",
        width: "100%",
        maxWidth: W,
        overflow: "hidden",
        userSelect: "none",
        outline: "none",
      }}
    >
      <style>{`
        @keyframes stArcBob {
          0%, 100% { transform: translateY(-4px); }
          50% { transform: translateY(4px); }
        }
        @keyframes stCenterFade {
          0% { opacity: 0; transform: translateY(6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .st-arc-orb {
          position: absolute;
          border-radius: 50%;
          cursor: pointer;
          border: 1px solid rgba(224, 58, 78, 0.45);
          padding: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background:
            repeating-conic-gradient(from 20deg, rgba(245, 242, 237, 0.04) 0 30deg, rgba(11, 11, 11, 0.08) 30deg 60deg),
            radial-gradient(circle at 30% 25%, #3a1216 0%, #1a0a0c 55%, #0B0B0B 100%);
          box-shadow: 0 0 18px rgba(139, 13, 26, 0.45), inset 0 0 12px rgba(139, 13, 26, 0.5);
          transition: left 900ms cubic-bezier(0.25, 1, 0.5, 1),
                      top 900ms cubic-bezier(0.25, 1, 0.5, 1),
                      width 400ms ease,
                      height 400ms ease,
                      box-shadow 400ms ease,
                      border-color 300ms ease,
                      opacity 300ms ease;
        }
        .st-arc-orb:hover {
          border-color: rgba(224, 58, 78, 0.9);
          box-shadow: 0 0 28px rgba(224, 58, 78, 0.65), inset 0 0 12px rgba(139, 13, 26, 0.6);
        }
        .st-arc-orb.active {
          background:
            repeating-conic-gradient(from 20deg, rgba(245, 242, 237, 0.06) 0 30deg, rgba(11, 11, 11, 0.08) 30deg 60deg),
            radial-gradient(circle at 30% 25%, #8B0D1A 0%, #3a0a10 70%, #1a0a0c 100%);
          border-color: rgba(224, 58, 78, 0.9);
          box-shadow: 0 0 40px rgba(224, 58, 78, 0.62), inset 0 0 14px rgba(224, 58, 78, 0.45);
          outline: 1.5px solid rgba(245, 242, 237, 0.72);
          outline-offset: 2px;
        }
        .st-orb-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          animation: stArcBob 8s ease-in-out infinite;
          transition: transform 300ms ease;
        }
        .st-arc-orb:hover .st-orb-inner {
          transform: translateY(-4px);
        }
        .st-arc-tab {
          min-height: 44px;
          border: 1px solid rgba(245, 242, 237, 0.16);
          background: transparent;
          color: rgba(245, 242, 237, 0.78);
          padding: 0 16px;
          border-radius: 9999px;
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.08em;
          cursor: pointer;
          white-space: nowrap;
          transition: all 250ms ease;
        }
        .st-arc-tab:hover {
          border-color: rgba(224, 58, 78, 0.55);
          color: #F5F2ED;
        }
        .st-arc-tab.active {
          border-color: #8B0D1A;
          background: rgba(139, 13, 26, 0.24);
          color: #F5F2ED;
          box-shadow: 0 0 16px rgba(139, 13, 26, 0.4);
        }
        @media (prefers-reduced-motion: reduce) {
          .st-orb-inner { animation: none !important; }
          .st-arc-orb { transition: none !important; }
        }
      `}</style>

      {/* Crimson radial glow behind the arc */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "50%",
          top: centerY - radius * 0.45,
          transform: "translate(-50%, -50%)",
          width: Math.min(W, 780),
          height: radius * 1.1,
          background: "radial-gradient(ellipse at center, rgba(139, 13, 26, 0.22) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Orbital Canvas */}
      <div style={{ position: "relative", height: H, width: W, margin: "0 auto", maxWidth: "100%" }}>
        <svg
          width={W}
          height={centerY + 40}
          viewBox={`0 0 ${W} ${centerY + 40}`}
          aria-hidden="true"
          style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", top: 0, pointerEvents: "none", zIndex: 1 }}
        >
          <path
            d={`M ${W / 2 - radius} ${centerY} A ${radius} ${radius} 0 0 1 ${W / 2 + radius} ${centerY}`}
            fill="none"
            stroke="rgba(245, 242, 237, 0.12)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <path
            d={`M ${W / 2 - R_inner} ${centerY} A ${R_inner} ${R_inner} 0 0 1 ${W / 2 + R_inner} ${centerY}`}
            fill="none"
            stroke="rgba(201, 169, 106, 0.2)"
            strokeWidth="1"
          />
        </svg>

        <div style={{ position: "relative", width: W, height: H, left: "50%", transform: "translateX(-50%)" }}>
          {ALL_SKILLS.map((skill, i) => {
            const rawDiff = (((i - active) % n) + n) % n;
            const off = rawDiff > n / 2 ? rawDiff - n : rawDiff;
            const maxVis = small ? 2 : medium ? 4 : 5;
            const isVisible = Math.abs(off) <= maxVis;

            const stepAngle = small ? 34 : medium ? 19 : 15;
            const angleDeg = 90 - off * stepAngle;
            const a = (angleDeg * Math.PI) / 180;

            const x = W / 2 + Math.cos(a) * radius;
            const y = centerY - Math.sin(a) * radius;
            const isActive = off === 0;
            const sz = isActive ? Math.round(size * 1.28) : size;
            const iconSize = Math.round(sz * 0.5);
            const IconComp = SKILL_ICONS[skill.name] || Database;

            return (
              <button
                key={skill.name}
                type="button"
                aria-label={`${skill.name} (${skill.category})`}
                className={`st-arc-orb ${isActive ? "active" : ""}`}
                onClick={() => registerClick(i)}
                style={{
                  left: x - sz / 2,
                  top: y - sz / 2,
                  width: sz,
                  height: sz,
                  opacity: isVisible ? 1 : 0,
                  pointerEvents: isVisible ? "auto" : "none",
                  zIndex: isActive ? 20 : 10 - Math.abs(off),
                }}
              >
                <div className="st-orb-inner" style={{ animationDelay: `${(i % 7) * 0.35}s` }}>
                  <IconComp
                    size={iconSize}
                    style={{
                      color: "#F5F2ED",
                      filter: isActive ? "drop-shadow(0 0 6px rgba(245, 242, 237, 0.65))" : "none",
                    }}
                  />
                </div>

                <span
                  className="st-font-mono"
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: "50%",
                    transform: "translateX(-50%)",
                    marginTop: "6px",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    fontSize: small ? "9px" : "10px",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    color: isActive ? "#F5F2ED" : "rgba(245, 242, 237, 0.78)",
                    opacity: Math.abs(off) <= (small ? 2 : 3) ? (isActive ? 1 : 0.8) : 0,
                    pointerEvents: "none",
                  }}
                >
                  {skill.label}
                </span>
              </button>
            );
          })}

          {/* Center Amplified Orb + Skill Details */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: centerContentTop,
              transform: "translateX(-50%)",
              textAlign: "center",
              width: Math.min(430, W - 40),
              zIndex: 15,
              pointerEvents: "none",
            }}
          >
            <div
              key={active}
              style={{
                animation: reducedMotion ? "none" : "stCenterFade 380ms ease-out both",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: small ? 54 : 88,
                  height: small ? 54 : 88,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background:
                    "repeating-conic-gradient(from 20deg, rgba(245, 242, 237, 0.05) 0 30deg, rgba(11, 11, 11, 0.08) 30deg 60deg), radial-gradient(circle at 30% 25%, #8B0D1A 0%, #3a0a10 70%, #1a0a0c 100%)",
                  border: "1px solid rgba(224, 58, 78, 0.78)",
                  boxShadow: "0 0 32px rgba(224, 58, 78, 0.55), inset 0 0 14px rgba(224, 58, 78, 0.4)",
                  marginBottom: small ? 8 : 10,
                }}
              >
                <CenterIcon
                  size={small ? 26 : 44}
                  style={{ color: "#F5F2ED", filter: "drop-shadow(0 0 8px rgba(245, 242, 237, 0.7))" }}
                />
              </div>

              <h3 className="st-font-display" style={{ fontSize: small ? "24px" : "36px", fontWeight: 900, textTransform: "uppercase", color: "#F5F2ED", lineHeight: 1.05 }}>
                {activeSkill?.name}
              </h3>

              <span className="st-font-mono" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.14em", color: "#E03A4E", fontWeight: 700, marginTop: "4px" }}>
                {activeSkill?.category}
              </span>

              <p style={{ fontSize: small ? "12px" : "13.5px", color: "rgba(245,242,237,0.82)", lineHeight: 1.48, marginTop: "6px", maxWidth: "390px" }}>
                {activeSkill?.desc}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Pill Tabs */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "10px",
          marginTop: "12px",
        }}
      >
        {CATEGORIES.map((catTitle) => {
          const isTabActive = activeSkill?.category === catTitle;
          return (
            <button
              key={catTitle}
              type="button"
              className={`st-arc-tab st-font-mono ${isTabActive ? "active" : ""}`}
              onClick={() => handleTabClick(catTitle)}
            >
              {catTitle.toUpperCase()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
