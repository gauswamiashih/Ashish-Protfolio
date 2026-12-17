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
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // 3-layer depth starfield (far, mid, near glowing stars)
    const totalStars = Math.min(180, Math.floor((width * height) / 8500));
    const stars = Array.from({ length: totalStars }, (_, idx) => {
      const layer = idx % 3; // 0: far, 1: mid, 2: near
      return {
        layer,
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 0 ? Math.random() * 0.7 + 0.35 : layer === 1 ? Math.random() * 1.1 + 0.6 : Math.random() * 1.5 + 0.9,
        speedY: layer === 0 ? 0.12 : layer === 1 ? 0.28 : 0.52,
        speedX: (Math.random() - 0.5) * 0.08,
        alpha: layer === 0 ? 0.45 : layer === 1 ? 0.75 : 0.95,
        twinkleSpeed: Math.random() * 0.025 + 0.01,
        phase: Math.random() * Math.PI * 2,
        tint: Math.random() > 0.76 ? "#fbbf24" : Math.random() > 0.4 ? "#67e8f9" : "#ffffff",
      };
    });

    // Crisp shooting stars / meteors
    const meteors = [];
    const spawnMeteor = () => {
      if (meteors.length >= 3) return;
      meteors.push({
        x: Math.random() * width * 0.9 + width * 0.05,
        y: -20,
        len: Math.random() * 110 + 90,
        speed: Math.random() * 8 + 10,
        angle: Math.PI * 0.27 + (Math.random() - 0.5) * 0.16,
        alpha: 1,
        tint: Math.random() > 0.4 ? "#67e8f9" : "#fbbf24",
      });
    };

    // Spawn one right away on load so user sees live motion immediately
    if (!prefersReduced) {
      spawnMeteor();
    }

    let frame = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      frame++;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!prefersReduced) {
          s.y += s.speedY;
          s.x += s.speedX;
          s.phase += s.twinkleSpeed;
          if (s.y > height + 6) {
            s.y = -6;
            s.x = Math.random() * width;
          }
          if (s.x < -6) s.x = width + 6;
          if (s.x > width + 6) s.x = -6;
        }
        const twinkle = 0.6 + 0.4 * Math.sin(s.phase);
        const a = s.alpha * twinkle;

        // Soft halo on near bright stars
        if (s.layer === 2) {
          ctx.globalAlpha = a * 0.28;
          ctx.fillStyle = s.tint;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = a;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        if (frame % 95 === 0 && Math.random() > 0.15) {
          spawnMeteor();
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.x += Math.cos(m.angle) * m.speed;
          m.y += Math.sin(m.angle) * m.speed;
          m.alpha -= 0.012;

          const tailX = m.x - Math.cos(m.angle) * m.len;
          const tailY = m.y - Math.sin(m.angle) * m.len;

          const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.25, m.tint);
          grad.addColorStop(1, "transparent");

          ctx.globalAlpha = Math.max(0, m.alpha);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
          ctx.fill();

          if (m.alpha <= 0 || m.y > height + 120 || m.x > width + 120) {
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
      window.removeEventListener("resize", resize);
    };
  }, []);

  const shiftY = Math.min(scrollY * 0.04, 120);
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
      {/* Scroll Parallax Wrapper (separated from CSS drift animation so both run smoothly!) */}
      <div
        style={{
          position: "absolute",
          inset: "-10%",
          transform: `translate3d(0, ${-shiftY}px, 0)`,
          transition: "transform 0.15s ease-out",
          willChange: "transform",
        }}
      >
        <div
          className="cosmic-nebula-layer"
          style={{
            width: "100%",
            height: "100%",
            backgroundImage: "url('/cosmic-nebula.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: `hue-rotate(${hueShift}deg) brightness(1.2) contrast(1.14) saturate(1.24)`,
          }}
        />
      </div>

      {/* Balanced Deep Space Vignette (Crisp Nebula + Readable Text) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(2, 4, 8, 0.25) 0%, rgba(2, 4, 8, 0.52) 70%, rgba(2, 4, 8, 0.76) 100%)",
        }}
      />

      {/* HiDPI 60fps 3-Layer Falling Stars & Shooting Meteors */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          display: "block",
        }}
      />
    </div>
  );
}
