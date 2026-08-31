import React, { useState } from 'react';
import { FolderOpen, Search, Copy, Archive, Image } from 'lucide-react';

export default function FileSystemHub() {
  const [activeSubTab, setActiveSubTab] = useState('space');

  // Space Analyzer states
  const [folderPath, setFolderPath] = useState('c:\\ZENiXai');
  const [spaceOut, setSpaceOut] = useState(null);
  const [loadingSpace, setLoadingSpace] = useState(false);

  // Duplicate finder state
  const [dupOut, setDupOut] = useState(null);
  const [findingDups, setFindingDups] = useState(false);

  // ZIP utility states
  const [zipSrc, setZipSrc] = useState('');
  const [zipDest, setZipDest] = useState('c:\\ZENiXai\\compressed.zip');
  const [zipOut, setZipOut] = useState('');

  // Image converter states
  const [imgPath, setImgPath] = useState('');
  const [imgFormat, setImgFormat] = useState('PNG');
  const [imgOut, setImgOut] = useState('');

  const handleAnalyzeSpace = async () => {
    setLoadingSpace(true);
    try {
      const response = await fetch('http://localhost:8000/api/files/analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder_path: folderPath })
      });
      const data = await response.json();
      setSpaceOut(data);
    } catch (e) {
      setSpaceOut({ error: "Storage analyzer endpoint error" });
    }
    setLoadingSpace(false);
  };

  const handleFindDuplicates = async () => {
    setFindingDups(true);
    try {
      const response = await fetch('http://localhost:8000/api/files/duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder_path: folderPath })
      });
      const data = await response.json();
      setDupOut(data);
    } catch (e) {
      setDupOut({ error: "Duplicate finder service offline" });
    }
    setFindingDups(false);
  };

  const handleZipFiles = async (action) => {
    setZipOut("Archiving files...");
    try {
      // Split list by comma
      const list = zipSrc.split(',').map(s => s.trim()).filter(s => s);
      const query = `action=${action}&archive_path=${encodeURIComponent(zipDest)}` + 
                    (list.length > 0 ? `&source_paths=${encodeURIComponent(JSON.stringify(list))}` : '');
      
      const response = await fetch(`http://localhost:8000/api/files/archive?${query}`, {
        method: 'POST'
      });
      const data = await response.json();
      setZipOut(data.message || data.detail);
    } catch (e) {
      setZipOut(`ZIP error: ${e.message}`);
    }
  };

  const handleConvertImage = async () => {
    setImgOut("Processing image...");
    try {
      const response = await fetch(`http://localhost:8000/api/files/convert?image_path=${encodeURIComponent(imgPath)}&target_format=${imgFormat}`, {
        method: 'POST'
      });
      const data = await response.json();
      setImgOut(data.message || data.detail);
    } catch (e) {
      setImgOut(`Image converter offline: ${e.message}`);
    }
  };

  const subTabs = [
    { id: 'space', name: 'SPACE ANALYZER', icon: FolderOpen },
    { id: 'duplicates', name: 'DUPLICATE SEARCH', icon: Copy },
    { id: 'archive', name: 'ARCHIVE ZIP', icon: Archive },
    { id: 'image', name: 'IMAGE CONVERTER', icon: Image },
  ];

  return (
    <div className="glass-panel p-6 flex flex-col gap-4 h-full">
      <div className="flex justify-between items-center border-b border-jarvis-cyan/35 pb-2">
        <h2 className="tracking-widest text-sm flex items-center gap-2">
          <FolderOpen size={16} /> FILE SYSTEM CORE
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
        {/* Space Analyzer */}
        {activeSubTab === 'space' && (
          <div className="flex flex-col gap-3 h-full">
            <div className="flex justify-between items-center gap-2">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">ANALYSIS DIRECTORY PATH</label>
              <div className="flex gap-2 flex-1 max-w-[280px]">
                <input
                  type="text"
                  value={folderPath}
                  onChange={(e) => setFolderPath(e.target.value)}
                  className="flex-1 bg-jarvis-dark border border-jarvis-cyan/30 px-2 py-1 text-xs text-jarvis-cyan outline-none rounded font-mono"
                />
                <button
                  onClick={handleAnalyzeSpace}
                  disabled={loadingSpace}
                  className="px-4 py-1 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/40 text-xs font-mono uppercase rounded"
                >
                  {loadingSpace ? 'RUNNING...' : 'ANALYZE'}
                </button>
              </div>
            </div>

            <div className="flex-1 bg-black/60 border border-jarvis-cyan/20 p-3 rounded font-mono text-[10px] min-h-[140px] max-h-[220px] overflow-y-auto">
              {spaceOut === null ? (
                <p className="text-jarvis-cyan/30">Awaiting analysis parameters...</p>
              ) : spaceOut.error ? (
                <p className="text-jarvis-red font-bold">{spaceOut.error}</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  <div className="text-jarvis-cyan/60 font-bold border-b border-jarvis-cyan/10 pb-1">
                    TOTAL DIRECTORY VOLUME: {(spaceOut.total_size_bytes / (1024 * 1024)).toFixed(2)} MB
                  </div>
                  {spaceOut.distribution.map((d, idx) => (
                    <div key={idx} className="flex justify-between border-b border-jarvis-cyan/5 pb-1">
                      <span className="text-white truncate max-w-[220px]">{d.name} ({d.type})</span>
                      <span className="text-jarvis-cyan">{(d.size_bytes / 1024).toFixed(1)} KB</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Duplicate Search */}
        {activeSubTab === 'duplicates' && (
          <div className="flex flex-col gap-3 h-full">
            <div className="flex justify-between items-center gap-2">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">SCAN TARGET FOLDER</label>
              <div className="flex gap-2 flex-1 max-w-[280px]">
                <input
                  type="text"
                  value={folderPath}
                  onChange={(e) => setFolderPath(e.target.value)}
                  className="flex-1 bg-jarvis-dark border border-jarvis-cyan/30 px-2 py-1 text-xs text-jarvis-cyan outline-none rounded font-mono"
                />
                <button
                  onClick={handleFindDuplicates}
                  disabled={findingDups}
                  className="px-4 py-1 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/40 text-xs font-mono uppercase rounded"
                >
                  {findingDups ? 'SCANNING...' : 'FIND DUPLICATES'}
                </button>
              </div>
            </div>
            <div className="flex-1 bg-black/60 border border-jarvis-cyan/20 p-3 rounded font-mono text-[10px] min-h-[140px] max-h-[220px] overflow-y-auto">
              {dupOut === null ? (
                <p className="text-jarvis-cyan/30">Awaiting duplicates check...</p>
              ) : dupOut.error ? (
                <p className="text-jarvis-red">{dupOut.error}</p>
              ) : dupOut.length === 0 ? (
                <p className="text-green-400 font-bold">No duplicate files detected in directory.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="text-jarvis-cyan/60 font-bold border-b border-jarvis-cyan/10 pb-1">DUPLICATE DETECTED LIST</div>
                  {dupOut.map((d, idx) => (
                    <div key={idx} className="border-b border-jarvis-cyan/5 pb-1 flex flex-col gap-0.5">
                      <span className="text-white font-bold">{d.original.split('\\').pop()} ({(d.size_bytes / 1024).toFixed(1)} KB)</span>
                      {d.duplicates.map((dup, dIdx) => (
                        <span key={dIdx} className="text-jarvis-cyan/50 pl-2 truncate" title={dup}>- Dup: {dup}</span>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Archive ZIP */}
        {activeSubTab === 'archive' && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">SOURCE FILE PATHS (COMMA SEPARATED)</label>
              <input
                type="text"
                placeholder="e.g. C:\secret1.txt, C:\secret2.jpg"
                value={zipSrc}
                onChange={(e) => setZipSrc(e.target.value)}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">TARGET ARCHIVE ZIP ABSOLUTE PATH</label>
              <input
                type="text"
                value={zipDest}
                onChange={(e) => setZipDest(e.target.value)}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleZipFiles('zip')} className="flex-1 py-2 border border-jarvis-cyan bg-jarvis-cyan/15 hover:bg-jarvis-cyan/30 text-xs font-mono uppercase">COMPRESS TO ZIP</button>
              <button onClick={() => handleZipFiles('unzip')} className="flex-1 py-2 border border-jarvis-cyan bg-jarvis-cyan/15 hover:bg-jarvis-cyan/30 text-xs font-mono uppercase">EXTRACT ZIP</button>
            </div>
            {zipOut && (
              <p className="text-xs font-mono text-green-400 mt-1 break-words">{zipOut}</p>
            )}
          </div>
        )}

        {/* Image Converter */}
        {activeSubTab === 'image' && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">SOURCE IMAGE PATH</label>
              <input
                type="text"
                placeholder="e.g. C:\Users\Username\Pictures\photo.png"
                value={imgPath}
                onChange={(e) => setImgPath(e.target.value)}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-xs text-jarvis-cyan outline-none focus:border-jarvis-cyan rounded font-mono"
              />
            </div>
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-mono text-jarvis-cyan/60">TARGET FORMAT</label>
              <select
                value={imgFormat}
                onChange={(e) => setImgFormat(e.target.value)}
                className="bg-jarvis-dark border border-jarvis-cyan/30 px-2 py-1 text-xs text-jarvis-cyan outline-none rounded font-mono"
              >
                <option value="PNG">PNG</option>
                <option value="JPEG">JPEG</option>
                <option value="WEBP">WEBP</option>
                <option value="BMP">BMP</option>
              </select>
            </div>
            <button 
              onClick={handleConvertImage}
              className="py-2.5 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/35 text-xs font-mono uppercase"
            >
              CONVERT IMAGE FORMAT
            </button>
            {imgOut && (
              <p className="text-xs font-mono text-green-400 mt-1 break-words">{imgOut}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
