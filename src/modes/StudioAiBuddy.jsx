import { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send, Trash2 } from "lucide-react";
import {
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  INTERNSHIPS,
  CERTIFICATIONS,
  HIGHLIGHTS,
} from "../data/portfolioData.jsx";

const SUGGESTIONS = [
  "What are Ashish's top skills?",
  "Tell me about FindIt AI",
  "Where has he interned?",
  "How can I contact him?",
];

const INITIAL_MSG = {
  id: "welcome",
  sender: "bot",
  text: `Hi! I'm Ashish's AI Buddy. Ask me anything about his projects, skills, internships, certifications, or contact info.`,
};

function getLocalBuddyReply(rawQuestion) {
  const q = rawQuestion.toLowerCase();

  if (q.includes("skill") || q.includes("tech") || q.includes("stack") || q.includes("language")) {
    return SKILL_GROUPS.map((g) => `${g.title.toUpperCase()}: ${g.items.join(", ")}`).join(" | ");
  }

  const matchedProject = PROJECTS.find(
    (p) => q.includes(p.id.toLowerCase()) || q.includes(p.title.toLowerCase()) || q.includes(p.title.split(" ")[0].toLowerCase())
  );
  if (matchedProject) {
    return `${matchedProject.title} (${matchedProject.badge}): ${matchedProject.tagline} Tech: ${matchedProject.tech.join(", ")}.${matchedProject.liveUrl ? ` Live: ${matchedProject.liveUrl}` : ""}`;
  }

  if (q.includes("project") || q.includes("work") || q.includes("build") || q.includes("app")) {
    const names = PROJECTS.map((p) => p.title).join(", ");
    return `${PROFILE.name} has shipped ${PROJECTS.length} featured builds including ${names}. Click any project card to inspect Problem → Solution → Impact & tech stack.`;
  }

  if (q.includes("intern") || q.includes("experience") || q.includes("pynexia") || q.includes("swynex")) {
    return INTERNSHIPS.map((i) => `${i.role} at ${i.company} (${i.status}) — ${i.summary}`).join(" | ");
  }

  if (q.includes("cert") || q.includes("badge") || q.includes("hackathon") || q.includes("award")) {
    return `${CERTIFICATIONS.map((c) => `${c.title} (${c.issuer})`).join(" · ")}. Highlights: ${HIGHLIGHTS[0]}, ${HIGHLIGHTS[1]}.`;
  }

  if (q.includes("contact") || q.includes("email") || q.includes("hire") || q.includes("reach") || q.includes("linkedin") || q.includes("github")) {
    return `You can reach ${PROFILE.name} at ${PROFILE.email}, on GitHub (${PROFILE.githubUrl}), or via LinkedIn. Availability: ${PROFILE.status}`;
  }

  if (q.includes("edu") || q.includes("college") || q.includes("cgpa") || q.includes("degree") || q.includes("university")) {
    return `${PROFILE.education?.degree} at ${PROFILE.education?.college} (${PROFILE.education?.years}), CGPA: ${PROFILE.education?.cgpa}.`;
  }

  return `${PROFILE.name} is a ${PROFILE.role} based in ${PROFILE.location}. Ask about his skills, projects (${PROJECTS.slice(0, 3).map((p) => p.title).join(", ")}), internships, certifications, or contact details!`;
}

export default function StudioAiBuddy({ isOpen, onToggle, onClose, reducedMotion }) {
  const [messages, setMessages] = useState([INITIAL_MSG]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const msgCounterRef = useRef(0);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing, isOpen]);

  const sendQuestion = async (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed || typing) return;

    msgCounterRef.current += 1;
    const userMsg = { id: `u-${msgCounterRef.current}`, sender: "user", text: trimmed };
    const nextHistory = messages
      .filter((m) => m.id !== "welcome")
      .map((m) => ({
        role: m.sender === "user" ? "user" : "model",
        text: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    let replyText = "";
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history: nextHistory }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.answer) {
          replyText = data.source ? `${data.answer}\n\n${data.source}` : data.answer;
        }
      }
    } catch {
      // Fallback smoothly to grounded local KB answers
    }

    if (!replyText) {
      await new Promise((r) => setTimeout(r, reducedMotion ? 0 : 320));
      replyText = getLocalBuddyReply(trimmed);
    }

    msgCounterRef.current += 1;
    setMessages((prev) => [
      ...prev,
      { id: `b-${msgCounterRef.current}`, sender: "bot", text: replyText },
    ]);
    setTyping(false);
  };

  return (
    <>
      {isOpen && (
        <div
          role="dialog"
          aria-label="Ashish AI Buddy Chat"
          className="st-buddy-popover"
        >
          {/* Header */}
          <div className="st-buddy-header">
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span className="st-ping-dot" aria-hidden="true" />
              <div>
                <div className="st-font-mono" style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#F5F2ED" }}>
                  ASHISH&apos;S AI BUDDY
                </div>
                <div className="st-font-mono" style={{ fontSize: "10px", letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(245,242,237,0.52)" }}>
                  ONLINE
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <button
                type="button"
                onClick={() => setMessages([INITIAL_MSG])}
                className="st-buddy-clear-btn st-font-mono"
                aria-label="Clear chat history"
              >
                <Trash2 size={12} />
                <span>CLEAR</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="st-buddy-close-btn"
                aria-label="Close AI Buddy"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="st-buddy-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`st-buddy-msg ${msg.sender === "user" ? "user" : "bot"}`}
              >
                {msg.text}
              </div>
            ))}
            {typing && (
              <div className="st-buddy-msg bot st-font-mono" style={{ fontSize: "11.5px", color: "rgba(245,242,237,0.65)" }}>
                Thinking…
              </div>
            )}
          </div>

          {/* Suggestion Chips */}
          <div className="st-buddy-chips">
            {SUGGESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                className="st-buddy-chip"
                disabled={typing}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="st-buddy-composer"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about projects, skills..."
              aria-label="Ask about Ashish's projects or skills"
              className="st-buddy-input"
              disabled={typing}
            />
            <button
              type="submit"
              className="st-buddy-send st-font-mono"
              disabled={typing || !input.trim()}
              aria-label="Send question"
            >
              <span>SEND</span>
              <Send size={13} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Bottom-Left Trigger + Rotating "ASK HERE" Circular Text */}
      <div className="st-floating-ask-wrap">
        {!isOpen && (
          <svg
            aria-hidden="true"
            viewBox="0 0 104 104"
            className="st-floating-ask-ring"
            style={{
              animation: reducedMotion ? "none" : "stRingSpin 14s linear infinite",
            }}
          >
            <defs>
              <path
                id="st-ask-ring-path"
                d="M 52, 52 m -34, 0 a 34,34 0 1,1 68,0 a 34,34 0 1,1 -68,0"
              />
            </defs>
            <text
              fill="#F5F2ED"
              fillOpacity="0.9"
              fontSize="10.5"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
              letterSpacing="0.18em"
            >
              <textPath href="#st-ask-ring-path" startOffset="0%">
                ASK HERE <tspan fill="#E03A4E">•</tspan> ASK HERE <tspan fill="#E03A4E">•</tspan>{" "}
              </textPath>
            </text>
          </svg>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close AI Buddy" : "Ask Ashish's AI Buddy"}
          className="st-floating-ask-btn"
        >
          {isOpen ? <X size={20} /> : <MessageCircle size={20} />}
        </button>
      </div>
    </>
  );
}
