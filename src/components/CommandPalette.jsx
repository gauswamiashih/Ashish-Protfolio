import { useState, useEffect, useRef, useMemo } from "react";
import { NAV_LINKS, PROJECTS } from "../data/portfolioData.jsx";

export default function CommandPalette({ isOpen, onClose, onScrollTo, onOpenPortal, onSetTheme }) {
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);

  const actions = useMemo(() => {
    const navItems = NAV_LINKS.map((l) => ({
      id: `nav-${l.id}`,
      group: "Sections",
      label: `Go to ${l.label}`,
      hint: `#${l.id}`,
      run: () => onScrollTo(l.id),
    }));

    const projectItems = PROJECTS.map((p) => ({
      id: `proj-${p.title}`,
      group: "Projects & Portals",
      label: p.portalTrigger ? `Open ${p.title} Details` : p.demoLink?.endsWith("-trigger") ? `Launch ${p.title} Portal` : `View ${p.title}`,
      hint: p.category,
      run: () => {
        if (p.portalTrigger === "findit") onOpenPortal("findit");
        else if (p.portalTrigger === "details") onOpenPortal("project-details", p);
        else if (p.demoLink === "zenix-trigger") onOpenPortal("zenix");
        else if (p.demoLink === "planto-trigger") onOpenPortal("planto");
        else if (p.demoLink) window.open(p.demoLink, "_blank", "noopener,noreferrer");
      },
    }));

    const themeItems = [
      { id: "theme-blue", group: "Themes", label: "Theme: Cyber Blue", hint: "#3b82f6", run: () => onSetTheme("blue") },
      { id: "theme-purple", group: "Themes", label: "Theme: Midnight Purple", hint: "#8b5cf6", run: () => onSetTheme("purple") },
      { id: "theme-emerald", group: "Themes", label: "Theme: Emerald Green", hint: "#10b981", run: () => onSetTheme("emerald") },
      { id: "theme-pink", group: "Themes", label: "Theme: Neon Pink", hint: "#ec4899", run: () => onSetTheme("pink") },
    ];

    const quickItems = [
      {
        id: "copy-email",
        group: "Quick Actions",
        label: copied ? "Copied: gauswamiashish760@gmail.com ✓" : "Copy Email Address",
        hint: "gauswamiashish760@gmail.com",
        keepOpen: true,
        run: () => {
          navigator.clipboard?.writeText("gauswamiashish760@gmail.com");
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        },
      },
      {
        id: "open-github",
        group: "Quick Actions",
        label: "Open GitHub Profile",
        hint: "github.com/gauswamiashih",
        run: () => window.open("https://github.com/gauswamiashih", "_blank", "noopener,noreferrer"),
      },
    ];

    return [...projectItems, ...navItems, ...themeItems, ...quickItems];
  }, [copied, onOpenPortal, onScrollTo, onSetTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q));
  }, [actions, query]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const safeActiveIdx = Math.min(activeIdx, Math.max(filtered.length - 1, 0));

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === "Enter" && filtered[safeActiveIdx]) {
      e.preventDefault();
      const item = filtered[safeActiveIdx];
      item.run();
      if (!item.keepOpen) onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
        background: "rgba(2, 4, 8, 0.72)",
        backdropFilter: "blur(10px)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: "12vh",
        paddingLeft: "16px",
        paddingRight: "16px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
        style={{
          width: "100%",
          maxWidth: "560px",
          background: "rgba(10, 15, 28, 0.96)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          borderRadius: "20px",
          boxShadow: "0 25px 70px rgba(0, 0, 0, 0.75), 0 0 40px var(--accent-glow)",
          overflow: "hidden",
          fontFamily: "'Space Grotesk', sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px 20px", borderBottom: "1px solid rgba(255, 255, 255, 0.08)" }}>
          <span style={{ color: "var(--accent-primary)", fontSize: "16px" }}>⌘</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActiveIdx(0); }}
            placeholder="Search projects, sections, themes, or actions..."
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#f8fafc",
              fontSize: "14px",
              fontFamily: "inherit",
            }}
          />
          <button
            type="button"
            onClick={onClose}
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#94a3b8", borderRadius: "6px", padding: "3px 8px", fontSize: "11px", cursor: "pointer" }}
          >
            ESC
          </button>
        </div>

        <div style={{ maxHeight: "340px", overflowY: "auto", padding: "10px" }}>
          {filtered.length === 0 ? (
            <div style={{ padding: "24px", textAlign: "center", color: "#64748b", fontSize: "13px" }}>
              No matching commands found.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  item.run();
                  if (!item.keepOpen) onClose();
                }}
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 14px",
                  borderRadius: "12px",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  background: idx === safeActiveIdx ? "rgba(255, 255, 255, 0.08)" : "transparent",
                  color: idx === safeActiveIdx ? "#fff" : "#cbd5e1",
                  transition: "background 0.15s ease",
                }}
              >
                <div>
                  <div style={{ fontSize: "13.5px", fontWeight: 600 }}>{item.label}</div>
                  <div style={{ fontSize: "11px", color: "#64748b" }}>{item.group}</div>
                </div>
                <span style={{ fontSize: "11px", color: "var(--accent-secondary)", fontFamily: "monospace" }}>
                  {item.hint}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
