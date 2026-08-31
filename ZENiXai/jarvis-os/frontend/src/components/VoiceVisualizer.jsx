import React, { useEffect, useRef } from 'react';

export default function VoiceVisualizer({ isListening }) {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationId;
    let time = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      
      const segments = 100;
      const sliceWidth = canvas.width / segments;
      let x = 0;

      for (let i = 0; i <= segments; i++) {
        // Create a sine wave effect that becomes wilder when listening
        const amplitude = isListening ? (Math.sin(time * 5 + i) * 30 + Math.random() * 20) : (Math.sin(time + i * 0.1) * 5);
        const y = canvas.height / 2 + amplitude;
        
        ctx.lineTo(x, y);
        x += sliceWidth;
      }
      
      ctx.strokeStyle = isListening ? '#ff2a2a' : '#00f5ff';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 10;
      ctx.shadowColor = isListening ? '#ff2a2a' : '#00f5ff';
      ctx.stroke();

      time += 0.05;
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, [isListening]);

  return (
    <canvas 
      ref={canvasRef} 
      width={400} 
      height={100} 
      className="bg-jarvis-dark/50 border border-jarvis-cyan/30 rounded-lg w-full mt-8"
    />
  );
}
