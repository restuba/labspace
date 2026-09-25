import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const INTERACTIVE = 'a, button, [data-magnetic], [data-cursor]';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const circle = circleRef.current;
    const label = labelRef.current;
    if (!dot || !circle || !label) return undefined;

    const pos = { x: -100, y: -100 };
    const vel = { x: -100, y: -100 };

    // Single source of truth for hover state, resolved from the element under
    // the pointer (via closest / elementFromPoint) rather than per-element
    // enter/leave pairs — those race and drop state when moving between or
    // across nested interactive elements.
    let hoveredEl: Element | null = null;

    // The label is a SEPARATE overlay (not a child of the ring), so hiding the
    // ring/dot for a label state never also hides the label itself.
    const setDefault = () => {
      label.classList.remove('is-active');
      gsap.to(dot, { scale: 1, duration: 0.3, ease: 'power2.out' });
      gsap.to(circle, {
        scale: 1, opacity: 1, duration: 0.4, ease: 'power2.out',
      });
    };

    const setLabel = (text: string) => {
      label.textContent = text;
      // One fixed style: a lime block with an ink border + ink text. The border
      // guarantees legibility on any surface (ink, lime, paper, duotone imagery
      // whose pixel colour can't be read from CSS) — no fragile luminance guess.
      label.classList.add('is-active');
      gsap.to(circle, {
        scale: 0, opacity: 0, duration: 0.3, ease: 'power2.out',
      });
      gsap.to(dot, { scale: 0, duration: 0.3, ease: 'power2.out' });
    };

    const setRing = () => {
      label.classList.remove('is-active');
      gsap.to(dot, { scale: 0.5, duration: 0.3, ease: 'power2.out' });
      gsap.to(circle, {
        scale: 1.8, opacity: 0.4, duration: 0.4, ease: 'power2.out',
      });
    };

    // Apply hover state for the interactive element under the pointer (or none).
    const applyEl = (el: Element | null) => {
      if (el === hoveredEl) return; // no state change
      hoveredEl = el;
      if (!el) setDefault();
      else {
        const text = el.getAttribute('data-cursor');
        if (text) setLabel(text);
        else setRing();
      }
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

    // Timer-based hit-test (~8x/sec, not every frame — elementFromPoint costs).
    // Also positions all three followers each frame.
    let sinceResolve = 0;
    const tick = (_time: number, delta: number) => {
      // Dot tracks tightly; ring + label ease behind for a touch of lag.
      gsap.set(dot, { x: pos.x, y: pos.y });
      vel.x += (pos.x - vel.x) * 0.18;
      vel.y += (pos.y - vel.y) * 0.18;
      gsap.set(circle, { x: vel.x, y: vel.y });
      gsap.set(label, { x: vel.x, y: vel.y });

      // Timer catches the card that scrolls UNDER a still cursor. Only act when
      // it finds a *different interactive* element — never reset to default from
      // the timer, so a momentary gap between animating cards can't flicker the
      // label off. Leaving an element is handled by real pointer movement.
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
      {/* Label is its own top overlay — independent of the ring's scale/opacity */}
      <div
        ref={labelRef}
        className="custom-cursor-label fixed top-0 left-0 pointer-events-none z-[9999] flex items-center justify-center"
      >
        <span className="cursor-label" />
      </div>
    </>
  );
}
