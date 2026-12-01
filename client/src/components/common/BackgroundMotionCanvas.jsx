// ============================================================
// BACKGROUND CURSOR GRADIENT
// Fixed full-screen overlay (pointer-events-none, z-0)
// Renders a subtle academic-indigo radial gradient following
// the cursor, with zero overlapping background text.
// ============================================================
import { useEffect, useState } from 'react';

const BackgroundMotionCanvas = () => {
  const [pos, setPos] = useState({ x: -9999, y: -9999, active: false });

  useEffect(() => {
    let mouseRaf = null;

    const onMouseMove = (e) => {
      if (mouseRaf) return;
      const { clientX, clientY } = e;
      mouseRaf = window.requestAnimationFrame(() => {
        setPos({ x: clientX, y: clientY, active: true });
        mouseRaf = null;
      });
    };

    const onMouseLeave = () => {
      setPos((prev) => ({ ...prev, active: false }));
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      if (mouseRaf) window.cancelAnimationFrame(mouseRaf);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0 transition-opacity duration-300"
      style={{
        opacity: pos.active ? 1 : 0,
        background: `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, rgba(67, 56, 202, 0.085), rgba(67, 56, 202, 0.03) 45%, transparent 72%)`,
      }}
      aria-hidden="true"
    />
  );
};

export default BackgroundMotionCanvas;
