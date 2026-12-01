// ============================================================
// BACKGROUND SCROLL TYPOGRAPHY & CURSOR GRADIENT
// Fixed full-screen overlay (pointer-events-none, z-0)
// - Scroll-driven "HACKATHON · HACKATHON" text in Talina font
// - Subtle academic-indigo radial gradient following the cursor
// - Zero small floating tokens
// ============================================================
import { useEffect, useState } from 'react';

const BackgroundMotionCanvas = () => {
  const [pos, setPos] = useState({ x: -9999, y: -9999, active: false });
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let mouseRaf = null;
    let scrollRaf = null;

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

    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = window.requestAnimationFrame(() => {
        setScrollY(window.scrollY || 0);
        scrollRaf = null;
      });
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (mouseRaf) window.cancelAnimationFrame(mouseRaf);
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const primaryOffset = Math.max(-220, 110 - scrollY * 0.35);
  const secondaryOffset = Math.min(220, -130 + scrollY * 0.28);

  return (
    <div
      className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Cursor-following subtle indigo gradient */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, rgba(67, 56, 202, 0.085), rgba(67, 56, 202, 0.03) 45%, transparent 72%)`,
        }}
      />

      {/* Scroll-driven HACKATHON typography */}
      <div className="h-full flex flex-col justify-between py-24">
        <div
          className="whitespace-nowrap font-talina font-extrabold uppercase tracking-tight text-indigo-900/[0.11] text-[clamp(3.5rem,9.5vw,9rem)] leading-none transition-transform duration-150 ease-out will-change-transform"
          style={{ transform: `translate3d(${primaryOffset}px, 0, 0)` }}
        >
          HACKATHON &nbsp;·&nbsp; HACKATHON &nbsp;·&nbsp; HACKATHON
        </div>

        <div
          className="whitespace-nowrap font-talina font-extrabold uppercase tracking-tight text-indigo-900/[0.085] text-[clamp(3rem,8.5vw,8rem)] leading-none transition-transform duration-150 ease-out will-change-transform"
          style={{ transform: `translate3d(${secondaryOffset}px, 0, 0)` }}
        >
          HACKATHON &nbsp;·&nbsp; BUILD &nbsp;·&nbsp; HACKATHON
        </div>
      </div>
    </div>
  );
};

export default BackgroundMotionCanvas;
