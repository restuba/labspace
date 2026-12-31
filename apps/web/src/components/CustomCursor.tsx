import { useEffect, useRef } from 'react';
import gsap from 'gsap';

// `a[href]`, not `a`: an anchor without href is not a link (e.g. a project
// card with nothing to open), so it gets no hover state.
const INTERACTIVE = 'a[href], button, [data-magnetic], [data-cursor]';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const circle = circleRef.current;
    if (!dot || !circle) return undefined;

    const pos = { x: -100, y: -100 };
    const vel = { x: -100, y: -100 };

    // Hover state resolved from the element under the pointer (elementFromPoint
    // + closest) rather than per-element enter/leave pairs, which race and drop
    // state when moving between or across nested interactive elements.
    let hoveredEl: Element | null = null;

    const setDefault = () => {
      gsap.to(dot, { scale: 1, duration: 0.3, ease: 'power2.out' });
      gsap.to(circle, {
        scale: 1, opacity: 1, duration: 0.4, ease: 'power2.out',
      });
    };

    // On a link/button the ring grows and the dot shrinks.
    const setHover = () => {
      gsap.to(dot, { scale: 0.5, duration: 0.3, ease: 'power2.out' });
      gsap.to(circle, {
        scale: 1.8, opacity: 0.4, duration: 0.4, ease: 'power2.out',
      });
    };

    const applyEl = (el: Element | null) => {
      if (el === hoveredEl) return; // no state change
      hoveredEl = el;
      if (el) setHover();
      else setDefault();
    };

    // elementFromPoint respects clip-path/overlap, so in the card stack it
    // returns the card actually visible — not a clipped-out one on top.
    const interactiveAtPoint = (): Element | null => {
      if (pos.x < 0) return null;
      const surface = document.elementFromPoint(pos.x, pos.y);
      return surface?.closest?.(INTERACTIVE) ?? null;
    };

    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      applyEl(interactiveAtPoint());
    };

    // Position both followers every frame; re-check under a stationary cursor a
    // few times a second so the pinned card stack updates as cards scroll
    // underneath. The timer only ever sets a new hover — never resets to
    // default — so a gap between animating cards can't flicker the state.
    let sinceResolve = 0;
    const tick = (_time: number, delta: number) => {
      gsap.set(dot, { x: pos.x, y: pos.y });
      vel.x += (pos.x - vel.x) * 0.18;
      vel.y += (pos.y - vel.y) * 0.18;
      gsap.set(circle, { x: vel.x, y: vel.y });

      sinceResolve += delta;
      if (sinceResolve >= 120) {
        sinceResolve = 0;
        const el = interactiveAtPoint();
        if (el && el !== hoveredEl) applyEl(el);
      }
    };

    const onLeaveWindow = () => {
      hoveredEl = null;
      setDefault();
    };

    gsap.ticker.add(tick);
    window.addEventListener('mousemove', onMove);
    document.documentElement.addEventListener('mouseleave', onLeaveWindow);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeaveWindow);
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
        className="custom-cursor-circle fixed top-0 left-0 pointer-events-none z-[9998] rounded-full mix-blend-difference"
        style={{
          width: 36, height: 36, marginLeft: -18, marginTop: -18, border: '1px solid rgba(255,255,255,0.6)',
        }}
      />
    </>
  );
}
