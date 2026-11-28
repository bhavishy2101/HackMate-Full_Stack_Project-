// ============================================================
// useCardMotion HOOK
// Global delegated mousemove listener that:
// - Updates --mouse-x / --mouse-y CSS vars on .pro-card elements
// - Applies 3D tilt to .tilt-card elements (±2.5deg max)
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

      // --- Tilt on .tilt-card ---
      document.querySelectorAll('.tilt-card').forEach((card) => {
        const rect   = card.getBoundingClientRect();
        const cx     = rect.left + rect.width  / 2;
        const cy     = rect.top  + rect.height / 2;
        const dx     = e.clientX - cx;
        const dy     = e.clientY - cy;
        // Check if cursor is within a reasonable zone of the card
        const zone   = Math.max(rect.width, rect.height) * 1.2;
        if (Math.abs(dx) < zone && Math.abs(dy) < zone) {
          const rotX = (dy / (rect.height / 2)) * -2.5;
          const rotY = (dx / (rect.width  / 2)) *  2.5;
          card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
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
        const reach = 90;
        if (dist < reach) {
          const factor = 0.18;
          btn.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
        } else {
          btn.style.transform = '';
        }
      });
    };

    const resetOnLeave = () => {
      document.querySelectorAll('.tilt-card').forEach((card) => {
        card.style.transform = '';
      });
      document.querySelectorAll('.magnetic-btn').forEach((btn) => {
        btn.style.transform = '';
      });
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', resetOnLeave);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', resetOnLeave);
    };
  }, []);
};

export default useCardMotion;
