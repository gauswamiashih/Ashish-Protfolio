import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
  Eye,
  BookOpen,
  Award,
  ShieldCheck,
} from "lucide-react";
import { CERTIFICATIONS, PROFILE } from "../data/portfolioData.jsx";

const BOOK_CREDENTIALS = [
  {
    id: "cllmsp",
    category: "LLM & AI SECURITY",
    title: CERTIFICATIONS[0]?.title || "Certified LLM Security Professional (CLLMSP)",
    issuer: CERTIFICATIONS[0]?.issuer || "Red Team Leaders",
    date: "June 2026",
    verifyUrl: CERTIFICATIONS[0]?.link,
    description:
      "Verified expertise in prompt injection defense, jailbreak mitigation, RAG poisoning threat models, and securing production LLM pipelines against adversarial attacks.",
    covers: ["Prompt Security", "OWASP LLM Top 10", "Red Teaming", "AI Guardrails"],
  },
  {
    id: "hackathon-2nd",
    category: "ACHIEVEMENT · 2ND PLACE",
    title: CERTIFICATIONS[1]?.title || "2nd Position — Cyber Hackathon",
    issuer: CERTIFICATIONS[1]?.issuer || "UVPCE / Ganpat University TechVerse 2026",
    date: "April 2026",
    verifyUrl: CERTIFICATIONS[1]?.link,
    description:
      "Awarded 2nd Place among competing university teams for rapidly engineering and pitching a resilient, security-first technical solution under live hackathon evaluation.",
    covers: ["2nd Place Winner", "Cybersecurity", "Rapid Prototyping", "Live Pitch"],
  },
  {
    id: "gcp-10-badges",
    category: "CLOUD ARCHITECTURE",
    title: CERTIFICATIONS[3]?.title || "10 Google Cloud Skill Badges",
    issuer: CERTIFICATIONS[3]?.issuer || "Google Cloud Arcade Facilitator (Credly)",
    date: "2025 – 2026",
    verifyUrl: CERTIFICATIONS[3]?.link || PROFILE.credlyUrl,
    description:
      "Earned 10 hands-on Google Cloud Skill Badges covering GKE containerized microservices, Cloud Vision API, Cloud Speech-to-Text API, IAM, and cloud networking.",
    covers: ["Google Cloud", "GKE Microservices", "Vision API", "Speech-to-Text"],
  },
  {
    id: "genai-aws",
    category: "GENERATIVE AI",
    title: CERTIFICATIONS[2]?.title || "Gen AI on AWS",
    issuer: CERTIFICATIONS[2]?.issuer || "AWS Student Builder Groups, Ganpat University",
    date: "2026",
    verifyUrl: CERTIFICATIONS[2]?.link,
    description:
      "Practical architecture workshop focused on deploying generative AI workflows, foundation model inference patterns, and scalable cloud-native backends on AWS.",
    covers: ["Generative AI", "AWS Cloud", "Model Inference", "System Design"],
  },
  {
    id: "tata-iam",
    category: "ENTERPRISE SECURITY",
    title: "Tata Cybersecurity Security Analyst Job Simulation",
    issuer: "Tata Group · Forage Simulation",
    date: "2026",
    verifyUrl: PROFILE.linkedinUrl,
    description:
      "Completed IAM strategy assessment, security documentation alignment, and access-control threat evaluation modeled on enterprise cybersecurity operations.",
    covers: ["IAM Architecture", "Access Governance", "Security Audit", "Risk Review"],
  },
  {
    id: "kaggle-agents",
    category: "AI AGENTS INTENSIVE",
    title: "Google & Kaggle 5-Day AI Agents Intensive",
    issuer: "Google · Kaggle",
    date: "2025",
    verifyUrl: PROFILE.githubUrl,
    description:
      "Intensive training on autonomous tool-calling agents, structured JSON orchestration, grounded retrieval (RAG), and evaluation loops powered by Gemini models.",
    covers: ["AI Agents", "Gemini Tool Use", "Grounded RAG", "Evaluation"],
  },
];

function CertificatePlate({ cert, isLarge = false }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        minHeight: isLarge ? "340px" : "220px",
        background: "linear-gradient(155deg, #fffdf8 0%, #f5ecdc 60%, #ede0c8 100%)",
        border: "2px solid #c9a96a",
        borderRadius: "8px",
        padding: isLarge ? "28px 24px" : "18px 16px",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        textAlign: "center",
        color: "#1a1a1a",
        boxShadow: "inset 0 0 0 4px #faf5ea, inset 0 0 0 5px rgba(201,169,106,0.45)",
      }}
    >
      <div
        className="st-font-mono"
        style={{
          fontSize: isLarge ? "11px" : "9.5px",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "#8b0d1a",
          fontWeight: 700,
        }}
      >
        {cert.issuer}
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: isLarge ? "10px" : "6px", margin: "8px 0" }}>
        <div
          style={{
            width: isLarge ? "52px" : "40px",
            height: isLarge ? "52px" : "40px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #a8111f 0%, #8b0d1a 60%, #5e0912 100%)",
            border: "2px solid #d8bc7e",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#f5f2ed",
            boxShadow: "0 4px 14px rgba(139,13,26,0.32)",
          }}
        >
          <ShieldCheck size={isLarge ? 24 : 18} />
        </div>

        <span
          className="st-font-mono"
          style={{
            fontSize: isLarge ? "10.5px" : "9px",
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            color: "rgba(26,26,26,0.58)",
          }}
        >
          Certificate of Achievement · {cert.date}
        </span>

        <h4
          className="st-font-display"
          style={{
            fontSize: isLarge ? "34px" : "22px",
            fontWeight: 900,
            lineHeight: 1.02,
            textTransform: "uppercase",
            color: "#1a1a1a",
            maxWidth: "92%",
          }}
        >
          {cert.title}
        </h4>

        <div style={{ width: "64px", height: "1.5px", background: "#8b0d1a", margin: "2px 0" }} />

        <div
          className="st-font-script"
          style={{
            fontSize: isLarge ? "32px" : "24px",
            color: "#8b0d1a",
            lineHeight: 1.1,
          }}
        >
          {PROFILE.name}
        </div>
      </div>

      <div
        className="st-font-mono"
        style={{
          fontSize: isLarge ? "10.5px" : "9px",
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "rgba(26,26,26,0.6)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <Award size={12} color="#8b0d1a" />
        <span>Verified Credential</span>
      </div>
    </div>
  );
}

function CertificateLightbox({ cert, onClose }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${cert.title} certificate preview`}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        backgroundColor: "rgba(0, 0, 0, 0.82)",
        backdropFilter: "blur(6px)",
        overflowY: "auto",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "740px",
          borderRadius: "18px",
          background: "#101010",
          border: "1px solid rgba(245,242,237,0.14)",
          padding: "24px",
          boxShadow: "0 24px 60px rgba(0,0,0,0.85)",
          color: "#f5f2ed",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "12px",
            paddingBottom: "16px",
            marginBottom: "18px",
            borderBottom: "1px solid rgba(245,242,237,0.12)",
          }}
        >
          <div>
            <span className="st-font-mono" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.14em", color: "#e03a4e", fontWeight: 700, display: "block", marginBottom: "4px" }}>
              {cert.category}
            </span>
            <h3 className="st-font-display" style={{ fontSize: "30px", fontWeight: 900, textTransform: "uppercase", lineHeight: 1.05 }}>
              {cert.title}
            </h3>
            <p className="st-font-mono" style={{ fontSize: "12px", color: "rgba(245,242,237,0.65)", marginTop: "4px" }}>
              {cert.issuer} · {cert.date}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              border: "1px solid rgba(245,242,237,0.18)",
              background: "#181818",
              color: "#f5f2ed",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>

        <CertificatePlate cert={cert} isLarge />

        <div style={{ marginTop: "18px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <p style={{ fontSize: "13px", color: "rgba(245,242,237,0.75)", maxWidth: "480px", lineHeight: 1.55 }}>
            {cert.description}
          </p>
          {cert.verifyUrl && (
            <a
              href={cert.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="st-btn-crimson st-font-mono"
            >
              Open Official Link <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

function ImagePage({ cert, pageNumber, onOpenLightbox }) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "18px",
        backgroundColor: "#F3EBDD",
        backgroundImage: "radial-gradient(rgba(11,11,11,0.03) 1px, transparent 0)",
        backgroundSize: "14px 14px",
        boxShadow: "inset -14px 0 28px rgba(0,0,0,0.12), inset 8px 0 18px rgba(0,0,0,0.06)",
        userSelect: "none",
      }}
    >
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 0 }}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenLightbox(cert);
          }}
          aria-label={`Zoom ${cert.title} certificate`}
          style={{
            width: "100%",
            height: "100%",
            background: "transparent",
            border: "none",
            padding: 0,
            cursor: "zoom-in",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CertificatePlate cert={cert} />
        </button>
      </div>

      <div
        className="st-font-mono"
        style={{
          paddingTop: "10px",
          display: "flex",
          justifyContent: "space-between",
          fontSize: "10.5px",
          textTransform: "uppercase",
          letterSpacing: "0.14em",
          color: "rgba(26,26,26,0.58)",
        }}
      >
        <span>{String(pageNumber).padStart(2, "0")}</span>
        <span>Click card to zoom</span>
      </div>
    </div>
  );
}

function DescriptionPage({ cert, onOpenLightbox }) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "24px 28px",
        backgroundColor: "#F3EBDD",
        backgroundImage: "radial-gradient(rgba(11,11,11,0.03) 1px, transparent 0)",
        backgroundSize: "14px 14px",
        boxShadow: "inset 14px 0 28px rgba(0,0,0,0.12), inset -8px 0 18px rgba(0,0,0,0.06)",
        userSelect: "none",
        color: "#1A1A1A",
      }}
    >
      <div>
        <span className="st-font-mono" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.14em", color: "#8B0D1A", fontWeight: 700, display: "block", marginBottom: "8px" }}>
          {cert.category}
        </span>

        <h3 className="st-font-display" style={{ fontSize: "clamp(24px, 3vw, 34px)", fontWeight: 900, textTransform: "uppercase", color: "#8B0D1A", lineHeight: 1.04 }}>
          {cert.title}
        </h3>

        <p className="st-font-mono" style={{ fontSize: "11.5px", color: "rgba(26,26,26,0.68)", marginTop: "6px" }}>
          {cert.issuer} · {cert.date}
        </p>

        <div style={{ width: "56px", height: "2px", background: "rgba(139,13,26,0.7)", margin: "14px 0" }} />

        <p style={{ fontSize: "13px", color: "rgba(26,26,26,0.88)", lineHeight: 1.58 }}>
          {cert.description}
        </p>

        <div style={{ marginTop: "16px" }}>
          <span className="st-font-mono" style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(26,26,26,0.58)", display: "block", marginBottom: "8px" }}>
            WHAT IT COVERS
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {cert.covers.map((item) => (
              <span
                key={item}
                className="st-font-mono"
                style={{
                  fontSize: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  padding: "4px 10px",
                  borderRadius: "999px",
                  border: "1px solid rgba(26,26,26,0.22)",
                  color: "rgba(26,26,26,0.86)",
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        style={{ paddingTop: "14px", display: "flex", flexWrap: "wrap", gap: "8px" }}
      >
        <button
          type="button"
          onClick={() => onOpenLightbox(cert)}
          className="st-font-mono"
          style={{
            minHeight: "40px",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "0 14px",
            borderRadius: "8px",
            background: "#8B0D1A",
            border: "none",
            color: "#F5F2ED",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            cursor: "pointer",
          }}
        >
          <Eye size={14} />
          VIEW CERTIFICATE
        </button>

        {cert.verifyUrl && (
          <a
            href={cert.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="st-font-mono"
            style={{
              minHeight: "40px",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "0 14px",
              borderRadius: "8px",
              border: "1px solid rgba(26,26,26,0.28)",
              color: "#1A1A1A",
              textDecoration: "none",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            VERIFY <ExternalLink size={13} />
          </a>
        )}
      </div>
    </div>
  );
}

export default function StudioCertificatesBook({ reducedMotion }) {
  const certs = BOOK_CREDENTIALS;
  const n = certs.length;

  const [turnedLeaves, setTurnedLeaves] = useState(0);
  const [hasTurnedOnce, setHasTurnedOnce] = useState(false);
  const [lightboxCert, setLightboxCert] = useState(null);
  const [mobilePage, setMobilePage] = useState(0);
  const touchStartX = useRef(null);

  const openBook = useCallback(() => {
    setHasTurnedOnce(true);
    setTurnedLeaves(1);
    setMobilePage(1);
  }, []);

  const closeBook = useCallback(() => {
    setTurnedLeaves(0);
    setMobilePage(0);
  }, []);

  const nextSpread = useCallback(() => {
    setHasTurnedOnce(true);
    setTurnedLeaves((prev) => Math.min(prev + 1, n + 1));
  }, [n]);

  const prevSpread = useCallback(() => {
    setHasTurnedOnce(true);
    setTurnedLeaves((prev) => Math.max(prev - 1, 0));
  }, []);

  const nextMobilePage = useCallback(() => {
    setHasTurnedOnce(true);
    setMobilePage((prev) => Math.min(prev + 1, n * 2 + 1));
  }, [n]);

  const prevMobilePage = useCallback(() => {
    setHasTurnedOnce(true);
    setMobilePage((prev) => Math.max(prev - 1, 0));
  }, []);

  const mobileCertIndex =
    mobilePage >= 1 && mobilePage <= n * 2 ? Math.floor((mobilePage - 1) / 2) : -1;
  const mobileIsImage = mobilePage >= 1 && mobilePage % 2 === 1;
  const flipTransition = reducedMotion
    ? "none"
    : "transform 900ms cubic-bezier(.645,.045,.355,1)";

  return (
    <div style={{ marginTop: "32px" }}>
      <style>{`
        @keyframes certBookFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes certGoldPulse {
          0%, 100% { box-shadow: 0 36px 72px rgba(0,0,0,0.72), 0 24px 90px rgba(139,13,26,0.45), 0 0 0 1px rgba(201,169,106,0.28); }
          50% { box-shadow: 0 36px 72px rgba(0,0,0,0.72), 0 24px 90px rgba(139,13,26,0.48), 0 0 24px 2px rgba(201,169,106,0.48); }
        }
        .st-book-desktop { display: flex; flex-direction: column; align-items: center; position: relative; }
        .st-book-mobile { display: none; }
        @media (max-width: 767px) {
          .st-book-desktop { display: none; }
          .st-book-mobile { display: flex; flex-direction: column; align-items: center; }
        }
      `}</style>

      {/* DESKTOP / TABLET 3D HARDCOVER BOOK (>= 768px) */}
      <div className="st-book-desktop">
        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: "1040px",
            height: "470px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            perspective: "2000px",
            animation: turnedLeaves === 0 && !reducedMotion ? "certBookFloat 6s ease-in-out infinite" : "none",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              transformStyle: "preserve-3d",
              transform: turnedLeaves === 0 ? "translateX(-25%)" : "translateX(0%)",
              transition: reducedMotion ? "none" : "transform 900ms cubic-bezier(.645,.045,.355,1)",
            }}
          >
            {turnedLeaves > 0 && (
              <>
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    top: "8px",
                    bottom: "8px",
                    left: "-6px",
                    width: "6px",
                    borderRadius: "4px 0 0 4px",
                    backgroundImage: "repeating-linear-gradient(to right, #E8E2D6 0px, #E8E2D6 2px, #CFC7B6 2px, #CFC7B6 4px)",
                  }}
                />
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    top: "8px",
                    bottom: "8px",
                    right: "-6px",
                    width: "6px",
                    borderRadius: "0 4px 4px 0",
                    backgroundImage: "repeating-linear-gradient(to right, #E8E2D6 0px, #E8E2D6 2px, #CFC7B6 2px, #CFC7B6 4px)",
                  }}
                />
              </>
            )}

            {/* Back Cover */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: "50%",
                height: "100%",
                borderRadius: "0 14px 14px 0",
                border: "1px solid rgba(201,169,106,0.28)",
                background: "linear-gradient(145deg, #A8111F 0%, #8B0D1A 45%, #5E0912 100%)",
                boxShadow: "0 40px 80px rgba(0,0,0,0.7), 0 30px 100px rgba(139,13,26,0.45)",
                zIndex: 0,
              }}
            />

            {/* Leaf 0: Front Cover + Cert 1 */}
            {(() => {
              const isTurned = turnedLeaves > 0;
              const zIndex = isTurned ? 1 : n + 2;
              return (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: "50%",
                    height: "100%",
                    transformOrigin: "left center",
                    transformStyle: "preserve-3d",
                    transform: isTurned ? "rotateY(-180deg)" : "rotateY(0deg)",
                    transition: flipTransition,
                    zIndex,
                  }}
                >
                  <button
                    type="button"
                    onClick={openBook}
                    aria-label="Open Certificates Book"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      borderRadius: "0 14px 14px 0",
                      border: "none",
                      padding: "36px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      textAlign: "center",
                      cursor: "pointer",
                      overflow: "hidden",
                      backfaceVisibility: "hidden",
                      background: "linear-gradient(145deg, #A8111F 0%, #8B0D1A 45%, #5E0912 100%)",
                      animation: !isTurned && !reducedMotion ? "certGoldPulse 3.5s ease-in-out infinite" : "none",
                    }}
                  >
                    {/* Leather grain overlay */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        inset: 0,
                        opacity: 0.14,
                        pointerEvents: "none",
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
                      }}
                    />

                    {/* Spine strip with 3 raised gold bands */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: "18px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        padding: "44px 0",
                        background: "linear-gradient(90deg, #7A0F1B 0%, #A8111F 45%, #8B0D1A 100%)",
                        borderLeft: "1px solid rgba(216,188,126,0.6)",
                        boxShadow: "inset 2px 0 0 rgba(255,255,255,0.2), inset -6px 0 10px rgba(0,0,0,0.35)",
                      }}
                    >
                      <span style={{ width: "100%", height: "2px", background: "rgba(216,188,126,0.9)" }} />
                      <span style={{ width: "100%", height: "2px", background: "rgba(216,188,126,0.9)" }} />
                      <span style={{ width: "100%", height: "2px", background: "rgba(216,188,126,0.9)" }} />
                    </div>

                    {/* Double gold inset border & corners */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        inset: "18px 18px 18px 28px",
                        border: "1px solid rgba(201,169,106,0.55)",
                        borderRadius: "4px",
                        pointerEvents: "none",
                      }}
                    >
                      <div style={{ position: "absolute", inset: "4px", border: "1px solid rgba(201,169,106,0.28)" }} />
                      <span style={{ position: "absolute", top: "-4px", left: "-4px", width: "9px", height: "9px", borderTop: "2px solid #C9A96A", borderLeft: "2px solid #C9A96A" }} />
                      <span style={{ position: "absolute", top: "-4px", right: "-4px", width: "9px", height: "9px", borderTop: "2px solid #C9A96A", borderRight: "2px solid #C9A96A" }} />
                      <span style={{ position: "absolute", bottom: "-4px", left: "-4px", width: "9px", height: "9px", borderBottom: "2px solid #C9A96A", borderLeft: "2px solid #C9A96A" }} />
                      <span style={{ position: "absolute", bottom: "-4px", right: "-4px", width: "9px", height: "9px", borderBottom: "2px solid #C9A96A", borderRight: "2px solid #C9A96A" }} />
                    </div>

                    <span className="st-font-mono" style={{ position: "relative", zIndex: 2, fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.26em", color: "rgba(245,242,237,0.85)", marginBottom: "14px" }}>
                      {PROFILE.name}
                    </span>
                    <div style={{ position: "relative", zIndex: 2, width: "56px", height: "1px", background: "rgba(201,169,106,0.75)", marginBottom: "18px" }} />
                    <h3 className="st-font-display" style={{ position: "relative", zIndex: 2, fontSize: "48px", fontWeight: 900, textTransform: "uppercase", color: "#D8BC7E", textShadow: "0 1px 0 rgba(0,0,0,0.5)" }}>
                      CERTIFICATES
                    </h3>
                    <div style={{ position: "relative", zIndex: 2, width: "56px", height: "1px", background: "rgba(201,169,106,0.75)", marginTop: "18px", marginBottom: "26px" }} />
                    <span className="st-font-mono" style={{ position: "relative", zIndex: 2, display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "11.5px", textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(245,242,237,0.78)" }}>
                      <BookOpen size={15} />
                      CLICK TO OPEN
                    </span>
                  </button>

                  <div
                    onClick={prevSpread}
                    role="button"
                    tabIndex={isTurned ? 0 : -1}
                    aria-label="Previous certificate page"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      borderRadius: "14px 0 0 14px",
                      overflow: "hidden",
                      cursor: "pointer",
                      border: "1px solid rgba(26,26,26,0.16)",
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  >
                    {certs[0] && <ImagePage cert={certs[0]} pageNumber={1} onOpenLightbox={setLightboxCert} />}
                  </div>
                </div>
              );
            })()}

            {/* Inner Pages */}
            {certs.map((cert, idx) => {
              const leafIndex = idx + 1;
              const isTurned = turnedLeaves > leafIndex;
              const zIndex = isTurned ? leafIndex + 1 : n + 2 - leafIndex;
              const nextCert = certs[idx + 1];

              return (
                <div
                  key={cert.id}
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: "50%",
                    height: "100%",
                    transformOrigin: "left center",
                    transformStyle: "preserve-3d",
                    transform: isTurned ? "rotateY(-180deg)" : "rotateY(0deg)",
                    transition: flipTransition,
                    zIndex,
                  }}
                >
                  <div
                    onClick={nextSpread}
                    role="button"
                    tabIndex={!isTurned && turnedLeaves === leafIndex ? 0 : -1}
                    aria-label="Next page"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      borderRadius: "0 14px 14px 0",
                      overflow: "hidden",
                      cursor: "pointer",
                      border: "1px solid rgba(26,26,26,0.16)",
                      backfaceVisibility: "hidden",
                    }}
                  >
                    <DescriptionPage cert={cert} onOpenLightbox={setLightboxCert} />
                  </div>

                  <div
                    onClick={prevSpread}
                    role="button"
                    tabIndex={isTurned ? 0 : -1}
                    aria-label="Previous page"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      borderRadius: "14px 0 0 14px",
                      overflow: "hidden",
                      cursor: "pointer",
                      border: "1px solid rgba(245,242,237,0.1)",
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  >
                    {nextCert ? (
                      <ImagePage cert={nextCert} pageNumber={idx + 2} onOpenLightbox={setLightboxCert} />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          height: "100%",
                          background: "#101010",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "36px",
                          textAlign: "center",
                        }}
                      >
                        <div style={{ width: "48px", height: "2px", background: "#8B0D1A", marginBottom: "18px" }} />
                        <p className="st-font-display" style={{ fontSize: "30px", fontWeight: 900, textTransform: "uppercase", color: "#F5F2ED" }}>
                          VERIFIED ARCHIVE
                        </p>
                        <div style={{ width: "48px", height: "2px", background: "#8B0D1A", marginTop: "18px" }} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Book Controls */}
        <div style={{ marginTop: "26px", display: "flex", alignItems: "center", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={prevSpread}
            disabled={turnedLeaves === 0}
            className="st-btn-outline st-font-mono"
            style={{ minHeight: "44px", padding: "0 16px", opacity: turnedLeaves === 0 ? 0.35 : 1, borderColor: "rgba(201,169,106,0.5)" }}
          >
            <ChevronLeft size={16} /> Prev
          </button>

          <span className="st-font-mono" style={{ fontSize: "12px", letterSpacing: "0.14em", color: "var(--st-cream-70)", minWidth: "70px", textAlign: "center" }}>
            {turnedLeaves === 0 ? `00 / 0${n}` : turnedLeaves > n ? "END" : `0${turnedLeaves} / 0${n}`}
          </span>

          <button
            type="button"
            onClick={turnedLeaves === 0 ? openBook : nextSpread}
            disabled={turnedLeaves > n}
            className="st-btn-outline st-font-mono"
            style={{ minHeight: "44px", padding: "0 16px", opacity: turnedLeaves > n ? 0.35 : 1, borderColor: "rgba(201,169,106,0.5)" }}
          >
            {turnedLeaves === 0 ? "Open" : "Next"} <ChevronRight size={16} />
          </button>

          {turnedLeaves > 0 && (
            <button
              type="button"
              onClick={closeBook}
              className="st-btn-crimson st-font-mono"
              style={{ minHeight: "44px", padding: "0 16px" }}
            >
              Close book
            </button>
          )}
        </div>

        {!hasTurnedOnce && (
          <p className="st-font-mono" style={{ marginTop: "10px", fontSize: "11px", letterSpacing: "0.14em", color: "var(--st-cream-50)", textTransform: "uppercase" }}>
            Click cover or page to turn
          </p>
        )}
      </div>

      {/* MOBILE SINGLE-PAGE SWIPEABLE BOOK (< 768px) */}
      <div
        className="st-book-mobile"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          touchStartX.current = null;
          if (dx < -40) nextMobilePage();
          if (dx > 40) prevMobilePage();
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "400px",
            minHeight: "420px",
            borderRadius: "14px",
            overflow: "hidden",
            border: "1px solid rgba(201,169,106,0.35)",
            boxShadow: "0 18px 42px rgba(139,13,26,0.28)",
          }}
        >
          {mobilePage === 0 ? (
            <button
              type="button"
              onClick={openBook}
              aria-label="Open Certificates Book"
              style={{
                width: "100%",
                minHeight: "420px",
                background: "linear-gradient(145deg, #A8111F 0%, #8B0D1A 45%, #5E0912 100%)",
                border: "none",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "28px",
                textAlign: "center",
                position: "relative",
                cursor: "pointer",
              }}
            >
              <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "12px", background: "#680913" }} />
              <span className="st-font-mono" style={{ fontSize: "11px", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(245,242,237,0.8)", marginBottom: "14px" }}>
                {PROFILE.name}
              </span>
              <div style={{ width: "48px", height: "1px", background: "#D8BC7E", marginBottom: "16px" }} />
              <h3 className="st-font-display" style={{ fontSize: "38px", fontWeight: 900, textTransform: "uppercase", color: "#D8BC7E" }}>
                CERTIFICATES
              </h3>
              <div style={{ width: "48px", height: "1px", background: "#D8BC7E", marginTop: "16px", marginBottom: "22px" }} />
              <span className="st-font-mono" style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.14em", color: "#F5F2ED" }}>
                <BookOpen size={14} /> TAP TO OPEN
              </span>
            </button>
          ) : mobilePage > n * 2 ? (
            <div
              onClick={prevMobilePage}
              style={{
                width: "100%",
                minHeight: "420px",
                background: "#101010",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "28px",
                textAlign: "center",
                cursor: "pointer",
              }}
            >
              <div style={{ width: "48px", height: "2px", background: "#8B0D1A", marginBottom: "16px" }} />
              <p className="st-font-display" style={{ fontSize: "26px", fontWeight: 900, textTransform: "uppercase", color: "#F5F2ED" }}>
                VERIFIED ARCHIVE
              </p>
              <div style={{ width: "48px", height: "2px", background: "#8B0D1A", marginTop: "16px" }} />
            </div>
          ) : mobileIsImage ? (
            <div style={{ minHeight: "420px", display: "flex" }}>
              <ImagePage cert={certs[mobileCertIndex]} pageNumber={mobileCertIndex + 1} onOpenLightbox={setLightboxCert} />
            </div>
          ) : (
            <div style={{ minHeight: "420px", display: "flex" }}>
              <DescriptionPage cert={certs[mobileCertIndex]} onOpenLightbox={setLightboxCert} />
            </div>
          )}
        </div>

        <div style={{ marginTop: "18px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={prevMobilePage}
            disabled={mobilePage === 0}
            className="st-btn-outline st-font-mono"
            style={{ minHeight: "44px", padding: "0 14px", opacity: mobilePage === 0 ? 0.35 : 1 }}
          >
            <ChevronLeft size={16} /> Prev
          </button>
          <span className="st-font-mono" style={{ fontSize: "11.5px", color: "var(--st-cream-70)" }}>
            {mobilePage === 0 ? `00 / 0${n}` : mobilePage > n * 2 ? "END" : `0${mobileCertIndex + 1} / 0${n}`}
          </span>
          <button
            type="button"
            onClick={mobilePage === 0 ? openBook : nextMobilePage}
            disabled={mobilePage > n * 2}
            className="st-btn-outline st-font-mono"
            style={{ minHeight: "44px", padding: "0 14px", opacity: mobilePage > n * 2 ? 0.35 : 1 }}
          >
            {mobilePage === 0 ? "Open" : "Next"} <ChevronRight size={16} />
          </button>
          {mobilePage > 0 && (
            <button
              type="button"
              onClick={closeBook}
              className="st-btn-crimson st-font-mono"
              style={{ minHeight: "44px", padding: "0 14px" }}
            >
              Close
            </button>
          )}
        </div>
      </div>

      {lightboxCert && <CertificateLightbox cert={lightboxCert} onClose={() => setLightboxCert(null)} />}
    </div>
  );
}
