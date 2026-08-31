import React from 'react';
import { History, Activity } from 'lucide-react';

export default function ExecutionHistory({ logs }) {
  return (
    <div className="glass-panel p-6 flex flex-col gap-4 h-full relative overflow-hidden">
      <h2 className="border-b border-jarvis-cyan/30 pb-2 tracking-widest text-sm flex items-center gap-2">
        <History size={16} /> EXECUTION HISTORY
      </h2>

      <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-xs font-mono text-jarvis-cyan/40">
            Awaiting first directive...
          </div>
        ) : (
          logs.map((log, idx) => (
            <div 
              key={idx} 
              className={`p-3 border flex flex-col gap-1 transition-all duration-300 ${
                log.status === 'success' 
                  ? 'border-jarvis-cyan/20 bg-jarvis-cyan/5' 
                  : 'border-jarvis-red/20 bg-jarvis-red/5'
              }`}
            >
              <div className="flex justify-between items-center text-xs">
                <span className={`font-mono px-1.5 py-0.5 font-bold ${
                  log.status === 'success' ? 'bg-jarvis-cyan/20 text-jarvis-cyan' : 'bg-jarvis-red/20 text-jarvis-red'
                }`}>
                  {log.action}
                </span>
                <span className="text-[10px] text-jarvis-cyan/50 font-mono">
                  {log.execution_time_ms ? `${log.execution_time_ms}ms` : 'Pending'}
                </span>
              </div>
              <p className="text-xs text-white font-mono mt-1 break-words">
                {log.message}
              </p>
              {log.error && (
                <p className="text-[10px] text-jarvis-red font-mono mt-0.5 break-all">
                  Err: {log.error}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
