import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Settings, Sparkles, Volume2 } from 'lucide-react';

export default function AiChat({ onExecute, isExecuting }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Greeting agent. AI Direct Link activated. I am ready to process conversation or system automations.' }
  ]);
  const [input, setInput] = useState('');
  const [provider, setProvider] = useState('gemini');
  const [systemPrompt, setSystemPrompt] = useState('You are ZENiX OS, a high-performance system assistant. Be precise, helpful, and concise.');
  const [showConfig, setShowConfig] = useState(false);
  
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isExecuting) return;
    
    const userMessage = { role: 'user', content: input };
    const currentHistory = [...messages, userMessage];
    setMessages(currentHistory);
    setInput('');
    
    try {
      // POST direct to backend AI chat completion endpoint
      const response = await fetch('http://localhost:8000/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: currentHistory,
          provider: provider,
          system_prompt: systemPrompt
        })
      });
      const data = await response.json();
      
      if (data.status === 'success') {
        setMessages(prev => [...prev, { role: 'assistant', content: data.message }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: `Error executing query: ${data.error || 'LLM error'}` }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Failed link connection: ${err.message}` }]);
    }
  };

  const handleSpeakText = async (text) => {
    try {
      await fetch('http://localhost:8000/api/voice/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
    } catch (e) {
      console.warn("Failed speech connection:", e);
    }
  };

  return (
    <div className="glass-panel p-6 flex flex-col gap-4 h-full">
      {/* Header controls */}
      <div className="flex justify-between items-center border-b border-jarvis-cyan/30 pb-2">
        <h2 className="tracking-widest text-sm flex items-center gap-2">
          <Bot size={16} /> COGNITIVE ENGINE
        </h2>
        <div className="flex items-center gap-2">
          <select 
            value={provider} 
            onChange={(e) => setProvider(e.target.value)}
            className="bg-jarvis-dark border border-jarvis-cyan/35 px-2 py-1 text-xs text-jarvis-cyan outline-none rounded font-mono"
          >
            <option value="gemini">Gemini Flash</option>
            <option value="openai">GPT-4o Mini</option>
            <option value="ollama">Ollama (Local)</option>
          </select>
          <button 
            onClick={() => setShowConfig(!showConfig)}
            className={`p-1.5 border rounded transition-all duration-300 ${
              showConfig ? 'border-jarvis-cyan bg-jarvis-cyan/15 text-jarvis-cyan' : 'border-jarvis-cyan/25 text-jarvis-cyan/60 hover:text-jarvis-cyan'
            }`}
          >
            <Settings size={14} />
          </button>
        </div>
      </div>

      {/* System Prompt configuration block */}
      {showConfig && (
        <div className="p-3 border border-jarvis-cyan/20 bg-jarvis-cyan/5 flex flex-col gap-1.5 rounded animate-slideIn">
          <label className="text-[10px] font-mono text-jarvis-cyan/60">SYSTEM PERSONALITY DIRECTIVE</label>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={2}
            className="bg-jarvis-dark border border-jarvis-cyan/30 p-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
          />
        </div>
      )}

      {/* Dialogue Message Flow */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1 min-h-0 font-mono text-xs">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex gap-3 max-w-[85%] p-3 border rounded ${
              msg.role === 'user' 
                ? 'self-end bg-jarvis-cyan/5 border-jarvis-cyan/25 flex-row-reverse text-right' 
                : 'self-start bg-jarvis-dark border-jarvis-cyan/15 text-left'
            }`}
          >
            <div className="flex-shrink-0 self-start mt-0.5">
              {msg.role === 'user' ? <User size={14} className="text-jarvis-cyan"/> : <Bot size={14} className="text-white"/>}
            </div>
            <div className="flex-1 flex flex-col gap-1">
              <p className="whitespace-pre-wrap leading-relaxed text-white break-words">
                {msg.content}
              </p>
              {msg.role === 'assistant' && (
                <button 
                  onClick={() => handleSpeakText(msg.content)}
                  className="self-start text-[10px] text-jarvis-cyan/50 hover:text-jarvis-cyan flex items-center gap-1 mt-1 font-mono uppercase"
                >
                  <Volume2 size={10}/> Synthesize voice
                </button>
              )}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input panel Form */}
      <form onSubmit={handleSend} className="flex gap-2 border-t border-jarvis-cyan/15 pt-3">
        <input
          type="text"
          placeholder="Ask system AI query, formulate reasoning plan, or ask automations..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isExecuting}
          className="flex-1 bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
        />
        <button
          type="submit"
          disabled={isExecuting || !input.trim()}
          className="px-4 py-2 border border-jarvis-cyan bg-jarvis-cyan/25 hover:bg-jarvis-cyan/45 text-jarvis-cyan rounded font-mono text-xs uppercase"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
