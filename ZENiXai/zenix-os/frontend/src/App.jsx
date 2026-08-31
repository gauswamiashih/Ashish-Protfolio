import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Mic, HardDrive, Terminal, ShieldCheck, ClipboardList, 
  LayoutGrid, HelpCircle, Sun, Moon, Sparkles, Sliders, Volume2, 
  Trash2, Lock, Radio, Activity, ScanFace, Globe
} from 'lucide-react';

import SystemTelemetry from './components/SystemTelemetry';
import AiChat from './components/AiChat';
import ActionControlPanel from './components/ActionControlPanel';
import DeveloperDeck from './components/DeveloperDeck';
import SecurityAuditDeck from './components/SecurityAuditDeck';
import FileSystemHub from './components/FileSystemHub';
import ProductivityHub from './components/ProductivityHub';
import ExtrasHub from './components/ExtrasHub';
import ExecutionHistory from './components/ExecutionHistory';
import ArcReactor from './components/ArcReactor';
import VoiceVisualizer from './components/VoiceVisualizer';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState('dark'); // 'dark' or 'cyber-light'
  
  // Continuous Voice Listener states
  const [continuousListening, setContinuousListening] = useState(false);
  const [wakeWordOutput, setWakeWordOutput] = useState("Continuous listening offline");

  // Telemetry stats
  const [telemetry, setTelemetry] = useState(null);
  
  // Historical stats for sparklines
  const [cpuHistory, setCpuHistory] = useState([20, 30, 25, 40, 35, 45, 50, 40, 48, 52]);
  const [ramHistory, setRamHistory] = useState([60, 62, 61, 63, 64, 65, 63, 62, 64, 63]);
  
  const [isExecuting, setIsExecuting] = useState(false);
  const [nlpInput, setNlpInput] = useState('');
  const [statusText, setStatusText] = useState("System operational. Awaiting command.");
  const [terminalLogs, setTerminalLogs] = useState([
    { type: 'info', text: 'ZENiX AI V3.0 Core active.' }
  ]);
  const [historyLogs, setHistoryLogs] = useState([]);

  // Fetch telemetry
  const fetchTelemetry = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/system/stats');
      const data = await res.json();
      setTelemetry(data);
      
      // Update historical sparklines
      if (data.cpu_percent) {
        setCpuHistory(prev => [...prev.slice(1), data.cpu_percent]);
      }
      if (data.memory && data.memory.percent) {
        setRamHistory(prev => [...prev.slice(1), data.memory.percent]);
      }
    } catch (e) {
      console.warn("Failed fetching telemetry:", e);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/history');
      const data = await res.json();
      setHistoryLogs(data);
    } catch (e) {
      console.warn("Failed fetching history:", e);
    }
  };

  const checkVoiceListenerStatus = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/voice/listener/status');
      const data = await res.json();
      setContinuousListening(data.active);
      setWakeWordOutput(data.active ? "WAKE WORD LISTENING ACTIVE ('ZENiX')" : "Continuous listening offline");
    } catch (e) {
      console.warn("Voice listener check failed:", e);
    }
  };

  useEffect(() => {
    fetchTelemetry();
    fetchHistory();
    checkVoiceListenerStatus();
    
    const interval = setInterval(() => {
      fetchTelemetry();
      fetchHistory();
      checkVoiceListenerStatus();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const addTerminalLog = (type, text) => {
    const timeStr = new Date().toLocaleTimeString();
    setTerminalLogs(prev => [{ type, text: `[${timeStr}] ${text}` }, ...prev.slice(0, 15)]);
  };

  const handleExecuteEndpoint = async (endpoint, payload = {}) => {
    setIsExecuting(true);
    addTerminalLog('info', `EXEC: ${endpoint}`);
    try {
      const response = await fetch(`http://localhost:8000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      setIsExecuting(false);
      
      if (data.status === 'success') {
        setStatusText(data.message);
        addTerminalLog('success', `SUCCESS: ${data.message}`);
        fetchHistory();
      } else {
        setStatusText(`ERROR: ${data.error || 'Execution failed'}`);
        addTerminalLog('error', `FAILED: ${data.error || 'System operation error'}`);
        fetchHistory();
      }
    } catch (e) {
      setIsExecuting(false);
      setStatusText("API connection failed.");
      addTerminalLog('error', `CONNECTION FAULT: API Core offline.`);
    }
  };

  const toggleContinuousVoice = async () => {
    const action = continuousListening ? 'stop' : 'start';
    try {
      const response = await fetch(`http://localhost:8000/api/voice/listener/${action}`, {
        method: 'POST'
      });
      const data = await response.json();
      if (data.status === 'success') {
        setContinuousListening(!continuousListening);
        setWakeWordOutput(!continuousListening ? "WAKE WORD LISTENING ACTIVE ('ZENiX')" : "Continuous listening offline");
        addTerminalLog('success', data.message);
      }
    } catch (e) {
      addTerminalLog('error', "Voice Listener service failed to toggle.");
    }
  };

  const handleNlpSubmit = (e) => {
    e.preventDefault();
    if (!nlpInput.trim() || isExecuting) return;
    handleExecuteEndpoint('/api/command', { command: nlpInput });
    setNlpInput('');
  };

  const triggerInternetSpeedtest = async () => {
    setStatusText("Running network download speed test...");
    addTerminalLog('info', "SPEEDTEST ACTIVE");
    try {
      const res = await fetch('http://localhost:8000/api/system/speedtest');
      const data = await res.json();
      setStatusText(`Speedtest result: ${data.download_mbps} Mbps (size: ${data.size_mb} MB)`);
      addTerminalLog('success', `SPEEDTEST COMPLETE: ${data.download_mbps} Mbps`);
    } catch (e) {
      setStatusText("Speedtest failed.");
      addTerminalLog('error', "Network diagnostics offline.");
    }
  };

  // Sparkline builder helper
  const drawSparkline = (points) => {
    if (points.length === 0) return '';
    const width = 100;
    const height = 30;
    const maxVal = 100;
    const step = width / (points.length - 1);
    
    return points.map((p, idx) => {
      const x = idx * step;
      const y = height - (p / maxVal) * height;
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  const menuItems = [
    { id: 'dashboard', name: 'OVERVIEW', icon: LayoutGrid },
    { id: 'files', name: 'FILE SYSTEM', icon: HardDrive },
    { id: 'dev', name: 'DEVELOPER DECK', icon: Terminal },
    { id: 'security', name: 'SECURITY SYSTEM', icon: ShieldCheck },
    { id: 'productivity', name: 'PRODUCTIVITY', icon: ClipboardList },
    { id: 'extras', name: 'EXTENDED TOOLS', icon: Activity },
  ];

  const pinnedShortcuts = [
    { name: "Take Screenshot", icon: Activity, cmd: "/api/automate/screenshot", payload: {} },
    { name: "Lock Screen", icon: Lock, cmd: "/api/automate/power", payload: { action: "lock" } },
    { name: "Empty Trash", icon: Trash2, cmd: "/api/automate/power", payload: { action: "empty_recycle_bin" } },
    { name: "Internet Speedtest", icon: Globe, click: triggerInternetSpeedtest },
    { name: "Screen OCR Scan", icon: ScanFace, cmd: "/api/extra/ocr", payload: {} }
  ];

  const appClass = theme === 'dark' ? 'bg-jarvis-dark text-jarvis-cyan' : 'bg-slate-100 text-slate-800';

  return (
    <div className={`relative w-screen h-screen flex p-6 overflow-hidden font-orbitron select-none transition-all duration-300 ${appClass}`}>
      {/* Background neon grid (hidden in light mode for professional contrast) */}
      {theme === 'dark' && (
        <div className="absolute inset-0 z-0 opacity-10 bg-[linear-gradient(rgba(0,245,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(0,245,255,0.12)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      )}

      {/* Redesigned Sidebar Layout */}
      <aside className="w-[260px] z-10 flex flex-col gap-5 pr-5 border-r border-jarvis-cyan/20 h-full">
        {/* Branding header */}
        <div className="flex items-center gap-2 pb-4 border-b border-jarvis-cyan/20">
          <Shield className="text-jarvis-cyan w-6 h-6 animate-pulse" />
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-jarvis-cyan to-white select-none">
              ZENiX AI
            </span>
            <span className="text-[8px] font-mono tracking-widest text-jarvis-cyan/60">V3.0 PRODUCTION</span>
          </div>
        </div>

        {/* Sidebar Nav Buttons */}
        <nav className="flex-1 flex flex-col gap-1.5 overflow-y-auto">
          {menuItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 px-4 py-3 border text-xs font-mono tracking-wider transition-all duration-200 rounded ${
                  activeTab === item.id 
                    ? 'bg-jarvis-cyan/20 border-jarvis-cyan text-jarvis-cyan shadow-[0_0_12px_rgba(0,245,255,0.2)] font-bold' 
                    : 'border-transparent text-jarvis-cyan/60 hover:text-jarvis-cyan hover:bg-jarvis-cyan/5'
                }`}
              >
                <Icon size={14} />
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* Continuous Voice Listener controller widget */}
        <div className="glass-panel p-3 border border-jarvis-cyan/25 rounded flex flex-col gap-2 bg-black/35">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-jarvis-cyan/60 uppercase flex items-center gap-1"><Radio size={10}/> continuous voice</span>
            <span className={`w-2.5 h-2.5 rounded-full ${continuousListening ? 'bg-green-500 animate-ping' : 'bg-red-500'}`} />
          </div>
          <button 
            onClick={toggleContinuousVoice}
            className={`w-full py-1.5 border rounded font-mono text-[9px] uppercase tracking-wider transition-all ${
              continuousListening ? 'border-jarvis-red bg-jarvis-red/20 text-jarvis-red' : 'border-jarvis-cyan bg-jarvis-cyan/20 text-jarvis-cyan'
            }`}
          >
            {continuousListening ? 'deactivate listener' : 'activate listener'}
          </button>
          <span className="text-[8px] font-mono text-white/50 text-center">{wakeWordOutput}</span>
        </div>

        {/* Real-time Telemetry Sparkline graphs */}
        <div className="glass-panel p-3 border border-jarvis-cyan/20 rounded flex flex-col gap-3.5 bg-black/10">
          <div className="flex justify-between items-center text-[10px] font-mono">
            <span>CPU UTILIZATION</span>
            <svg className="w-[100px] h-[30px]" viewBox="0 0 100 30">
              <path d={drawSparkline(cpuHistory)} fill="none" stroke="#00f5ff" strokeWidth="1.5" />
            </svg>
          </div>
          <div className="flex justify-between items-center text-[10px] font-mono">
            <span>RAM UTILIZATION</span>
            <svg className="w-[100px] h-[30px]" viewBox="0 0 100 30">
              <path d={drawSparkline(ramHistory)} fill="none" stroke="#00f5ff" strokeWidth="1.5" />
            </svg>
          </div>
        </div>

        {/* Theme Settings Panel */}
        <div className="flex justify-between items-center pt-3 border-t border-jarvis-cyan/20">
          <span className="text-[10px] font-mono text-jarvis-cyan/60 uppercase">SYSTEM THEME</span>
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'cyber-light' : 'dark')}
            className="p-2 border border-jarvis-cyan/35 hover:border-jarvis-cyan rounded"
          >
            {theme === 'dark' ? <Sun size={13}/> : <Moon size={13}/>}
          </button>
        </div>
      </aside>

      {/* Main Panel grid */}
      <main className="z-10 flex-1 flex flex-col pl-5 min-h-0 gap-5">
        {/* Pinned shortcuts bar / quick launch actions */}
        <div className="glass-panel p-3 border border-jarvis-cyan/25 flex items-center justify-between gap-3 bg-black/25">
          <span className="text-[10px] font-mono text-jarvis-cyan/60 tracking-wider uppercase pl-2 flex items-center gap-1">⚡ Quick shortcuts:</span>
          <div className="flex gap-2.5 overflow-x-auto scrollbar-none flex-1 justify-end">
            {pinnedShortcuts.map((s, idx) => {
              const Icon = s.icon;
              return (
                <button
                  key={idx}
                  onClick={s.click ? s.click : () => handleExecuteEndpoint(s.cmd, s.payload)}
                  className="flex items-center gap-1.5 px-3 py-1 border border-jarvis-cyan/30 hover:border-jarvis-cyan bg-jarvis-cyan/5 hover:bg-jarvis-cyan/20 text-xs font-mono text-white/95 rounded transition-all"
                >
                  <Icon size={12}/>
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 grid grid-cols-3 gap-5 min-h-0">
          {/* Dashboard contents tabs loader */}
          <div className="col-span-2 min-h-0">
            <AnimatePresence mode="wait">
              {activeTab === 'dashboard' && (
                <motion.div key="dash" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="h-full flex flex-col gap-5">
                  <div className="flex-1 min-h-0">
                    <ActionControlPanel onExecute={handleExecuteEndpoint} isExecuting={isExecuting} />
                  </div>
                </motion.div>
              )}
              {activeTab === 'files' && (
                <motion.div key="files" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="h-full">
                  <FileSystemHub />
                </motion.div>
              )}
              {activeTab === 'dev' && (
                <motion.div key="dev" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="h-full">
                  <DeveloperDeck isExecuting={isExecuting} />
                </motion.div>
              )}
              {activeTab === 'security' && (
                <motion.div key="sec" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="h-full">
                  <SecurityAuditDeck isExecuting={isExecuting} />
                </motion.div>
              )}
              {activeTab === 'productivity' && (
                <motion.div key="prod" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="h-full">
                  <ProductivityHub />
                </motion.div>
              )}
              {activeTab === 'extras' && (
                <motion.div key="extras" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="h-full">
                  <ExtrasHub />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right sidebar AI conversation */}
          <div className="col-span-1 flex flex-col gap-5 min-h-0">
            <div className="flex-1 min-h-0">
              <AiChat onExecute={handleExecuteEndpoint} isExecuting={isExecuting} />
            </div>
            <div className="h-[210px] min-h-0">
              <ExecutionHistory logs={historyLogs} />
            </div>
          </div>
        </div>

        {/* Console / Status & NLP inject footer */}
        <footer className="flex gap-4 items-center">
          <form onSubmit={handleNlpSubmit} className="flex-1 flex gap-2 glass-panel p-2 bg-black/25">
            <span className="font-mono text-sm self-center pl-2 text-jarvis-cyan/60">COMMAND INJECT:</span>
            <input
              type="text"
              placeholder="Type command (e.g. 'take screenshot', 'what is the weather', 'minimize vscode', 'speedtest')..."
              value={nlpInput}
              onChange={(e) => setNlpInput(e.target.value)}
              className="flex-1 bg-transparent text-sm text-white font-mono px-2 outline-none focus:placeholder-transparent placeholder-jarvis-cyan/30"
            />
            <button
              type="submit"
              disabled={isExecuting}
              className="px-6 py-2 border border-jarvis-cyan bg-jarvis-cyan/15 hover:bg-jarvis-cyan/35 text-xs font-mono text-jarvis-cyan font-bold uppercase transition-all duration-300"
            >
              RUN
            </button>
          </form>
          <div className="glass-panel px-6 py-4 min-w-[280px] text-center font-mono text-xs text-white border-l-4 border-jarvis-cyan select-none uppercase truncate max-w-[320px]">
            {statusText}
          </div>
        </footer>
      </main>
    </div>
  );
}
