import React, { useState } from 'react';
import { Code, Key, Settings, Terminal, Activity, FileJson } from 'lucide-react';

export default function DeveloperDeck({ isExecuting }) {
  const [activeTool, setActiveTool] = useState('runner');
  
  // Runner states
  const [lang, setLang] = useState('python');
  const [code, setCode] = useState('print("Hello from ZENiX AI Sandbox!")\nimport sys\nprint("Runtime Python:", sys.version)');
  const [runnerOut, setRunnerOut] = useState({ stdout: '', stderr: '', exit_code: null });
  const [running, setRunning] = useState(false);

  // JSON Formatter state
  const [jsonText, setJsonText] = useState('{"status":"online","modules":["telemetry","automation","vision","voice","developer"]}');
  const [jsonOut, setJsonOut] = useState('');

  // Base64 states
  const [b64Input, setB64Input] = useState('ZENiX AI Operating System');
  const [b64Out, setB64Out] = useState('');

  // JWT state
  const [jwtToken, setJwtToken] = useState('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImFkbWluIiwiaXNfYWRtaW4iOnRydWV9.some_signature');
  const [jwtOut, setJwtOut] = useState(null);

  // Regex states
  const [regexPattern, setRegexPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,7}\\b');
  const [regexText, setRegexText] = useState('Send logs to admin@zenix.dev or developer@zenix.ai');
  const [regexOut, setRegexOut] = useState(null);

  // Docker status state
  const [dockerOut, setDockerOut] = useState(null);

  const handleRunCode = async () => {
    setRunning(true);
    setRunnerOut({ stdout: '', stderr: 'Running...', exit_code: null });
    try {
      const response = await fetch('http://localhost:8000/api/dev/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: lang, code: code })
      });
      const data = await response.json();
      setRunnerOut(data);
    } catch (e) {
      setRunnerOut({ stdout: '', stderr: `Connection failed: ${e.message}`, exit_code: -1 });
    }
    setRunning(false);
  };

  const handleFormatJson = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/dev/format-json?raw_json=${encodeURIComponent(jsonText)}`, {
        method: 'POST'
      });
      const data = await response.json();
      if (response.ok) {
        setJsonOut(data.formatted);
      } else {
        setJsonOut(data.detail || "Invalid JSON syntax");
      }
    } catch (e) {
      setJsonOut("Formatting endpoint unreachable");
    }
  };

  const handleBase64 = async (action) => {
    try {
      const response = await fetch(`http://localhost:8000/api/dev/base64?action=${action}&value=${encodeURIComponent(b64Input)}`, {
        method: 'POST'
      });
      const data = await response.json();
      setB64Out(data.result || data.detail);
    } catch (e) {
      setB64Out("Encoding service error");
    }
  };

  const handleParseJwt = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/dev/jwt?token=${jwtToken}`, {
        method: 'POST'
      });
      const data = await response.json();
      if (response.ok) {
        setJwtOut(data);
      } else {
        setJwtOut({ error: data.detail || "Parse error" });
      }
    } catch (e) {
      setJwtOut({ error: "JWT service unreachable" });
    }
  };

  const handleQueryDocker = async () => {
    setDockerOut("Polling containers...");
    try {
      const response = await fetch('http://localhost:8000/api/dev/docker');
      const data = await response.json();
      setDockerOut(data);
    } catch (e) {
      setDockerOut({ active: false, error: "Docker server endpoint unreachable" });
    }
  };

  const tools = [
    { id: 'runner', name: 'CODE RUNNER', icon: Code },
    { id: 'json', name: 'JSON FORMATTER', icon: FileJson },
    { id: 'base64', name: 'BASE64 ENCODER', icon: Key },
    { id: 'jwt', name: 'JWT DECODER', icon: Terminal },
    { id: 'docker', name: 'DOCKER MONITOR', icon: Activity },
  ];

  return (
    <div className="glass-panel p-6 flex flex-col gap-4 h-full">
      <div className="flex justify-between items-center border-b border-jarvis-cyan/35 pb-2">
        <h2 className="tracking-widest text-sm flex items-center gap-2">
          <Terminal size={16} /> DEVELOPER DECK
        </h2>
        <div className="flex gap-2">
          {tools.map(tool => (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              className={`p-1.5 border text-xs font-mono rounded ${
                activeTool === tool.id ? 'border-jarvis-cyan bg-jarvis-cyan/15 text-jarvis-cyan' : 'border-jarvis-cyan/25 text-jarvis-cyan/60 hover:text-jarvis-cyan'
              }`}
            >
              {tool.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {/* Code Runner */}
        {activeTool === 'runner' && (
          <div className="flex flex-col gap-3 h-full">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-jarvis-cyan/60">SANDBOX SCRIPT EXECUTOR</span>
              <select 
                value={lang} 
                onChange={(e) => {
                  setLang(e.target.value);
                  setCode(e.target.value === 'python' ? 'print("Hello from Python!")' : 'console.log("Hello from NodeJS!");');
                }}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-2 py-0.5 text-xs text-jarvis-cyan outline-none rounded font-mono"
              >
                <option value="python">Python 3</option>
                <option value="node">Node.js</option>
              </select>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={6}
              className="bg-jarvis-dark border border-jarvis-cyan/30 p-3 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono font-bold"
            />
            <button
              onClick={handleRunCode}
              disabled={running || isExecuting}
              className="py-2 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/40 text-jarvis-cyan text-xs font-mono uppercase rounded transition-all"
            >
              {running ? 'EXECUTING RUNNER...' : 'EXECUTE CODE'}
            </button>
            
            <div className="flex-1 bg-black/60 border border-jarvis-cyan/20 p-3 rounded font-mono text-[10px] min-h-[80px] overflow-y-auto flex flex-col gap-1.5">
              <div className="text-jarvis-cyan/60 border-b border-jarvis-cyan/10 pb-1 flex justify-between">
                <span>STDOUT OUTPUT</span>
                {runnerOut.exit_code !== null && <span>EXIT CODE: {runnerOut.exit_code}</span>}
              </div>
              {runnerOut.stdout && <p className="text-green-400 whitespace-pre-wrap">{runnerOut.stdout}</p>}
              {runnerOut.stderr && <p className="text-jarvis-red whitespace-pre-wrap">{runnerOut.stderr}</p>}
              {!runnerOut.stdout && !runnerOut.stderr && <p className="text-jarvis-cyan/30">Console empty.</p>}
            </div>
          </div>
        )}

        {/* JSON Formatter */}
        {activeTool === 'json' && (
          <div className="grid grid-cols-2 gap-3 h-full">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">RAW JSON STRING</label>
              <textarea
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                rows={10}
                className="flex-1 bg-jarvis-dark border border-jarvis-cyan/30 p-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
              />
              <button 
                onClick={handleFormatJson}
                className="py-2 border border-jarvis-cyan bg-jarvis-cyan/15 hover:bg-jarvis-cyan/30 text-xs font-mono uppercase"
              >
                BEAUTIFY JSON
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">FORMATTED OUTPUT</label>
              <textarea
                readOnly
                value={jsonOut}
                rows={10}
                placeholder="Beautified result will be output here..."
                className="flex-1 bg-black/60 border border-jarvis-cyan/20 p-2 text-xs text-green-400 outline-none rounded font-mono"
              />
            </div>
          </div>
        )}

        {/* Base64 Encoder */}
        {activeTool === 'base64' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">VALUE ENCODING SOURCE</label>
              <input
                type="text"
                value={b64Input}
                onChange={(e) => setB64Input(e.target.value)}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleBase64('encode')} className="flex-1 py-2 border border-jarvis-cyan bg-jarvis-cyan/15 hover:bg-jarvis-cyan/30 text-xs font-mono uppercase">BASE64 ENCODE</button>
              <button onClick={() => handleBase64('decode')} className="flex-1 py-2 border border-jarvis-cyan bg-jarvis-cyan/15 hover:bg-jarvis-cyan/30 text-xs font-mono uppercase">BASE64 DECODE</button>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">PROCESSED BASE64 RESULT</label>
              <textarea
                readOnly
                value={b64Out}
                rows={3}
                className="bg-black/60 border border-jarvis-cyan/20 p-2 text-xs text-white outline-none rounded font-mono"
              />
            </div>
          </div>
        )}

        {/* JWT Decoder */}
        {activeTool === 'jwt' && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">JWT TOKEN</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={jwtToken}
                  onChange={(e) => setJwtToken(e.target.value)}
                  className="flex-1 bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
                />
                <button onClick={handleParseJwt} className="px-4 py-2 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/40 text-xs font-mono uppercase">DECODE</button>
              </div>
            </div>
            {jwtOut && (
              <div className="bg-black/60 border border-jarvis-cyan/20 p-3 rounded text-[10px] font-mono flex flex-col gap-2 max-h-[180px] overflow-y-auto">
                {jwtOut.error ? (
                  <p className="text-jarvis-red font-bold">{jwtOut.error}</p>
                ) : (
                  <>
                    <div>
                      <span className="text-jarvis-cyan/60 font-bold block">HEADER:</span>
                      <pre className="text-orange-400">{JSON.stringify(jwtOut.header, null, 2)}</pre>
                    </div>
                    <div className="border-t border-jarvis-cyan/10 pt-2">
                      <span className="text-jarvis-cyan/60 font-bold block">PAYLOAD:</span>
                      <pre className="text-green-400">{JSON.stringify(jwtOut.payload, null, 2)}</pre>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Docker Status */}
        {activeTool === 'docker' && (
          <div className="flex flex-col gap-3">
            <button 
              onClick={handleQueryDocker}
              className="py-2.5 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/40 font-mono text-xs uppercase"
            >
              QUERY DOCKER CONTAINERS
            </button>
            <div className="bg-black/60 border border-jarvis-cyan/20 p-3 rounded text-[10px] font-mono min-h-[140px] max-h-[220px] overflow-y-auto">
              {dockerOut === null ? (
                <p className="text-jarvis-cyan/30">Container records currently un-queried.</p>
              ) : typeof dockerOut === 'string' ? (
                <p className="text-jarvis-cyan">{dockerOut}</p>
              ) : dockerOut.active ? (
                <div className="flex flex-col gap-2">
                  <div className="text-green-400 font-bold border-b border-jarvis-cyan/10 pb-1">DOCKER ENGINE: ACTIVE // COUNT: {dockerOut.count}</div>
                  {dockerOut.containers.map((cont, idx) => (
                    <div key={idx} className="border-b border-jarvis-cyan/5 pb-1 flex justify-between">
                      <span className="text-white">{cont.Names || "Unnamed"} ({cont.Image})</span>
                      <span className="text-jarvis-cyan">{cont.Status}</span>
                    </div>
                  ))}
                  {dockerOut.count === 0 && <p className="text-jarvis-cyan/50">No running containers detected.</p>}
                </div>
              ) : (
                <p className="text-jarvis-red font-bold">ERROR: {dockerOut.error || "Failed loading status"}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
