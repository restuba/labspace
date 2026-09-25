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
    <section id="cta" ref={sectionRef} className="dark-section py-32 md:py-48 px-gutter bg-ink text-paper relative overflow-hidden">
      <div ref={glowRef} className="hidden" aria-hidden="true" />

      {/* Red actor — disc anchored top-right */}
      <div
        className="absolute rounded-full swiss-disc z-[1] pointer-events-none"
        style={{
          width: 'clamp(220px, 26vw, 420px)',
          height: 'clamp(220px, 26vw, 420px)',
          top: '8%',
          right: '5%',
        }}
        aria-hidden="true"
      />

      <div className="grid-12 items-baseline border-b border-paper/20 pb-5 mb-14 md:mb-20 relative z-[2]">
        <span className="swiss-num text-accent col-span-2 md:col-span-1">06</span>
        <span className="eyebrow col-span-6 md:col-span-7">Contact</span>
        <span className="eyebrow text-muted col-span-4 text-right">Open to ideas</span>
      </div>

      <div className="relative z-[2] grid-12">
        <div className="col-span-12">
          {/* Poster headline */}
          <h2 className="swiss-poster-lines mix-blend-difference text-paper">
            {cta.line1.map((line, i) => (
              <span key={i} className="reveal-line block" data-reveal>{line}</span>
            ))}
            <span className="reveal-line block" data-reveal>
              <em ref={targetRef} className="scramble-target not-italic">{cta.scrambleWords[0]}</em>
            </span>
          </h2>

          <div className="mt-14 reveal-line" data-reveal>
            <a
              href={cta.ctaHref}
              className="group inline-flex items-center gap-4 bg-accent text-paper px-8 py-4 text-base md:text-lg font-semibold hover:bg-paper hover:text-ink transition-colors duration-300"
              data-magnetic="0.2"
              data-cursor="Say hi"
            >
              <span>{cta.ctaLabel}</span>
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
