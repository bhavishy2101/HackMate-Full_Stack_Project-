// ============================================================
// CUSTOM CURSOR COMPONENT
// Desktop pointer devices only (CSS media: pointer:fine)
// - Inner dot (#custom-cursor-dot): 8px orange circle locked to clientX/Y
// - Outer spring ring: 34px rounded square trailing with lerp damping
// - Contextual morphing: expands to frosted pill on [data-cursor] elements
// - Click feedback: scale 0.86 on mousedown
// ============================================================
import { useEffect } from 'react';

const CustomCursor = () => {
  useEffect(() => {
    // Only activate on fine pointer (desktop mouse)
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const dot = document.getElementById('custom-cursor-dot');
    const ring = document.getElementById('custom-cursor-ring');
    const label = document.getElementById('custom-cursor-label');
    if (!dot || !ring || !label) return;

    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    let rafId;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Dot locks directly to cursor
      dot.style.left = `${mouseX}px`;
      dot.style.top  = `${mouseY}px`;

      // Detect interactive element under cursor
      const target = e.target;
      const cursorEl = target.closest('[data-cursor], button, a, select, input[type="range"]');
      if (cursorEl) {
        const cursorLabel = cursorEl.dataset?.cursor || '';
        label.textContent = cursorLabel;
        document.body.classList.add('cursor-hover');
      } else {
        document.body.classList.remove('cursor-hover');
        label.textContent = '';
      }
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

    // Lerp ring toward cursor position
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
      document.body.classList.remove('cursor-hover', 'cursor-click');
    };
  }, []);

  return (
    <>
      <div id="custom-cursor-dot" className="hidden md:block" />
      <div id="custom-cursor-ring" className="hidden md:flex">
        <span id="custom-cursor-label" />
      </div>
    </>
  );
};

export default CustomCursor;
