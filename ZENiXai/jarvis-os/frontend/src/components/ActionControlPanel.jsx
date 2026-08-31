import React, { useState } from 'react';
import { 
  AppWindow, FolderClosed, Keyboard, Globe, Music, Power, 
  Terminal, Calculator, Eye, HelpCircle, Film, Camera
} from 'lucide-react';

export default function ActionControlPanel({ onExecute, isExecuting }) {
  const [activeTab, setActiveTab] = useState('apps');
  const [inputText, setInputText] = useState('');
  const [searchTarget, setSearchTarget] = useState('google');
  const [searchQuery, setSearchQuery] = useState('');

  const tabs = [
    { id: 'apps', name: 'APPLICATIONS', icon: AppWindow },
    { id: 'folders', name: 'FOLDERS', icon: FolderClosed },
    { id: 'web', name: 'SEARCH & WEB', icon: Globe },
    { id: 'input', name: 'TEXT & MOUSE', icon: Keyboard },
    { id: 'media', name: 'MEDIA KEYS', icon: Music },
    { id: 'power', name: 'SYSTEM POWER', icon: Power },
  ];

  const handleAppLaunch = (appId) => {
    onExecute('/api/automate/app', { app_id: appId });
  };

  const handleFolderOpen = (folderId) => {
    onExecute('/api/automate/folder', { folder_id: folderId });
  };

  const handlePowerAction = (action) => {
    onExecute('/api/automate/power', { command: action });
  };

  const handleMediaAction = (action) => {
    onExecute('/api/automate/media', { action });
  };

  const handleTextAction = (action, text = null, keys = null) => {
    onExecute('/api/automate/text', { action, text, keys });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    onExecute('/api/automate/search', { target: searchTarget, query: searchQuery });
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    handleTextAction('type', inputText);
    setInputText('');
  };

  return (
    <div className="glass-panel p-6 flex flex-col gap-4 h-full">
      {/* Navigation tabs */}
      <div className="flex border-b border-jarvis-cyan/20 pb-2 overflow-x-auto gap-2 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3 py-1.5 border text-xs font-mono tracking-wider transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-jarvis-cyan/20 border-jarvis-cyan text-jarvis-cyan shadow-[0_0_10px_rgba(0,245,255,0.2)]'
                  : 'border-transparent text-jarvis-cyan/60 hover:text-jarvis-cyan hover:bg-jarvis-cyan/5'
              }`}
            >
              <Icon size={14} />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="flex-1 overflow-y-auto pr-1">
        {/* Apps Tab */}
        {activeTab === 'apps' && (
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'chrome', name: 'Chrome', icon: Globe },
              { id: 'edge', name: 'Edge' },
              { id: 'vscode', name: 'VS Code' },
              { id: 'notepad', name: 'Notepad' },
              { id: 'calculator', name: 'Calculator', icon: Calculator },
              { id: 'paint', name: 'Paint' },
              { id: 'cmd', name: 'Command Prompt' },
              { id: 'powershell', name: 'PowerShell' },
              { id: 'task_manager', name: 'Task Manager' },
              { id: 'control_panel', name: 'Control Panel' },
              { id: 'settings', name: 'OS Settings' },
              { id: 'camera', name: 'Camera', icon: Camera },
              { id: 'file_explorer', name: 'File Explorer' },
            ].map((app) => (
              <button
                key={app.id}
                disabled={isExecuting}
                onClick={() => handleAppLaunch(app.id)}
                className="p-3 border border-jarvis-cyan/20 hover:border-jarvis-cyan/60 hover:bg-jarvis-cyan/10 transition-all font-mono text-xs text-left text-jarvis-cyan uppercase flex items-center justify-between"
              >
                <span>{app.name}</span>
                <span className="text-[9px] opacity-40">&gt;&gt;</span>
              </button>
            ))}
          </div>
        )}

        {/* Folders Tab */}
        {activeTab === 'folders' && (
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'downloads', name: 'Downloads' },
              { id: 'documents', name: 'Documents' },
              { id: 'desktop', name: 'Desktop' },
              { id: 'music', name: 'Music' },
              { id: 'videos', name: 'Videos', icon: Film },
              { id: 'pictures', name: 'Pictures' },
            ].map((folder) => (
              <button
                key={folder.id}
                disabled={isExecuting}
                onClick={() => handleFolderOpen(folder.id)}
                className="p-3 border border-jarvis-cyan/20 hover:border-jarvis-cyan/60 hover:bg-jarvis-cyan/10 transition-all font-mono text-xs text-left text-jarvis-cyan uppercase flex items-center justify-between"
              >
                <span>{folder.name} Folder</span>
                <span className="text-[9px] opacity-40">&gt;&gt;</span>
              </button>
            ))}
          </div>
        )}

        {/* Web Search Tab */}
        {activeTab === 'web' && (
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-mono text-jarvis-cyan/60">TARGET PLATFORM</label>
              <div className="grid grid-cols-4 gap-2">
                {['google', 'youtube', 'chatgpt', 'github'].map((engine) => (
                  <button
                    key={engine}
                    type="button"
                    onClick={() => setSearchTarget(engine)}
                    className={`py-2 border font-mono text-xs uppercase ${
                      searchTarget === engine 
                        ? 'border-jarvis-cyan bg-jarvis-cyan/15 text-jarvis-cyan' 
                        : 'border-jarvis-cyan/25 text-jarvis-cyan/50 hover:text-jarvis-cyan'
                    }`}
                  >
                    {engine}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-mono text-jarvis-cyan/60">QUERY SEARCH OR URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={searchTarget === 'url' ? 'Enter web address (e.g. google.com)' : 'Enter search terms...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-sm text-jarvis-cyan outline-none focus:border-jarvis-cyan"
                />
                <button
                  type="submit"
                  disabled={isExecuting}
                  className="px-4 py-2 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/40 text-jarvis-cyan font-mono text-xs uppercase"
                >
                  GO
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Input & Mouse Tab */}
        {activeTab === 'input' && (
          <div className="flex flex-col gap-4">
            <form onSubmit={handleTextSubmit} className="flex flex-col gap-2">
              <label className="text-xs font-mono text-jarvis-cyan/60">TYPE TEXT SIMULATOR</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type anything to inject..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 bg-jarvis-dark border border-jarvis-cyan/30 px-3 py-2 text-sm text-jarvis-cyan outline-none focus:border-jarvis-cyan"
                />
                <button
                  type="submit"
                  disabled={isExecuting}
                  className="px-4 py-2 border border-jarvis-cyan bg-jarvis-cyan/20 hover:bg-jarvis-cyan/40 text-jarvis-cyan font-mono text-xs uppercase"
                >
                  TYPE
                </button>
              </div>
            </form>

            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => handleTextAction('copy')} className="py-2 border border-jarvis-cyan/20 hover:bg-jarvis-cyan/10 font-mono text-xs">CTRL+C (COPY)</button>
              <button onClick={() => handleTextAction('paste')} className="py-2 border border-jarvis-cyan/20 hover:bg-jarvis-cyan/10 font-mono text-xs">CTRL+V (PASTE)</button>
              <button onClick={() => handleTextAction('cut')} className="py-2 border border-jarvis-cyan/20 hover:bg-jarvis-cyan/10 font-mono text-xs">CTRL+X (CUT)</button>
              <button onClick={() => handleTextAction('select_all')} className="py-2 border border-jarvis-cyan/20 hover:bg-jarvis-cyan/10 font-mono text-xs">CTRL+A (ALL)</button>
              <button onClick={() => handleTextAction('undo')} className="py-2 border border-jarvis-cyan/20 hover:bg-jarvis-cyan/10 font-mono text-xs">CTRL+Z (UNDO)</button>
              <button onClick={() => handleTextAction('redo')} className="py-2 border border-jarvis-cyan/20 hover:bg-jarvis-cyan/10 font-mono text-xs">CTRL+Y (REDO)</button>
            </div>

            <div className="border-t border-jarvis-cyan/10 pt-3">
              <label className="text-xs font-mono text-jarvis-cyan/60 block mb-2">MOUSE CLICK SHORTCUTS</label>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => onExecute('/api/automate/mouse', { action: 'click' })} className="py-2 border border-jarvis-cyan/25 hover:bg-jarvis-cyan/10 text-xs font-mono">LEFT CLICK</button>
                <button onClick={() => onExecute('/api/automate/mouse', { action: 'right_click' })} className="py-2 border border-jarvis-cyan/25 hover:bg-jarvis-cyan/10 text-xs font-mono">RIGHT CLICK</button>
                <button onClick={() => onExecute('/api/automate/mouse', { action: 'double_click' })} className="py-2 border border-jarvis-cyan/25 hover:bg-jarvis-cyan/10 text-xs font-mono">DOUBLE CLICK</button>
              </div>
            </div>
          </div>
        )}

        {/* Media Tab */}
        {activeTab === 'media' && (
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'volume_up', name: 'Volume Up' },
              { id: 'volume_down', name: 'Volume Down' },
              { id: 'mute', name: 'Mute / Unmute' },
              { id: 'play_pause', name: 'Play / Pause' },
              { id: 'next', name: 'Next Track' },
              { id: 'prev', name: 'Previous Track' },
            ].map((media) => (
              <button
                key={media.id}
                disabled={isExecuting}
                onClick={() => handleMediaAction(media.id)}
                className="p-4 border border-jarvis-cyan/20 hover:border-jarvis-cyan/60 hover:bg-jarvis-cyan/10 transition-all font-mono text-xs text-center text-jarvis-cyan uppercase"
              >
                {media.name}
              </button>
            ))}
          </div>
        )}

        {/* Power Tab */}
        {activeTab === 'power' && (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onExecute('/api/automate/screenshot', {})}
              className="p-3 border border-jarvis-cyan bg-jarvis-cyan/10 hover:bg-jarvis-cyan/25 font-mono text-xs text-left text-jarvis-cyan uppercase flex items-center justify-between shadow-[0_0_10px_rgba(0,245,255,0.1)]"
            >
              <span>CAPTURE SCREENSHOT</span>
              <span>📸</span>
            </button>
            <button
              onClick={() => handlePowerAction('empty_recycle_bin')}
              className="p-3 border border-jarvis-cyan bg-jarvis-cyan/10 hover:bg-jarvis-cyan/25 font-mono text-xs text-left text-jarvis-cyan uppercase flex items-center justify-between shadow-[0_0_10px_rgba(0,245,255,0.1)]"
            >
              <span>EMPTY RECYCLE BIN</span>
              <span>🗑️</span>
            </button>
            <button
              onClick={() => handlePowerAction('lock')}
              className="p-3 border border-orange-500/30 hover:border-orange-500 hover:bg-orange-500/10 font-mono text-xs text-left text-orange-400 uppercase flex items-center justify-between"
            >
              <span>LOCK SYSTEM</span>
              <span>🔒</span>
            </button>
            <button
              onClick={() => handlePowerAction('sleep')}
              className="p-3 border border-orange-500/30 hover:border-orange-500 hover:bg-orange-500/10 font-mono text-xs text-left text-orange-400 uppercase flex items-center justify-between"
            >
              <span>SUSPEND (SLEEP)</span>
              <span>💤</span>
            </button>
            <button
              onClick={() => handlePowerAction('restart')}
              className="p-3 border border-red-500/30 hover:border-red-500 hover:bg-red-500/10 font-mono text-xs text-left text-red-400 uppercase flex items-center justify-between"
            >
              <span>RESTART COMPUTER</span>
              <span>🔄</span>
            </button>
            <button
              onClick={() => handlePowerAction('shutdown')}
              className="p-3 border border-red-500/30 hover:border-red-500 hover:bg-red-500/10 font-mono text-xs text-left text-red-400 uppercase flex items-center justify-between"
            >
              <span>SHUTDOWN COMPUTER</span>
              <span>🛑</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
