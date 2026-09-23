import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const circle = circleRef.current;
    const label = labelRef.current;
    if (!dot || !circle || !label) return;

    const pos = { x: -100, y: -100 };
    const vel = { x: -100, y: -100 };

    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      gsap.to(dot, {
        x: pos.x, y: pos.y, duration: 0.1, ease: 'power2.out',
      });
    };

    const tick = () => {
      vel.x += (pos.x - vel.x) * 0.12;
      vel.y += (pos.y - vel.y) * 0.12;
      gsap.set(circle, { x: vel.x, y: vel.y });
    };

    // On interactive elements the ring grows. If the element declares a
    // data-cursor label ("VIEW", "READ", …) we swap the ring for a hard lime
    // block naming the interaction — a second brutalist signature moment.
    const onEnterLink = (e: Event) => {
      const text = (e.currentTarget as HTMLElement).getAttribute('data-cursor');
      if (text) {
        label.textContent = text;
        label.classList.add('is-active');
        gsap.to(circle, {
          scale: 0, opacity: 0, duration: 0.3, ease: 'power2.out',
        });
        gsap.to(dot, { scale: 0, duration: 0.3, ease: 'power2.out' });
      } else {
        gsap.to(dot, { scale: 0.5, duration: 0.3, ease: 'power2.out' });
        gsap.to(circle, {
          scale: 1.8, opacity: 0.4, duration: 0.4, ease: 'power2.out',
        });
      }
    };

    const onLeaveLink = () => {
      label.classList.remove('is-active');
      gsap.to(dot, { scale: 1, duration: 0.3, ease: 'power2.out' });
      gsap.to(circle, {
        scale: 1, opacity: 1, duration: 0.4, ease: 'power2.out',
      });
    };

    gsap.ticker.add(tick);
    window.addEventListener('mousemove', onMove);

    const selector = 'a, button, [data-magnetic], [data-cursor]';
    const bind = (el: Element) => {
      el.removeEventListener('mouseenter', onEnterLink);
      el.removeEventListener('mouseleave', onLeaveLink);
      el.addEventListener('mouseenter', onEnterLink);
      el.addEventListener('mouseleave', onLeaveLink);
    };
    document.querySelectorAll(selector).forEach(bind);

    // Re-attach on DOM changes (for dynamically rendered content)
    const observer = new MutationObserver(() => {
      document.querySelectorAll(selector).forEach(bind);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('mousemove', onMove);
      document.querySelectorAll(selector).forEach((el) => {
        el.removeEventListener('mouseenter', onEnterLink);
        el.removeEventListener('mouseleave', onLeaveLink);
      });
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className="custom-cursor-dot fixed top-0 left-0 pointer-events-none z-[9999] mix-blend-difference"
        style={{
          width: 8, height: 8, marginLeft: -4, marginTop: -4, borderRadius: '50%', background: '#fff',
        }}
      />
      <div
        ref={circleRef}
        className="custom-cursor-circle fixed top-0 left-0 pointer-events-none z-[9998] flex items-center justify-center"
        style={{
          width: 36, height: 36, marginLeft: -18, marginTop: -18,
        }}
      >
        <span
          className="absolute inset-0 rounded-full mix-blend-difference"
          style={{ border: '1px solid rgba(255,255,255,0.6)' }}
        />
        <div ref={labelRef} className="cursor-label" />
      </div>
    </>
  );
}
