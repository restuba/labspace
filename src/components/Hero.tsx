import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { hero } from '../data';

interface Props {
  ready: boolean;
}

export default function Hero({ ready }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const section = sectionRef.current;
    if (!ready || !section) return;

    const tl = gsap.timeline({ delay: 0.15 });
    // Precise, functional entrance — column rules draw in, then the type sets.
    tl.to('.hero-col', {
      scaleY: 1, duration: 1.1, ease: 'power3.inOut', stagger: 0.05,
    });
    tl.from('.hero-line', {
      yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.08,
    }, '-=0.7');
    tl.to('.hero-meta-item', {
      opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08,
    }, '-=0.6');
    tl.to('.scroll-cue', { opacity: 1, duration: 0.7, ease: 'power2.out' }, '-=0.4');

    // Gentle scroll fade
    gsap.to('.hero-content', {
      y: -60,
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: section, start: 'top top', end: 'bottom top', scrub: 1.5,
      },
    });
  }, { scope: sectionRef, dependencies: [ready] });

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-paper text-ink pt-28 pb-6"
    >
      {/* Visible 12-column grid — a Swiss statement, drawn behind the content */}
      <div className="absolute inset-0 z-0 px-6 md:px-10 pointer-events-none" aria-hidden="true">
        <div className="relative w-full h-full">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="hero-col absolute top-0 bottom-0 w-px bg-ink/[0.07] origin-top"
              style={{ left: `${(i / 6) * 100}%`, transform: 'scaleY(0)' }}
            />
          ))}
        </div>
      </div>

      {/* Top meta row */}
      <div className="relative z-[2] px-6 md:px-10">
        <div className="hairline-b pb-4 grid grid-cols-12 gap-4 items-baseline">
          <span className="eyebrow col-span-6">A playground for ideas</span>
          <span className="eyebrow col-span-6 text-right text-muted">
            {hero.title}
            {' '}
            © 2025
          </span>
        </div>
      </div>

      {/* Main content */}
      <div ref={contentRef} className="hero-content relative z-[2] px-6 md:px-10">
        <div className="grid grid-cols-12 gap-4 items-end">
          {/* Headline — spans the full measure, flush-left */}
          <div className="col-span-12 lg:col-span-9">
            <p className="eyebrow text-accent mb-6">Experiments in code — Indonesia</p>
            <h1 className="display display-tight text-[15vw] lg:text-[11vw] lowercase">
              <span className="block overflow-hidden">
                <span className="hero-line block">{hero.title}</span>
              </span>
            </h1>
          </div>

          {/* Meta column — right, aligned to the grid */}
          <div className="col-span-12 lg:col-span-3 lg:pb-4">
            <p className="hero-meta-item text-sm md:text-base leading-relaxed text-ink/70 mb-8 opacity-0" style={{ transform: 'translateY(20px)' }}>
              {hero.tagline}
            </p>
            <dl className="grid grid-cols-2 gap-y-4 gap-x-4">
              {hero.meta.map((item) => (
                <div key={item.label} className="hero-meta-item opacity-0" style={{ transform: 'translateY(20px)' }}>
                  <dt className="eyebrow text-muted mb-1.5">{item.label}</dt>
                  <dd className="text-sm font-medium">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="relative z-[2] px-6 md:px-10">
        <div className="scroll-cue hairline pt-4 flex items-center justify-between opacity-0">
          <span className="eyebrow text-muted">Scroll to explore</span>
          <span className="eyebrow text-accent">↓</span>
        </div>
      </div>
    </section>
  );
}
