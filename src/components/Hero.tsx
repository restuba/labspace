/* eslint-disable no-plusplus */
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { hero } from '../data';

interface Props {
  ready: boolean;
}

export default function Hero({ ready }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const splitRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const section = sectionRef.current;
    if (!ready || !section) return;

    const tl = gsap.timeline({ delay: 0.15 });
    tl.from('.hero-title', {
      y: 80, opacity: 0, duration: 1.4, ease: 'power4.out',
    });
    tl.to('.hero-grid-v', {
      scaleY: 1, duration: 1.3, ease: 'power4.inOut', stagger: 0.08,
    }, '-=1');
    tl.to('.hero-grid-h', {
      scaleX: 1, duration: 1.3, ease: 'power4.inOut', stagger: 0.08,
    }, '-=1.2');
    tl.to('.hero-tagline', {
      opacity: 1, y: 0, duration: 1.1, ease: 'power3.out',
    }, '-=0.7');
    tl.to('.hero-meta', {
      opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
    }, '-=0.6');
    tl.to('.hero-strip', {
      opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
    }, '-=0.6');
    tl.to('.scroll-cue', { opacity: 1, duration: 0.7, ease: 'power2.out' }, '-=0.4');
    tl.call(() => canvasRef.current?.classList.add('is-visible'), [], '-=0.9');

    // Scroll fade
    gsap.to('.hero-content', {
      y: -80,
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: section, start: 'top top', end: 'bottom top', scrub: 1.5,
      },
    });
    gsap.to('#hero-particles', {
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: section, start: '60% top', end: 'bottom top', scrub: 1,
      },
    });
  }, { scope: sectionRef, dependencies: [ready] });

  // Particle field — light dots/links over the ink background.
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    // Skip the animated particle field entirely under reduced-motion.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!ready || !canvas || !section) return;

    const ctx = canvas.getContext('2d')!;
    const COUNT = 70;
    const CONN = 110;
    const RADIUS = 160;
    let rw = 0;
    let rh = 0;
    const mouse = { x: -9999, y: -9999 };
    interface Particle { x: number; y: number; vx: number; vy: number; r: number; o: number }
    let particles: Particle[] = [];
    let rafId = 0;

    const resize = () => {
      const rect = section.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rw = rect.width;
      rh = rect.height;
    };

    const seed = () => {
      particles = Array.from({ length: COUNT }, () => ({
        x: Math.random() * rw,
        y: Math.random() * rh,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.5 + 0.5,
        o: Math.random() * 0.4 + 0.1,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, rw, rh);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < RADIUS && dist > 0) {
          const force = (RADIUS - dist) / RADIUS;
          p.vx += (dx / dist) * force * 0.25;
          p.vy += (dy / dist) * force * 0.25;
        }
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = rw;
        else if (p.x > rw) p.x = 0;
        if (p.y < 0) p.y = rh;
        else if (p.y > rh) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.o * 0.4})`;
        ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const distance = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (distance < CONN) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(255,255,255,${0.05 * (1 - distance / CONN)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    resize();
    seed();
    draw();

    const onResize = () => {
      resize();
      seed();
    };
    const onMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener('resize', onResize);
    section.addEventListener('mousemove', onMove);
    section.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      section.removeEventListener('mousemove', onMove);
      section.removeEventListener('mouseleave', onLeave);
    };
  }, [ready]);

  // Parallax on content + RGB-split driven by pointer velocity. The split
  // blooms while the cursor moves fast and decays back to 0 when it settles —
  // the "Awwwards move" without a WebGL dependency.
  useEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;
    const split = splitRef.current;
    if (!ready || !section || !content) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let lastX = 0;
    let lastY = 0;
    let vel = 0; // smoothed pointer speed → chromatic split amount
    let rafId = 0;

    const onMove = (event: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      tx = (event.clientX - rect.left - rect.width / 2) / rect.width;
      ty = (event.clientY - rect.top - rect.height / 2) / rect.height;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      vel = Math.min(1, vel + Math.hypot(dx, dy) / 220);
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
    };
    const tick = () => {
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      vel *= 0.9; // decay to rest
      gsap.set(content, { x: cx * 14, y: cy * 10 });
      if (split) split.style.setProperty('--split', `${vel * 10}px`);
      rafId = requestAnimationFrame(tick);
    };

    tick();
    section.addEventListener('mousemove', onMove);
    section.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      section.removeEventListener('mousemove', onMove);
      section.removeEventListener('mouseleave', onLeave);
    };
  }, [ready]);

  const marqueeWords = ['FRONTEND', 'ENGINEER', 'WEB', 'CRAFT', 'INTERFACES', 'SYSTEMS'];

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="hero-brutal dark-section relative h-screen flex flex-col justify-between overflow-hidden text-paper"
    >
      <canvas
        id="hero-particles"
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* ── Brutalist mono grid: 4 vertical rails + 2 horizontal rules ── */}
      <div className="absolute inset-0 z-[1] pointer-events-none">
        {[20, 40, 60, 80].map((left) => (
          <div
            key={left}
            className="hero-grid-v hero-grid-line absolute top-0 bottom-0 w-px origin-top"
            style={{ left: `${left}%`, transform: 'scaleY(0)' }}
          />
        ))}
        {[24, 76].map((top) => (
          <div
            key={top}
            className="hero-grid-h hero-grid-line absolute left-0 right-0 h-px origin-left"
            style={{ top: `${top}%`, transform: 'scaleX(0)' }}
          />
        ))}
      </div>

      {/* ── Top meta row ── */}
      <div className="relative z-[2] flex items-center justify-between px-6 md:px-10 pt-24 md:pt-28">
        <span className="eyebrow text-accent">[ 01 — Portfolio ]</span>
        <span className="eyebrow opacity-50">
          {hero.title}
          {' '}
          © 2025
        </span>
      </div>

      {/* ── Main content: full-width title, meta row beneath ──
           The title is intentionally huge, so it owns the full width and the
           tagline/meta sit BELOW it — a side column would get pushed off-screen
           by a word this wide. */}
      <div
        ref={contentRef}
        className="hero-content relative z-[2] px-6 md:px-10"
      >
        <p className="eyebrow opacity-50 mb-4 md:mb-6">
          Frontend Engineer / Indonesia
        </p>
        <h1
          ref={splitRef}
          className="hero-title hero-split display font-semibold uppercase whitespace-nowrap"
          style={{ fontSize: 'clamp(3rem, 15vw, 16rem)' }}
        >
          <span className="hero-split-layer hero-split-r" aria-hidden="true">{hero.title}</span>
          <span className="hero-split-layer hero-split-b" aria-hidden="true">{hero.title}</span>
          <span className="relative">{hero.title}</span>
        </h1>

        <div className="mt-8 md:mt-10 flex flex-col md:flex-row md:items-end md:justify-between gap-8 border-t border-white/10 pt-6">
          <p
            className="hero-tagline text-base md:text-lg font-light opacity-0 text-paper/70 max-w-md"
            style={{ transform: 'translateY(30px)' }}
          >
            {hero.tagline}
          </p>
          <div
            className="hero-meta flex gap-10 eyebrow opacity-0 shrink-0"
            style={{ transform: 'translateY(20px)' }}
          >
            {hero.meta.map((item) => (
              <div key={item.label}>
                <span className="block opacity-40 mb-1.5">{item.label}</span>
                <span className="font-medium text-accent">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom marquee strip ── */}
      <div
        className="hero-strip relative z-[2] border-t border-white/10 overflow-hidden opacity-0"
        style={{ transform: 'translateY(20px)' }}
      >
        <div className="hero-marquee py-4">
          {Array.from({ length: 2 }).map((_, dup) => (

            <div key={dup} className="flex items-center shrink-0" aria-hidden={dup === 1}>
              {marqueeWords.map((word) => (
                <span key={word} className="flex items-center">
                  <span className="display font-semibold uppercase text-xl md:text-3xl px-6">
                    {word}
                  </span>
                  <span className="text-accent text-lg">✳</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div
        id="scroll-indicator"
        className="scroll-cue absolute bottom-24 right-6 md:right-10 flex flex-col items-center gap-3 opacity-0 z-[3]"
      >
        <span className="eyebrow">Scroll</span>
        <div className="scroll-cue-line w-px h-10 bg-white/20 relative overflow-hidden rounded-full">
          <div className="scroll-line-anim absolute inset-x-0 top-0 h-full bg-accent rounded-full" />
        </div>
      </div>
    </section>
  );
}
