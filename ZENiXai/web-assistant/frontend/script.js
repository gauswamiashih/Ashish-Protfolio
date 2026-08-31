document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const orbCanvas = document.getElementById('orb-canvas');
  const waveCanvas = document.getElementById('voice-wave-canvas');
  const bgCanvas = document.getElementById('bg-canvas');
  const promptInput = document.getElementById('prompt-input');
  const btnSend = document.getElementById('btn-send');
  const btnMic = document.getElementById('btn-mic');
  const aiSubtitle = document.getElementById('ai-subtitle');
  const statusBadge = document.getElementById('ai-status-badge');
  const statusText = document.getElementById('status-text');
  const logContainer = document.getElementById('log-container');
  const clockElem = document.getElementById('hud-clock');

  let currentTheme = 'siri';
  let aiStatus = 'idle'; // 'idle' | 'listening' | 'thinking' | 'speaking'
  let persona = 'jarvis'; // 'jarvis' | 'lady'
  let isMicActive = false;
  let recognition = null;

  // Real-time HUD Clock
  setInterval(() => {
    const now = new Date();
    if (clockElem) {
      clockElem.innerText = now.toTimeString().split(' ')[0];
    }
  }, 1000);

  // Theme Switcher Buttons
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentTheme = e.target.getAttribute('data-theme');
      document.body.className = `theme-${currentTheme}`;
    });
  });

  // Persona Switcher
  const btnJarvis = document.getElementById('btn-jarvis');
  const btnLady = document.getElementById('btn-lady');

  if (btnJarvis && btnLady) {
    btnJarvis.addEventListener('click', () => {
      btnJarvis.classList.add('active-mode');
      btnLady.classList.remove('active-mode');
      persona = 'jarvis';
      speak("Jarvis persona selected.");
    });
    btnLady.addEventListener('click', () => {
      btnLady.classList.add('active-mode');
      btnJarvis.classList.remove('active-mode');
      persona = 'lady';
      speak("Lady AI persona selected.");
    });
  }

  // Preset Pills
  document.querySelectorAll('.preset-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const cmd = pill.getAttribute('data-cmd');
      if (cmd) handleSubmit(cmd);
    });
  });

  // --------------------------------------------------
  // 3D Siri + Alexa Hybrid Orb Canvas
  // --------------------------------------------------
  if (orbCanvas) {
    const ctx = orbCanvas.getContext('2d');
    let time = 0;

    const particleCount = 240;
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
        size: 1.5 + Math.random() * 2
      });
    }

    function renderOrb() {
      time += 0.015;
      ctx.clearRect(0, 0, orbCanvas.width, orbCanvas.height);

      const cx = orbCanvas.width / 2;
      const cy = orbCanvas.height / 2;
      let baseRadius = 85;
      let pulseSpeed = 1.0;
      let noiseAmp = 10;

      if (aiStatus === 'listening') {
        baseRadius = 100;
        pulseSpeed = 2.5;
        noiseAmp = 22;
      } else if (aiStatus === 'thinking') {
        baseRadius = 75;
        pulseSpeed = 3.5;
        noiseAmp = 30;
      } else if (aiStatus === 'speaking') {
        baseRadius = 95 + Math.sin(time * 8) * 10;
        pulseSpeed = 2.0;
        noiseAmp = 20;
      }

      let colMain = 'rgba(236, 72, 153, ';
      let colSub = 'rgba(168, 85, 247, ';
      let colAcc = 'rgba(6, 182, 212, ';
      let ringCol = 'rgba(168, 85, 247, 0.4)';

      if (currentTheme === 'alexa') {
        colMain = 'rgba(6, 182, 212, ';
        colSub = 'rgba(59, 130, 246, ';
        colAcc = 'rgba(99, 102, 241, ';
        ringCol = 'rgba(6, 182, 212, 0.6)';
      } else if (currentTheme === 'nebula') {
        colMain = 'rgba(245, 158, 11, ';
        colSub = 'rgba(236, 72, 153, ';
        colAcc = 'rgba(139, 92, 246, ';
        ringCol = 'rgba(245, 158, 11, 0.5)';
      } else if (currentTheme === 'matrix') {
        colMain = 'rgba(34, 197, 94, ';
        colSub = 'rgba(16, 185, 129, ';
        colAcc = 'rgba(52, 211, 153, ';
        ringCol = 'rgba(34, 197, 94, 0.5)';
      }

      // Alexa Concentric Pulsing Rings
      for (let r = 1; r <= 3; r++) {
        const ringR = baseRadius + r * 26 + Math.sin(time * pulseSpeed + r) * 5;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = ringCol;
        ctx.lineWidth = r === 1 ? 2 : 1;
        if (r === 2) ctx.setLineDash([6, 10]);
        ctx.stroke();
        ctx.restore();
      }

      // Core Aura Gradient
      const aura = ctx.createRadialGradient(cx, cy, 5, cx, cy, baseRadius * 1.3);
      aura.addColorStop(0, colAcc + '0.9)');
      aura.addColorStop(0.4, colMain + '0.5)');
      aura.addColorStop(1, 'transparent');

      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.3, 0, Math.PI * 2);
      ctx.fillStyle = aura;
      ctx.fill();

      // Intersecting Fluid Siri Ribbon Waves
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

      // Translucent Siri Glass Sphere Rim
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

      // 3D Particles
      const rotY = time * 0.4;
      const rotX = Math.sin(time * 0.2) * 0.3;

      const rendered = particles.map(p => {
        let x = p.baseX;
        let y = p.baseY;
        let z = p.baseZ;

        const noise = Math.sin(p.theta * 4 + time * pulseSpeed * 2) * noiseAmp;
        const radius = baseRadius + noise;

        x *= radius; y *= radius; z *= radius;

        const x1 = x * Math.cos(rotY) - z * Math.sin(rotY);
        const z1 = x * Math.sin(rotY) + z * Math.cos(rotY);

        const y2 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
        const z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);

        const scale = 240 / (240 + z2);
        return { px: cx + x1 * scale, py: cy + y2 * scale, z2, scale, theta: p.theta, size: p.size };
      });

      rendered.sort((a, b) => a.z2 - b.z2);

      rendered.forEach(p => {
        const alpha = Math.max(0.1, (p.z2 + baseRadius) / (baseRadius * 2));
        ctx.beginPath();
        ctx.arc(p.px, p.py, p.size * p.scale, 0, Math.PI * 2);
        ctx.fillStyle = (p.theta > 1.5 ? colMain : colSub) + `${alpha})`;
        ctx.fill();
      });

      requestAnimationFrame(renderOrb);
    }
    renderOrb();
  }

  // --------------------------------------------------
  // Audio Wave Canvas
  // --------------------------------------------------
  if (waveCanvas) {
    const ctx = waveCanvas.getContext('2d');
    let waveTime = 0;

    function renderWave() {
      waveTime += 0.04;
      ctx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);

      const w = waveCanvas.width;
      const h = waveCanvas.height;
      const cy = h / 2;

      let waveCol = currentTheme === 'siri' ? '#ec4899' : currentTheme === 'alexa' ? '#06b6d4' : currentTheme === 'nebula' ? '#f59e0b' : '#22c55e';
      if (aiStatus === 'listening') waveCol = '#ef4444';
      if (aiStatus === 'thinking') waveCol = '#8b5cf6';

      for (let layer = 1; layer <= 3; layer++) {
        ctx.beginPath();
        ctx.moveTo(0, cy);
        const amp = aiStatus === 'speaking' ? 18 / layer : aiStatus === 'listening' ? 24 / layer : aiStatus === 'thinking' ? 10 : 4;

        for (let x = 0; x < w; x += 6) {
          const y = cy + Math.sin(x * 0.02 * layer + waveTime * (3 / layer)) * amp;
          ctx.lineTo(x, y);
        }

        ctx.strokeStyle = waveCol;
        ctx.globalAlpha = 0.8 / layer;
        ctx.lineWidth = 2.5 / layer;
        ctx.stroke();
      }

      requestAnimationFrame(renderWave);
    }
    renderWave();
  }

  // Update Status UI
  function updateStatus(newStatus, textMessage) {
    aiStatus = newStatus;
    if (statusBadge && statusText) {
      statusBadge.className = `status-badge ${newStatus}`;
      statusText.innerText = newStatus.toUpperCase();
    }
    if (aiSubtitle && textMessage) {
      aiSubtitle.innerText = textMessage;
    }
  }

  // Speech Output
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    updateStatus('speaking', text);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = persona === 'lady' ? 1.2 : 0.95;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      if (persona === 'lady') {
        const femaleVoice = voices.find(v => v.name.includes('Female') || v.name.includes('Zira'));
        if (femaleVoice) utterance.voice = femaleVoice;
      } else {
        const maleVoice = voices.find(v => v.name.includes('Male') || v.name.includes('David'));
        if (maleVoice) utterance.voice = maleVoice;
      }
    }

    utterance.onend = () => {
      updateStatus('idle', 'Awaiting Voice or Text Input...');
    };

    window.speechSynthesis.speak(utterance);
  }

  // Handle Command Submission
  function handleSubmit(overrideText) {
    const text = overrideText || (promptInput ? promptInput.value : '');
    if (!text.trim()) return;

    if (promptInput) promptInput.value = '';
    updateStatus('thinking', `Processing query: "${text}"...`);

    const now = new Date().toLocaleTimeString();

    // Append User Log Entry
    appendLog('USER', text, now, 'Input Query', 'USER_AUDIO');

    let responseText = '';
    let route = 'Web Assistant';
    let sentiment = 'POSITIVE (0.96)';

    const lower = text.toLowerCase();
    if (lower.includes('diagnostic') || lower.includes('system') || lower.includes('memory')) {
      route = 'Desktop Assistant';
      responseText = 'System diagnostics executed. All CPU cores operating within 35% utilization limits. RAM allocation optimal.';
      sentiment = 'NEUTRAL (0.99)';
    } else if (lower.includes('music') || lower.includes('play') || lower.includes('light')) {
      route = 'JarvisOS';
      responseText = 'Media automation triggered via PyAutoGUI desktop task runner.';
      sentiment = 'POSITIVE (0.95)';
    } else if (lower.includes('sentiment') || lower.includes('mood')) {
      route = 'Web Assistant (HuggingFace)';
      responseText = 'Audio speech sentiment score calculated: 98.2% Positive confidence valence.';
      sentiment = 'CONFIDENT (0.98)';
    } else {
      route = 'ZENiX Neural Core';
      responseText = `I have received "${text}". ZENiX AI ecosystem standing by to execute commands across Desktop, Web, and JarvisOS.`;
    }

    setTimeout(() => {
      appendLog('ZENiX AI', responseText, new Date().toLocaleTimeString(), route, sentiment);
      speak(responseText);
    }, 1000);
  }

  function appendLog(sender, text, time, route, sentiment) {
    if (!logContainer) return;
    const item = document.createElement('div');
    item.className = `log-item ${sender === 'USER' ? 'user' : 'ai'}`;
    item.innerHTML = `
      <div class="log-head"><span>${sender}</span><span>${time}</span></div>
      <p>${text}</p>
      <div class="log-foot"><span>📍 ${route}</span><span>📊 ${sentiment}</span></div>
    `;
    logContainer.appendChild(item);
    logContainer.scrollTop = logContainer.scrollHeight;
  }

  // Event Listeners for Input
  if (btnSend) {
    btnSend.addEventListener('click', () => handleSubmit());
  }

  if (promptInput) {
    promptInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSubmit();
    });
  }

  // Microphone Recognition Toggle
  if (btnMic) {
    btnMic.addEventListener('click', () => {
      if (isMicActive) {
        if (recognition) recognition.stop();
        isMicActive = false;
        btnMic.classList.remove('active');
        btnMic.innerText = '🎤 SPEAK';
        updateStatus('idle', 'Microphone disabled.');
        return;
      }

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert('Speech Recognition is not supported in this browser. Please type your query.');
        return;
      }

      recognition = new SpeechRecognition();
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        isMicActive = true;
        btnMic.classList.add('active');
        btnMic.innerText = '🔴 LISTENING...';
        updateStatus('listening', 'Listening... Speak into your microphone.');
      };

      recognition.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        isMicActive = false;
        btnMic.classList.remove('active');
        btnMic.innerText = '🎤 SPEAK';
        handleSubmit(transcript);
      };

      recognition.onerror = () => {
        isMicActive = false;
        btnMic.classList.remove('active');
        btnMic.innerText = '🎤 SPEAK';
        updateStatus('idle', 'Speech recognition error.');
      };

      recognition.start();
    });
  }
});
