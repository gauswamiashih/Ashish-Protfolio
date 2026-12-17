import { useState, useEffect, useRef } from "react";

const STARTER_PROMPTS = [
  "Which of Ashish's projects fit an AI/ML role?",
  "Summarize his full-stack & cloud experience",
  "What are his strongest engineering highlights?",
];

export default function AskAshishDrawer({ isOpen, onClose, email }) {
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "model",
      text: "Ask me anything about Gauswami Ashish's projects, cloud certifications, cybersecurity background, or availability.",
      source: "Source: Public Profile",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const msgSeqRef = useRef(0);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendQuestion = async (rawText) => {
    const clean = (rawText ?? input).trim();
    if (!clean || loading) return;

    setError("");
    setInput("");
    msgSeqRef.current += 1;
    const userMsg = { id: `u-${msgSeqRef.current}`, role: "user", text: clean };
    const nextHistory = messages
      .filter((m) => m.id !== "welcome")
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean, history: nextHistory }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Assistant is temporarily unavailable.");
      } else {
        msgSeqRef.current += 1;
        setMessages((prev) => [
          ...prev,
          {
            id: `m-${msgSeqRef.current}`,
            role: "model",
            text: data.answer,
            source: data.source || "Source: Portfolio Knowledge Base",
          },
        ]);
      }
    } catch {
      setError("Network error reaching /api/ask. Please try again or email Ashish.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-drawer-title"
    >
      <aside className="drawer-panel ai-drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h2 id="ask-drawer-title" className="ai-drawer-title">
              Ask About Ashish
            </h2>
            <p className="ai-disclaimer">Grounded in Ashish&apos;s live portfolio data.</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close Ask About Ashish drawer"
          >
            ✕
          </button>
        </div>

        <div className="ai-messages" aria-live="polite">
          {messages.map((msg) => (
            <div key={msg.id} className={`ai-msg ${msg.role}`}>
              <p className="ai-msg-text">{msg.text}</p>
              {msg.role === "model" && msg.source && (
                <span className="ai-source-tag">{msg.source}</span>
              )}
            </div>
          ))}

          {loading && (
            <div className="ai-msg model">
              <span className="ai-typing" aria-label="Generating answer">
                Thinking…
              </span>
            </div>
          )}

          {error && (
            <div className="ai-error-box" role="alert">
              <span>{error}</span>
              {email && (
                <a href={`mailto:${email}`} className="ai-error-link">
                  Email {email} ↗
                </a>
              )}
            </div>
          )}

          <div ref={endRef} />
        </div>

        <div className="ai-composer-wrap">
          <div className="ai-chips" aria-label="Starter questions">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="ai-chip-btn"
                onClick={() => sendQuestion(prompt)}
                disabled={loading}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            className="ai-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion();
            }}
          >
            <input
              ref={inputRef}
              type="text"
              className="field-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about projects, skills, or roles..."
              aria-label="Ask a question about Gauswami Ashish"
              maxLength={1000}
              disabled={loading}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || !input.trim()}
              aria-label="Send question"
            >
              Ask
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
