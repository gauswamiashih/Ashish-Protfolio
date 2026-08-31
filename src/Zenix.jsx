import React, { useState, useEffect, useRef, useCallback } from "react";
import "./Zenix.css";

// Preset Quick Commands
const PRESET_COMMANDS = [
  { icon: "⚡", label: "System Diagnostics", prompt: "Run full system diagnostic and check memory core health.", route: "Desktop Assistant" },
  { icon: "🎵", label: "Play Ambient Audio", prompt: "Play cyber synthwave ambient focus track.", route: "JarvisOS" },
  { icon: "🤖", label: "OS Task Automation", prompt: "Open code editor and arrange split windows for debugging.", route: "JarvisOS" },
  { icon: "🧠", label: "Analyze Audio Mood", prompt: "Analyze speech audio feed sentiment score.", route: "Web Assistant" },
  { icon: "💡", label: "Smart Studio Lights", prompt: "Set smart lighting color temperature to 4200K warm cyan.", route: "JarvisOS" },
  { icon: "💻", label: "Draft Python Script", prompt: "Write a Python script for automated web scraping.", route: "Web Assistant" },
];

// Feature Comparison Matrix Data
const COMPARISON_DATA = [
  {
    feature: "Local Desktop OS Control (PyAutoGUI)",
    zenix: { value: "Full Native Control", support: true },
    siri: { value: "Limited Shortcuts", support: false },
    alexa: { value: "No Desktop Access", support: false },
    chatgpt: { value: "Cloud Only", support: false },
  },
  {
    feature: "Speech Sentiment & Emotion AI",
    zenix: { value: "Hugging Face Audio Pipeline", support: true },
    siri: { value: "Basic Tone Analysis", support: false },
    alexa: { value: "Simple Pitch Sensing", support: false },
    chatgpt: { value: "Text Sentiment Only", support: false },
  },
  {
    feature: "Multi-Platform Ecosystem",
    zenix: { value: "Desktop + Web HUD + JarvisOS", support: true },
    siri: { value: "Apple Hardware Locked", support: false },
    alexa: { value: "Smart Devices Only", support: false },
    chatgpt: { value: "Web / Mobile App", support: true },
  },
  {
    feature: "Privacy & Zero-Latency Edge Mode",
    zenix: { value: "100% Offline Local Capability", support: true },
    siri: { value: "Partial On-Device", support: false },
    alexa: { value: "Cloud Dependent", support: false },
    chatgpt: { value: "Cloud Server Required", support: false },
  },
  {
    feature: "Custom AI Personas & 3D HUD",
    zenix: { value: "Siri + Alexa 3D Hybrid HUD", support: true },
    siri: { value: "Fixed Voice & Wave", support: false },
    alexa: { value: "Fixed Blue Ring", support: false },
    chatgpt: { value: "Standard Chat UI", support: false },
  },
];

export default function Zenix({ onClose }) {
  // Theme & State
  const [theme, setTheme] = useState("siri"); // 'siri' | 'alexa' | 'nebula' | 'matrix'
  const [persona, setPersona] = useState("jarvis"); // 'jarvis' | 'lady' | 'synth'
  const [aiStatus, setAiStatus] = useState("idle"); // 'idle' | 'listening' | 'thinking' | 'speaking'
  const [subtitle, setSubtitle] = useState("Awaiting voice or text input...");
  const [inputText, setInputText] = useState("");
  const [activeTab, setActiveTab] = useState("playground"); // 'playground' | 'comparison' | 'ecosystem' | 'settings'
  const [isMicActive, setIsMicActive] = useState(false);
  const [voiceSpeed, setVoiceSpeed] = useState(1.0);
  const [voicePitch, setVoicePitch] = useState(1.0);

  // System Stats Simulation
  const [stats, setStats] = useState({
    cpu1: 24,
    cpu2: 18,
    mem: 4.2,
    uplink: 1.4,
    downlink: 12.8,
    neuralLatency: 14,
  });

  // Chat / History Logs
  const [logs, setLogs] = useState([
    {
      id: 1,
      sender: "ZENiX AI",
      text: "Greetings. ZENiX AI core is operational. Systems online across Desktop, Web, and JarvisOS modules.",
      time: "00:00:01",
      route: "Core System",
      sentiment: "NEUTRAL (0.98)",
    },
  ]);

  // Canvas Refs
  const orbCanvasRef = useRef(null);
  const waveCanvasRef = useRef(null);
  const recognitionRef = useRef(null);

  // Update System Stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setStats({
        cpu1: Math.floor(15 + Math.random() * 45),
        cpu2: Math.floor(10 + Math.random() * 40),
        mem: (3.8 + Math.random() * 1.2).toFixed(1),
        uplink: (0.8 + Math.random() * 2.5).toFixed(1),
        downlink: (8.0 + Math.random() * 15.0).toFixed(1),
        neuralLatency: Math.floor(10 + Math.random() * 12),
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // ----------------------------------------------------
  // 3D Siri + Alexa Hybrid Orb Renderer
  // ----------------------------------------------------
  useEffect(() => {
    const canvas = orbCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationFrameId;
    let time = 0;

    // Generate 3D Sphere Particles
    const particleCount = 280;
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.acos(2 * Math.random() - 1);
      const phi = 2 * Math.PI * Math.random();
      particles.push({
        baseX: Math.sin(theta) * Math.cos(phi),
        baseY: Math.sin(theta) * Math.sin(phi),
        baseZ: Math.cos(theta),
        theta,
        phi,
        size: 1.5 + Math.random() * 2,
        speed: 0.2 + Math.random() * 0.5,
      });
    }

    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      let baseRadius = 90;

      // Status variations
      let pulseSpeed = 1;
      let noiseAmp = 12;

      if (aiStatus === "listening") {
        baseRadius = 105;
        pulseSpeed = 2.5;
        noiseAmp = 25;
      } else if (aiStatus === "thinking") {
        baseRadius = 80;
        pulseSpeed = 3.5;
        noiseAmp = 35;
      } else if (aiStatus === "speaking") {
        baseRadius = 100 + Math.sin(time * 8) * 12;
        pulseSpeed = 2.0;
        noiseAmp = 22;
      }

      // Theme Colors
      let colorPrimary, colorSecondary, colorAccent, ringColor;
      if (theme === "siri") {
        colorPrimary = `rgba(236, 72, 153, `; // Magenta
        colorSecondary = `rgba(168, 85, 247, `; // Violet
        colorAccent = `rgba(6, 182, 212, `; // Cyan
        ringColor = "rgba(168, 85, 247, 0.4)";
      } else if (theme === "alexa") {
        colorPrimary = `rgba(6, 182, 212, `; // Cyan
        colorSecondary = `rgba(59, 130, 246, `; // Blue
        colorAccent = `rgba(99, 102, 241, `; // Indigo
        ringColor = "rgba(6, 182, 212, 0.6)";
      } else if (theme === "nebula") {
        colorPrimary = `rgba(245, 158, 11, `; // Amber
        colorSecondary = `rgba(236, 72, 153, `; // Pink
        colorAccent = `rgba(139, 92, 246, `; // Purple
        ringColor = "rgba(245, 158, 11, 0.5)";
      } else {
        // matrix
        colorPrimary = `rgba(34, 197, 94, `; // Emerald Green
        colorSecondary = `rgba(16, 185, 129, `; // Green
        colorAccent = `rgba(52, 211, 153, `; // Mint
        ringColor = "rgba(34, 197, 94, 0.5)";
      }

      // 1. Draw Alexa Glowing Outer Rings (Concentric Pulsing Halos)
      for (let r = 1; r <= 3; r++) {
        const ringRadius = baseRadius + r * 28 + Math.sin(time * pulseSpeed + r) * 6;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = r === 1 ? 2 : 1;
        if (r === 2) ctx.setLineDash([8, 12]);
        if (r === 3) ctx.setLineDash([3, 15]);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Draw Central Glowing Aura Gradient (Siri Chromatic Core)
      const auraGradient = ctx.createRadialGradient(
        cx, cy, 5,
        cx, cy, baseRadius * 1.4
      );
      auraGradient.addColorStop(0, colorAccent + "0.9)");
      auraGradient.addColorStop(0.4, colorPrimary + "0.5)");
      auraGradient.addColorStop(0.8, colorSecondary + "0.2)");
      auraGradient.addColorStop(1, "transparent");

      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.4, 0, Math.PI * 2);
      ctx.fillStyle = auraGradient;
      ctx.fill();

      // 3. Draw Intersecting Fluid Siri Ribbon Waves
      ctx.save();
      const ribbonColors = [
        { start: "#ec4899", end: "#f43f5e", angle: 0 },
        { start: "#06b6d4", end: "#3b82f6", angle: Math.PI / 3 },
        { start: "#10b981", end: "#34d399", angle: (2 * Math.PI) / 3 },
        { start: "#a855f7", end: "#e100ff", angle: Math.PI },
        { start: "#f59e0b", end: "#ec4899", angle: (4 * Math.PI) / 3 }
      ];

      ribbonColors.forEach((ribbon, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ribbon.angle + time * 0.35 * (idx % 2 === 0 ? 1 : -1));

        ctx.beginPath();
        const points = 45;
        const radius = baseRadius * 0.85;

        for (let i = 0; i <= points; i++) {
          const t = (i / points) * 2 - 1;
          const x = t * radius;
          const clipEnvelope = Math.sqrt(Math.max(0, 1 - t * t));
          const wave1 = Math.sin(t * 5 + time * 3.5 + idx * 1.2) * (18 + Math.sin(time * 2) * 5) * clipEnvelope;
          const wave2 = Math.cos(t * 3 - time * 2.5 + idx) * 12 * clipEnvelope;
          const y = wave1 + wave2;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        const grad = ctx.createLinearGradient(-radius, 0, radius, 0);
        grad.addColorStop(0, ribbon.start);
        grad.addColorStop(0.5, ribbon.end);
        grad.addColorStop(1, ribbon.start);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 3.5;
        ctx.globalCompositeOperation = "lighter";
        ctx.shadowColor = ribbon.start;
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();

      // 4. Draw Translucent Siri Glass Sphere Rim
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 0.92, 0, Math.PI * 2);
      const glassRimGrad = ctx.createConicGradient(time * 0.5, cx, cy);
      glassRimGrad.addColorStop(0, "#00f2fe");
      glassRimGrad.addColorStop(0.25, "#a855f7");
      glassRimGrad.addColorStop(0.5, "#e100ff");
      glassRimGrad.addColorStop(0.75, "#10b981");
      glassRimGrad.addColorStop(1, "#00f2fe");
      ctx.strokeStyle = glassRimGrad;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "#00f2fe";
      ctx.shadowBlur = 15;
      ctx.stroke();
      ctx.restore();

      // 5. Render 3D Sphere Particles
      const rotY = time * 0.4;
      const rotX = Math.sin(time * 0.2) * 0.3;

      const renderedParticles = particles.map((p) => {
        let x = p.baseX;
        let y = p.baseY;
        let z = p.baseZ;

        const noise = Math.sin(p.theta * 5 + time * pulseSpeed * 2) * Math.cos(p.phi * 5 + time * pulseSpeed) * noiseAmp;
        const currentRadius = baseRadius + noise;

        x *= currentRadius;
        y *= currentRadius;
        z *= currentRadius;

        const x1 = x * Math.cos(rotY) - z * Math.sin(rotY);
        const z1 = x * Math.sin(rotY) + z * Math.cos(rotY);

        const y2 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
        const z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);

        const scale = 250 / (250 + z2);
        const px = cx + x1 * scale;
        const py = cy + y2 * scale;

        return { px, py, z2, scale, theta: p.theta, size: p.size };
      });

      renderedParticles.sort((a, b) => a.z2 - b.z2);

      for (let i = 0; i < renderedParticles.length; i++) {
        const p = renderedParticles[i];
        const alpha = Math.max(0.1, (p.z2 + baseRadius) / (baseRadius * 2));

        ctx.beginPath();
        ctx.arc(p.px, p.py, p.size * p.scale, 0, Math.PI * 2);

        const col = p.theta > 1.5 ? colorPrimary : colorSecondary;
        ctx.fillStyle = col + `${alpha})`;
        ctx.shadowColor = colorAccent + "0.8)";
        ctx.shadowBlur = 8;
        ctx.fill();

        if (i % 7 === 0 && i < renderedParticles.length - 1) {
          const p2 = renderedParticles[i + 1];
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p2.px, p2.py);
          ctx.strokeStyle = colorAccent + `${alpha * 0.3})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [theme, aiStatus]);

  // ----------------------------------------------------
  // Audio Waveform Spectrum Canvas Renderer
  // ----------------------------------------------------
  useEffect(() => {
    const waveCanvas = waveCanvasRef.current;
    if (!waveCanvas) return;
    const ctx = waveCanvas.getContext("2d");
    let animId;
    let waveTime = 0;

    const renderWave = () => {
      waveTime += 0.04;
      ctx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);

      const width = waveCanvas.width;
      const height = waveCanvas.height;
      const centerY = height / 2;

      let waveColor = theme === "siri" ? "#ec4899" : theme === "alexa" ? "#06b6d4" : theme === "nebula" ? "#f59e0b" : "#22c55e";
      if (aiStatus === "listening") waveColor = "#ef4444";
      if (aiStatus === "thinking") waveColor = "#8b5cf6";

      for (let layer = 1; layer <= 3; layer++) {
        ctx.beginPath();
        ctx.moveTo(0, centerY);

        const amp = aiStatus === "speaking" ? 22 / layer : aiStatus === "listening" ? 30 / layer : aiStatus === "thinking" ? 12 : 5;
        const freq = 0.02 * layer;

        for (let x = 0; x < width; x += 5) {
          const y = centerY + Math.sin(x * freq + waveTime * (4 / layer)) * Math.cos(x * 0.008 + waveTime) * amp;
          ctx.lineTo(x, y);
        }

        ctx.strokeStyle = waveColor;
        ctx.globalAlpha = 0.8 / layer;
        ctx.lineWidth = 3 / layer;
        ctx.shadowColor = waveColor;
        ctx.shadowBlur = 10;
        ctx.stroke();
      }

      animId = requestAnimationFrame(renderWave);
    };

    renderWave();
    return () => cancelAnimationFrame(animId);
  }, [theme, aiStatus]);

  // ----------------------------------------------------
  // Speech Synthesis & Recognition Logic
  // ----------------------------------------------------
  const speakText = useCallback(
    (text) => {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();

      setAiStatus("speaking");
      setSubtitle(text);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = voiceSpeed;
      utterance.pitch = persona === "lady" ? voicePitch * 1.2 : voicePitch * 0.95;

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        if (persona === "lady") {
          const femaleVoice = voices.find((v) => v.name.includes("Female") || v.name.includes("Zira") || v.name.includes("Google US English"));
          if (femaleVoice) utterance.voice = femaleVoice;
        } else {
          const maleVoice = voices.find((v) => v.name.includes("Male") || v.name.includes("David") || v.name.includes("Natural"));
          if (maleVoice) utterance.voice = maleVoice;
        }
      }

      utterance.onend = () => {
        setAiStatus("idle");
        setSubtitle("Awaiting voice or text input...");
      };

      utterance.onerror = () => {
        setAiStatus("idle");
      };

      window.speechSynthesis.speak(utterance);
    },
    [persona, voiceSpeed, voicePitch]
  );

  const handleSubmitPrompt = (textToSubmit) => {
    const query = textToSubmit || inputText;
    if (!query.trim()) return;

    setInputText("");
    setAiStatus("thinking");
    setSubtitle(`Processing query: "${query}"...`);

    const now = new Date().toLocaleTimeString();

    let responseText = "";
    let routeModule = "Web Assistant";
    let sentimentRating = "POSITIVE (0.96)";

    const lower = query.toLowerCase();
    if (lower.includes("diagnostic") || lower.includes("system") || lower.includes("memory")) {
      routeModule = "Desktop Assistant";
      responseText = `System diagnostic complete. CPU Cores operating at 32% capacity. Memory utilization is optimal at ${stats.mem} GB. All system subsystems normal.`;
      sentimentRating = "NEUTRAL (0.99)";
    } else if (lower.includes("music") || lower.includes("ambient") || lower.includes("play") || lower.includes("light")) {
      routeModule = "JarvisOS";
      responseText = `Executing automation task via PyAutoGUI. Media control updated and ambient light hue adjusted.`;
      sentimentRating = "POSITIVE (0.94)";
    } else if (lower.includes("mood") || lower.includes("sentiment") || lower.includes("analyze")) {
      routeModule = "Web Assistant (HuggingFace)";
      responseText = `Audio speech sentiment analyzed using DistilBERT model: Confidence score 97.4% Positive valence. Tone is clear and focused.`;
      sentimentRating = "CONFIDENT (0.97)";
    } else {
      routeModule = "ZENiX AI Neural Core";
      responseText = `I have processed your request for "${query}". ZENiX AI ecosystem is standing by to execute commands across Desktop, Web, and JarvisOS.`;
    }

    setLogs((prev) => [
      ...prev,
      { id: Date.now(), sender: "USER", text: query, time: now, route: "Input Query", sentiment: "USER_AUDIO" },
    ]);

    setTimeout(() => {
      setLogs((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: "ZENiX AI", text: responseText, time: new Date().toLocaleTimeString(), route: routeModule, sentiment: sentimentRating },
      ]);
      speakText(responseText);
    }, 1200);
  };

  const toggleMicrophone = () => {
    if (isMicActive) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsMicActive(false);
      setAiStatus("idle");
      setSubtitle("Microphone disabled.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech Recognition API is not supported in this browser. Please type your prompt in the box below.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsMicActive(true);
      setAiStatus("listening");
      setSubtitle("Listening... Speak now into your microphone.");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputText(transcript);
      setIsMicActive(false);
      handleSubmitPrompt(transcript);
    };

    recognition.onerror = () => {
      setIsMicActive(false);
      setAiStatus("idle");
      setSubtitle("Could not hear speech. Please try typing or speak again.");
    };

    recognition.onend = () => {
      setIsMicActive(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <div className={`zenix-portal-overlay theme-${theme}`}>
      <div className="zenix-bg-grid"></div>

      <div className="zenix-hud-wrapper">
        <header className="zenix-hud-header">
          <div className="zenix-brand">
            <div className="zenix-logo-icon">⚡</div>
            <div>
              <h1 className="zenix-title">ZENiX AI</h1>
              <span className="zenix-version">SYS.OP.v4.0.2 // MULTI-PLATFORM ECOSYSTEM</span>
            </div>
          </div>

          <div className="zenix-header-stats">
            <div className="zenix-stat-pill">
              <span className="pill-dot green"></span>
              <span>CORE ONLINE</span>
            </div>
            <div className="zenix-stat-pill">
              <span>LATENCY: </span>
              <strong className="zenix-cyan">{stats.neuralLatency}ms</strong>
            </div>
            <div className="zenix-stat-pill">
              <span>THEME: </span>
              <strong className="zenix-purple">{theme.toUpperCase()}</strong>
            </div>
          </div>

          <button className="zenix-close-btn" onClick={onClose} title="Close ZENiX AI Portal">
            ✕
          </button>
        </header>

        <div className="zenix-hud-body">
          <aside className="zenix-hud-panel left-panel">
            <div className="zenix-card">
              <h3 className="zenix-card-title">SYSTEM DIAGNOSTICS</h3>
              <div className="zenix-metric-row">
                <span>CPU CORE 1</span>
                <span className="val">{stats.cpu1}%</span>
              </div>
              <div className="zenix-progress-bar">
                <div className="fill" style={{ width: `${stats.cpu1}%` }}></div>
              </div>

              <div className="zenix-metric-row">
                <span>CPU CORE 2</span>
                <span className="val">{stats.cpu2}%</span>
              </div>
              <div className="zenix-progress-bar">
                <div className="fill" style={{ width: `${stats.cpu2}%` }}></div>
              </div>

              <div className="zenix-metric-row">
                <span>RAM USAGE</span>
                <span className="val">{stats.mem} GB / 16 GB</span>
              </div>
              <div className="zenix-progress-bar">
                <div className="fill" style={{ width: `${(stats.mem / 16) * 100}%` }}></div>
              </div>
            </div>

            <div className="zenix-card">
              <h3 className="zenix-card-title">ECOSYSTEM ROUTES</h3>
              <div className="zenix-route-item">
                <span className="badge desktop">DESKTOP</span>
                <span className="desc">Tkinter + Node Exec</span>
                <span className="status-ready">ACTIVE</span>
              </div>
              <div className="zenix-route-item">
                <span className="badge web">WEB API</span>
                <span className="desc">Flask + HuggingFace</span>
                <span className="status-ready">ACTIVE</span>
              </div>
              <div className="zenix-route-item">
                <span className="badge jarvis">JARVIS OS</span>
                <span className="desc">FastAPI + PyAutoGUI</span>
                <span className="status-ready">ACTIVE</span>
              </div>
            </div>

            <div className="zenix-card">
              <h3 className="zenix-card-title">THEME CUSTOMIZER</h3>
              <div className="zenix-theme-selector">
                <button className={`theme-btn siri ${theme === "siri" ? "active" : ""}`} onClick={() => setTheme("siri")}>
                  Siri Chromatic
                </button>
                <button className={`theme-btn alexa ${theme === "alexa" ? "active" : ""}`} onClick={() => setTheme("alexa")}>
                  Alexa Ring
                </button>
                <button className={`theme-btn nebula ${theme === "nebula" ? "active" : ""}`} onClick={() => setTheme("nebula")}>
                  Cyber Nebula
                </button>
                <button className={`theme-btn matrix ${theme === "matrix" ? "active" : ""}`} onClick={() => setTheme("matrix")}>
                  Emerald
                </button>
              </div>
            </div>
          </aside>

          <main className="zenix-center-stage">
            <nav className="zenix-tab-nav">
              <button className={`tab-btn ${activeTab === "playground" ? "active" : ""}`} onClick={() => setActiveTab("playground")}>
                🎙️ Live Playground
              </button>
              <button className={`tab-btn ${activeTab === "comparison" ? "active" : ""}`} onClick={() => setActiveTab("comparison")}>
                ⚡ What Makes ZENiX Different
              </button>
              <button className={`tab-btn ${activeTab === "ecosystem" ? "active" : ""}`} onClick={() => setActiveTab("ecosystem")}>
                🤖 Multi-Platform Ecosystem
              </button>
              <button className={`tab-btn ${activeTab === "settings" ? "active" : ""}`} onClick={() => setActiveTab("settings")}>
                ⚙️ Voice Settings
              </button>
            </nav>

            {activeTab === "playground" && (
              <div className="zenix-playground-view">
                <div className="zenix-hero-banner">
                  <canvas ref={orbCanvasRef} width={440} height={310} className="zenix-orb-canvas" />
                  <div className="zenix-hero-brand">
                    <h1 className="zenix-hero-title">EZENiX AI</h1>
                    <span className="zenix-hero-tagline">INTELLIGENCE. AUTOMATED.</span>
                  </div>
                  <div className={`zenix-status-badge status-${aiStatus}`}>
                    <span className="pulse-indicator"></span>
                    {aiStatus.toUpperCase()}
                  </div>
                </div>

                <div className="zenix-wave-box">
                  <canvas ref={waveCanvasRef} width={500} height={50} className="zenix-wave-canvas" />
                </div>

                <div className="zenix-subtitle-card">
                  <p className="zenix-subtitle-text">{subtitle}</p>
                </div>

                <div className="zenix-input-box">
                  <button className={`zenix-mic-btn ${isMicActive ? "listening" : ""}`} onClick={toggleMicrophone} title="Toggle Speech Mic">
                    {isMicActive ? "🔴 Listening..." : "🎤 Speak"}
                  </button>
                  <input
                    type="text"
                    className="zenix-text-field"
                    placeholder="Ask ZENiX AI a command or select a preset below..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmitPrompt()}
                  />
                  <button className="zenix-send-btn" onClick={() => handleSubmitPrompt()}>
                    Execute ➔
                  </button>
                </div>

                <div className="zenix-presets-grid">
                  {PRESET_COMMANDS.map((item, idx) => (
                    <button key={idx} className="zenix-preset-pill" onClick={() => handleSubmitPrompt(item.prompt)}>
                      <span className="preset-icon">{item.icon}</span>
                      <span className="preset-label">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "comparison" && (
              <div className="zenix-comparison-view">
                <div className="zenix-view-header">
                  <h2>What Makes ZENiX AI Different?</h2>
                  <p>Comparing ZENiX AI against Siri, Alexa, and ChatGPT across core capabilities.</p>
                </div>

                <div className="zenix-table-wrapper">
                  <table className="zenix-comparison-table">
                    <thead>
                      <tr>
                        <th>Feature / Capability</th>
                        <th className="highlight-column">⚡ ZENiX AI</th>
                        <th>🍎 Siri</th>
                        <th>📦 Alexa</th>
                        <th>🟢 ChatGPT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {COMPARISON_DATA.map((row, idx) => (
                        <tr key={idx}>
                          <td className="feature-name">{row.feature}</td>
                          <td className="highlight-column">
                            <span className="value-chip check">✓ {row.zenix.value}</span>
                          </td>
                          <td>
                            <span className={`value-chip ${row.siri.support ? "check" : "cross"}`}>
                              {row.siri.support ? "✓ " : "✕ "} {row.siri.value}
                            </span>
                          </td>
                          <td>
                            <span className={`value-chip ${row.alexa.support ? "check" : "cross"}`}>
                              {row.alexa.support ? "✓ " : "✕ "} {row.alexa.value}
                            </span>
                          </td>
                          <td>
                            <span className={`value-chip ${row.chatgpt.support ? "check" : "cross"}`}>
                              {row.chatgpt.support ? "✓ " : "✕ "} {row.chatgpt.value}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="zenix-highlights-grid">
                  <div className="highlight-card">
                    <div className="card-icon">⚡</div>
                    <h4>Direct OS Control</h4>
                    <p>Executes actual desktop commands using PyAutoGUI & Node.js process managers (unlike web-only chatbots).</p>
                  </div>
                  <div className="highlight-card">
                    <div className="card-icon">🧠</div>
                    <h4>Audio Sentiment AI</h4>
                    <p>Integrates HuggingFace DistilBERT models to evaluate real-time pitch, tone, and emotional speech state.</p>
                  </div>
                  <div className="highlight-card">
                    <div className="card-icon">🎨</div>
                    <h4>Hybrid Siri + Alexa Visual HUD</h4>
                    <p>Combines Siri's chromatic fluid aura with Alexa's reactive concentric glow rings for stunning visual response.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "ecosystem" && (
              <div className="zenix-ecosystem-view">
                <div className="zenix-view-header">
                  <h2>ZENiX AI Multi-Platform Architecture</h2>
                  <p>Three interconnected modules built for desktop, web, and hardware system automation.</p>
                </div>

                <div className="zenix-architecture-cards">
                  <div className="arch-card">
                    <div className="arch-header desktop">
                      <span className="arch-icon">🖥️</span>
                      <div>
                        <h3>Desktop Assistant</h3>
                        <span className="arch-tech">Tkinter + Node.js + Python</span>
                      </div>
                    </div>
                    <ul className="arch-features">
                      <li>Native Tkinter HUD with glowing status animations</li>
                      <li>Node.js Express API serving system commands</li>
                      <li>File manager automation & speech listener script</li>
                    </ul>
                  </div>

                  <div className="arch-card">
                    <div className="arch-header web">
                      <span className="arch-icon">🌐</span>
                      <div>
                        <h3>Web Assistant</h3>
                        <span className="arch-tech">Flask + SQLite + HuggingFace</span>
                      </div>
                    </div>
                    <ul className="arch-features">
                      <li>Secure JWT User Authentication & Database storage</li>
                      <li>Audio Speech-to-Text sentiment evaluation pipeline</li>
                      <li>Real-time HUD web application interface</li>
                    </ul>
                  </div>

                  <div className="arch-card">
                    <div className="arch-header jarvis">
                      <span className="arch-icon">🤖</span>
                      <div>
                        <h3>JarvisOS Hub</h3>
                        <span className="arch-tech">FastAPI + React/Vite + PyAutoGUI</span>
                      </div>
                    </div>
                    <ul className="arch-features">
                      <li>Automated browser navigation & media controls</li>
                      <li>PyAutoGUI desktop keystroke & mouse automation</li>
                      <li>Modern React execution dashboard</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div className="zenix-settings-view">
                <div className="zenix-view-header">
                  <h2>Voice & Persona Customization</h2>
                  <p>Configure ZENiX AI's speech pitch, speed, and assistant identity.</p>
                </div>

                <div className="zenix-settings-form">
                  <div className="setting-group">
                    <label>Assistant Voice Persona</label>
                    <div className="persona-selector">
                      <button className={`persona-btn ${persona === "jarvis" ? "active" : ""}`} onClick={() => setPersona("jarvis")}>
                        👨 JARVIS (Male Voice)
                      </button>
                      <button className={`persona-btn ${persona === "lady" ? "active" : ""}`} onClick={() => setPersona("lady")}>
                        👩 LADY AI (Female Voice)
                      </button>
                      <button className={`persona-btn ${persona === "synth" ? "active" : ""}`} onClick={() => setPersona("synth")}>
                        🤖 CYBER SYNTH
                      </button>
                    </div>
                  </div>

                  <div className="setting-group">
                    <label>Speech Speed Rate: {voiceSpeed}x</label>
                    <input
                      type="range"
                      min="0.7"
                      max="1.5"
                      step="0.1"
                      value={voiceSpeed}
                      onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
                    />
                  </div>

                  <div className="setting-group">
                    <label>Speech Pitch Level: {voicePitch}x</label>
                    <input
                      type="range"
                      min="0.6"
                      max="1.4"
                      step="0.1"
                      value={voicePitch}
                      onChange={(e) => setVoicePitch(parseFloat(e.target.value))}
                    />
                  </div>

                  <button className="zenix-test-voice-btn" onClick={() => speakText("Voice audio configuration test successful. ZENiX AI ready.")}>
                    🔊 Test Voice Output
                  </button>
                </div>
              </div>
            )}
          </main>

          <aside className="zenix-hud-panel right-panel">
            <div className="zenix-card logs-card">
              <h3 className="zenix-card-title">SYSTEM ROUTING LOGS</h3>
              <div className="zenix-log-stream">
                {logs.map((log) => (
                  <div key={log.id} className={`log-entry ${log.sender === "USER" ? "user-entry" : "ai-entry"}`}>
                    <div className="log-meta">
                      <span className="log-sender">{log.sender}</span>
                      <span className="log-time">{log.time}</span>
                    </div>
                    <p className="log-text">{log.text}</p>
                    <div className="log-footer">
                      <span className="log-route">📍 {log.route}</span>
                      {log.sentiment && <span className="log-sentiment">📊 {log.sentiment}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
