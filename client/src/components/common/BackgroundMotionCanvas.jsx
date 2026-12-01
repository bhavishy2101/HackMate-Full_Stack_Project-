// ============================================================
// BACKGROUND MOTION CANVAS
// Fixed full-screen canvas (pointer-events-none, z-0)
// - 24 floating monospace developer tokens (+, □, ◇, 01, {})
// - Pointer repulsion: nodes within 170px gently push away
// - Proximity illumination: orange glow on nodes near cursor
// - Tether lines: thin line from illuminated nodes to cursor
// - Connecting lines: subtle #3F3F46 between nearby nodes
// ============================================================
import { useEffect, useRef } from 'react';

const TOKENS = ['+', '□', '◇', '01', '{', '}', '//', '=>', '[]', '&&', '00', '**'];

const BackgroundMotionCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animId;
    let mouse = { x: -9999, y: -9999 };

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Build nodes
    const nodes = Array.from({ length: 24 }, () => ({
      x:  Math.random() * window.innerWidth,
      y:  Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      token: TOKENS[Math.floor(Math.random() * TOKENS.length)],
      size: 9 + Math.random() * 4,
      alpha: 0.08 + Math.random() * 0.12,
    }));

    const onMouseMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onMouseLeave = () => { mouse.x = -9999; mouse.y = -9999; };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseleave', onMouseLeave);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      nodes.forEach((n, i) => {
        // Repulsion from cursor
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const repelRadius = 170;

        if (dist < repelRadius && dist > 0) {
          const force = (repelRadius - dist) / repelRadius;
          n.vx += (dx / dist) * force * 0.6;
          n.vy += (dy / dist) * force * 0.6;
        }

        // Dampen velocity
        n.vx *= 0.97;
        n.vy *= 0.97;
        n.x  += n.vx;
        n.y  += n.vy;

        // Wrap at edges
        if (n.x < -20)  n.x = canvas.width + 20;
        if (n.x > canvas.width  + 20) n.x = -20;
        if (n.y < -20)  n.y = canvas.height + 20;
        if (n.y > canvas.height + 20) n.y = -20;

        // Proximity to cursor → bright blue illumination
        const nearCursor = dist < 170;
        const glow  = nearCursor ? Math.max(0, (170 - dist) / 170) : 0;
        const alpha = nearCursor
          ? 0.45 + glow * 0.45
          : n.alpha * 1.15;
        const color = nearCursor
          ? `rgba(37, 99, 235, ${alpha})`
          : `rgba(100, 116, 139, ${alpha})`;

        // Draw token text
        ctx.font = `${n.size}px 'JetBrains Mono', monospace`;
        ctx.fillStyle = color;
        ctx.fillText(n.token, n.x, n.y);

        // Tether line to cursor if close
        if (nearCursor && dist < 130) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(37, 99, 235, ${glow * 0.25})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Connect nearby nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const m  = nodes[j];
          const ex = n.x - m.x;
          const ey = n.y - m.y;
          const ed = Math.sqrt(ex * ex + ey * ey);
          if (ed < 135) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(191, 219, 254, ${(135 - ed) / 135 * 0.7})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      });

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  );
};

export default BackgroundMotionCanvas;
