/* eslint-disable no-plusplus */
import { useRef } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { cta } from '../data';

export default function CTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const section = sectionRef.current;
    const glow = glowRef.current;
    const target = targetRef.current;
    if (!section) return;

    if (glow) {
      gsap.to(glow, {
        opacity: 1,
        scale: 1.1,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 70%',
          end: 'center center',
          scrub: 1,
        },
      });
    }

    if (!target || !cta.scrambleWords.length) return;

    const chars = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`';
    let wordIdx = 0;
    let frameId = 0;
    let timeoutId = 0;
    let cancelled = false;

    const scramble = () => {
      if (cancelled) return;
      const word = cta.scrambleWords[wordIdx];
      const current = target.textContent ?? '';
      const maxLen = Math.max(current.length, word.length);
      let frame = 0;
      const totalFrames = 22;

      const step = () => {
        if (cancelled) return;
        let result = '';
        for (let i = 0; i < maxLen; i++) {
          const start = Math.floor(Math.random() * 5);
          const end = start + Math.floor(Math.random() * 8) + 3;
          if (frame >= end || i >= word.length) result += i < word.length ? word[i] : '';
          else if (frame >= start) result += chars[Math.floor(Math.random() * chars.length)];
          else result += i < current.length ? current[i] : '';
        }
        target.textContent = result;
        frame++;
        if (frame <= totalFrames) frameId = requestAnimationFrame(step);
        else {
          target.textContent = word;
          wordIdx = (wordIdx + 1) % cta.scrambleWords.length;
          timeoutId = window.setTimeout(scramble, 2800);
        }
      };

      step();
    };

    ScrollTrigger.create({
      trigger: section,
      start: 'top 70%',
      once: true,
      onEnter: () => {
        // Reduced-motion: show the word statically, skip the scramble loop.
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const [firstWord] = cta.scrambleWords;
          target.textContent = firstWord;
          return;
        }
        timeoutId = window.setTimeout(scramble, 600);
      },
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
    };
  }, { scope: sectionRef });

  return (
    <section id="cta" ref={sectionRef} className="dark-section py-32 md:py-48 px-6 md:px-10 bg-ink text-paper relative overflow-hidden">
      {/* Radial glow — opacity driven by GSAP scroll */}
      <div
        ref={glowRef}
        className="cta-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] rounded-full opacity-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(var(--accent-rgb), 0.12), transparent 65%)' }}
      />

      <div className="flex items-center justify-between border-b border-paper/15 pb-5 mb-14 md:mb-20 relative z-10">
        <span className="eyebrow">[ 05 — Contact ]</span>
        <span className="eyebrow text-accent hidden md:inline">Open to ideas</span>
      </div>

      <div className="relative z-10">
        {/* Giant edge-to-edge headline */}
        <h2 className="display display-tight text-[16vw] md:text-[12vw] font-semibold uppercase">
          {cta.line1.map((line, i) => (
            <span key={i} className="reveal-line" data-reveal>{line}</span>
          ))}
          <span className="reveal-line" data-reveal>
            <em ref={targetRef} className="scramble-target text-accent not-italic">{cta.scrambleWords[0]}</em>
          </span>
        </h2>

        <div className="mt-16 reveal-line" data-reveal>
          <a
            href={cta.ctaHref}
            className="group inline-flex items-center gap-6 bg-accent text-ink px-10 py-6 text-lg md:text-2xl font-mono font-semibold uppercase tracking-wide hover:bg-paper transition-colors duration-300"
            data-magnetic="0.25"
            data-cursor="Say hi"
          >
            <span>{cta.ctaLabel}</span>
            <span className="inline-block transition-transform duration-500 group-hover:translate-x-2 group-hover:-translate-y-1">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
