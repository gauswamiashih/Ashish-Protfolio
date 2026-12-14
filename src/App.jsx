import { useState, useEffect, useRef, useCallback, lazy, Suspense } from "react";
import "./App.css";
import PortfolioChatbot from "./components/PortfolioChatbot.jsx";
import CommandPalette from "./components/CommandPalette.jsx";
import CosmicWallpaper from "./components/CosmicWallpaper.jsx";
import { submitContactMessage } from "./services/contactService.js";
import { NAV_LINKS, SKILLS, PROJECTS, INTERNSHIPS, CERTS } from "./data/portfolioData.jsx";

const Planto = lazy(() => import("./portals/Planto.jsx"));
const Zenix = lazy(() => import("./portals/Zenix.jsx"));
const FindIt = lazy(() => import("./portals/FindIt.jsx"));
const ProjectDetails = lazy(() => import("./portals/ProjectDetails.jsx"));

const playSound = (type) => {
  if (!window.soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (type === "click") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      osc.start(); osc.stop(ctx.currentTime + 0.1);
    } else if (type === "type") {
      osc.type = "square";
      osc.frequency.setValueAtTime(350 + Math.random() * 150, ctx.currentTime);
      gain.gain.setValueAtTime(0.015, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.start(); osc.stop(ctx.currentTime + 0.05);
    }
  } catch {
    // Audio Context is not supported or not allowed to start
  }
};

function Particles({ theme = "blue" }) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: null, y: null });
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);

    const themeColors = {
      blue: "59, 130, 246",
      purple: "139, 92, 246",
      emerald: "16, 185, 129",
      pink: "236, 72, 153"
    };

    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.5 + 0.6,
      alpha: Math.random() * 0.4 + 0.15,
    }));

    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const colorRGB = themeColors[themeRef.current] || "59, 130, 246";

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${colorRGB}, ${p.alpha})`;
        ctx.fill();

        if (mx !== null && my !== null) {
          const dMouse = Math.hypot(p.x - mx, p.y - my);
          if (dMouse < 160) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mx, my);
            ctx.strokeStyle = `rgba(${colorRGB}, ${0.15 * (1 - dMouse / 160)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });

      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach((b) => {
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 110) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${colorRGB}, ${0.06 * (1 - d / 110)})`;
            ctx.lineWidth = 0.4;
            ctx.stroke();
          }
        });
      });
      raf = requestAnimationFrame(draw);
    };

    draw();

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    const handleMouseLeave = () => {
      mouseRef.current = { x: null, y: null };
    };

    window.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    const resize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />;
}

function Reveal({ children, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef();
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setVisible(true);
    }, { threshold: 0.15 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: `all 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms` }}>
      {children}
    </div>
  );
}

function GlowBtn({ children, primary, onClick, type = "button" }) {
  return (
    <button 
      type={type} 
      onClick={(e) => { playSound("click"); if (onClick) onClick(e); }} 
      className="hologram-btn"
      style={{
        padding: "12px 28px", 
        borderRadius: "50px", 
        fontFamily: "'Space Grotesk', sans-serif",
        fontWeight: 600, 
        fontSize: "14px", 
        letterSpacing: "0.05em", 
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)", 
        border: primary ? "none" : "1px solid rgba(var(--accent-glow-rgb), 0.35)",
        background: primary ? "var(--theme-gradient)" : "rgba(var(--accent-glow-rgb), 0.05)",
        color: "#fff", 
        boxShadow: primary ? "0 0 20px var(--accent-glow)" : "none",
        outline: "none"
      }}
      onMouseEnter={e => { 
        playSound("click"); 
        e.target.style.transform = "translateY(-2px)"; 
        e.target.style.boxShadow = primary ? "0 0 35px var(--accent-glow)" : "0 0 20px rgba(var(--accent-glow-rgb), 0.25)"; 
      }}
      onMouseLeave={e => { 
        e.target.style.transform = "none"; 
        e.target.style.boxShadow = primary ? "0 0 20px var(--accent-glow)" : "none"; 
      }}
    >
      {children}
    </button>
  );
}

function CountUpElement({ target, duration = 1500 }) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started) {
        setStarted(true);
      }
    }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, target, duration]);

  return <span ref={ref}>{count}</span>;
}

function SkillBar({ skill }) {
  const ref = useRef();

  return (
    <div 
      ref={ref} 
      className="glass-panel"
      style={{ 
        borderRadius: "20px", 
        padding: "24px 28px", 
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = skill.color + "60";
        e.currentTarget.style.transform = "translateY(-4px)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
        e.currentTarget.style.transform = "none";
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ color: skill.color, filter: `drop-shadow(0 0 8px ${skill.color}60)` }}>{skill.icon}</div>
          <h4 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, color: "#e2e8f0", fontSize: "17px", margin: 0 }}>{skill.cat}</h4>
        </div>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <span style={{ fontSize: "10px", fontWeight: 700, padding: "3px 8px", borderRadius: "100px", background: `${skill.color}18`, color: skill.color, border: `1px solid ${skill.color}35`, textTransform: "uppercase", letterSpacing: "0.05em" }}>{skill.level}</span>
          <span style={{ fontSize: "10px", fontWeight: 600, padding: "3px 8px", borderRadius: "100px", background: "rgba(255,255,255,0.04)", color: "#94a3b8", border: "1px solid rgba(255,255,255,0.08)" }}>{skill.usage}</span>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {skill.items.map(it => (
          <span key={it} style={{ fontSize: "12px", padding: "5px 12px", borderRadius: "100px", background: "rgba(255,255,255,0.03)", color: "#93c5fd", border: "1px solid rgba(255,255,255,0.06)", fontFamily: "'Space Grotesk', sans-serif", transition: "all 0.3s" }}
            onMouseEnter={e => { e.target.style.borderColor = skill.color; e.target.style.background = skill.color + "15"; }}
            onMouseLeave={e => { e.target.style.borderColor = "rgba(255,255,255,0.06)"; e.target.style.background = "rgba(255,255,255,0.03)"; }}>
            {it}
          </span>
        ))}
      </div>
    </div>
  );
}

function ProjectPreview({ project }) {
  if (project.title === "UDANPATH") {
    return (
      <div className="browser-mockup" style={{ borderColor: project.color + "35", boxShadow: "0 8px 32px rgba(249, 115, 22, 0.15)" }}>
        <div className="browser-header">
          <div className="browser-dots">
            <span className="dot red"></span>
            <span className="dot yellow"></span>
            <span className="dot green"></span>
          </div>
          <div className="browser-bar">udanpath.vercel.app</div>
        </div>
        <div className="browser-content" style={{ background: "radial-gradient(circle at 80% 20%, rgba(249, 115, 22, 0.18) 0%, rgba(245, 158, 11, 0.08) 45%, rgba(2, 6, 23, 0.96) 100%)", padding: "12px", display: "flex", flexDirection: "column", gap: "8px", height: "100%", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(249,115,22,0.22)", paddingBottom: "6px" }}>
            <span style={{ fontSize: "11px", fontWeight: 800, color: "#fb923c", letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#f97316", boxShadow: "0 0 8px #f97316" }}></span>
              UDANPATH · उड़ान पथ
            </span>
            <span style={{ fontSize: "8px", background: "rgba(249,115,22,0.16)", color: "#fdba74", border: "1px solid rgba(249,115,22,0.35)", padding: "2px 6px", borderRadius: "100px", fontWeight: 700 }}>1-Click Guest Demo</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1.25fr 1fr", gap: "8px", flex: 1, alignItems: "center" }}>
            <div style={{ background: "rgba(15, 23, 42, 0.82)", border: "1px solid rgba(249,115,22,0.25)", borderRadius: "8px", padding: "8px", display: "flex", flexDirection: "column", gap: "4px" }}>
              <div style={{ fontSize: "7px", color: "#94a3b8", fontWeight: 600 }}>B.Tech CSE · 8.75 CGPA</div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "7.5px", color: "#f8fafc" }}>
                <span>GATE CS</span>
                <span style={{ color: "#10b981", fontWeight: 700 }}>96% Match</span>
              </div>
              <div style={{ height: "4px", background: "rgba(255,255,255,0.08)", borderRadius: "4px", overflow: "hidden" }}>
                <div style={{ width: "96%", height: "100%", background: "linear-gradient(90deg, #f97316, #10b981)", borderRadius: "4px" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "7px", color: "#cbd5e1", marginTop: "1px" }}>
                <span>UPSC CSE · SSC CGL</span>
                <span style={{ color: "#fbbf24", fontWeight: 700 }}>Eligible</span>
              </div>
            </div>
            <div style={{ background: "rgba(15, 23, 42, 0.82)", border: "1px solid rgba(245,158,11,0.25)", borderRadius: "8px", padding: "8px", display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "7.5px", color: "#fbbf24", fontWeight: 700 }}>Student DNA</span>
              <span style={{ fontSize: "6.8px", color: "#94a3b8" }}>ATS Bio Scanner</span>
              <span style={{ fontSize: "6.8px", color: "#38bdf8", fontWeight: 600 }}>✦ Gemini AI Guide</span>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "7.5px", color: "#94a3b8", background: "rgba(255,255,255,0.04)", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(249,115,22,0.18)" }}>
            <span style={{ color: "#fb923c", fontFamily: "monospace" }}>Next.js 16 · Supabase · Gemini</span>
            <span style={{ color: "#10b981", fontWeight: 700 }}>● Live App ↗</span>
          </div>
        </div>
      </div>
    );
  } else if (project.title === "FindIt AI") {
    return (
      <div className="browser-mockup" style={{ borderColor: project.color + "35", boxShadow: "0 8px 32px rgba(6, 182, 212, 0.15)" }}>
        <div className="browser-header">
          <div className="browser-dots">
            <span className="dot red"></span>
            <span className="dot yellow"></span>
            <span className="dot green"></span>
          </div>
          <div className="browser-bar">find-it-ai-liard.vercel.app</div>
        </div>
        <div className="browser-content" style={{ background: "radial-gradient(circle at 20% 20%, rgba(6, 182, 212, 0.18) 0%, rgba(16, 185, 129, 0.08) 45%, rgba(2, 6, 23, 0.96) 100%)", padding: "12px", display: "flex", flexDirection: "column", gap: "8px", height: "100%", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(6,182,212,0.22)", paddingBottom: "6px" }}>
            <span style={{ fontSize: "11px", fontWeight: 800, color: "#22d3ee", letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981", boxShadow: "0 0 8px #10b981" }}></span>
              FINDIT AI
            </span>
            <span style={{ fontSize: "8px", background: "rgba(6,182,212,0.15)", color: "#67e8f9", border: "1px solid rgba(6,182,212,0.3)", padding: "2px 6px", borderRadius: "100px", fontWeight: 700 }}>CLIP ViT-B/32</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "8px", flex: 1, alignItems: "center" }}>
            <div style={{ background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(6,182,212,0.25)", borderRadius: "8px", padding: "8px", display: "flex", flexDirection: "column", gap: "5px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "7.5px", color: "#94a3b8" }}>
                <span>"Blue Bag" ↔ "Navy Backpack"</span>
                <span style={{ color: "#10b981", fontWeight: 700 }}>89%</span>
              </div>
              <div style={{ height: "4px", background: "rgba(255,255,255,0.08)", borderRadius: "4px", overflow: "hidden" }}>
                <div style={{ width: "89%", height: "100%", background: "linear-gradient(90deg, #06b6d4, #10b981)", borderRadius: "4px" }} />
              </div>
              <div style={{ fontSize: "6.5px", color: "#64748b", fontFamily: "monospace" }}>S = 0.6·S_img + 0.4·S_txt</div>
            </div>
            <div style={{ background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(16,185,129,0.25)", borderRadius: "8px", padding: "8px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "3px", position: "relative" }}>
              <div style={{ width: "26px", height: "26px", borderRadius: "50%", border: "1px dashed rgba(16,185,129,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#06b6d4", boxShadow: "0 0 8px #06b6d4" }} />
              </div>
              <span style={{ fontSize: "7px", color: "#34d399", fontWeight: 700 }}>1.2 km Haversine</span>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "7.5px", color: "#94a3b8", background: "rgba(255,255,255,0.04)", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(6,182,212,0.18)" }}>
            <span style={{ color: "#22d3ee", fontFamily: "monospace" }}>FastAPI · Celery · Redis · WS</span>
            <span style={{ color: "#10b981", fontWeight: 700 }}>62/62 Tests ✓</span>
          </div>
        </div>
      </div>
    );
  } else if (project.title === "NagrikSetu") {
    return (
      <div className="browser-mockup" style={{ borderColor: project.color + "25" }}>
        <div className="browser-header">
          <div className="browser-dots">
            <span className="dot red"></span>
            <span className="dot yellow"></span>
            <span className="dot green"></span>
          </div>
          <div className="browser-bar">nagriksetu.gov.in</div>
        </div>
        <div className="browser-content nagriksetu-mock">
          <div className="mock-sidebar">
            <div className="mock-logo"></div>
            <div className="mock-item active"></div>
            <div className="mock-item"></div>
            <div className="mock-item"></div>
          </div>
          <div className="mock-main">
            <div className="mock-stats-row">
              <div className="mock-stat-card"><div className="glow-bar"></div></div>
              <div className="mock-stat-card"></div>
              <div className="mock-stat-card"></div>
            </div>
            <div className="mock-map-container">
              <svg width="100%" height="100%" viewBox="0 0 200 100" style={{ opacity: 0.25 }}>
                <path d="M20,50 L50,20 L100,80 L140,30 L180,70" fill="none" stroke="var(--preview-accent)" strokeWidth="1.5" strokeDasharray="3" />
                <circle cx="20" cy="50" r="3" fill="#ef4444" className="pulse-dot" />
                <circle cx="100" cy="80" r="3" fill="var(--preview-accent)" className="pulse-dot" />
                <circle cx="140" cy="30" r="3" fill="#10b981" className="pulse-dot" />
              </svg>
              <div className="mock-floating-panel">
                <span className="label">Civic Alert</span>
                <span className="val">Active Node 04</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } else if (project.title === "ZENiX" || project.title === "ZENiX AI") {
    return (
      <div className="browser-mockup" style={{ borderColor: project.color + "35", boxShadow: "0 8px 32px rgba(168, 85, 247, 0.15)" }}>
        <div className="browser-header">
          <div className="browser-dots">
            <span className="dot red"></span>
            <span className="dot yellow"></span>
            <span className="dot green"></span>
          </div>
          <div className="browser-bar">zenix-ai-assistant.app</div>
        </div>
        <div className="browser-content zenix-mock" style={{ background: "radial-gradient(circle at 50% 40%, rgba(168, 85, 247, 0.25) 0%, rgba(2, 6, 23, 0.95) 75%)", padding: "12px", display: "flex", flexDirection: "column", gap: "8px", height: "100%", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(168,85,247,0.25)", paddingBottom: "6px" }}>
            <span style={{ fontSize: "11px", fontWeight: 800, color: "#a855f7", letterSpacing: "0.08em", display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#a855f7", boxShadow: "0 0 10px #a855f7" }}></span>
              ZENiX AI ASSISTANT
            </span>
            <span style={{ fontSize: "8px", background: "rgba(168,85,247,0.15)", color: "#ec4899", border: "1px solid rgba(168,85,247,0.3)", padding: "2px 6px", borderRadius: "100px", fontWeight: 700 }}>3D Voice &amp; OS AI</span>
          </div>
          <div style={{ display: "flex", gap: "14px", alignItems: "center", flex: 1, justifyContent: "center" }}>
            <div style={{ position: "relative", width: "52px", height: "52px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <div style={{ position: "absolute", inset: "-4px", borderRadius: "50%", background: "conic-gradient(from 0deg, #a855f7, #ec4899, #38bdf8, #a855f7)", filter: "blur(6px)", opacity: 0.8 }} />
              <div style={{ position: "relative", width: "44px", height: "44px", borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #ec4899 0%, #a855f7 50%, #020617 100%)", boxShadow: "inset 0 0 10px rgba(255,255,255,0.4), 0 0 18px rgba(168,85,247,0.8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: "16px", filter: "drop-shadow(0 0 6px #fff)" }}>🎙️</span>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "3px", textAlign: "left" }}>
              <div style={{ fontSize: "10px", fontWeight: 700, color: "#f8fafc" }}>Hybrid Voice + Vision</div>
              <div style={{ fontSize: "7.5px", color: "#94a3b8" }}>3D Orb · Sentiment AI · OS Automation</div>
              <div style={{ display: "flex", alignItems: "center", gap: "3px", height: "16px", marginTop: "2px" }}>
                {[10, 20, 14, 22, 12, 18, 8, 16, 24, 10].map((h, idx) => (
                  <div key={idx} style={{ width: "3px", height: `${h}px`, background: "linear-gradient(180deg, #38bdf8, #a855f7)", borderRadius: "2px" }} />
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "8px", color: "#94a3b8", background: "rgba(255,255,255,0.04)", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(168,85,247,0.2)" }}>
            <span style={{ color: "#38bdf8", fontFamily: "monospace" }}>&gt; "Hey ZENiX, execute workflow"</span>
            <span style={{ color: "#10b981", fontWeight: 700 }}>Listening ⚡</span>
          </div>
        </div>
      </div>
    );
  } else if (project.title === "Brotherhood Clothing") {
    return (
      <div className="browser-mockup" style={{ borderColor: project.color + "35", boxShadow: "0 8px 32px rgba(212, 175, 55, 0.12)" }}>
        <div className="browser-header">
          <div className="browser-dots">
            <span className="dot red"></span>
            <span className="dot yellow"></span>
            <span className="dot green"></span>
          </div>
          <div className="browser-bar">brotherhood-ebon-omega.vercel.app</div>
        </div>
        <div className="browser-content brotherhood-mock" style={{ background: "linear-gradient(180deg, rgba(14, 11, 6, 0.96) 0%, rgba(28, 22, 12, 0.96) 100%)", padding: "12px", display: "flex", flexDirection: "column", gap: "8px", height: "100%", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, right: 0, width: "100%", height: "100%", opacity: 0.12, pointerEvents: "none" }}>
            <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&auto=format&fit=crop&q=80" alt="Brotherhood Luxury Store" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(212,175,55,0.25)", paddingBottom: "6px", position: "relative", zIndex: 1 }}>
            <span style={{ fontSize: "11px", fontWeight: 800, color: "#D4AF37", letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: "5px" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#D4AF37", boxShadow: "0 0 8px #D4AF37" }}></span>
              💎 BROTHERHOOD CLOTHING
            </span>
            <span style={{ fontSize: "8px", background: "rgba(212,175,55,0.2)", color: "#fef08a", border: "1px solid rgba(212,175,55,0.4)", padding: "2px 8px", borderRadius: "100px", fontWeight: 700 }}>Luxury Marketplace</span>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center", flex: 1, position: "relative", zIndex: 1 }}>
            <div style={{ width: "62px", height: "62px", borderRadius: "8px", overflow: "hidden", border: "1px solid rgba(212,175,55,0.35)", flexShrink: 0, boxShadow: "0 4px 12px rgba(0,0,0,0.6)" }}>
              <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=300&auto=format&fit=crop&q=80" alt="Apparel Collection" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px", flex: 1, textAlign: "left" }}>
              <div style={{ fontSize: "10px", fontWeight: 700, color: "#fef08a", letterSpacing: "0.02em" }}>Multi-Vendor Palanpur Boutiques</div>
              <div style={{ fontSize: "7.5px", color: "#cbd5e1", lineHeight: 1.3 }}>Google OAuth · Admin Approved Stores · Vendor Analytics</div>
              <div style={{ display: "flex", gap: "4px", marginTop: "2px" }}>
                <span style={{ fontSize: "7px", background: "rgba(212,175,55,0.15)", color: "#D4AF37", padding: "2px 6px", borderRadius: "4px", border: "1px solid rgba(212,175,55,0.3)", fontWeight: 600 }}>✨ Premium Apparel</span>
                <span style={{ fontSize: "7px", background: "rgba(56,189,248,0.15)", color: "#38bdf8", padding: "2px 6px", borderRadius: "4px", border: "1px solid rgba(56,189,248,0.3)", fontWeight: 600 }}>🔒 OAuth &amp; REST</span>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "8px", color: "#94a3b8", background: "rgba(0,0,0,0.5)", padding: "4px 8px", borderRadius: "6px", backdropFilter: "blur(4px)", border: "1px solid rgba(212,175,55,0.2)", position: "relative", zIndex: 1 }}>
            <span style={{ color: "#D4AF37", fontWeight: 600 }}>brotherhood-ebon-omega.vercel.app</span>
            <span style={{ color: "#10b981", fontWeight: 700 }}>● Live App ↗</span>
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <div className="browser-mockup" style={{ borderColor: project.color + "25" }}>
        <div className="browser-header">
          <div className="browser-dots">
            <span className="dot red"></span>
            <span className="dot yellow"></span>
            <span className="dot green"></span>
          </div>
          <div className="browser-bar">planto.store</div>
        </div>
        <div className="browser-content planto-mock">
          <div style={{ display: "flex", gap: "16px", height: "100%", alignItems: "center", padding: "12px 20px" }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
              <span style={{ fontSize: "14px", fontWeight: 800, fontFamily: "Playfair Display, serif", color: "#fff", lineHeight: 1.1 }}>Breath Natural</span>
              <span style={{ fontSize: "7px", color: "var(--planto-text-dim)" }}>Premium houseplants generated to filter clean air.</span>
              <div style={{ background: "var(--planto-accent)", color: "#070e0a", padding: "3px 8px", borderRadius: "100px", fontSize: "7px", fontWeight: 700, width: "fit-content", marginTop: "4px" }}>Rs. 599/-</div>
            </div>
            <div style={{ position: "relative", width: "70px", height: "70px" }}>
              <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle, rgba(171,214,103,0.15) 0%, transparent 60%)" }} />
              <img 
                src="https://images.unsplash.com/photo-1545241047-6083a3684587?w=300&auto=format&fit=crop&q=80" 
                alt="Planto Preview" 
                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%", border: "1px solid rgba(255,255,255,0.06)" }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }
}

function ProjectCard({ project, onDemoClick }) {
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty("--mx", `${x}px`);
    cardRef.current.style.setProperty("--my", `${y}px`);
  };

  return (
    <div 
      ref={cardRef}
      onMouseEnter={() => setHovered(true)} 
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      className="project-card-container"
      style={{ 
        background: "radial-gradient(400px circle at var(--mx, 0px) var(--my, 0px), rgba(255,255,255,0.02), transparent 70%), rgba(255,255,255,0.01)", 
        borderRadius: "24px", 
        padding: "28px", 
        border: `1px solid ${hovered ? project.color + "50" : "rgba(255,255,255,0.06)"}`, 
        transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)", 
        transform: hovered ? "translateY(-6px)" : "none", 
        boxShadow: hovered ? `0 20px 60px ${project.glow}20` : "none", 
        cursor: "default", 
        position: "relative", 
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        height: "100%"
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(250px circle at var(--mx, 0px) var(--my, 0px), ${project.color}12, transparent 70%)`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: `linear-gradient(90deg, transparent, ${project.color}, transparent)`, opacity: hovered ? 1 : 0, transition: "opacity 0.4s" }} />
      
      <ProjectPreview project={project} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <div style={{ fontSize: "28px", color: project.color, filter: `drop-shadow(0 0 10px ${project.color}50)` }}>{project.icon}</div>
        <span style={{ fontSize: "9px", color: project.color, border: `1px solid ${project.color}25`, background: `${project.color}08`, padding: "4px 10px", borderRadius: "100px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
          {project.badge || (project.demoLink === "planto-trigger" ? "UI DESIGN MOCKUP" : project.demoLink === "zenix-trigger" ? "3D AI PORTAL" : "WEB APPLICATION")}
        </span>
      </div>

      <h3 className="project-card-title" style={{ fontFamily: "'Syne', sans-serif", fontSize: "22px", fontWeight: 800, color: "#f1f5f9", margin: "0 0 8px", transition: "color 0.3s" }}>{project.title}</h3>
      {project.impact && (
        <div style={{ fontSize: "11px", fontWeight: 600, color: project.color, background: `${project.color}10`, border: `1px solid ${project.color}28`, padding: "4px 10px", borderRadius: "8px", marginBottom: "10px", width: "fit-content" }}>
          ✦ {project.impact}
        </div>
      )}
      <p style={{ color: "#94a3b8", fontSize: "13px", lineHeight: "1.6", margin: "0 0 24px", fontFamily: "'Space Grotesk', sans-serif", minHeight: "48px" }}>{project.desc}</p>
      
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "28px" }}>
        {project.tech.map(t => (
          <span key={t} style={{ fontSize: "11px", padding: "4px 12px", borderRadius: "100px", background: "rgba(255,255,255,0.03)", color: "#94a3b8", border: "1px solid rgba(255,255,255,0.05)", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 500 }}>{t}</span>
        ))}
      </div>
      
      <div style={{ display: "flex", gap: "12px", marginTop: "auto" }}>
        {project.demoLink && (
          (project.demoLink === "planto-trigger" || project.demoLink === "zenix-trigger" || project.demoLink === "findit-trigger") ? (
            <button 
              onClick={(e) => { e.preventDefault(); onDemoClick?.(project); }}
              style={{ display: "block", textAlign: "center", textDecoration: "none", flex: 1, padding: "12px", borderRadius: "12px", background: `${project.color}20`, color: project.color, border: `1px solid ${project.color}35`, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "13px", cursor: "pointer", transition: "all 0.3s", outline: "none" }}
              onMouseEnter={e => { e.target.style.background = project.color + "30"; }}
              onMouseLeave={e => { e.target.style.background = project.color + "20"; }}>
              {project.demoLabel || "Launch 3D Portal ↗"}
            </button>
          ) : (
            <a href={project.demoLink} target="_blank" rel="noopener noreferrer" style={{ display: "block", textAlign: "center", textDecoration: "none", flex: 1, padding: "12px", borderRadius: "12px", background: `${project.color}20`, color: project.color, border: `1px solid ${project.color}35`, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "13px", cursor: "pointer", transition: "all 0.3s" }}
              onMouseEnter={e => { e.target.style.background = project.color + "30"; }}
              onMouseLeave={e => { e.target.style.background = project.color + "20"; }}>
              Live Demo ↗
            </a>
          )
        )}
        {project.portalTrigger && (
          <button
            onClick={(e) => { e.preventDefault(); onDemoClick?.({ ...project, demoLink: `${project.portalTrigger}-trigger` }); }}
            style={{ display: "block", textAlign: "center", textDecoration: "none", flex: 1, padding: "12px", borderRadius: "12px", background: "rgba(255,255,255,0.04)", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.12)", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "13px", cursor: "pointer", transition: "all 0.3s", outline: "none" }}
            onMouseEnter={e => { e.target.style.background = "rgba(255,255,255,0.1)"; }}
            onMouseLeave={e => { e.target.style.background = "rgba(255,255,255,0.04)"; }}>
            Details
          </button>
        )}
        <a href={project.githubLink || "https://github.com/gauswamiashih"} target="_blank" rel="noopener noreferrer" style={{ display: "block", textAlign: "center", textDecoration: "none", flex: 1, padding: "12px", borderRadius: "12px", background: "rgba(255,255,255,0.03)", color: "#94a3b8", border: "1px solid rgba(255,255,255,0.08)", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "13px", cursor: "pointer", transition: "all 0.3s" }}
          onMouseEnter={e => { e.target.style.background = "rgba(255,255,255,0.08)"; e.target.style.color = "#fff"; }}
          onMouseLeave={e => { e.target.style.background = "rgba(255,255,255,0.03)"; e.target.style.color = "#94a3b8"; }}>
          GitHub ⌥
        </a>
      </div>
    </div>
  );
}

function ProjectsCarousel({ projects, onDemoClick }) {
  const carouselRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeFilter, setActiveFilter] = useState("All");
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeftStart = useRef(0);

  const filteredProjects = activeFilter === "All"
    ? projects
    : projects.filter((p) => p.category === activeFilter);

  const checkScroll = useCallback(() => {
    if (!carouselRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);

    const card = carouselRef.current.querySelector(".carousel-card-item");
    const gap = 24;
    const cardWidth = card ? card.offsetWidth + gap : clientWidth;
    const index = Math.round(scrollLeft / cardWidth);
    setActiveIndex(Math.min(Math.max(index, 0), Math.max(filteredProjects.length - 1, 0)));
  }, [filteredProjects.length]);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    checkScroll();
  }, [activeFilter, checkScroll]);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  const scroll = (direction) => {
    if (!carouselRef.current) return;
    playSound("click");
    const el = carouselRef.current;
    const card = el.querySelector(".carousel-card-item");
    const step = card ? card.offsetWidth + 24 : 380;
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth"
    });
  };

  const scrollToIndex = (index) => {
    if (!carouselRef.current) return;
    playSound("click");
    const el = carouselRef.current;
    const card = el.querySelector(".carousel-card-item");
    const step = card ? card.offsetWidth + 24 : 380;
    el.scrollTo({
      left: index * step,
      behavior: "smooth"
    });
  };

  // Mouse Drag to Scroll
  const handleMouseDown = (e) => {
    if (e.target.closest("button") || e.target.closest("a")) return;
    isDragging.current = true;
    startX.current = e.pageX - carouselRef.current.offsetLeft;
    scrollLeftStart.current = carouselRef.current.scrollLeft;
    carouselRef.current.style.cursor = "grabbing";
    carouselRef.current.style.scrollBehavior = "auto";
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    e.preventDefault();
    const x = e.pageX - carouselRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.3;
    carouselRef.current.scrollLeft = scrollLeftStart.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    if (isDragging.current) {
      isDragging.current = false;
      if (carouselRef.current) {
        carouselRef.current.style.cursor = "grab";
        carouselRef.current.style.scrollBehavior = "smooth";
      }
    }
  };

  return (
    <div className="projects-carousel-wrapper" style={{ position: "relative", width: "100%" }}>
      {/* Header controls (Heading + Filter Tabs + Arrow Buttons) */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "28px", flexWrap: "wrap", gap: "20px" }}>
        <div>
          <p className="section-label">Selected Work</p>
          <h2 className="section-title" style={{ margin: 0 }}>
            Project <span style={{ background: "linear-gradient(135deg,#3b82f6,#10b981)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Showcase</span>
          </h2>
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          {["All", "AI / ML", "Full-Stack", "UI / 3D"].map((cat) => (
            <button
              key={cat}
              onClick={() => { playSound("click"); setActiveFilter(cat); }}
              style={{
                padding: "8px 16px",
                borderRadius: "100px",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.25s ease",
                border: `1px solid ${activeFilter === cat ? "var(--accent-primary)" : "rgba(255,255,255,0.08)"}`,
                background: activeFilter === cat ? "var(--accent-glow)" : "rgba(255,255,255,0.03)",
                color: activeFilter === cat ? "#fff" : "#94a3b8",
                outline: "none",
              }}
            >
              {cat} ({cat === "All" ? projects.length : projects.filter((p) => p.category === cat).length})
            </button>
          ))}
        </div>

        {/* Carousel Arrow Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button 
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            aria-label="Previous Projects"
            className="carousel-nav-btn"
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              background: canScrollLeft ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)",
              border: `1px solid ${canScrollLeft ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.04)"}`,
              color: canScrollLeft ? "#f1f5f9" : "#475569",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: canScrollLeft ? "pointer" : "not-allowed",
              transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
              backdropFilter: "blur(12px)",
              outline: "none"
            }}
            onMouseEnter={e => {
              if (canScrollLeft) {
                e.currentTarget.style.background = "var(--accent-glow)";
                e.currentTarget.style.borderColor = "var(--accent-primary)";
                e.currentTarget.style.transform = "scale(1.08)";
              }
            }}
            onMouseLeave={e => {
              if (canScrollLeft) {
                e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
                e.currentTarget.style.transform = "none";
              }
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <button 
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            aria-label="Next Projects"
            className="carousel-nav-btn"
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              background: canScrollRight ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)",
              border: `1px solid ${canScrollRight ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.04)"}`,
              color: canScrollRight ? "#f1f5f9" : "#475569",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: canScrollRight ? "pointer" : "not-allowed",
              transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
              backdropFilter: "blur(12px)",
              outline: "none"
            }}
            onMouseEnter={e => {
              if (canScrollRight) {
                e.currentTarget.style.background = "var(--accent-glow)";
                e.currentTarget.style.borderColor = "var(--accent-primary)";
                e.currentTarget.style.transform = "scale(1.08)";
              }
            }}
            onMouseLeave={e => {
              if (canScrollRight) {
                e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
                e.currentTarget.style.transform = "none";
              }
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Carousel Track Container */}
      <div 
        ref={carouselRef}
        className="projects-carousel-track"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        style={{
          display: "flex",
          gap: "24px",
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          scrollBehavior: "smooth",
          paddingBottom: "24px",
          paddingTop: "12px",
          paddingLeft: "4px",
          paddingRight: "4px",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch",
          cursor: "grab",
          userSelect: "none"
        }}
      >
        {filteredProjects.map((p) => (
          <div 
            key={p.title} 
            className="carousel-card-item"
          >
            <ProjectCard project={p} onDemoClick={onDemoClick} />
          </div>
        ))}
      </div>

      {/* Pagination Indicators */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", marginTop: "16px" }}>
        {filteredProjects.map((_, idx) => (
          <button
            key={idx}
            onClick={() => scrollToIndex(idx)}
            aria-label={`Go to project ${idx + 1}`}
            style={{
              width: activeIndex === idx ? "28px" : "8px",
              height: "8px",
              borderRadius: "100px",
              background: activeIndex === idx ? "var(--accent-primary)" : "rgba(255,255,255,0.15)",
              border: "none",
              cursor: "pointer",
              transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
              boxShadow: activeIndex === idx ? "0 0 10px var(--accent-glow)" : "none",
              outline: "none",
              padding: 0
            }}
          />
        ))}
      </div>
    </div>
  );
}

function CertCard({ cert }) {
  const [hov, setHov] = useState(false);
  const isClickable = !!cert.link;
  
  const handleClick = () => {
    if (isClickable) {
      playSound("click");
      window.open(cert.link, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div 
      onMouseEnter={() => setHov(true)} 
      onMouseLeave={() => setHov(false)} 
      onClick={handleClick}
      onKeyDown={isClickable ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleClick(); } } : undefined}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      className="glass-panel"
      style={{
        borderRadius: "16px",
        padding: "24px",
        transform: hov ? "translateY(-4px)" : "none",
        boxShadow: hov && isClickable ? `0 12px 40px ${cert.color}25` : "none",
        cursor: isClickable ? "pointer" : "default"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={{ fontSize: "28px", color: cert.color, filter: `drop-shadow(0 0 8px ${cert.color})` }}>{cert.icon}</div>
        <div style={{ flex: 1 }}>
          <h4 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, color: "#f1f5f9", fontSize: "15px", margin: "0 0 4px" }}>
            {cert.title} {isClickable && <span style={{ fontSize: "11px", color: "#64748b", fontWeight: 400, marginLeft: "4px" }}>↗</span>}
          </h4>
          <p style={{ color: "#64748b", fontSize: "12px", fontFamily: "'Space Grotesk', sans-serif" }}>{cert.org}</p>
        </div>
      </div>
    </div>
  );
}

function Typewriter({ text, speed = 40 }) {
  const [disp, setDisp] = useState("");
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      setDisp(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(t);
    }, speed);
    return () => clearInterval(t);
  }, [text, speed]);
  return <span>{disp}<span style={{ animation: "cursorBlink 1s step-end infinite", color: "#3b82f6" }}>█</span></span>;
}

function Terminal() {
  const [hist, setHist] = useState([{ cmd: "", out: "GAUSWAMI-OS v2.0.4. Type 'help' to initialize." }]);
  const [inp, setInp] = useState("");
  const [accent, setAccent] = useState("#63b3ed");
  const [collapsed, setCollapsed] = useState(() => (typeof window !== "undefined" ? window.innerWidth < 768 : false));
  const endRef = useRef(null);
  const isFirstRender = useRef(true);
  
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [hist]);
  
  const handle = (e) => {
    playSound("type");
    if (e.key === "Enter") {
      const c = inp.trim().toLowerCase();
      setInp("");
      let out = "";
      
      if (c === "help") {
        out = "Commands available: help, whoami, skills, projects, hack, neofetch, clear, theme [blue|emerald|pink]";
      } else if (c === "whoami") {
        out = "Name: Gauswami Ashish Devpuri | Rank: Student CE Engineer | Focus: Intelligent SaaS Systems, Voice & Vision AI, and Full Stack Platforms.";
      } else if (c === "skills") {
        out = "AI, Multimodal & ML | Full-Stack (React 19, Next.js 16, FastAPI, Node/Express, Flask) | Data & Realtime (PostgreSQL, Supabase, Celery, Redis, WebSockets, Scikit-Learn) | Cybersecurity (CLLMSP, OWASP, JWT) | Cloud & Testing (Docker, Pytest, CI/CD) | UI/UX, Maps & 3D";
      } else if (c === "projects") {
        out = "1. UDANPATH (AI Career Counselor & Exam Navigator)\n2. FindIt AI (Smart Multimodal Lost & Found Platform)\n3. NagrikSetu (Smart Civic SaaS Platform)\n4. ZENiX (AI-Powered Voice & Vision Assistant)\n5. Brotherhood Clothing (Luxury Multi-Vendor Fashion Marketplace)\n6. Planto. (Interactive Botanical Storefront)";
      } else if (c === "hack") {
        out = "INITIALIZING DECRYPT PROTOCOL...\n[SYSTEM PORT 443 OPEN]\nBYPASSING FIREWALL DEFENSES...\nACCESS GRANTED. Ashish Devpuri core database terminal online.";
      } else if (c === "neofetch") {
        out = `    /\\_/\\       ashish@gauswami-os
   ( o.o )      ------------------
    > ^ <       OS: GauswamiOS v2.0.4
   /     \\      Kernel: React 19.2.6 & Vite 8.0.12
  /   |   \\     Uptime: 20 Hackathons Completed
 (___|___)    Shell: SpaceGrotesk-Shell
                CPU: Ganpat University B.Tech
                RAM: Supabase / PostgreSQL / REST APIs
                GPU: Gemini API / OpenAI API / Antigravity SDK`;
      } else if (c.startsWith("theme ")) {
        const t = c.split(" ")[1];
        if (t === "blue") { setAccent("#63b3ed"); out = "Theme set to Cyber Blue."; }
        else if (t === "emerald") { setAccent("#10b981"); out = "Theme set to Emerald."; }
        else if (t === "pink") { setAccent("#ec4899"); out = "Theme set to Pink."; }
        else out = `Unknown theme option: ${t}`;
      } else if (c === "clear") { 
        setHist([]); 
        return; 
      } else if (c) {
        out = `Command parsing failure: '${c}'. Type 'help' for options.`;
      }
      
      setHist(p => [...p, { cmd: `root@ashish:~$ ${c}`, out }]);
    }
  };

  return (
    <div style={{ background: "#050a14", border: `1px solid ${accent}45`, borderRadius: "16px", padding: "16px 20px", fontFamily: "monospace", color: accent, fontSize: "14px", height: collapsed ? "auto" : "320px", overflowY: collapsed ? "hidden" : "auto", boxShadow: "0 10px 40px rgba(0,0,0,0.5) inset", transition: "all 0.25s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: collapsed ? 0 : "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#ef4444" }} />
          <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#eab308" }} />
          <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#22c55e" }} />
          <span style={{ fontSize: "11px", color: "#64748b", marginLeft: "6px", fontWeight: 700 }}>ashish@gauswami-os</span>
        </div>
        <button
          type="button"
          onClick={() => { playSound("click"); setCollapsed(!collapsed); }}
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#94a3b8", borderRadius: "8px", padding: "4px 10px", fontSize: "11px", fontFamily: "monospace", cursor: "pointer" }}
        >
          {collapsed ? "Expand ▾" : "Minimize ▴"}
        </button>
      </div>
      {!collapsed && (
        <>
      {hist.map((h, i) => (
        <div key={i} style={{ marginBottom: "10px" }}>
          {h.cmd && <div style={{ color: "#f8fafc", fontWeight: "bold" }}>{h.cmd}</div>}
          {h.out && <div style={{ color: "#93c5fd", marginTop: "4px", whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{h.out}</div>}
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", marginTop: "10px" }}>
        <span style={{ color: "#f8fafc", marginRight: "8px" }}>root@ashish:~$</span>
        <input value={inp} onChange={e => setInp(e.target.value)} onKeyDown={handle} style={{ background: "transparent", border: "none", color: accent, fontFamily: "monospace", fontSize: "14px", outline: "none", flex: 1 }} placeholder="type a command..." />
      </div>
      <div ref={endRef} />
        </>
      )}
    </div>
  );
}

export default function Portfolio() {
  const [theme, setTheme] = useState(() => localStorage.getItem("portfolio-theme") || "blue");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [heroVisible, setHeroVisible] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "", botField: "" });
  const [contactStatus, setContactStatus] = useState("idle"); // "idle" | "submitting" | "success" | "error"
  const [contactFeedback, setContactFeedback] = useState("");
  const [currentView, setCurrentView] = useState("portfolio");
  const [selectedProject, setSelectedProject] = useState(null);
  const [skillFilter, setSkillFilter] = useState("All");
  const [activeSection, setActiveSection] = useState("hero");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen || cmdOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, cmdOpen]);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (contactStatus === "submitting") return;

    setContactStatus("submitting");
    setContactFeedback("");
    playSound("click");

    try {
      const result = await submitContactMessage(contactForm);

      if (result.success) {
        setContactStatus("success");
        setContactFeedback(result.message || "Message sent successfully! I'll get back to you soon.");
        setContactForm({ name: "", email: "", message: "", botField: "" });
      } else {
        setContactStatus("error");
        setContactFeedback(result.error || "Unable to send your message. Please try again.");
      }
    } catch (err) {
      console.error("Contact Form Error:", err);
      setContactStatus("error");
      setContactFeedback("Unable to send your message. Please try again.");
    }
  };

  const handleViewChange = (view, project = null) => {
    window.scrollTo(0, 0);
    if (view === "portfolio") {
      if (window.location.hash) {
        window.history.pushState(null, "", window.location.pathname + window.location.search);
      }
      setSelectedProject(null);
      setCurrentView("portfolio");
      return;
    }
    const nextHash = view === "project-details" && project
      ? `#details/${encodeURIComponent(project.title.toLowerCase().replace(/\s+/g, "-"))}`
      : `#${view}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState({ view }, "", nextHash);
    }
    if (project) setSelectedProject(project);
    setCurrentView(view);
  };

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash === "#findit") {
        setCurrentView("findit");
      } else if (hash === "#zenix") {
        setCurrentView("zenix");
      } else if (hash === "#planto") {
        setCurrentView("planto");
      } else if (hash.startsWith("#details/")) {
        const slug = decodeURIComponent(hash.replace("#details/", ""));
        const match = PROJECTS.find((p) => p.title.toLowerCase().replace(/\s+/g, "-") === slug);
        if (match) {
          setSelectedProject(match);
          setCurrentView("project-details");
          return;
        }
        setCurrentView("portfolio");
      } else {
        setCurrentView("portfolio");
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setHeroVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    window.soundEnabled = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const onScroll = () => setScrollY(window.scrollY);
    const onMove = (e) => setCursor({ x: e.clientX, y: e.clientY });
    window.addEventListener("scroll", onScroll);
    window.addEventListener("mousemove", onMove);
    return () => { 
      window.removeEventListener("scroll", onScroll); 
      window.removeEventListener("mousemove", onMove); 
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["hero", "about", "skills", "projects", "internships", "certs", "education", "contact"];
      const scrollPos = window.scrollY + 250; // offset for scroll spy
      
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return currentView === "planto" ? (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#020408" }} />}><Planto onViewChange={handleViewChange} /></Suspense>
  ) : currentView === "zenix" ? (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#020408" }} />}><Zenix onClose={() => handleViewChange("portfolio")} /></Suspense>
  ) : currentView === "findit" ? (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#020408" }} />}><FindIt onClose={() => handleViewChange("portfolio")} /></Suspense>
  ) : currentView === "project-details" && selectedProject ? (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#020408" }} />}><ProjectDetails project={selectedProject} onClose={() => handleViewChange("portfolio")} /></Suspense>
  ) : (
    <div className={`theme-${theme}`} style={{ background: "#020408", minHeight: "100vh", color: "#fff", fontFamily: "'Space Grotesk', sans-serif", overflowX: "hidden", position: "relative" }}>

      {/* Global Living Cosmic Nebula + Falling Stars Wallpaper */}
      <CosmicWallpaper scrollY={scrollY} />
      
      {/* Top Scroll-Progress Neon Bar */}
      <div
        className="scroll-progress-bar"
        style={{
          width: `${typeof document !== "undefined" && document.documentElement.scrollHeight > window.innerHeight
            ? Math.min(100, Math.max(0, (scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100))
            : 0}%`
        }}
      />

      {/* Global Cursor Glow */}
      <div className="cursor-glow" style={{ left: cursor.x, top: cursor.y }} />

      {/* NAV */}
      <div className="capsule-nav-container" style={{
        background: scrollY > 50 ? "rgba(4, 9, 15, 0.75)" : "rgba(4, 9, 15, 0.45)",
        borderColor: scrollY > 50 ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.08)",
        padding: scrollY > 50 ? "6px 24px" : "8px 32px"
      }}>
        <button type="button" className="capsule-nav-logo" onClick={() => scrollTo("hero")}>
          Ashish
        </button>

        {/* Desktop Navigation */}
        <nav className="capsule-nav-links" aria-label="Primary Navigation">
          {NAV_LINKS.map(l => (
            <button
              key={l.id}
              type="button"
              className={`capsule-nav-link ${activeSection === l.id ? "active" : ""}`}
              onClick={() => scrollTo(l.id)}
            >
              {l.label}
            </button>
          ))}
        </nav>

        {/* System Online badge */}
        <div className="capsule-status">
          <div className="capsule-status-dot" />
          <span className="capsule-status-text">SYSTEM ONLINE</span>
        </div>

        {/* Theme Picker */}
        <div className="capsule-theme-picker">
          <div className={`theme-dot ${theme === "blue" ? "active" : ""}`} style={{ background: "#3b82f6", width: "12px", height: "12px" }} onClick={() => setTheme("blue")} title="Cyber Blue" />
          <div className={`theme-dot ${theme === "purple" ? "active" : ""}`} style={{ background: "#8b5cf6", width: "12px", height: "12px" }} onClick={() => setTheme("purple")} title="Midnight Purple" />
          <div className={`theme-dot ${theme === "emerald" ? "active" : ""}`} style={{ background: "#10b981", width: "12px", height: "12px" }} onClick={() => setTheme("emerald")} title="Emerald Green" />
          <div className={`theme-dot ${theme === "pink" ? "active" : ""}`} style={{ background: "#ec4899", width: "12px", height: "12px" }} onClick={() => setTheme("pink")} title="Neon Pink" />
        </div>

        {/* Sound toggle button */}
        <button 
          className="capsule-sound-btn"
          onClick={() => setSoundEnabled(!soundEnabled)} 
          style={{ background: "transparent", border: "none", color: soundEnabled ? "var(--accent-secondary)" : "#475569", cursor: "pointer", fontSize: "16px", display: "flex", alignItems: "center", transition: "color 0.3s", outline: "none" }}
          title={soundEnabled ? "Mute Sounds" : "Enable Sound FX"}
        >
          {soundEnabled ? "🔊" : "🔇"}
        </button>

        <div className="capsule-connect-btn" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            type="button"
            onClick={() => { playSound("click"); setCmdOpen(true); }}
            title="Command Palette (Ctrl+K)"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#94a3b8",
              borderRadius: "100px",
              padding: "6px 12px",
              fontSize: "11px",
              fontFamily: "monospace",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
          >
            <span>⌘K</span>
          </button>
          <GlowBtn primary onClick={() => scrollTo("contact")} style={{ padding: "8px 20px", fontSize: "12px" }}>Connect ↗</GlowBtn>
        </div>

        {/* Mobile menu hamburger toggle */}
        <button
          type="button"
          className="capsule-mobile-toggle"
          aria-label="Toggle Navigation Menu"
          onClick={() => { playSound("click"); setMenuOpen(!menuOpen); }} 
        >
          <div style={{ width: "100%", height: "2px", background: "#fff", transition: "0.3s", transform: menuOpen ? "rotate(45deg) translate(5px, 5px)" : "none" }} />
          <div style={{ width: "100%", height: "2px", background: "#fff", transition: "0.3s", opacity: menuOpen ? 0 : 1 }} />
          <div style={{ width: "100%", height: "2px", background: "#fff", transition: "0.3s", transform: menuOpen ? "rotate(-45deg) translate(4px, -4px)" : "none" }} />
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      <div style={{
        position: "fixed",
        top: 0,
        right: 0,
        width: "100%",
        height: "100vh",
        background: "rgba(2,4,8,0.98)",
        backdropFilter: "blur(20px)",
        zIndex: 95,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: "36px",
        transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        transform: menuOpen ? "translateX(0)" : "translateX(100%)",
        opacity: menuOpen ? 1 : 0,
        pointerEvents: menuOpen ? "auto" : "none"
      }}>
        {NAV_LINKS.map(l => (
          <button key={l.id} type="button" style={{ background: "transparent", border: "none", fontSize: "26px", fontWeight: 800, fontFamily: "'Syne', sans-serif", color: "#f1f5f9", cursor: "pointer" }} onClick={() => scrollTo(l.id)}>{l.label}</button>
        ))}

        {/* Mobile Theme Selector */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "#94a3b8", fontWeight: 600 }}>Select Theme</span>
          <div className="theme-picker-container" style={{ background: "rgba(255,255,255,0.08)" }}>
            <div className={`theme-dot ${theme === "blue" ? "active" : ""}`} style={{ background: "#3b82f6", width: "18px", height: "18px" }} onClick={() => setTheme("blue")} title="Cyber Blue" />
            <div className={`theme-dot ${theme === "purple" ? "active" : ""}`} style={{ background: "#8b5cf6", width: "18px", height: "18px" }} onClick={() => setTheme("purple")} title="Midnight Purple" />
            <div className={`theme-dot ${theme === "emerald" ? "active" : ""}`} style={{ background: "#10b981", width: "18px", height: "18px" }} onClick={() => setTheme("emerald")} title="Emerald Green" />
            <div className={`theme-dot ${theme === "pink" ? "active" : ""}`} style={{ background: "#ec4899", width: "18px", height: "18px" }} onClick={() => setTheme("pink")} title="Neon Pink" />
          </div>
        </div>

        <button 
          onClick={() => setSoundEnabled(!soundEnabled)} 
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", borderRadius: "30px", padding: "12px 28px", cursor: "pointer", fontSize: "15px", display: "flex", alignItems: "center", gap: "10px", outline: "none" }}
        >
          <span>Sound FX:</span>
          <span style={{ color: soundEnabled ? "var(--accent-secondary)" : "#94a3b8" }}>{soundEnabled ? "ON 🔊" : "OFF 🔇"}</span>
        </button>
        <button 
          type="button"
          onClick={() => { setMenuOpen(false); setCmdOpen(true); }}
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.14)", color: "#e2e8f0", borderRadius: "30px", padding: "12px 26px", cursor: "pointer", fontSize: "14px", fontWeight: 600 }}
        >
          ⌘ Quick Search
        </button>
        <GlowBtn primary onClick={() => scrollTo("contact")}>Connect ↗</GlowBtn>
      </div>

      {/* HERO */}
      <section id="hero" className="hero-section grid-bg">
        <Particles theme={theme} />
        
        {/* Visual Orbs */}
        <div style={{ position: "absolute", top: "25%", left: "55%", width: "550px", height: "550px", background: "radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)", pointerEvents: "none", animation: "pulseGlow 8s infinite" }} />
        <div style={{ position: "absolute", top: "55%", left: "15%", width: "350px", height: "350px", background: "radial-gradient(circle, rgba(var(--accent-glow-rgb), 0.08) 0%, transparent 70%)", pointerEvents: "none", animation: "pulseGlow 12s infinite" }} />

        <div className="hero-layout" style={{ width: "100%", maxWidth: "1280px", margin: "0 auto", display: "grid", gridTemplateColumns: "1.2fr 0.8fr", alignItems: "center", gap: "32px", position: "relative", zIndex: 2 }}>
          
          <div className="hero-content-wrapper" style={{ animation: heroVisible ? "slideIn 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards" : "none" }}>
            <div className="hero-badge" style={{ display: "inline-flex", alignItems: "center", gap: "10px", padding: "8px 20px", borderRadius: "100px", background: "rgba(var(--accent-glow-rgb), 0.08)", border: "1px solid var(--accent-glow)", marginBottom: "32px" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--accent-primary)", animation: "pulseGlow 1.5s infinite" }} />
              <span style={{ fontSize: "11px", color: "var(--accent-secondary)", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>Available for Collaborations</span>
            </div>

            <h1 className="hero-title" style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(34px, 5.5vw, 68px)", fontWeight: 800, lineHeight: 1.05, marginBottom: "24px", letterSpacing: "-0.02em" }}>
              <span style={{ color: "#f1f5f9" }}>GAUSWAMI ASHISH</span><br />
              <span style={{ background: "var(--theme-gradient)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Full-Stack &amp; AI Systems</span>
            </h1>

            <p className="hero-desc" style={{ color: "#94a3b8", fontSize: "clamp(15px, 2vw, 17px)", lineHeight: 1.7, maxWidth: "620px", marginBottom: "36px", minHeight: "56px" }}>
              <Typewriter text="B.Tech Computer Engineering student at Ganpat University. Focused on Generative AI integration and secure full-stack software development." speed={25} />
            </p>

            <div className="hero-actions" style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
              <GlowBtn primary onClick={() => scrollTo("projects")}>View Projects ⬡</GlowBtn>
              <a href="https://drive.google.com/file/d/1omiAJaShbHWiSwm_QEx_OQCCqfQfnOHr/view?usp=sharing" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                <GlowBtn>View Resume 📄</GlowBtn>
              </a>
              <GlowBtn onClick={() => scrollTo("contact")}>Contact Me ↗</GlowBtn>
            </div>

            <div className="hero-social-links" style={{ display: "flex", gap: "20px", alignItems: "center", marginBottom: "40px" }}>
              <a 
                href="https://github.com/gauswamiashih" 
                target="_blank" 
                rel="noopener noreferrer" 
                style={{ color: "#94a3b8", textDecoration: "none", fontSize: "13px", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px", transition: "color 0.3s" }}
                onMouseEnter={e => e.target.style.color = "var(--accent-primary)"}
                onMouseLeave={e => e.target.style.color = "#94a3b8"}
              >
                <span>⌥ GitHub</span>
              </a>
              <span style={{ color: "#2d3748" }}>|</span>
              <a 
                href="https://www.linkedin.com/in/gauswami-ashish-078870293?utm_source=share_via&utm_content=profile&utm_medium=member_android" 
                target="_blank" 
                rel="noopener noreferrer" 
                style={{ color: "#94a3b8", textDecoration: "none", fontSize: "13px", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px", transition: "color 0.3s" }}
                onMouseEnter={e => e.target.style.color = "var(--accent-primary)"}
                onMouseLeave={e => e.target.style.color = "#94a3b8"}
              >
                <span>◈ LinkedIn</span>
              </a>
            </div>

            <div className="hero-tags" style={{ display: "flex", flexWrap: "wrap", gap: "32px" }}>
              {[["Full Stack Dev", "⬡"], ["AI Explorer", "◈"], ["Tech Enthusiast", "◉"], ["Hackathon Competitor", "◆"]].map(([label, icon]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ color: "var(--accent-primary)", fontSize: "16px" }}>{icon}</span>
                  <span style={{ color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Hologram Wireframe Grid */}
          <div className="hero-right" style={{ display: "flex", justifyContent: "flex-end", zIndex: 1 }}>
            <div className="hologram-wireframe" style={{
              width: "clamp(240px, 30vw, 360px)",
              height: "clamp(240px, 30vw, 360px)",
              position: "relative",
              transformStyle: "preserve-3d"
            }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px dashed var(--accent-primary)", transform: "rotateX(75deg) rotateY(15deg)", boxShadow: "0 0 30px var(--accent-glow)" }} />
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px dashed var(--accent-secondary)", transform: "rotateY(75deg) rotateX(15deg)", boxShadow: "0 0 30px var(--accent-glow)" }} />
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "1.5px solid var(--accent-primary)", transform: "rotateZ(45deg)", animation: "spinSlow 12s linear infinite reverse" }} />
              
              {/* Inner core - Stylized Profile Avatar */}
              <div style={{
                position: "absolute",
                top: "15%",
                left: "15%",
                width: "70%",
                height: "70%",
                borderRadius: "50%",
                overflow: "hidden",
                border: "2.5px solid var(--accent-primary)",
                boxShadow: "0 0 35px var(--accent-glow), inset 0 0 20px var(--accent-glow)",
                animation: "float 6s ease-in-out infinite",
                background: "rgba(0, 0, 0, 0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 2
              }}>
                <img 
                  src="/avatar.jpg" 
                  alt="Gauswami Ashish Devpuri Avatar" 
                  style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }}
                  onMouseEnter={e => { e.target.style.transform = "scale(1.08) rotate(1deg)"; }}
                  onMouseLeave={e => { e.target.style.transform = "none"; }}
                />
              </div>

              {/* Orbiting Node 1 Container */}
              <div style={{
                position: "absolute",
                inset: 0,
                animation: "spinSlow 12s linear infinite"
              }}>
                <div style={{
                  position: "absolute",
                  top: "-4px",
                  left: "50%",
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: "var(--accent-secondary)",
                  boxShadow: "0 0 12px var(--accent-secondary)"
                }} />
              </div>

              {/* Orbiting Node 2 Container */}
              <div style={{
                position: "absolute",
                inset: 0,
                animation: "spinSlow 8s linear infinite reverse"
              }}>
                <div style={{
                  position: "absolute",
                  bottom: "-3px",
                  left: "50%",
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: "var(--accent-primary)",
                  boxShadow: "0 0 10px var(--accent-primary)"
                }} />
              </div>

            </div>
          </div>

        </div>

        {/* Scroll Indicator */}
        <div style={{ position: "absolute", bottom: "40px", left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", opacity: 0.5 }}>
          <span style={{ fontSize: "11px", letterSpacing: "0.18em", textTransform: "uppercase", color: "#64748b", fontWeight: 700 }}>Scroll</span>
          <div style={{ width: "1px", height: "40px", background: "linear-gradient(to bottom, var(--accent-primary), transparent)", animation: "pulseGlow 2s infinite" }} />
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" style={{ padding: "120px 8%", position: "relative" }}>
        <div className="about-layout" style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "80px", alignItems: "center" }}>
          
          <div>
            <p className="section-label">Who I Am</p>
            <h2 className="section-title" style={{ marginBottom: "32px" }}>
              Engineering <span style={{ background: "linear-gradient(135deg,#63b3ed,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Tomorrow</span><br />Today.
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "16px", lineHeight: 1.8, marginBottom: "24px" }}>
              I am a B.Tech Computer Engineering student at Ganpat University (2023–2027) with a CGPA of **7.36 / 10**. My focus areas include Generative AI integration, secure software architectures, and cybersecurity.
            </p>
            
            {/* Highlights Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px", marginBottom: "24px" }}>
              {[
                { title: "AI & ML Integration", desc: "Architecting web systems using LLM/AI APIs, prompt engineering frameworks, and AWS Gen AI pipelines." },
                { title: "Cybersecurity & LLM Trust", desc: "Certified LLM Security Professional (CLLMSP) with expertise in prompt injection detection and secure coding." },
                { title: "Full-Stack Development", desc: "Building responsive frontend dashboards, e-commerce cash on delivery checkout layers, and relational schemas." }
              ].map((hl, idx) => (
                <div key={idx} style={{ display: "flex", gap: "16px", alignItems: "start" }}>
                  <div style={{ color: "var(--accent-primary)", fontSize: "16px", marginTop: "4px" }}>⬡</div>
                  <div>
                    <h4 style={{ color: "#f1f5f9", fontSize: "15px", fontWeight: 700, marginBottom: "4px" }}>{hl.title}</h4>
                    <p style={{ color: "#94a3b8", fontSize: "13px", lineHeight: 1.5 }}>{hl.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              {[
                { label: "Projects", val: PROJECTS.length, suffix: "", icon: "◆", color: "#3b82f6" },
                { label: "Technologies", val: SKILLS.reduce((sum, s) => sum + s.items.length, 0), suffix: "+", icon: "◈", color: "#8b5cf6" },
                { label: "Live Demos", val: 4, suffix: "", icon: "⬡", color: "#10b981" },
                { label: "Certs", val: CERTS.length, suffix: "", icon: "◉", color: "#f59e0b" },
              ].map(s => (
                <div 
                  key={s.label} 
                  className="glass-panel" 
                  style={{ borderRadius: "20px", padding: "24px", textAlign: "center", border: "1px solid rgba(255,255,255,0.06)" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = s.color + "50"; e.currentTarget.style.boxShadow = `0 8px 30px ${s.color}20`; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; e.currentTarget.style.boxShadow = "none"; }}
                >
                  <div style={{ fontSize: "24px", color: s.color, marginBottom: "8px", filter: `drop-shadow(0 0 8px ${s.color})` }}>{s.icon}</div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: "36px", fontWeight: 800, color: "#f1f5f9", marginBottom: "6px" }}>
                    <CountUpElement target={s.val} />{s.suffix}
                  </div>
                  <div style={{ color: "#64748b", fontSize: "12px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* GitHub Stats Card with automatic fallback */}
            <div className="glass-panel" style={{ borderRadius: "20px", padding: "24px", display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "center", alignItems: "center" }}>
              <img
                src="https://github-readme-stats-eight-theta.vercel.app/api?username=gauswamiashih&show_icons=true&theme=radical&bg_color=00000000&title_color=63b3ed&icon_color=8b5cf6&text_color=94a3b8&hide_border=true"
                alt="GitHub Stats"
                style={{ height: "160px", maxWidth: "100%" }}
                onError={(e) => { e.currentTarget.style.display = "none"; }}
              />
              <img
                src="https://github-readme-stats-eight-theta.vercel.app/api/top-langs/?username=gauswamiashih&layout=compact&theme=radical&bg_color=00000000&title_color=63b3ed&text_color=94a3b8&hide_border=true"
                alt="Top Languages"
                style={{ height: "160px", maxWidth: "100%" }}
                onError={(e) => { e.currentTarget.style.display = "none"; }}
              />
              <a
                href="https://github.com/gauswamiashih"
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: "12px", color: "#93c5fd", textDecoration: "none", fontWeight: 600, padding: "6px 14px", borderRadius: "100px", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.25)" }}
              >
                github.com/gauswamiashih ↗
              </a>
            </div>

            <Terminal />
          </div>

        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" className="grid-bg" style={{ padding: "120px 8%", position: "relative" }}>
        <div style={{ position: "absolute", top: "50%", right: "5%", width: "450px", height: "450px", background: "radial-gradient(circle, rgba(139,92,246,0.04) 0%, transparent 70%)", pointerEvents: "none" }} />
        
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <p className="section-label">Technical Arsenal</p>
            <h2 className="section-title">Skills &amp; <span style={{ background: "linear-gradient(135deg,#8b5cf6,#ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Expertise</span></h2>
            <p style={{ color: "#94a3b8", fontSize: "14px", maxWidth: "580px", margin: "12px auto 24px" }}>
              {SKILLS.reduce((sum, s) => sum + s.items.length, 0)}+ production technologies across {SKILLS.length} engineering domains—verified across live deployments and internships.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
              {["All", ...SKILLS.map((s) => s.cat)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => { playSound("click"); setSkillFilter(cat); }}
                  style={{
                    padding: "7px 15px",
                    borderRadius: "100px",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.25s ease",
                    border: `1px solid ${skillFilter === cat ? "var(--accent-primary)" : "rgba(255,255,255,0.08)"}`,
                    background: skillFilter === cat ? "var(--accent-glow)" : "rgba(255,255,255,0.03)",
                    color: skillFilter === cat ? "#fff" : "#94a3b8",
                    outline: "none",
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "24px" }}>
            {(skillFilter === "All" ? SKILLS : SKILLS.filter((s) => s.cat === skillFilter)).map((s) => <SkillBar key={s.cat} skill={s} />)}
          </div>
        </div>
      </section>

      {/* PROJECTS CAROUSEL */}
      <section id="projects" style={{ padding: "120px 8%", overflow: "hidden" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <ProjectsCarousel projects={PROJECTS} onDemoClick={(proj) => {
            if (proj?.demoLink === "zenix-trigger") {
              handleViewChange("zenix");
            } else if (proj?.demoLink === "findit-trigger") {
              handleViewChange("findit");
            } else if (proj?.demoLink === "details-trigger") {
              handleViewChange("project-details", proj);
            } else {
              handleViewChange("planto");
            }
          }} />
        </div>
      </section>

      {/* INTERNSHIPS & EXPERIENCE */}
      <section id="internships" className="grid-bg" style={{ padding: "120px 8%", position: "relative" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <p className="section-label">Active Experience</p>
            <h2 className="section-title">Internships &amp; <span style={{ background: "linear-gradient(135deg,#3b82f6,#f97316)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Cohorts</span></h2>
            <p style={{ color: "#94a3b8", fontSize: "15px", maxWidth: "600px", margin: "12px auto 0" }}>
              Ongoing hands-on engineering internships with live progress tracking and public repositories.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "24px" }}>
            {INTERNSHIPS.map((intern, i) => (
              <Reveal key={intern.company} delay={i * 100}>
                <div
                  className="glass-panel"
                  style={{
                    borderRadius: "24px",
                    padding: "28px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    gap: "18px",
                    border: `1px solid ${intern.color}30`,
                    transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)"
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = intern.color + "70"; e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 16px 40px ${intern.color}18`; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = intern.color + "30"; e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontSize: "12px", fontWeight: 700, color: intern.color, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>
                        {intern.company}
                      </div>
                      <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: "21px", fontWeight: 800, color: "#f8fafc", margin: 0 }}>
                        {intern.role}
                      </h3>
                    </div>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 700, padding: "5px 12px", borderRadius: "100px", background: "rgba(245, 158, 11, 0.14)", color: "#fbbf24", border: "1px solid rgba(245, 158, 11, 0.35)" }}>
                      <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#fbbf24", animation: "pulseGlow 1.5s infinite" }} />
                      {intern.status}
                    </span>
                  </div>

                  <p style={{ color: "#94a3b8", fontSize: "13.5px", lineHeight: 1.65, margin: 0 }}>
                    {intern.desc}
                  </p>

                  {/* Work & Progress Milestones */}
                  <div style={{ background: "rgba(3, 7, 18, 0.55)", borderRadius: "14px", padding: "14px 16px", border: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontWeight: 700, color: "#cbd5e1", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "2px" }}>
                      <span>Work &amp; Progress</span>
                      <span style={{ color: intern.color }}>{intern.phase}</span>
                    </div>
                    {intern.milestones.map((m) => (
                      <div key={m.label} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "12.5px", color: m.state === "pending" ? "#64748b" : "#e2e8f0" }}>
                        <span style={{ fontSize: "12px", color: m.state === "done" ? "#10b981" : m.state === "active" ? "#fbbf24" : "#475569", fontWeight: 700, minWidth: "16px" }}>
                          {m.state === "done" ? "✓" : m.state === "active" ? "◐" : "○"}
                        </span>
                        <span style={{ flex: 1 }}>{m.label}</span>
                        <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: m.state === "done" ? "#34d399" : m.state === "active" ? "#fbbf24" : "#64748b" }}>
                          {m.state === "done" ? "Done" : m.state === "active" ? "Working" : "Pending"}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {intern.tech.map((t) => (
                      <span key={t} style={{ fontSize: "11px", padding: "4px 10px", borderRadius: "100px", background: "rgba(255,255,255,0.03)", color: "#94a3b8", border: "1px solid rgba(255,255,255,0.06)" }}>
                        {t}
                      </span>
                    ))}
                  </div>

                  <a
                    href={intern.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      marginTop: "auto",
                      display: "block",
                      textAlign: "center",
                      textDecoration: "none",
                      padding: "12px",
                      borderRadius: "12px",
                      background: `${intern.color}18`,
                      color: intern.color,
                      border: `1px solid ${intern.color}35`,
                      fontWeight: 600,
                      fontSize: "13px",
                      transition: "all 0.3s"
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = intern.color + "30"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = intern.color + "18"; }}
                  >
                    View Repository Progress ⌥
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CERTIFICATIONS */}
      <section id="certs" style={{ padding: "120px 8%" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "80px" }}>
            <p className="section-label">Recognition</p>
            <h2 className="section-title">Achievements &amp; <span style={{ background: "linear-gradient(135deg,#10b981,#3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Certifications</span></h2>
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
            {CERTS.map((c, i) => (
              <Reveal key={c.title} delay={i * 80}>
                <CertCard cert={c} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* EDUCATION & COURSEWORK */}
      <section id="education" className="grid-bg" style={{ padding: "120px 8%", position: "relative" }}>
        <div style={{ position: "absolute", top: "50%", right: "5%", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(16,185,129,0.03) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "56px" }}>
            <p className="section-label">Academic &amp; Technical Foundation</p>
            <h2 className="section-title">Education &amp; <span style={{ background: "linear-gradient(135deg,#10b981,#34d399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Coursework</span></h2>
          </div>

          {/* Featured University & Degree Banner */}
          <Reveal delay={80}>
            <div className="glass-panel" style={{ borderRadius: "24px", padding: "32px", border: "1px solid rgba(16,185,129,0.22)", position: "relative", overflow: "hidden", marginBottom: "24px" }}>
              <div style={{ position: "absolute", bottom: "-25%", right: "-5%", width: "260px", height: "260px", background: "radial-gradient(circle, rgba(16,185,129,0.1), transparent 70%)", pointerEvents: "none" }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "24px" }}>
                <div style={{ display: "flex", gap: "18px", alignItems: "center", flex: "1 1 340px" }}>
                  <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", flexShrink: 0 }}>🎓</div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "4px" }}>
                      <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: "22px", fontWeight: 800, color: "#f1f5f9", margin: 0 }}>Ganpat University (UVPCE)</h3>
                      <span style={{ fontSize: "11px", fontWeight: 700, color: "#10b981", border: "1px solid rgba(16,185,129,0.3)", background: "rgba(16,185,129,0.08)", padding: "3px 10px", borderRadius: "100px" }}>2023 – 2027</span>
                    </div>
                    <h4 style={{ color: "#e2e8f0", fontSize: "15px", fontWeight: 700, margin: "0 0 4px" }}>B.Tech in Computer Engineering</h4>
                    <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>U. V. Patel College of Engineering · Mehsana, Gujarat, India</p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "center" }}>
                  <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", padding: "12px 18px", borderRadius: "14px" }}>
                    <div style={{ fontSize: "10px", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Cumulative CGPA</div>
                    <div style={{ fontSize: "19px", color: "#10b981", fontFamily: "'Syne', sans-serif", fontWeight: 800 }}>7.36 / 10</div>
                  </div>
                  <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", padding: "12px 18px", borderRadius: "14px" }}>
                    <div style={{ fontSize: "10px", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Focus Track</div>
                    <div style={{ fontSize: "13px", color: "#e2e8f0", fontWeight: 700 }}>AI Systems · Full-Stack · Security</div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Balanced 2x2 Coursework & Tooling Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "20px", alignItems: "stretch" }}>
            {[
              {
                icon: "📚",
                title: "Core CS Coursework",
                color: "#10b981",
                textColor: "#a7f3d0",
                items: ["DSA", "OOP", "DBMS", "Operating Systems", "Computer Networks", "Software Engineering", "Machine Learning", "Ethical Hacking"]
              },
              {
                icon: "🛠️",
                title: "Developer Environment",
                color: "#3b82f6",
                textColor: "#93c5fd",
                items: ["Git & GitHub", "VS Code", "Docker", "Pytest", "Jupyter Notebook", "Vercel", "Linux"]
              },
              {
                icon: "🤖",
                title: "AI & Agentic Tooling",
                color: "#8b5cf6",
                textColor: "#c4b5fd",
                items: ["Gemini API", "OpenAI / CLIP", "Claude", "Hugging Face", "Prompt Engineering", "Antigravity"]
              },
              {
                icon: "🛡️",
                title: "Cybersecurity & Recon",
                color: "#ef4444",
                textColor: "#fca5a5",
                items: ["Kali Linux", "Nmap", "Wireshark", "Maltego", "OpenVAS", "OWASP Top 10"]
              }
            ].map((card, idx) => (
              <Reveal key={card.title} delay={120 + idx * 60}>
                <div
                  className="glass-panel"
                  style={{ borderRadius: "24px", padding: "28px", border: "1px solid rgba(255,255,255,0.06)", height: "100%", display: "flex", flexDirection: "column", transition: "all 0.3s ease" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = card.color + "50"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                    <span style={{ fontSize: "22px" }}>{card.icon}</span>
                    <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 800, color: "#f1f5f9", margin: 0 }}>{card.title}</h3>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", flex: 1, alignContent: "flex-start" }}>
                    {card.items.map((item) => (
                      <span
                        key={item}
                        style={{
                          fontSize: "12px",
                          padding: "5px 12px",
                          borderRadius: "100px",
                          background: `${card.color}12`,
                          color: card.textColor,
                          border: `1px solid ${card.color}30`,
                          fontWeight: 600,
                          transition: "all 0.25s"
                        }}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="grid-bg" style={{ padding: "120px 8%" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <p className="section-label">Let's Build</p>
            <h2 className="section-title">Get in <span style={{ background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Touch</span></h2>
            <p style={{ color: "#94a3b8", marginTop: "16px", fontSize: "16px" }}>Have an idea, a project, or just want to connect? Let's talk.</p>
          </div>

          {contactStatus === "success" ? (
            <div className="glass-panel" style={{ borderRadius: "24px", padding: "64px 32px", textAlign: "center", borderColor: "rgba(16,185,129,0.4)" }}>
              <div style={{ fontSize: "56px", marginBottom: "20px", color: "#10b981", animation: "pulseGlow 2s infinite" }}>✓</div>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: "26px", fontWeight: 800, color: "#f1f5f9", marginBottom: "12px" }}>Transmission Completed</h3>
              <p style={{ color: "#94a3b8", maxWidth: "480px", margin: "0 auto 24px", lineHeight: 1.6 }}>{contactFeedback}</p>
              <div>
                <GlowBtn onClick={() => { setContactStatus("idle"); setContactFeedback(""); }}>Send Another Message</GlowBtn>
              </div>
            </div>
          ) : (
            <form 
              onSubmit={handleContactSubmit} 
              className="glass-panel" 
              style={{ borderRadius: "24px", padding: "48px 36px", position: "relative" }}
            >
              {/* Anti-spam honeypot (hidden from real users) */}
              <input 
                type="text" 
                name="botField" 
                value={contactForm.botField} 
                onChange={(e) => setContactForm({ ...contactForm, botField: e.target.value })} 
                style={{ display: "none" }} 
                tabIndex={-1} 
                autoComplete="off" 
              />

              {contactStatus === "error" && contactFeedback && (
                <div style={{ 
                  background: "rgba(239,68,68,0.1)", 
                  border: "1px solid rgba(239,68,68,0.3)", 
                  color: "#fca5a5", 
                  padding: "14px 18px", 
                  borderRadius: "12px", 
                  marginBottom: "24px",
                  fontSize: "14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px"
                }}>
                  <span style={{ fontSize: "16px" }}>⚠️</span>
                  <span>{contactFeedback}</span>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px", marginBottom: "20px" }}>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Your Name" 
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  disabled={contactStatus === "submitting"}
                  required 
                />
                <input 
                  type="email" 
                  className="form-input" 
                  placeholder="Your Email" 
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  disabled={contactStatus === "submitting"}
                  required 
                />
              </div>
              <textarea 
                className="form-input" 
                placeholder="Your message..." 
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                disabled={contactStatus === "submitting"}
                rows={5}
                required 
                style={{ marginBottom: "28px", minHeight: "120px", resize: "vertical" }} 
              />
              
              <GlowBtn 
                primary 
                type="submit" 
                disabled={contactStatus === "submitting"}
                style={{ 
                  opacity: contactStatus === "submitting" ? 0.7 : 1, 
                  cursor: contactStatus === "submitting" ? "not-allowed" : "pointer" 
                }}
              >
                {contactStatus === "submitting" 
                  ? "Sending..." 
                  : contactStatus === "error" 
                    ? "Try Again ↻" 
                    : "Send Message ↗"}
              </GlowBtn>
            </form>
          )}

          {/* Socials */}
          <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginTop: "56px", flexWrap: "wrap" }}>
            {[
              { label: "GitHub", icon: "⌥", href: "https://github.com/gauswamiashih" },
              { label: "LinkedIn", icon: "◈", href: "https://www.linkedin.com/in/gauswami-ashish-078870293?utm_source=share_via&utm_content=profile&utm_medium=member_android" },
              { label: "Email", icon: "◉", href: "mailto:gauswamiashish760@gmail.com" },
              { label: "Instagram", icon: "◆", href: "https://www.instagram.com/gauswami_8_07_18?igsh=MXQxMmdqM3A2YXN0ZQ==" },
            ].map(s => (
              <a 
                key={s.label} 
                href={s.href} 
                target="_blank" 
                rel="noopener noreferrer"
                className="glass-panel"
                style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "12px", 
                  color: "#94a3b8", 
                  textDecoration: "none", 
                  transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)", 
                  padding: "16px 24px", 
                  borderRadius: "14px", 
                  border: "1px solid rgba(255,255,255,0.05)" 
                }}
                onMouseEnter={e => { e.currentTarget.style.color = "#63b3ed"; e.currentTarget.style.borderColor = "rgba(99,179,237,0.3)"; e.currentTarget.style.background = "rgba(99,179,237,0.05)"; }}
                onMouseLeave={e => { e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"; e.currentTarget.style.background = "transparent"; }}
              >
                <span style={{ fontSize: "20px" }}>{s.icon}</span>
                <span style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>{s.label}</span>
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                playSound("click");
                navigator.clipboard?.writeText("gauswamiashish760@gmail.com");
                setEmailCopied(true);
                setTimeout(() => setEmailCopied(false), 2000);
              }}
              className="glass-panel"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                color: emailCopied ? "#34d399" : "#94a3b8",
                cursor: "pointer",
                transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                padding: "16px 24px",
                borderRadius: "14px",
                border: `1px solid ${emailCopied ? "rgba(16,185,129,0.45)" : "rgba(255,255,255,0.05)"}`,
                background: emailCopied ? "rgba(16,185,129,0.08)" : "transparent",
                fontFamily: "inherit"
              }}
            >
              <span style={{ fontSize: "18px" }}>{emailCopied ? "✓" : "📋"}</span>
              <span style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                {emailCopied ? "Email Copied" : "Copy Email"}
              </span>
            </button>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ padding: "48px 8%", borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "24px" }}>
        <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "18px", background: "linear-gradient(135deg,#63b3ed,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Gauswami Ashish</div>
        <div style={{ color: "#94a3b8", fontSize: "13px" }}>
          Designed &amp; Engineered by{" "}
          <span style={{ background: "linear-gradient(135deg,#63b3ed,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontWeight: 600 }}>Ashish Devpuri</span>
          {" "}· {new Date().getFullYear()}
        </div>
        <div style={{ color: "#fbbf24", fontSize: "11px", letterSpacing: "0.08em", fontWeight: 700 }}>B.TECH · COMPUTER ENGINEERING · GANPAT UNIVERSITY</div>
      </footer>

      {/* Back-to-Top Floating Pill */}
      {scrollY > 450 && (
        <button
          type="button"
          onClick={() => { playSound("click"); scrollTo("hero"); }}
          aria-label="Back to top"
          title="Back to top"
          style={{
            position: "fixed",
            bottom: "24px",
            left: "24px",
            zIndex: 900,
            padding: "10px 14px",
            borderRadius: "100px",
            background: "rgba(10, 15, 28, 0.85)",
            backdropFilter: "blur(14px)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            color: "#e2e8f0",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.45)",
            transition: "all 0.25s ease",
          }}
        >
          ↑ Top
        </button>
      )}

      {/* PORTFOLIO AI CHATBOT WIDGET */}
      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onScrollTo={scrollTo}
        onOpenPortal={(view, proj) => handleViewChange(view, proj)}
        onSetTheme={setTheme}
      />

      <PortfolioChatbot 
        onOpenZenix={() => handleViewChange("zenix")} 
        onOpenFindIt={() => handleViewChange("findit")}
        onScrollToSection={scrollTo} 
      />

    </div>
  );
}
