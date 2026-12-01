// ============================================================
// BACKGROUND SCROLL TYPOGRAPHY
// Replaces floating overlapping tokens with a clean,
// scroll-driven kinetic background layer in Talina font
// ("SEARCH AND FIND OPPORTUNITIES") in bright blue.
// ============================================================
import { useEffect, useState } from 'react';

const BackgroundMotionCanvas = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY || 0);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Slide smoothly in from the right as the user scrolls down
  const primaryOffset = Math.max(-180, 120 - scrollY * 0.35);
  const secondaryOffset = Math.min(180, -140 + scrollY * 0.28);

  return (
    <div
      className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0 flex flex-col justify-between py-24"
      aria-hidden="true"
    >
      {/* Subtle scroll-driven Talina band that slides in calmly on scroll */}
      <div
        className="whitespace-nowrap font-talina font-extrabold uppercase tracking-tight text-[#1638FF]/[0.038] text-[clamp(3.2rem,9vw,8.5rem)] leading-none transition-transform duration-150 ease-out will-change-transform"
        style={{ transform: `translate3d(${primaryOffset}px, 0, 0)` }}
      >
        SEARCH AND FIND OPPORTUNITIES &nbsp;·&nbsp; SEARCH AND FIND OPPORTUNITIES
      </div>

      {/* Lower counter-sliding Talina band */}
      <div
        className="whitespace-nowrap font-talina font-extrabold uppercase tracking-tight text-[#1638FF]/[0.03] text-[clamp(2.8rem,8vw,7.5rem)] leading-none transition-transform duration-150 ease-out will-change-transform"
        style={{ transform: `translate3d(${secondaryOffset}px, 0, 0)` }}
      >
        SEARCH AND FIND OPPORTUNITIES &nbsp;·&nbsp; HACKMATE
      </div>
    </div>
  );
};

export default BackgroundMotionCanvas;
