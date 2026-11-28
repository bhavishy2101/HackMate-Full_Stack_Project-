// ============================================================
// CUSTOM CURSOR COMPONENT
// Desktop pointer devices only (CSS media: pointer:fine)
// - Inner dot (#custom-cursor-dot): 8px orange circle locked to clientX/Y
// - Outer spring ring: 34px rounded square trailing with lerp damping
// - Click feedback: scale 0.86 on mousedown
// - Consistent appearance across the entire site (no label morphing)
// ============================================================
import { useEffect } from 'react';

const CustomCursor = () => {
  useEffect(() => {
    // Only activate on fine pointer (desktop mouse)
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const dot = document.getElementById('custom-cursor-dot');
    const ring = document.getElementById('custom-cursor-ring');
    if (!dot || !ring) return;

    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    let rafId;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      dot.style.left = `${mouseX}px`;
      dot.style.top  = `${mouseY}px`;
    };

    const onMouseDown = () => document.body.classList.add('cursor-click');
    const onMouseUp   = () => document.body.classList.remove('cursor-click');
    const onMouseLeave = () => {
      dot.style.opacity  = '0';
      ring.style.opacity = '0';
    };
    const onMouseEnter = () => {
      dot.style.opacity  = '1';
      ring.style.opacity = '1';
    };

    const lerp = (a, b, t) => a + (b - a) * t;
    const tick = () => {
      ringX = lerp(ringX, mouseX, 0.18);
      ringY = lerp(ringY, mouseY, 0.18);
      ring.style.left = `${ringX}px`;
      ring.style.top  = `${ringY}px`;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mouseup',   onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mouseup',   onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      document.body.classList.remove('cursor-click');
    };
  }, []);

  return (
    <>
      <div id="custom-cursor-dot" className="hidden md:block" />
      <div id="custom-cursor-ring" className="hidden md:flex" />
    </>
  );
};

export default CustomCursor;
