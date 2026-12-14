import { useState, useMemo } from "react";
import "./FindIt.css";

const SAMPLE_PAIRS = [
  {
    id: "bag",
    lostTitle: "Blue Bag",
    lostDesc: "Lost near Central Library 2nd floor reading hall, has silver zipper.",
    foundTitle: "Navy Backpack",
    foundDesc: "Found dark blue canvas backpack with metallic zip near library stairs.",
    sImage: 0.91,
    sText: 0.86,
    distanceKm: 0.35,
    category: "Bags & Backpacks",
  },
  {
    id: "laptop",
    lostTitle: "Silver MacBook Pro 14\"",
    lostDesc: "Space silver laptop in gray sleeve with a small dev sticker on lid.",
    foundTitle: "Aluminum Laptop + Sleeve",
    foundDesc: "Found silver notebook computer inside padded pouch at Engineering Block B.",
    sImage: 0.88,
    sText: 0.79,
    distanceKm: 1.15,
    category: "Electronics",
  },
  {
    id: "wallet",
    lostTitle: "Black Leather Wallet",
    lostDesc: "Slim bifold wallet with university ID card and transit pass.",
    foundTitle: "Dark Cardholder",
    foundDesc: "Found black leather card wallet near the North Gate bus stop.",
    sImage: 0.76,
    sText: 0.72,
    distanceKm: 2.4,
    category: "Accessories",
  },
  {
    id: "keys",
    lostTitle: "Honda Car Key Fob",
    lostDesc: "Black smart key fob with red lanyard and brass house key.",
    foundTitle: "Red Keychain & Remote",
    foundDesc: "Found vehicle remote key on red strap at Sports Complex parking.",
    sImage: 0.62,
    sText: 0.58,
    distanceKm: 4.8,
    category: "Keys",
  },
];

const API_ENDPOINTS = [
  { method: "POST", path: "/api/v1/auth/register", desc: "Register user & sync to PostgreSQL", group: "Auth" },
  { method: "POST", path: "/api/v1/auth/login", desc: "Login & receive Supabase JWT token", group: "Auth" },
  { method: "GET", path: "/api/v1/auth/me", desc: "Retrieve validated current user", group: "Auth" },
  { method: "GET", path: "/api/v1/items", desc: "List lost/found items with filters & pagination", group: "Items" },
  { method: "POST", path: "/api/v1/items/form", desc: "Create item with MIME-validated image upload", group: "Items" },
  { method: "GET", path: "/api/v1/items/search", desc: "Search items by query, category & Haversine radius", group: "Items" },
  { method: "POST", path: "/api/v1/matches/item/{id}/analyze", desc: "Trigger Celery CLIP ViT-B/32 matching", group: "AI" },
  { method: "GET", path: "/api/v1/chats", desc: "List active privacy-preserving match chats", group: "Chat" },
  { method: "WS", path: "/api/v1/chats/ws/{chat_id}", desc: "Real-time WebSocket chat room connection", group: "Chat" },
  { method: "GET", path: "/api/v1/qr/item/{item_id}", desc: "Generate instant PNG QR code for physical tags", group: "QR" },
  { method: "GET", path: "/api/v1/admin/stats", desc: "Admin analytics, moderation & item status", group: "Admin" },
  { method: "GET", path: "/api/v1/health", desc: "System health check for Render / Cloud Run", group: "System" },
];

const DB_MODELS = [
  { name: "User", fields: "id, email, role (user/admin), status, metadata", note: "Synced from Supabase Auth JWT" },
  { name: "Item", fields: "id, title, description, category, status, lat, lng, image_url, embedding[512]", note: "Cloudinary image + 512-dim CLIP vector" },
  { name: "Match", fields: "id, lost_item_id, found_item_id, score, status (pending/confirmed/rejected)", note: "Unique constraint prevents duplicate pairs" },
  { name: "Notification", fields: "id, user_id, match_id, message, is_read, created_at", note: "Dispatched when S_total >= 0.65" },
  { name: "Chat & Message", fields: "chat_id, match_id, sender_id, content, status, timestamp", note: "Privacy-preserving room without exposing phone/email" },
];

export default function FindIt({ onClose }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedPairId, setSelectedPairId] = useState("bag");
  const [wImage, setWImage] = useState(0.6);
  const [radiusKm, setRadiusKm] = useState(3.0);
  const [apiFilter, setApiFilter] = useState("All");

  const wText = Number((1 - wImage).toFixed(2));
  const selectedPair = SAMPLE_PAIRS.find((p) => p.id === selectedPairId) || SAMPLE_PAIRS[0];

  const sTotal = useMemo(() => {
    return Number((wImage * selectedPair.sImage + wText * selectedPair.sText).toFixed(3));
  }, [wImage, wText, selectedPair]);

  const isMatch = sTotal >= 0.65 && selectedPair.distanceKm <= radiusKm;

  const filteredEndpoints = apiFilter === "All"
    ? API_ENDPOINTS
    : API_ENDPOINTS.filter((ep) => ep.group === apiFilter);

  return (
    <div className="findit-portal">
      {/* Top Navigation */}
      <header className="findit-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
          <button className="findit-back-btn" onClick={onClose}>
            <span>←</span> Back to Portfolio
          </button>
          <div className="findit-brand">
            <span className="findit-logo-dot" />
            <span className="findit-brand-title">FindIt AI</span>
            <span className="findit-brand-badge">CLIP ViT-B/32 · FastAPI</span>
            <a
              href="https://find-it-ai-liard.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="findit-back-btn"
              style={{ textDecoration: "none", background: "rgba(6, 182, 212, 0.16)", borderColor: "rgba(6, 182, 212, 0.45)", color: "#67e8f9" }}
            >
              Live Demo ↗
            </a>
            <a
              href="https://github.com/gauswamiashih/FindIt-AI"
              target="_blank"
              rel="noopener noreferrer"
              className="findit-back-btn"
              style={{ textDecoration: "none" }}
            >
              GitHub ⌥
            </a>
          </div>
        </div>

        <nav className="findit-tabs" aria-label="FindIt AI Sections">
          {[
            { id: "overview", label: "AI Match Simulator" },
            { id: "architecture", label: "Architecture & Stack" },
            { id: "api", label: "API & Schema" },
            { id: "security", label: "Security & 62 Tests" },
          ].map((tab) => (
            <button
              key={tab.id}
              className={`findit-tab ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="findit-container">
        {/* Hero Overview */}
        <section className="findit-hero">
          <div className="findit-hero-grid">
            <div>
              <div style={{ fontSize: "12px", fontWeight: 700, color: "#22d3ee", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "10px" }}>
                Smart Multimodal Lost &amp; Found Platform
              </div>
              <h1 className="findit-hero-title">
                Reconnect Lost Belongings with{" "}
                <span className="findit-gradient-text">Multimodal AI &amp; Geolocation</span>
              </h1>
              <p className="findit-hero-desc">
                FindIt AI solves manual keyword bottlenecks, lack of visual search, privacy exposure, and geographic inaccuracy by combining OpenAI CLIP ViT-B/32 512-dim embeddings, Haversine spatial filtering, Celery/Redis async workers, and real-time WebSocket chat.
              </p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {["React 19 + Vite", "FastAPI + SQLAlchemy", "PyTorch CLIP ViT-B/32", "Supabase Auth", "Celery + Redis", "Docker Compose"].map((tag) => (
                  <span key={tag} style={{ fontSize: "12px", padding: "5px 12px", borderRadius: "100px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#cbd5e1" }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="findit-kpi-grid">
              <div className="findit-kpi-card">
                <div className="findit-kpi-val">512-dim</div>
                <div className="findit-kpi-lbl">CLIP Image + Text Embeddings</div>
              </div>
              <div className="findit-kpi-card">
                <div className="findit-kpi-val" style={{ color: "#10b981" }}>≥ 0.65</div>
                <div className="findit-kpi-lbl">Weighted Match Threshold</div>
              </div>
              <div className="findit-kpi-card">
                <div className="findit-kpi-val" style={{ color: "#a855f7" }}>62 / 62</div>
                <div className="findit-kpi-lbl">Pytest Suite (&lt; 7s)</div>
              </div>
              <div className="findit-kpi-card">
                <div className="findit-kpi-val" style={{ color: "#f59e0b" }}>Haversine</div>
                <div className="findit-kpi-lbl">Great-Circle Radius Filter</div>
              </div>
            </div>
          </div>
        </section>

        {/* TAB 1: OVERVIEW & AI SIMULATOR */}
        {activeTab === "overview" && (
          <>
            <div className="findit-grid-2">
              {/* Left: Item Pair Selector & Weight Controls */}
              <div className="findit-card">
                <h2 className="findit-card-title">🧠 Multimodal CLIP Similarity Simulator</h2>
                <p style={{ fontSize: "13px", color: "#94a3b8", marginBottom: "16px" }}>
                  Select a Lost ↔ Found report pair and tune the scoring weights and Haversine radius to see how FindIt AI evaluates matches.
                </p>

                {SAMPLE_PAIRS.map((pair) => (
                  <button
                    key={pair.id}
                    className={`findit-pair-btn ${selectedPairId === pair.id ? "selected" : ""}`}
                    onClick={() => setSelectedPairId(pair.id)}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "14px", marginBottom: "4px" }}>
                      <span>"{pair.lostTitle}" ↔ "{pair.foundTitle}"</span>
                      <span style={{ color: "#22d3ee", fontSize: "12px" }}>{pair.distanceKm} km</span>
                    </div>
                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>{pair.category}</div>
                  </button>
                ))}

                <div style={{ marginTop: "18px", paddingTop: "16px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "6px" }}>
                    <span>Visual Weight (w_image): <strong>{wImage.toFixed(2)}</strong></span>
                    <span>Text Weight (w_text): <strong>{wText.toFixed(2)}</strong></span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="0.9"
                    step="0.05"
                    value={wImage}
                    onChange={(e) => setWImage(parseFloat(e.target.value))}
                    style={{ width: "100%", accentColor: "#06b6d4", marginBottom: "14px" }}
                  />

                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "6px" }}>
                    <span>Haversine Search Radius: <strong>{radiusKm.toFixed(1)} km</strong></span>
                    <span style={{ color: selectedPair.distanceKm <= radiusKm ? "#10b981" : "#f87171" }}>
                      Item Distance: {selectedPair.distanceKm} km
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="6.0"
                    step="0.5"
                    value={radiusKm}
                    onChange={(e) => setRadiusKm(parseFloat(e.target.value))}
                    style={{ width: "100%", accentColor: "#10b981" }}
                  />
                </div>
              </div>

              {/* Right: Live Scoring Output + QR & Chat Preview */}
              <div className="findit-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "18px" }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                    <h2 className="findit-card-title" style={{ margin: 0 }}>📊 Cosine Similarity Output</h2>
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 700,
                        padding: "4px 12px",
                        borderRadius: "100px",
                        background: isMatch ? "rgba(16,185,129,0.16)" : "rgba(239,68,68,0.16)",
                        color: isMatch ? "#34d399" : "#f87171",
                        border: `1px solid ${isMatch ? "rgba(16,185,129,0.4)" : "rgba(239,68,68,0.4)"}`,
                      }}
                    >
                      {isMatch ? "MATCH CONFIRMED (NOTIFY)" : "BELOW THRESHOLD / OUT OF RADIUS"}
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px" }}>
                    <div style={{ background: "rgba(3,7,18,0.65)", padding: "12px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div style={{ fontSize: "11px", color: "#94a3b8", marginBottom: "4px" }}>LOST REPORT</div>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "#f8fafc", marginBottom: "4px" }}>{selectedPair.lostTitle}</div>
                      <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.4 }}>{selectedPair.lostDesc}</div>
                    </div>
                    <div style={{ background: "rgba(3,7,18,0.65)", padding: "12px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div style={{ fontSize: "11px", color: "#94a3b8", marginBottom: "4px" }}>FOUND REPORT</div>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "#f8fafc", marginBottom: "4px" }}>{selectedPair.foundTitle}</div>
                      <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.4 }}>{selectedPair.foundDesc}</div>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                        <span>Visual Similarity (S_image)</span>
                        <strong style={{ color: "#22d3ee" }}>{(selectedPair.sImage * 100).toFixed(0)}%</strong>
                      </div>
                      <div className="findit-meter-track">
                        <div className="findit-meter-fill" style={{ width: `${selectedPair.sImage * 100}%`, background: "#06b6d4" }} />
                      </div>
                    </div>

                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                        <span>Text Similarity (S_text)</span>
                        <strong style={{ color: "#a855f7" }}>{(selectedPair.sText * 100).toFixed(0)}%</strong>
                      </div>
                      <div className="findit-meter-track">
                        <div className="findit-meter-fill" style={{ width: `${selectedPair.sText * 100}%`, background: "#a855f7" }} />
                      </div>
                    </div>

                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", fontWeight: 700 }}>
                        <span>Weighted Total (S_total = {wImage.toFixed(2)}·S_img + {wText.toFixed(2)}·S_txt)</span>
                        <span style={{ color: sTotal >= 0.65 ? "#10b981" : "#f87171" }}>{sTotal.toFixed(3)}</span>
                      </div>
                      <div className="findit-meter-track">
                        <div
                          className="findit-meter-fill"
                          style={{
                            width: `${Math.min(sTotal * 100, 100)}%`,
                            background: sTotal >= 0.65 ? "linear-gradient(90deg, #06b6d4, #10b981)" : "#ef4444",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Privacy Chat + QR Tag Strip */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", paddingTop: "12px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                  <div style={{ background: "rgba(3,7,18,0.65)", padding: "12px", borderRadius: "12px", border: "1px solid rgba(6,182,212,0.2)" }}>
                    <div style={{ fontSize: "12px", fontWeight: 700, color: "#22d3ee", marginBottom: "4px" }}>💬 WebSocket Chat</div>
                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                      {isMatch
                        ? "Room unlocked! Owner & finder chat privately without exposing phone numbers."
                        : "Locked until S_total ≥ 0.65 within search radius."}
                    </div>
                  </div>
                  <div style={{ background: "rgba(3,7,18,0.65)", padding: "12px", borderRadius: "12px", border: "1px solid rgba(16,185,129,0.2)" }}>
                    <div style={{ fontSize: "12px", fontWeight: 700, color: "#34d399", marginBottom: "4px" }}>📱 QR Item Tag</div>
                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                      Instant PNG tag via <code style={{ color: "#e2e8f0" }}>/qr/item/{selectedPair.id}</code> links to public item page.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Problem -> Solution Grid */}
            <div className="findit-grid-2">
              <div className="findit-card">
                <h3 className="findit-card-title">❓ Problems Solved</h3>
                <ul style={{ margin: 0, paddingLeft: "18px", color: "#94a3b8", fontSize: "14px", lineHeight: 1.8 }}>
                  <li><strong style={{ color: "#e2e8f0" }}>Keyword Bottlenecks:</strong> "Blue bag" finds "Navy backpack" via semantic CLIP vectors.</li>
                  <li><strong style={{ color: "#e2e8f0" }}>No Visual Search:</strong> Compares physical item photos directly in 512-dim space.</li>
                  <li><strong style={{ color: "#e2e8f0" }}>Privacy Risks:</strong> Replaces public phone numbers with WebSocket chat rooms.</li>
                  <li><strong style={{ color: "#e2e8f0" }}>Geo Inaccuracy:</strong> Haversine Great-Circle filtering pinpoints campus &amp; park zones.</li>
                </ul>
              </div>
              <div className="findit-card">
                <h3 className="findit-card-title">✨ Core Capabilities</h3>
                <ul style={{ margin: 0, paddingLeft: "18px", color: "#94a3b8", fontSize: "14px", lineHeight: 1.8 }}>
                  <li><strong style={{ color: "#e2e8f0" }}>Async AI Inference:</strong> Celery &amp; Redis offload PyTorch CLIP from HTTP threads.</li>
                  <li><strong style={{ color: "#e2e8f0" }}>Supabase &amp; Google OAuth:</strong> FastAPI validates JWTs &amp; syncs users to PostgreSQL.</li>
                  <li><strong style={{ color: "#e2e8f0" }}>Admin Moderation:</strong> Analytics dashboard, ban/unban, role promotion &amp; item status.</li>
                  <li><strong style={{ color: "#e2e8f0" }}>Docker &amp; CI/CD:</strong> Multi-container Compose + GitHub Actions automated testing.</li>
                </ul>
              </div>
            </div>
          </>
        )}

        {/* TAB 2: ARCHITECTURE & STACK */}
        {activeTab === "architecture" && (
          <>
            <div className="findit-arch-flow">
              {[
                { title: "Vercel Frontend", sub: "React 19 · Vite · Tailwind · Leaflet", color: "#22d3ee" },
                { title: "FastAPI API", sub: "REST + Native WebSockets · Pydantic v2", color: "#10b981" },
                { title: "Supabase PostgreSQL", sub: "SQLAlchemy ORM · Alembic Migrations", color: "#3b82f6" },
                { title: "Redis Broker", sub: "Async Task Queue & Rate Limiter", color: "#f59e0b" },
                { title: "Celery Worker", sub: "PyTorch CLIP ViT-B/32 Inference", color: "#a855f7" },
              ].map((node) => (
                <div key={node.title} className="findit-arch-node" style={{ borderColor: `${node.color}40` }}>
                  <div style={{ fontSize: "14px", fontWeight: 800, color: node.color, marginBottom: "6px" }}>{node.title}</div>
                  <div style={{ fontSize: "12px", color: "#94a3b8", lineHeight: 1.4 }}>{node.sub}</div>
                </div>
              ))}
            </div>

            <div className="findit-grid-3">
              {[
                { title: "Frontend", items: "React 19, Vite, React Router v6, Tailwind CSS, Framer Motion, React Query, Leaflet Maps, Lucide Icons" },
                { title: "Backend", items: "Python 3.11+, FastAPI, Pydantic v2, SQLAlchemy ORM, Uvicorn, WebSockets" },
                { title: "AI & Vision", items: "PyTorch, Hugging Face Transformers (openai/clip-vit-base-patch32), Pillow, NumPy" },
                { title: "Database & Auth", items: "Supabase PostgreSQL, Alembic, Supabase Auth JWT + Google OAuth" },
                { title: "Async & Queue", items: "Celery Distributed Worker, Redis Message Broker, Idempotent Match Constraints" },
                { title: "DevOps & CI/CD", items: "Docker, Docker Compose, Nginx, GitHub Actions CI, Vercel + Render/Cloud Run" },
              ].map((stack) => (
                <div key={stack.title} className="findit-card">
                  <div style={{ fontSize: "15px", fontWeight: 700, color: "#22d3ee", marginBottom: "8px" }}>{stack.title}</div>
                  <div style={{ fontSize: "13px", color: "#94a3b8", lineHeight: 1.6 }}>{stack.items}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* TAB 3: API & DATABASE */}
        {activeTab === "api" && (
          <div className="findit-grid-2">
            <div className="findit-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "16px" }}>
                <h2 className="findit-card-title" style={{ margin: 0 }}>🔌 REST &amp; WebSocket API</h2>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {["All", "Auth", "Items", "AI", "Chat", "QR", "Admin"].map((grp) => (
                    <button
                      key={grp}
                      onClick={() => setApiFilter(grp)}
                      style={{
                        fontSize: "11px",
                        padding: "4px 10px",
                        borderRadius: "100px",
                        cursor: "pointer",
                        border: `1px solid ${apiFilter === grp ? "#06b6d4" : "rgba(255,255,255,0.1)"}`,
                        background: apiFilter === grp ? "rgba(6,182,212,0.18)" : "transparent",
                        color: apiFilter === grp ? "#67e8f9" : "#94a3b8",
                      }}
                    >
                      {grp}
                    </button>
                  ))}
                </div>
              </div>
              {filteredEndpoints.map((ep) => (
                <div key={ep.path} className="findit-endpoint-row">
                  <span className={`findit-method ${ep.method.toLowerCase()}`}>{ep.method}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "monospace", color: "#f8fafc", fontSize: "12.5px" }}>{ep.path}</div>
                    <div style={{ color: "#94a3b8", fontSize: "12px" }}>{ep.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="findit-card">
              <h2 className="findit-card-title">🗄️ PostgreSQL &amp; SQLAlchemy Models</h2>
              {DB_MODELS.map((m) => (
                <div key={m.name} style={{ background: "rgba(3,7,18,0.6)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", padding: "14px", marginBottom: "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                    <strong style={{ color: "#22d3ee", fontSize: "14px" }}>{m.name}</strong>
                    <span style={{ fontSize: "11px", color: "#34d399" }}>{m.note}</span>
                  </div>
                  <div style={{ fontFamily: "monospace", fontSize: "12px", color: "#94a3b8" }}>{m.fields}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SECURITY & TESTING */}
        {activeTab === "security" && (
          <div className="findit-grid-2">
            <div className="findit-card">
              <h2 className="findit-card-title">🛡️ Production Hardening &amp; Security Audit</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13.5px", color: "#94a3b8", lineHeight: 1.6 }}>
                <div style={{ background: "rgba(3,7,18,0.6)", padding: "14px", borderRadius: "12px", border: "1px solid rgba(16,185,129,0.2)" }}>
                  <strong style={{ color: "#34d399", display: "block", marginBottom: "4px" }}>Authentication &amp; JWT Validation</strong>
                  FastAPI <code>get_current_user</code> decodes and validates Supabase JWT signatures using <code>SUPABASE_SERVICE_ROLE_KEY</code> / <code>JWT_SECRET</code> on every protected route.
                </div>
                <div style={{ background: "rgba(3,7,18,0.6)", padding: "14px", borderRadius: "12px", border: "1px solid rgba(6,182,212,0.2)" }}>
                  <strong style={{ color: "#22d3ee", display: "block", marginBottom: "4px" }}>Upload &amp; Input Safety</strong>
                  Images validated against permitted MIME types (<code>image/jpeg</code>, <code>image/png</code>, <code>image/webp</code>) with PIL content verification and 10MB size limits.
                </div>
                <div style={{ background: "rgba(3,7,18,0.6)", padding: "14px", borderRadius: "12px", border: "1px solid rgba(168,85,247,0.2)" }}>
                  <strong style={{ color: "#c084fc", display: "block", marginBottom: "4px" }}>Data Protection &amp; Rate Limiting</strong>
                  Stack trace masking in production, parameter sanitization, and rate limiting on sensitive POST endpoints.
                </div>
              </div>
            </div>

            <div className="findit-card">
              <h2 className="findit-card-title">🧪 Pytest Suite &amp; Roadmap</h2>
              <div style={{ background: "#020617", border: "1px solid rgba(16,185,129,0.3)", borderRadius: "12px", padding: "14px", fontFamily: "monospace", fontSize: "12.5px", color: "#34d399", marginBottom: "16px" }}>
                <div>$ cd backend &amp;&amp; python -m pytest tests/ -v</div>
                <div style={{ color: "#94a3b8", marginTop: "6px" }}>
                  ✓ Auth &amp; JWT · ✓ Item CRUD · ✓ CLIP Cosine Scoring<br />
                  ✓ Haversine Radius · ✓ WebSocket Chat · ✓ Rate Limiting
                </div>
                <div style={{ marginTop: "8px", fontWeight: 700 }}>62 passed in &lt; 7 seconds</div>
              </div>

              <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#f8fafc", marginBottom: "8px" }}>🔮 Future Improvements</h3>
              <ul style={{ margin: 0, paddingLeft: "18px", color: "#94a3b8", fontSize: "13px", lineHeight: 1.75 }}>
                <li>Fine-tuned domain-specific vision transformers for localized merchandise detection.</li>
                <li>Automated OCR extraction for lost identity cards and license text.</li>
                <li>Redis Pub/Sub backplane for multi-instance WebSocket scaling &amp; PWA push alerts.</li>
              </ul>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
