import { useState, useEffect, useRef } from "react";
import "./PortfolioChatbot.css";

// Knowledge Base for Portfolio Q&A
const KNOWLEDGE_BASE = [
  {
    keywords: ["who", "ashish", "about", "bio", "developer", "engineer"],
    response: "Ashish Gauswami (Ashish Devpuri) is a Computer Engineering student at Ganpat University specializing in Full-Stack Web Development, AI/LLM API integration, and Cybersecurity.",
    action: { type: "scroll", target: "about" }
  },
  {
    keywords: ["internship", "internships", "experience", "pynexia", "swynex", "cohort"],
    response: "Ashish is currently completing two hands-on internships: AI & ML Intern at Pynexia Tech Cohort (Classical AI, BFS/A*, Minimax in Python) and Data Science & ML Pipeline Intern at SWYNEX (EDA & leak-free scikit-learn pipeline on Telco Churn).",
    action: { type: "scroll", target: "internships" }
  },
  {
    keywords: ["udanpath", "exam", "career", "gate", "upsc", "counselor", "aspirant"],
    response: "UDANPATH (उड़ान पथ) is Ashish's AI Career Counselor & Exam Navigator built with Next.js 16, Supabase, and Google Gemini AI. It features a 0–100% exam eligibility engine, 50+ exams, Student DNA & ATS scanner, RBAC portals, and a 1-click Guest Demo at udanpath.vercel.app!",
    action: { type: "scroll", target: "projects" }
  },
  {
    keywords: ["findit", "lost", "found", "clip", "haversine"],
    response: "FindIt AI is Ashish's Smart Lost & Found platform powered by OpenAI CLIP ViT-B/32 multimodal embeddings, Haversine geolocation search, Celery/Redis workers, QR item tags, and real-time WebSocket chat!",
    action: { type: "findit" }
  },
  {
    keywords: ["project", "projects", "work", "nagriksetu", "brotherhood", "planto", "portfolio"],
    response: "Ashish has built impressive projects including UDANPATH (AI Career Counselor & Exam Navigator), FindIt AI (Smart Multimodal Lost & Found), NagrikSetu (Smart Civic SaaS Platform), ZENiX AI (3D Voice & OS Assistant), Brotherhood Clothing, and Planto.",
    action: { type: "scroll", target: "projects" }
  },
  {
    keywords: ["zenix", "ai", "siri", "alexa", "3d", "orb"],
    response: "ZENiX AI is Ashish's multi-platform smart assistant featuring a 3D Siri + Alexa hybrid glowing orb, audio mood sentiment recognition, and OS desktop automation! Would you like to launch the 3D portal now?",
    action: { type: "zenix" }
  },
  {
    keywords: ["skill", "skills", "tech", "stack", "react", "python", "node", "fastapi", "pytorch", "docker"],
    response: "His stack spans AI & ML (PyTorch, OpenAI CLIP, Gemini API, Scikit-Learn), Full-Stack (React 19, Next.js 16, TypeScript, FastAPI, Node/Express, Flask), Data & Realtime (PostgreSQL, Supabase, Celery, Redis, WebSockets), Cybersecurity (CLLMSP, OWASP, JWT), and DevOps (Docker, GitHub Actions, Pytest).",
    action: { type: "scroll", target: "skills" }
  },
  {
    keywords: ["cert", "certification", "certs", "degree", "education", "cllmsp", "aws"],
    response: "Ashish holds prestigious certifications including Certified LLM Security Professional (CLLMSP) from Red Team Leaders & Gen AI on AWS. He is pursuing B.Tech in Computer Engineering at Ganpat University.",
    action: { type: "scroll", target: "certs" }
  },
  {
    keywords: ["contact", "email", "hire", "reach", "message", "github", "linkedin"],
    response: "You can email Ashish directly at gauswamiashish760@gmail.com or fill out the contact form below to get in touch!",
    action: { type: "scroll", target: "contact" }
  }
];

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: "bot",
    text: "Hello! 👋 I'm Ashish's Portfolio AI Assistant. How can I help you explore his work today?",
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
];

const CuteBotIcon = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{ filter: "drop-shadow(0 2px 8px rgba(0,242,254,0.4))" }}>
    <defs>
      <linearGradient id="helmGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>

      <linearGradient id="bubbleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#a855f7" />
      </linearGradient>

      <filter id="cyanGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="0.8" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>

    {/* Antenna Stem & Glowing Orb */}
    <line x1="16" y1="5.5" x2="16" y2="8" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="16" cy="4.5" r="2.2" fill="#00f2fe" filter="url(#cyanGlow)" />

    {/* Main Robot Helm Body */}
    <rect x="4.5" y="8" width="23" height="15" rx="7.5" fill="url(#helmGrad)" stroke="#64748b" strokeWidth="0.5" />

    {/* Left & Right Ear Pads */}
    <rect x="3" y="12" width="2" height="7" rx="1" fill="#94a3b8" />
    <rect x="27" y="12" width="2" height="7" rx="1" fill="#94a3b8" />

    {/* Dark Visor Display Screen */}
    <rect x="7" y="10" width="18" height="11" rx="5" fill="#0b1329" />

    {/* Glowing Cyan Smiling Eyes (^ ^) */}
    <path d="M9.5 13.5c.8-1 2.2-1 3 0" stroke="#00f2fe" strokeWidth="1.8" strokeLinecap="round" filter="url(#cyanGlow)" />
    <path d="M19.5 13.5c.8-1 2.2-1 3 0" stroke="#00f2fe" strokeWidth="1.8" strokeLinecap="round" filter="url(#cyanGlow)" />

    {/* Cute Happy Curved Smile */}
    <path d="M13.5 16.5c1 1 3 1 4 0" stroke="#00f2fe" strokeWidth="1.8" strokeLinecap="round" filter="url(#cyanGlow)" />

    {/* Helm Bottom Speech Tail */}
    <path d="M11 23l-2.5 4 4.5-2z" fill="url(#helmGrad)" />

    {/* Mini Chat Speech Bubble with 3 Dots on Bottom Right */}
    <g transform="translate(17.5, 18.5)">
      <rect width="12" height="8.5" rx="4" fill="url(#bubbleGrad)" stroke="#60a5fa" strokeWidth="0.5" />
      <path d="M2 8.5l-1.5 2 2.5-1z" fill="url(#bubbleGrad)" />
      <circle cx="3.5" cy="4.2" r="0.9" fill="#ffffff" />
      <circle cx="6" cy="4.2" r="0.9" fill="#ffffff" />
      <circle cx="8.5" cy="4.2" r="0.9" fill="#ffffff" />
    </g>
  </svg>
);

export default function PortfolioChatbot({ onOpenZenix, onOpenFindIt, onScrollToSection }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [hasNewBadge, setHasNewBadge] = useState(true);

  const chatEndRef = useRef(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen]);

  // Speech Output
  const speakText = (text) => {
    if (!soundEnabled || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleOpen = () => {
    setIsOpen((prev) => !prev);
    setHasNewBadge(false);
  };

  const handleSendMessage = (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { id: Date.now(), sender: "user", text: query, time: userTime };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const lower = query.toLowerCase();
    let matchedKb = KNOWLEDGE_BASE.find((item) =>
      item.keywords.some((kw) => lower.includes(kw))
    );

    let replyText = matchedKb
      ? matchedKb.response
      : `Thanks for asking! Ashish is a Full-Stack & AI developer specializing in React, Node, Python, and Supabase. You can check his projects or send him a message in the contact section.`;

    setTimeout(() => {
      setIsTyping(false);
      const botTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const botMsg = {
        id: Date.now() + 1,
        sender: "bot",
        text: replyText,
        time: botTime,
        action: matchedKb?.action
      };
      setMessages((prev) => [...prev, botMsg]);
      speakText(replyText);
    }, 800);
  };

  const handleActionClick = (action) => {
    if (!action) return;
    if (action.type === "zenix") {
      onOpenZenix?.();
      setIsOpen(false);
    } else if (action.type === "findit") {
      onOpenFindIt?.();
      setIsOpen(false);
    } else if (action.type === "scroll" && action.target) {
      onScrollToSection?.(action.target);
    }
  };

  return (
    <div className="portfolio-chatbot-wrapper">
      {/* Floating Animated Circular Orb Trigger Button */}
      <button
        className={`chatbot-trigger-btn ${isOpen ? "active" : ""}`}
        onClick={handleToggleOpen}
        title="Open Portfolio AI Assistant"
      >
        <div className="trigger-ring ring-1"></div>
        <div className="trigger-ring ring-2"></div>
        <div className="trigger-core">
          <span className="trigger-icon">{isOpen ? "✕" : <CuteBotIcon size={52} />}</span>
        </div>
        {hasNewBadge && !isOpen && <span className="trigger-badge">1</span>}
      </button>

      {/* Chat Window Modal Card */}
      {isOpen && (
        <div className="chatbot-window">
          {/* Header */}
          <div className="chatbot-header">
            <div className="header-info">
              <div className="bot-avatar">
                <CuteBotIcon size={24} />
              </div>
              <div>
                <h4 className="bot-name">Ashish AI Assistant</h4>
                <span className="bot-status">
                  <span className="status-dot"></span> Online & Ready
                </span>
              </div>
            </div>

            <div className="header-controls">
              <button
                className={`control-btn ${soundEnabled ? "active" : ""}`}
                onClick={() => setSoundEnabled((prev) => !prev)}
                title={soundEnabled ? "Disable Voice" : "Enable Voice"}
              >
                {soundEnabled ? "🔊" : "🔇"}
              </button>
              <button
                className="control-btn"
                onClick={() => setMessages(INITIAL_MESSAGES)}
                title="Reset Chat"
              >
                ↻
              </button>
              <button
                className="control-btn close-btn"
                onClick={() => setIsOpen(false)}
                title="Close Chat"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div className="chatbot-body">
            {messages.map((msg) => (
              <div key={msg.id} className={`msg-bubble ${msg.sender}`}>
                <p className="msg-text">{msg.text}</p>
                {msg.action && (
                  <button
                    className="msg-action-btn"
                    onClick={() => handleActionClick(msg.action)}
                  >
                    {msg.action.type === "zenix"
                      ? "⚡ Launch ZENiX 3D Portal ↗"
                      : msg.action.type === "findit"
                        ? "🔍 Explore FindIt AI ↗"
                        : `View ${msg.action.target.toUpperCase()} ➔`}
                  </button>
                )}
                <span className="msg-time">{msg.time}</span>
              </div>
            ))}

            {isTyping && (
              <div className="msg-bubble bot typing">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Action Chips */}
          <div className="chatbot-quick-chips">
            <button onClick={() => handleSendMessage("Tell me about projects")}>
              🚀 Projects
            </button>
            <button onClick={() => handleSendMessage("Tell me about UDANPATH")}>
              🎓 UDANPATH
            </button>
            <button onClick={() => handleSendMessage("Tell me about FindIt AI")}>
              🔍 FindIt AI
            </button>
            <button onClick={() => handleSendMessage("Show internships")}>
              💼 Internships
            </button>
            <button onClick={() => handleSendMessage("What are your skills?")}>
              💻 Skills
            </button>
            <button onClick={() => handleSendMessage("Launch ZENiX 3D AI")}>
              ⚡ ZENiX AI
            </button>
          </div>

          {/* Input Bar */}
          <div className="chatbot-input-bar">
            <input
              type="text"
              className="chat-input-field"
              placeholder="Ask me anything about Ashish..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            />
            <button
              className="chat-send-btn"
              onClick={() => handleSendMessage()}
            >
              ➔
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
