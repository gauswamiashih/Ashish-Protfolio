import { useEffect, useRef } from "react";

export default function CosmicWallpaper({ scrollY = 0 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Twinkling falling stars
    const starCount = Math.min(110, Math.floor((width * height) / 14000));
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.4 + 0.4,
      speedY: Math.random() * 0.35 + 0.12,
      speedX: (Math.random() - 0.5) * 0.08,
      alpha: Math.random() * 0.65 + 0.25,
      twinkleSpeed: Math.random() * 0.02 + 0.008,
      phase: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.78 ? "#fbbf24" : Math.random() > 0.45 ? "#67e8f9" : "#f8fafc",
    }));

    // Occasional diagonal shooting stars / meteors
    const meteors = [];
    const spawnMeteor = () => {
      if (meteors.length >= 2) return;
      meteors.push({
        x: Math.random() * width * 0.85 + width * 0.1,
        y: -20,
        len: Math.random() * 90 + 70,
        speed: Math.random() * 7 + 8,
        angle: Math.PI * 0.28 + (Math.random() - 0.5) * 0.14,
        alpha: 1,
        tint: Math.random() > 0.45 ? "#67e8f9" : "#fbbf24",
      });
    };

    let frame = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      frame++;

      // Draw falling twinkling stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!prefersReduced) {
          s.y += s.speedY;
          s.x += s.speedX;
          s.phase += s.twinkleSpeed;
          if (s.y > height + 4) {
            s.y = -4;
            s.x = Math.random() * width;
          }
          if (s.x < -4) s.x = width + 4;
          if (s.x > width + 4) s.x = -4;
        }
        const twinkle = 0.65 + 0.35 * Math.sin(s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Spawn & draw shooting stars
      if (!prefersReduced) {
        if (frame % 150 === 0 && Math.random() > 0.25) {
          spawnMeteor();
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          const vx = Math.cos(m.angle) * m.speed;
          const vy = Math.sin(m.angle) * m.speed;
          m.x += vx;
          m.y += vy;
          m.alpha -= 0.014;

          const tailX = m.x - Math.cos(m.angle) * m.len;
          const tailY = m.y - Math.sin(m.angle) * m.len;

          const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
          grad.addColorStop(0, m.tint);
          grad.addColorStop(1, "transparent");

          ctx.globalAlpha = Math.max(0, m.alpha);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          // Bright meteor head
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(m.x, m.y, 1.5, 0, Math.PI * 2);
          ctx.fill();

          if (m.alpha <= 0 || m.y > height + 100 || m.x > width + 100) {
            meteors.splice(i, 1);
          }
        }
      }

      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Subtle scroll-driven parallax & angle shift so every section feels distinct
  const shiftY = Math.min(scrollY * 0.035, 110);
  const hueShift = Math.min(Math.round(scrollY * 0.015), 35);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        overflow: "hidden",
        background: "#020408",
      }}
    >
      {/* Living Cosmic Nebula Layer */}
      <div
        className="cosmic-nebula-layer"
        style={{
          position: "absolute",
          inset: "-8%",
          backgroundImage: "url('/cosmic-nebula.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          transform: `translate3d(0, ${-shiftY}px, 0) scale(1.06)`,
          filter: `hue-rotate(${hueShift}deg) brightness(1.22) contrast(1.12) saturate(1.22)`,
        }}
      />

      {/* Crisp Deep Space Vignette (Preserves Nebula Brightness & Text Readability) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(2, 4, 8, 0.32) 0%, rgba(2, 4, 8, 0.58) 70%, rgba(2, 4, 8, 0.78) 100%)",
        }}
      />

      {/* 60fps Falling Stars & Shooting Meteors */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
        }}
      />
    </div>
  );
}
