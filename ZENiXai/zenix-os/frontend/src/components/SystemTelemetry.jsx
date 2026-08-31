import React from 'react';
import { Cpu, HardDrive, Battery, Network, Laptop, Globe } from 'lucide-react';

export default function SystemTelemetry({ stats }) {
  if (!stats) return (
    <div className="glass-panel p-6 flex flex-col items-center justify-center h-full text-jarvis-cyan/50 text-sm">
      <div className="animate-pulse">Retrieving telemetry...</div>
    </div>
  );

  return (
    <div className="glass-panel p-6 flex flex-col gap-4 h-full relative overflow-hidden">
      <h2 className="border-b border-jarvis-cyan/30 pb-2 tracking-widest text-sm flex items-center gap-2">
        <Cpu size={16} /> SYSTEM TELEMETRY
      </h2>

      {/* CPU */}
      <div>
        <div className="flex justify-between text-xs mb-1 font-mono">
          <span className="flex items-center gap-1"><Cpu size={12}/> CPU LOAD</span>
          <span>{stats.cpu_percent}%</span>
        </div>
        <div className="w-full bg-jarvis-cyan/10 h-2 rounded overflow-hidden">
          <div 
            className="bg-jarvis-cyan h-full transition-all duration-500 ease-out" 
            style={{ width: `${stats.cpu_percent}%` }}
          />
        </div>
      </div>

      {/* Memory */}
      <div>
        <div className="flex justify-between text-xs mb-1 font-mono">
          <span className="flex items-center gap-1"><Laptop size={12}/> MEMORY (RAM)</span>
          <span>{stats.memory.used} / {stats.memory.total} GB ({stats.memory.percent}%)</span>
        </div>
        <div className="w-full bg-jarvis-cyan/10 h-2 rounded overflow-hidden">
          <div 
            className="bg-jarvis-cyan h-full transition-all duration-500 ease-out" 
            style={{ width: `${stats.memory.percent}%` }}
          />
        </div>
      </div>

      {/* Disk */}
      <div>
        <div className="flex justify-between text-xs mb-1 font-mono">
          <span className="flex items-center gap-1"><HardDrive size={12}/> STORAGE</span>
          <span>{stats.disk.used} / {stats.disk.total} GB ({stats.disk.percent}%)</span>
        </div>
        <div className="w-full bg-jarvis-cyan/10 h-2 rounded overflow-hidden">
          <div 
            className="bg-jarvis-cyan h-full transition-all duration-500 ease-out" 
            style={{ width: `${stats.disk.percent}%` }}
          />
        </div>
      </div>

      {/* Network details */}
      <div className="grid grid-cols-2 gap-3 mt-2 border-t border-jarvis-cyan/10 pt-4 text-[11px] font-mono">
        <div className="flex flex-col gap-0.5">
          <span className="text-jarvis-cyan/60 flex items-center gap-1"><Network size={11}/> LOCAL IP</span>
          <span className="text-white">{stats.local_ip}</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-jarvis-cyan/60 flex items-center gap-1"><Laptop size={11}/> HOSTNAME</span>
          <span className="text-white truncate max-w-[120px]" title={stats.hostname}>{stats.hostname}</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-jarvis-cyan/60 flex items-center gap-1"><Globe size={11}/> INTERNET LINK</span>
          <span className={stats.internet_connected ? "text-green-400 font-bold" : "text-jarvis-red font-bold"}>
            {stats.internet_connected ? "CONNECTED" : "OFFLINE"}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-jarvis-cyan/60 flex items-center gap-1"><Battery size={11}/> POWER SOURCE</span>
          <span className="text-white flex items-center gap-0.5">
            {stats.battery_percent}% {stats.battery_plugged && "⚡"}
          </span>
        </div>
      </div>
    </div>
  );
}
