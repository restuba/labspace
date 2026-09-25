import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { hero } from '../data';

interface Props {
  ready: boolean;
}

export default function Hero({ ready }: Props) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const section = sectionRef.current;
    if (!ready || !section) return;

    const tl = gsap.timeline({ delay: 0.15 });
    tl.from('.hero-disc', {
      scale: 0, duration: 1.1, ease: 'power3.out', transformOrigin: 'center',
    });
    tl.fromTo('.hero-word', {
      opacity: 0, y: 40,
    }, {
      opacity: 1, y: 0, duration: 1, ease: 'power4.out',
    }, '-=0.8');
    tl.to('.hero-fade', {
      opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08,
    }, '-=0.6');
    tl.to('.scroll-cue', { opacity: 1, duration: 0.7, ease: 'power2.out' }, '-=0.4');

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
      className="relative min-h-screen overflow-hidden bg-paper text-ink"
    >
      {/* Vertical label riding the left edge */}
      <div className="absolute top-0 bottom-0 flex items-center z-[3] pointer-events-none" style={{ left: 'calc(var(--gutter) - 0.75rem)' }}>
        <span className="vertical-label text-muted">Experiments in code — Indonesia</span>
      </div>

      {/* The red actor — a disc anchored top-right, behind the wordmark, which
          overlaps its lower-left so the type crosses it. */}
      <div
        className="hero-disc absolute rounded-full swiss-disc z-[1] pointer-events-none"
        style={{
          width: 'clamp(260px, 34vw, 560px)',
          height: 'clamp(260px, 34vw, 560px)',
          top: '14%',
          right: '5%',
        }}
        aria-hidden="true"
      />

      {/* Top meta row */}
      <div className="relative z-[2] px-gutter pt-28">
        <div className="grid-12 hairline-b pb-4 items-baseline">
          <span className="eyebrow col-span-6">A playground for ideas</span>
          <span className="eyebrow col-span-6 text-right text-muted">
            {hero.title}
            {' '}
            © 2025
          </span>
        </div>
      </div>

      {/* Poster type — the wordmark as the image. Solid ink, one line, dominant.
          The isolate keeps the difference blend scoped to just the disc + word. */}
      <div className="hero-content relative z-[2] px-gutter flex flex-col justify-center flex-1 min-h-[54vh]">
        <h1
          className="hero-word lowercase text-ink font-extrabold leading-[0.82] tracking-[-0.05em]"
          style={{ fontSize: 'min(15vw, 26vh)' }}
        >
          {hero.title}
        </h1>
      </div>

      {/* Bottom band: meta as a justified block + scale numbers */}
      <div className="relative z-[2] px-gutter pb-6">
        <div className="grid-12 hairline pt-4 gap-y-6 items-start">
          <p className="hero-fade swiss-body-lg col-span-12 md:col-span-5 opacity-0 swiss-justify" style={{ transform: 'translateY(20px)' }}>
            {hero.tagline}
          </p>
          <div className="hero-fade col-span-6 md:col-start-8 md:col-span-2 opacity-0" style={{ transform: 'translateY(20px)' }}>
            <span className="eyebrow text-muted block mb-1.5">{hero.meta[0]?.label}</span>
            <span className="text-sm font-medium">{hero.meta[0]?.value}</span>
          </div>
          <div className="hero-fade col-span-6 md:col-span-2 opacity-0" style={{ transform: 'translateY(20px)' }}>
            <span className="eyebrow text-muted block mb-1.5">{hero.meta[1]?.label}</span>
            <span className="text-sm font-medium">{hero.meta[1]?.value}</span>
          </div>
          <div className="hero-fade scroll-cue col-span-12 md:col-span-1 md:text-right opacity-0" style={{ transform: 'translateY(20px)' }}>
            <span className="eyebrow text-accent">↓</span>
          </div>
        </div>
      </div>
    </section>
  );
}
