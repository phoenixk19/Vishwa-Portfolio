import { useEffect, useRef, useState } from 'react';

export default function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (window.innerWidth < 800 || matchMedia('(pointer: coarse)').matches) {
      setIsMobile(true);
      return;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    };

    let animationFrameId;
    const animateCursor = () => {
      ringX += (mouseX - ringX) * 0.13;
      ringY += (mouseY - ringY) * 0.13;
      ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      animationFrameId = requestAnimationFrame(animateCursor);
    };

    window.addEventListener('mousemove', onMouseMove);
    animateCursor();

    const addHover = () => ring.classList.add('w-[54px]', 'h-[54px]', 'border-accent2');
    const removeHover = () => ring.classList.remove('w-[54px]', 'h-[54px]', 'border-accent2');

    const attachHoverEvents = () => {
      document.querySelectorAll('a, button, input, textarea, [tabindex]').forEach(el => {
        el.addEventListener('mouseenter', addHover);
        el.addEventListener('mouseleave', removeHover);
      });
    };

    attachHoverEvents();

    const observer = new MutationObserver(() => attachHoverEvents());
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      document.querySelectorAll('a, button, input, textarea, [tabindex]').forEach(el => {
        el.removeEventListener('mouseenter', addHover);
        el.removeEventListener('mouseleave', removeHover);
      });
    };
  }, []);

  if (isMobile) return null;

  return (
    <>
      <div ref={dotRef} className="fixed top-0 left-0 z-[4000] pointer-events-none rounded-full mix-blend-screen w-[6px] h-[6px] bg-accent shadow-[0_0_10px_var(--accent)]" aria-hidden="true" />
      <div ref={ringRef} className="fixed top-0 left-0 z-[4000] pointer-events-none rounded-full mix-blend-screen w-[34px] h-[34px] border border-accent/70 transition-all duration-200" aria-hidden="true" />
    </>
  );
}
