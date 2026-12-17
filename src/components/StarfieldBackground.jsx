import { useEffect, useRef } from "react";

export default function StarfieldBackground({ theme = "dark" }) {
  const canvasRef = useRef(null);
  const isLight = theme === "light";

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

    const starCount = Math.min(160, Math.floor((width * height) / 9500));
    const stars = Array.from({ length: starCount }, (_, idx) => {
      const layer = idx % 3; // 0: distant, 1: mid, 2: close glowing star
      const colorRoll = Math.random();
      const rgb = isLight
        ? colorRoll > 0.72
          ? "2, 132, 199" // subtle sky blue on white
          : "113, 113, 122" // subtle slate on white
        : colorRoll > 0.84
          ? "56, 189, 248" // subtle cool accent starlight
          : colorRoll > 0.55
            ? "226, 232, 240" // silver-white
            : "255, 255, 255"; // pure white

      return {
        layer,
        x: Math.random() * width,
        y: Math.random() * height,
        r:
          layer === 0
            ? Math.random() * 0.65 + 0.35
            : layer === 1
              ? Math.random() * 0.95 + 0.55
              : Math.random() * 1.35 + 0.85,
        speedY: layer === 0 ? 0.14 : layer === 1 ? 0.32 : 0.58,
        speedX: (Math.random() - 0.5) * 0.06,
        baseAlpha: isLight
          ? layer === 0
            ? 0.14
            : layer === 1
              ? 0.24
              : 0.34
          : layer === 0
            ? 0.42
            : layer === 1
              ? 0.72
              : 0.95,
        twinkleSpeed: Math.random() * 0.022 + 0.008,
        phase: Math.random() * Math.PI * 2,
        rgb,
      };
    });

    const shootingStars = [];
    const spawnShootingStar = () => {
      if (shootingStars.length >= 2) return;
      shootingStars.push({
        x: Math.random() * width * 0.85 + width * 0.05,
        y: -20,
        len: Math.random() * 95 + 75,
        speed: Math.random() * 7 + 9,
        angle: Math.PI * 0.3 + (Math.random() - 0.5) * 0.14,
        alpha: isLight ? 0.45 : 0.95,
      });
    };

    if (!prefersReduced) {
      spawnShootingStar();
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

          if (s.y > height + 8) {
            s.y = -8;
            s.x = Math.random() * width;
          }
          if (s.x < -8) s.x = width + 8;
          if (s.x > width + 8) s.x = -8;
        }

        const twinkle = 0.58 + 0.42 * Math.sin(s.phase);
        const alpha = s.baseAlpha * twinkle;

        if (s.layer >= 1) {
          const glowRadius = s.layer === 2 ? s.r * 5.5 : s.r * 3.2;
          const halo = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowRadius);
          halo.addColorStop(0, `rgba(${s.rgb}, ${alpha * 0.75})`);
          halo.addColorStop(0.35, `rgba(${s.rgb}, ${alpha * 0.24})`);
          halo.addColorStop(1, `rgba(${s.rgb}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(s.x, s.y, glowRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${s.rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        if (frame % 130 === 0 && Math.random() > 0.25) {
          spawnShootingStar();
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const m = shootingStars[i];
          m.x += Math.cos(m.angle) * m.speed;
          m.y += Math.sin(m.angle) * m.speed;
          m.alpha -= 0.014;

          const tailX = m.x - Math.cos(m.angle) * m.len;
          const tailY = m.y - Math.sin(m.angle) * m.len;

          const headColor = isLight
            ? `rgba(2, 132, 199, ${Math.max(0, m.alpha)})`
            : `rgba(255, 255, 255, ${Math.max(0, m.alpha)})`;
          const midColor = isLight
            ? `rgba(2, 132, 199, ${Math.max(0, m.alpha * 0.35)})`
            : `rgba(56, 189, 248, ${Math.max(0, m.alpha * 0.55)})`;

          const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
          grad.addColorStop(0, headColor);
          grad.addColorStop(0.3, midColor);
          grad.addColorStop(1, "rgba(56, 189, 248, 0)");

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = headColor;
          ctx.beginPath();
          ctx.arc(m.x, m.y, 1.5, 0, Math.PI * 2);
          ctx.fill();

          if (m.alpha <= 0 || m.y > height + 100 || m.x > width + 100) {
            shootingStars.splice(i, 1);
          }
        }

        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [isLight]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        background: isLight
          ? "radial-gradient(ellipse 80% 60% at 50% 0%, #ffffff 0%, #fafafa 60%, #f4f4f5 100%)"
          : "radial-gradient(ellipse 80% 60% at 50% 0%, #0b0e14 0%, #050507 55%, #020203 100%)",
        transition: "background 0.25s ease",
      }}
    >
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
