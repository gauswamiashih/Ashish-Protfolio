import React from 'react';
import { motion } from 'framer-motion';

export default function ArcReactor({ isListening }) {
  const colorClass = isListening ? 'border-jarvis-red shadow-jarvis-red' : 'border-jarvis-cyan shadow-jarvis-cyan';
  const glowClass = isListening ? 'shadow-[0_0_50px_rgba(255,42,42,0.8)]' : 'shadow-[0_0_50px_rgba(0,245,255,0.8)]';

  return (
    <div className="relative flex items-center justify-center w-80 h-80">
      {/* Outer Ring */}
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
        className={`absolute w-full h-full rounded-full border-t-4 border-b-4 ${isListening ? 'border-jarvis-red' : 'border-jarvis-cyan'} opacity-80`}
      />
      
      {/* Dashed Middle Ring */}
      <motion.div 
        animate={{ rotate: -360 }}
        transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
        className={`absolute w-72 h-72 rounded-full border-l-4 border-r-4 border-dashed ${isListening ? 'border-jarvis-red' : 'border-jarvis-cyan'} opacity-60`}
      />

      {/* Dotted Inner Ring */}
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
        className={`absolute w-60 h-60 rounded-full border-4 border-dotted ${isListening ? 'border-jarvis-red' : 'border-jarvis-cyan'} opacity-40`}
      />

      {/* Core Glowing Orb */}
      <motion.div 
        animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.7, 1, 0.7] }}
        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        className={`w-32 h-32 rounded-full ${isListening ? 'bg-jarvis-red' : 'bg-jarvis-cyan'} ${glowClass}`}
        style={{ background: `radial-gradient(circle, ${isListening ? '#ff2a2a' : '#00f5ff'} 0%, transparent 80%)` }}
      />
    </div>
  );
}
