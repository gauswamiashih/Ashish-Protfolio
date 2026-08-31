import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Terminal, Settings, Globe, Shield, TerminalSquare } from 'lucide-react';
import ArcReactor from './components/ArcReactor';
import VoiceVisualizer from './components/VoiceVisualizer';
import SystemDiagnostics from './components/SystemDiagnostics';
import ActionControlPanel from './components/ActionControlPanel';
import ExecutionHistory from './components/ExecutionHistory';

export default function App() {
  const [isListening, setIsListening] = useState(false);
  const [voiceMode, setVoiceMode] = useState('jarvis'); // 'jarvis' or 'lady'
  const [statusMessage, setStatusMessage] = useState("System online. Awaiting directive.");
  const [telemetry, setTelemetry] = useState(null);
  const [terminalLogs, setTerminalLogs] = useState([
    { type: 'info', text: 'SYSTEM INITIALIZED' },
    { type: 'info', text: 'AWAITING USER INPUT' }
  ]);
  const [executionLogs, setExecutionLogs] = useState([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [nlpInput, setNlpInput] = useState('');

  // Fetch telemetry metrics every 3 seconds
  useEffect(() => {
    const fetchTelemetry = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/system/stats');
        const data = await res.json();
        setTelemetry(data);
      } catch (err) {
        console.warn("Failed to fetch system telemetry:", err);
      }
    };
    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 3000);
    return () => clearInterval(interval);
  }, []);

  const addTerminalLog = (type, text) => {
    const timeStr = new Date().toLocaleTimeString();
    setTerminalLogs(prev => [{ type, text: `[${timeStr}] ${text}` }, ...prev.slice(0, 15)]);
  };

  const speakText = async (text) => {
    try {
      await fetch('http://localhost:8000/api/voice/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
    } catch (e) {
      console.warn("Failed speech synthesis connection:", e);
    }
  };

  // Main execution router for all API automation commands
  const handleExecute = async (endpoint, payload = {}) => {
    setIsExecuting(true);
    const targetUrl = `http://localhost:8000${endpoint}`;
    addTerminalLog('command', `POST ${endpoint} // ${JSON.stringify(payload)}`);

    try {
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const resData = await response.json();

      setIsExecuting(false);

      if (resData.status === 'success') {
        setStatusMessage(resData.message);
        addTerminalLog('success', `SUCCESS: ${resData.message} (${resData.execution_time_ms}ms)`);
        setExecutionLogs(prev => [resData, ...prev]);
        speakText(resData.message);
      } else {
        setStatusMessage(`ERROR: ${resData.error || 'Execution failed'}`);
        addTerminalLog('error', `FAILED: ${resData.error || 'Automation layer exception'}`);
        setExecutionLogs(prev => [resData, ...prev]);
        speakText("Automation failed.");
      }
    } catch (err) {
      setIsExecuting(false);
      const failedLog = {
        status: 'error',
        action: 'CONNECTION',
        message: 'Failed to communicate with JarvisOS Core.',
        execution_time_ms: 0,
        error: err.message
      };
      setStatusMessage("Core connection error.");
      addTerminalLog('error', `FAILED: Connection refused on port 8000.`);
      setExecutionLogs(prev => [failedLog, ...prev]);
      speakText("Connection error.");
    }
  };

  // Submit NLP command text field
  const handleNlpSubmit = (e) => {
    e.preventDefault();
    if (!nlpInput.trim()) return;
    handleExecute('/api/command', { command: nlpInput });
    setNlpInput('');
  };

  // Web Speech API for voice assistant commands
  const startSpeechRecognition = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatusMessage("Web speech API not supported.");
      speakText("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setStatusMessage("Jarvis is listening...");
      addTerminalLog('info', "MICROPHONE CHANNEL DEPLOYED");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      addTerminalLog('info', `SPEECH DETECTED: "${transcript}"`);
      handleExecute('/api/command', { command: transcript });
    };

    recognition.onerror = (event) => {
      setStatusMessage(`Voice error: ${event.error}`);
      addTerminalLog('error', `VOICE CHANNEL FAULT: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <div className="relative w-screen h-screen flex flex-col p-6 overflow-hidden bg-jarvis-dark text-jarvis-cyan font-orbitron">
      {/* Background Matrix Grid */}
      <div className="absolute inset-0 z-0 opacity-10 bg-[linear-gradient(rgba(0,245,255,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(0,245,255,0.15)_1px,transparent_1px)] bg-[size:45px_45px] pointer-events-none" />

      {/* Futuristic Header */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="z-10 flex justify-between items-center glass-panel px-8 py-3.5 border-b border-jarvis-cyan/30"
      >
        <div className="flex items-center gap-3">
          <Shield className="text-jarvis-cyan w-6 h-6 animate-pulse" />
          <h1 className="text-xl font-bold tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-jarvis-cyan to-white">
            JARVIS // DIRECT OS CONTROL CORE
          </h1>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => { setVoiceMode('jarvis'); speakText("Jarvis voice profile active."); }} 
            className={`px-3 py-1 border text-xs font-mono transition-all duration-300 ${voiceMode === 'jarvis' ? 'bg-jarvis-cyan/20 border-jarvis-cyan text-jarvis-cyan' : 'border-jarvis-cyan/20 text-jarvis-cyan/40 hover:text-jarvis-cyan'}`}
          >
            JARVIS VOICE
          </button>
          <button 
            onClick={() => { setVoiceMode('lady'); speakText("Female helper active."); }} 
            className={`px-3 py-1 border text-xs font-mono transition-all duration-300 ${voiceMode === 'lady' ? 'bg-jarvis-cyan/20 border-jarvis-cyan text-jarvis-cyan' : 'border-jarvis-cyan/20 text-jarvis-cyan/40 hover:text-jarvis-cyan'}`}
          >
            LADY AI
          </button>
        </div>
      </motion.header>

      {/* Main Content Grid */}
      <main className="z-10 flex-1 grid grid-cols-4 gap-5 mt-5 min-h-0">
        {/* Col 1 - Stats */}
        <div className="col-span-1 min-h-0">
          <SystemDiagnostics stats={telemetry} />
        </div>

        {/* Col 2 & 3 - Automation deck & centerpiece */}
        <div className="col-span-2 flex flex-col gap-5 min-h-0">
          {/* Action Control Buttons panel */}
          <div className="flex-1 min-h-0">
            <ActionControlPanel onExecute={handleExecute} isExecuting={isExecuting} />
          </div>

          {/* Core visualizer / Mic trigger bar */}
          <div className="glass-panel p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-16 h-16 flex-shrink-0">
                <ArcReactor isListening={isListening} />
              </div>
              <div className="flex-1">
                <VoiceVisualizer isListening={isListening} />
              </div>
            </div>
            <button 
              onClick={startSpeechRecognition}
              className={`flex items-center gap-2 px-6 py-3 font-bold text-xs border tracking-widest transition-all duration-300 ${
                isListening 
                  ? 'bg-jarvis-red/20 border-jarvis-red text-jarvis-red shadow-[0_0_15px_rgba(255,42,42,0.4)]' 
                  : 'bg-jarvis-cyan/15 border-jarvis-cyan hover:bg-jarvis-cyan/35 text-jarvis-cyan shadow-[0_0_15px_rgba(0,245,255,0.2)]'
              }`}
            >
              <Mic size={14} className={isListening ? 'animate-ping' : ''} />
              {isListening ? "STOP LISTENING" : "VOICE CONTROL"}
            </button>
          </div>
        </div>

        {/* Col 4 - Live Terminal log & execution history */}
        <div className="col-span-1 flex flex-col gap-5 min-h-0">
          {/* History log */}
          <div className="flex-1 min-h-0">
            <ExecutionHistory logs={executionLogs} />
          </div>

          {/* Raw Terminal command log */}
          <div className="h-1/3 glass-panel p-4 flex flex-col gap-2 min-h-0">
            <h3 className="text-xs font-mono border-b border-jarvis-cyan/20 pb-1 flex items-center gap-1.5"><TerminalSquare size={13}/> RAW SYSTEM LOGGER</h3>
            <div className="flex-1 overflow-y-auto font-mono text-[10px] text-jarvis-cyan/70 flex flex-col-reverse gap-1.5">
              {terminalLogs.map((log, idx) => (
                <p key={idx} className={log.type === 'error' ? 'text-jarvis-red' : log.type === 'success' ? 'text-green-400' : 'text-jarvis-cyan/80'}>
                  &gt; {log.text}
                </p>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Interactive Command Line Bar */}
      <footer className="z-10 mt-5 flex gap-4 items-center">
        <form onSubmit={handleNlpSubmit} className="flex-1 flex gap-2 glass-panel p-2">
          <span className="font-mono text-sm self-center pl-2 text-jarvis-cyan/60">&gt; DIRECT INPUT:</span>
          <input
            type="text"
            placeholder="Type assistant query (e.g. 'open calculator', 'take screenshot', 'search google for nodejs')..."
            value={nlpInput}
            onChange={(e) => setNlpInput(e.target.value)}
            className="flex-1 bg-transparent text-sm text-white font-mono px-2 outline-none"
          />
          <button
            type="submit"
            disabled={isExecuting}
            className="px-6 py-2 border border-jarvis-cyan bg-jarvis-cyan/15 hover:bg-jarvis-cyan/35 text-xs font-mono text-jarvis-cyan font-bold uppercase transition-all duration-300"
          >
            EXECUTE
          </button>
        </form>
        <div className="glass-panel px-6 py-4 min-w-[280px] text-center font-mono text-xs text-white border-l-4 border-jarvis-cyan select-none uppercase truncate max-w-[320px]">
          {statusMessage}
        </div>
      </footer>
    </div>
  );
}
