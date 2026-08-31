import React, { useState } from 'react';
import { Shield, Key, Search, Server, ShieldCheck } from 'lucide-react';

export default function SecurityAuditDeck({ isExecuting }) {
  const [activeSubTab, setActiveSubTab] = useState('password');

  // Password Generator state
  const [pwdLength, setPwdLength] = useState(16);
  const [pwdSpecials, setPwdSpecials] = useState(true);
  const [generatedPwd, setGeneratedPwd] = useState('');

  // Port Scanner state
  const [scanHost, setScanHost] = useState('127.0.0.1');
  const [scanOut, setScanOut] = useState(null);
  const [scanning, setScanning] = useState(false);

  // File Encryption states
  const [encryptPath, setEncryptPath] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [cryptOut, setCryptOut] = useState('');

  // Windows Services state
  const [servicesOut, setServicesOut] = useState(null);
  const [loadingServices, setLoadingServices] = useState(false);

  // Defender Status state
  const [defenderOut, setDefenderOut] = useState(null);
  const [checkingDefender, setCheckingDefender] = useState(false);

  const handleGeneratePassword = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/security/password?length=${pwdLength}&specials=${pwdSpecials}`, {
        method: 'POST'
      });
      const data = await response.json();
      setGeneratedPwd(data.password);
    } catch (e) {
      setGeneratedPwd("Password service unreachable");
    }
  };

  const handleScanPorts = async () => {
    setScanning(true);
    setScanOut(null);
    try {
      const response = await fetch(`http://localhost:8000/api/security/scan?host=${scanHost}`);
      const data = await response.json();
      setScanOut(data);
    } catch (e) {
      setScanOut([{ port: 0, status: "error", service: "Scan service unreachable" }]);
    }
    setScanning(false);
  };

  const handleFileCrypt = async (decryptFlag) => {
    setCryptOut("Executing cipher...");
    try {
      const response = await fetch('http://localhost:8000/api/security/crypto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file_path: encryptPath,
          passphrase: passphrase,
          decrypt: decryptFlag
        })
      });
      const data = await response.json();
      setCryptOut(data.message || data.detail);
    } catch (e) {
      setCryptOut(`Cryptographic link error: ${e.message}`);
    }
  };

  const handleQueryServices = async () => {
    setLoadingServices(true);
    try {
      const response = await fetch('http://localhost:8000/api/security/services');
      const data = await response.json();
      setServicesOut(data);
    } catch (e) {
      setServicesOut([{ name: "Service query failed", state: "OFFLINE" }]);
    }
    setLoadingServices(false);
  };

  const handleCheckDefender = async () => {
    setCheckingDefender(true);
    try {
      const response = await fetch('http://localhost:8000/api/security/defender');
      const data = await response.json();
      setDefenderOut(data);
    } catch (e) {
      setDefenderOut({ defender_active: false, error: "Defender check failed" });
    }
    setCheckingDefender(false);
  };

  const subTabs = [
    { id: 'password', name: 'PASSWORD GEN', icon: Key },
    { id: 'crypto', name: 'FILE CRYPTO', icon: Shield },
    { id: 'scan', name: 'PORT SCANNER', icon: Search },
    { id: 'services', name: 'OS SERVICES', icon: Server },
    { id: 'defender', name: 'DEFENDER AUDIT', icon: ShieldCheck },
  ];

  return (
    <div className="glass-panel p-6 flex flex-col gap-4 h-full">
      <div className="flex justify-between items-center border-b border-jarvis-cyan/35 pb-2">
        <h2 className="tracking-widest text-sm flex items-center gap-2">
          <Shield size={16} /> SECURITY CENTER
        </h2>
        <div className="flex gap-2">
          {subTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`p-1.5 border text-xs font-mono rounded ${
                activeSubTab === tab.id ? 'border-jarvis-cyan bg-jarvis-cyan/15 text-jarvis-cyan' : 'border-jarvis-cyan/25 text-jarvis-cyan/60 hover:text-jarvis-cyan'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {/* Password Gen */}
        {activeSubTab === 'password' && (
          <div className="flex flex-col gap-4">
            <div className="flex justify-between gap-4">
              <div className="flex-1 flex flex-col gap-1">
                <label className="text-[10px] font-mono text-jarvis-cyan/60">PASSWORD LENGTH</label>
                <input
                  type="number"
                  value={pwdLength}
                  onChange={(e) => setPwdLength(parseInt(e.target.value) || 16)}
                  className="bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
                />
              </div>
              <div className="flex items-center gap-2 pt-5">
                <input
                  type="checkbox"
                  id="pwdSpecials"
                  checked={pwdSpecials}
                  onChange={(e) => setPwdSpecials(e.target.checked)}
                  className="border border-jarvis-cyan/30"
                />
                <label htmlFor="pwdSpecials" className="text-xs font-mono text-jarvis-cyan">SPECIAL CHARS</label>
              </div>
            </div>
            <button 
              onClick={handleGeneratePassword}
              className="py-2.5 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/35 text-xs font-mono uppercase"
            >
              GENERATE SECURE PASSWORD
            </button>
            {generatedPwd && (
              <div className="bg-black/60 border border-jarvis-cyan/25 p-3 rounded text-center text-sm text-green-400 font-mono select-all">
                {generatedPwd}
              </div>
            )}
          </div>
        )}

        {/* File Crypto */}
        {activeSubTab === 'crypto' && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">TARGET FILE ABSOLUTE PATH</label>
              <input
                type="text"
                placeholder="e.g. C:\Users\Username\Desktop\secret.txt"
                value={encryptPath}
                onChange={(e) => setEncryptPath(e.target.value)}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">CIPHER PASSPHRASE</label>
              <input
                type="password"
                placeholder="Passphrase for PBKDF2 cipher..."
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleFileCrypt(false)} className="flex-1 py-2 border border-jarvis-cyan bg-jarvis-cyan/15 hover:bg-jarvis-cyan/30 text-xs font-mono uppercase">ENCRYPT FILE</button>
              <button onClick={() => handleFileCrypt(true)} className="flex-1 py-2 border border-jarvis-cyan bg-jarvis-cyan/15 hover:bg-jarvis-cyan/30 text-xs font-mono uppercase">DECRYPT FILE</button>
            </div>
            {cryptOut && (
              <p className="text-xs font-mono text-green-400 mt-1 break-words">{cryptOut}</p>
            )}
          </div>
        )}

        {/* Port Scanner */}
        {activeSubTab === 'scan' && (
          <div className="flex flex-col gap-3 h-full">
            <div className="flex justify-between items-center gap-2">
              <span className="text-[10px] font-mono text-jarvis-cyan/60">HOST IP ADDRESS</span>
              <div className="flex gap-2 flex-1 max-w-[280px]">
                <input
                  type="text"
                  value={scanHost}
                  onChange={(e) => setScanHost(e.target.value)}
                  className="flex-1 bg-jarvis-dark border border-jarvis-cyan/30 px-2 py-1 text-xs text-jarvis-cyan outline-none rounded font-mono"
                />
                <button
                  onClick={handleScanPorts}
                  disabled={scanning}
                  className="px-4 py-1 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/40 text-xs font-mono uppercase rounded"
                >
                  {scanning ? 'SCANNING...' : 'SCAN'}
                </button>
              </div>
            </div>
            <div className="flex-1 bg-black/60 border border-jarvis-cyan/20 p-3 rounded font-mono text-[10px] min-h-[140px] max-h-[220px] overflow-y-auto">
              {scanOut === null ? (
                <p className="text-jarvis-cyan/30">Awaiting scan execution...</p>
              ) : scanOut.length === 0 ? (
                <p className="text-green-400 font-bold">SCAN COMPLETED: No open ports found.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  <div className="text-jarvis-cyan/60 font-bold border-b border-jarvis-cyan/10 pb-1">OPEN LOCAL PORTS DETECTED</div>
                  {scanOut.map((p, idx) => (
                    <div key={idx} className="flex justify-between border-b border-jarvis-cyan/5 pb-1">
                      <span className="text-green-400 font-bold">PORT {p.port} (TCP)</span>
                      <span className="text-white">{p.service}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* OS Services */}
        {activeSubTab === 'services' && (
          <div className="flex flex-col gap-3">
            <button 
              onClick={handleQueryServices}
              disabled={loadingServices}
              className="py-2 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/45 text-xs font-mono uppercase rounded"
            >
              {loadingServices ? 'QUERYING SERVICES...' : 'QUERY ACTIVE WINDOWS SERVICES'}
            </button>
            <div className="bg-black/60 border border-jarvis-cyan/20 p-3 rounded font-mono text-[10px] min-h-[140px] max-h-[220px] overflow-y-auto">
              {servicesOut === null ? (
                <p className="text-jarvis-cyan/30">Services record empty.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  <div className="text-jarvis-cyan/60 font-bold border-b border-jarvis-cyan/10 pb-1">RUNNING WINDOWS SERVICES</div>
                  {servicesOut.map((s, idx) => (
                    <div key={idx} className="flex justify-between border-b border-jarvis-cyan/5 pb-1">
                      <span className="text-white font-bold truncate max-w-[150px]">{s.name}</span>
                      <span className={s.state && s.state.includes("RUNNING") ? "text-green-400" : "text-jarvis-cyan/50"}>{s.state || "UNKNOWN"}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Defender Audit */}
        {activeSubTab === 'defender' && (
          <div className="flex flex-col gap-3">
            <button 
              onClick={handleCheckDefender}
              disabled={checkingDefender}
              className="py-2 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/45 text-xs font-mono uppercase rounded"
            >
              {checkingDefender ? 'AUDITING DEFENDER...' : 'CHECK WINDOWS DEFENDER STATUS'}
            </button>
            {defenderOut && (
              <div className="bg-black/60 border border-jarvis-cyan/25 p-3 rounded font-mono text-xs flex flex-col gap-3">
                {defenderOut.error ? (
                  <p className="text-jarvis-red">{defenderOut.error}</p>
                ) : (
                  <>
                    <div className="flex justify-between items-center border-b border-jarvis-cyan/10 pb-2">
                      <span>ANTIMALWARE ENGINE</span>
                      <span className={defenderOut.defender_active ? "text-green-400 font-bold" : "text-jarvis-red font-bold"}>
                        {defenderOut.defender_active ? "ENABLED" : "DISABLED"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-b border-jarvis-cyan/10 pb-2">
                      <span>ANTISPYWARE DEFINITIONS</span>
                      <span className={defenderOut.antispyware ? "text-green-400 font-bold" : "text-jarvis-red font-bold"}>
                        {defenderOut.antispyware ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pb-1">
                      <span>REALTIME PROTECTION</span>
                      <span className={defenderOut.realtime_protection ? "text-green-400 font-bold" : "text-jarvis-red font-bold"}>
                        {defenderOut.realtime_protection ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
