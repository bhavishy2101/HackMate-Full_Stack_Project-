// ============================================================
// USE SCROLL REVEAL HOOK
// Adds 'is-visible' class to elements with '.scroll-reveal'
// when they enter the viewport while scrolling.
// ============================================================
import { useEffect } from 'react';

const useScrollReveal = (deps = []) => {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('.scroll-reveal'));
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};

export default useScrollReveal;
