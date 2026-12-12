import { useState } from "react";
import "./ProjectDetails.css";

export default function ProjectDetails({ project, onClose }) {
  const [activeTab, setActiveTab] = useState("overview");

  if (!project) return null;

  const details = project.details || {};
  const accent = project.color || "#3b82f6";

  return (
    <div className="proj-details-portal">
      {/* Top Bar */}
      <header className="proj-details-topbar" style={{ borderBottomColor: `${accent}28` }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <button className="proj-details-btn" onClick={onClose}>
            <span>←</span> Back to Portfolio
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: accent, boxShadow: `0 0 12px ${accent}` }} />
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "18px" }}>{project.title}</span>
            <span style={{ fontSize: "11px", fontWeight: 700, padding: "3px 10px", borderRadius: "100px", background: `${accent}18`, color: accent, border: `1px solid ${accent}35` }}>
              {project.badge || project.category}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          {project.demoLink && project.demoLink.startsWith("http") && (
            <a
              href={project.demoLink}
              target="_blank"
              rel="noopener noreferrer"
              className="proj-details-btn"
              style={{ background: `${accent}22`, borderColor: `${accent}50`, color: accent }}
            >
              Live Demo ↗
            </a>
          )}
          {project.githubLink && (
            <a
              href={project.githubLink}
              target="_blank"
              rel="noopener noreferrer"
              className="proj-details-btn"
            >
              GitHub ⌥
            </a>
          )}
        </div>
      </header>

      <main className="proj-details-container">
        {/* Hero Card */}
        <section className="proj-details-hero" style={{ border: `1px solid ${accent}30` }}>
          <div style={{ fontSize: "12px", fontWeight: 700, color: accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "8px" }}>
            {project.subtitle}
          </div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800, marginBottom: "14px", lineHeight: 1.1 }}>
            {details.headline || project.title}
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "15px", lineHeight: 1.7, maxWidth: "820px", marginBottom: "20px" }}>
            {details.summary || project.desc}
          </p>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
            {project.tech.map((t) => (
              <span key={t} style={{ fontSize: "12px", padding: "5px 12px", borderRadius: "100px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#cbd5e1" }}>
                {t}
              </span>
            ))}
          </div>

          {details.kpis && (
            <div className="proj-details-grid-3" style={{ marginBottom: 0 }}>
              {details.kpis.map((kpi) => (
                <div key={kpi.label} style={{ background: "rgba(3, 7, 18, 0.65)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "14px", padding: "16px" }}>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: "22px", fontWeight: 800, color: accent, marginBottom: "4px" }}>
                    {kpi.value}
                  </div>
                  <div style={{ fontSize: "12px", color: "#94a3b8" }}>{kpi.label}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Sub-navigation Tabs */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "22px" }}>
          {[
            { id: "overview", label: "Core Features & Impact" },
            { id: "architecture", label: "Architecture & Stack" },
            ...(details.accounts ? [{ id: "accounts", label: "Demo Accounts & Roles" }] : []),
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "9px 18px",
                borderRadius: "100px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
                border: `1px solid ${activeTab === tab.id ? accent : "rgba(255,255,255,0.08)"}`,
                background: activeTab === tab.id ? `${accent}22` : "rgba(255,255,255,0.03)",
                color: activeTab === tab.id ? "#fff" : "#94a3b8",
                transition: "all 0.2s ease",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="proj-details-grid-2">
            <div className="proj-details-card">
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, marginBottom: "14px", color: "#f8fafc" }}>
                ✨ Key Capabilities
              </h2>
              <ul style={{ margin: 0, paddingLeft: "18px", color: "#94a3b8", fontSize: "14px", lineHeight: 1.85 }}>
                {(details.features || []).map((f) => (
                  <li key={f.title}>
                    <strong style={{ color: "#e2e8f0" }}>{f.title}:</strong> {f.desc}
                  </li>
                ))}
              </ul>
            </div>

            <div className="proj-details-card">
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, marginBottom: "14px", color: "#f8fafc" }}>
                🎯 Problems Solved &amp; Security
              </h2>
              <ul style={{ margin: 0, paddingLeft: "18px", color: "#94a3b8", fontSize: "14px", lineHeight: 1.85 }}>
                {(details.highlights || []).map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Architecture Tab */}
        {activeTab === "architecture" && (
          <div className="proj-details-grid-3">
            {(details.architecture || []).map((layer) => (
              <div key={layer.layer} className="proj-details-card">
                <div style={{ fontSize: "14px", fontWeight: 700, color: accent, marginBottom: "8px" }}>{layer.layer}</div>
                <div style={{ fontSize: "13px", color: "#94a3b8", lineHeight: 1.65 }}>{layer.tech}</div>
              </div>
            ))}
          </div>
        )}

        {/* Demo Accounts Tab (e.g., UDANPATH) */}
        {activeTab === "accounts" && details.accounts && (
          <div className="proj-details-card">
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, marginBottom: "14px", color: "#f8fafc" }}>
              🌟 Available Test &amp; Role-Based Accounts
            </h2>
            <div className="proj-details-grid-2" style={{ marginBottom: 0 }}>
              {details.accounts.map((acc) => (
                <div key={acc.role} style={{ background: "rgba(3,7,18,0.65)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "14px", padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <strong style={{ color: accent, fontSize: "14px" }}>{acc.role}</strong>
                    <span style={{ fontSize: "11px", color: "#34d399", fontFamily: "monospace" }}>{acc.creds}</span>
                  </div>
                  <div style={{ fontSize: "13px", color: "#94a3b8" }}>{acc.access}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
