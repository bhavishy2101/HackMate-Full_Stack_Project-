// ============================================================
// useCardMotion HOOK
// Global delegated mousemove listener that:
// - Updates --mouse-x / --mouse-y CSS vars on .pro-card elements
// - Applies 3D tilt to .tilt-card elements (±2.5deg max) only when cursor is on/near the card,
//   and smoothly resets to natural flat state when cursor moves away
// - Applies subtle magnetic pull (0.18 factor) to .magnetic-btn CTAs
// Mount in layout components to activate site-wide.
// ============================================================
import { useEffect } from 'react';

const useCardMotion = () => {
  useEffect(() => {
    const handleMouseMove = (e) => {
      // --- Pro-card cursor spotlight (--mouse-x / --mouse-y) ---
      document.querySelectorAll('.pro-card').forEach((card) => {
        const rect   = card.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${mouseX}px`);
        card.style.setProperty('--mouse-y', `${mouseY}px`);
      });

      // --- Tilt on .tilt-card (only when cursor is on or very close to the card) ---
      document.querySelectorAll('.tilt-card').forEach((card) => {
        const rect = card.getBoundingClientRect();
        const pad  = 12; // tight 12px proximity buffer around the card edges
        const isNear =
          e.clientX >= rect.left   - pad &&
          e.clientX <= rect.right  + pad &&
          e.clientY >= rect.top    - pad &&
          e.clientY <= rect.bottom + pad;

        if (isNear && rect.width > 0 && rect.height > 0) {
          const cx = rect.left + rect.width  / 2;
          const cy = rect.top  + rect.height / 2;
          const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (rect.width  / 2)));
          const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (rect.height / 2)));
          const rotX = ny * -2.5;
          const rotY = nx *  2.5;
          card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        } else if (card.style.transform) {
          card.style.transform = '';
        }
      });

      // --- Magnetic pull on .magnetic-btn ---
      document.querySelectorAll('.magnetic-btn').forEach((btn) => {
        const rect  = btn.getBoundingClientRect();
        const cx    = rect.left + rect.width  / 2;
        const cy    = rect.top  + rect.height / 2;
        const dx    = e.clientX - cx;
        const dy    = e.clientY - cy;
        const dist  = Math.sqrt(dx * dx + dy * dy);
        const reach = 75;
        if (dist < reach) {
          const factor = 0.18;
          btn.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
        } else if (btn.style.transform) {
          btn.style.transform = '';
        }
      });
    };

    const resetAll = () => {
      document.querySelectorAll('.tilt-card').forEach((card) => {
        card.style.transform = '';
      });
      document.querySelectorAll('.magnetic-btn').forEach((btn) => {
        btn.style.transform = '';
      });
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', resetAll);
    window.addEventListener('blur', resetAll);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', resetAll);
      window.removeEventListener('blur', resetAll);
    };
  }, []);
};

export default useCardMotion;
