import {
  useEffect, useLayoutEffect, useRef,
} from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import Lenis from 'lenis';
import type { CaseStudy } from '../data';
import { getLenis } from '../hooks/useScrollReady';
import EditorMockup from './EditorMockup';

interface ProjectModalProps {
  caseStudy: CaseStudy;
  /** Viewport point where the user clicked — the circular reveal grows from here. */
  origin: { x: number; y: number };
  onClose: () => void;
}

const prefersReducedMotion = () => typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Signature easing used across the site (see index.css transitions). Pulling it
// into GSAP keeps the modal's motion in the same "voice" as the rest of labspace.
const SILK = 'cubic-bezier(0.16, 1, 0.3, 1)';

// Radius that reaches the farthest viewport corner from the click point, so the
// expanding circle fully covers the screen (with a small margin for safety).
function coverRadius(x: number, y: number) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dx = Math.max(x, w - x);
  const dy = Math.max(y, h - y);
  return Math.hypot(dx, dy) * 1.05;
}

/**
 * Full-screen case-study modal that opens with a circular reveal from the exact
 * point the user clicked: a clip-path circle grows from radius 0 at the cursor
 * until it covers the viewport, while the backdrop blur deepens, then the
 * content lifts in with a staggered reveal. Closing collapses the circle back
 * toward that same point. Lenis is paused while open so the page behind can't
 * scroll through.
 *
 * Rendered in a portal on <body> so it escapes the sticky/overflow-clip
 * ancestors of the projects section.
 */
export default function ProjectModal({ caseStudy, origin, onClose }: ProjectModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);

  // Animated close — reverse the FLIP, then unmount via onClose.
  const close = useRef(() => {}); // set in the layout effect where refs are live

  // ── Open animation (FLIP) ──────────────────────────────────────────────
  useLayoutEffect(() => {
    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    const content = contentRef.current;
    const chrome = chromeRef.current;
    if (!backdrop || !panel || !content) return undefined;

    const reduced = prefersReducedMotion();
    const items = content.querySelectorAll<HTMLElement>('[data-modal-item]');

    // Circle anchored at the click point; grows from 0 to cover the viewport.
    const cx = `${origin.x}px`;
    const cy = `${origin.y}px`;
    const r = coverRadius(origin.x, origin.y);
    const circle = (radius: number) => `circle(${radius}px at ${cx} ${cy})`;

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(backdrop, { opacity: 1, backdropFilter: 'blur(12px)', webkitBackdropFilter: 'blur(12px)' });
        gsap.set(panel, { clipPath: 'none', opacity: 1 });
        gsap.set([items, chrome], { opacity: 1, y: 0 });
        return;
      }

      gsap.set(panel, { clipPath: circle(0), opacity: 1 });
      gsap.set(content, { opacity: 0 });
      gsap.set(items, { opacity: 0, y: 40 });
      if (chrome) gsap.set(chrome, { opacity: 0, y: -16 });

      const tl = gsap.timeline();

      // Backdrop: darkness + blur deepen together, so the page feels like it
      // recedes rather than just dimming.
      tl.fromTo(
        backdrop,
        { opacity: 0, backdropFilter: 'blur(0px)', webkitBackdropFilter: 'blur(0px)' },
        {
          opacity: 1,
          backdropFilter: 'blur(12px)',
          webkitBackdropFilter: 'blur(12px)',
          duration: 0.7,
          ease: 'power2.out',
        },
        0,
      );

      // The circle expands from the cursor to fill the screen. Silk easing +
      // generous duration make the reveal feel deliberate and expensive.
      tl.to(panel, {
        clipPath: circle(r),
        duration: 0.95,
        ease: SILK,
      }, 0);

      // Content fades in as a whole once the circle is ~halfway open …
      tl.to(content, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.4);
      // … then individual blocks lift into place with a rhythmic stagger.
      tl.to(items, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.07,
        ease: 'power4.out',
      }, 0.5);

      // Sticky chrome (title bar) drops in last.
      if (chrome) {
        tl.to(chrome, {
          opacity: 1, y: 0, duration: 0.6, ease: 'power3.out',
        }, 0.7);
      }
    });

    // Closing collapses the circle back to the original click point.
    close.current = () => {
      if (closingRef.current) return;
      closingRef.current = true;
      const lenis = getLenis();

      if (reduced) {
        lenis?.start();
        onClose();
        return;
      }

      gsap.timeline({
        onComplete: () => {
          lenis?.start();
          onClose();
        },
      })
        .to(items, {
          opacity: 0, y: 20, duration: 0.3, stagger: 0.02, ease: 'power2.in',
        }, 0)
        .to(chrome, {
          opacity: 0, y: -16, duration: 0.25, ease: 'power2.in',
        }, 0)
        .to(content, { opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.1)
        .to(panel, {
          clipPath: circle(0),
          duration: 0.6,
          ease: SILK,
        }, 0.2)
        .to(backdrop, {
          opacity: 0,
          backdropFilter: 'blur(0px)',
          webkitBackdropFilter: 'blur(0px)',
          duration: 0.5,
          ease: 'power2.in',
        }, 0.35);
    };

    return () => ctx.revert();
    // Click point is fixed for the modal's lifetime; onClose is stable.
  }, [origin.x, origin.y, onClose]);

  // ── Scroll lock + modal-scoped smooth scroll + Esc + focus ─────────────
  useEffect(() => {
    const pageLenis = getLenis();
    const panel = panelRef.current;
    const contentEl = contentRef.current;

    // Pause the page's Lenis. stop() adds `.lenis-stopped` to <html> which sets
    // overflow:hidden (see index.css) — that's the scroll lock. We deliberately
    // DON'T also toggle body.overflow here: doing both reset the scroll position
    // and shifted the page up as the reveal began. Manual body lock is only a
    // fallback for when the page Lenis isn't available.
    let prevOverflow = '';
    let prevPaddingRight = '';
    if (pageLenis) {
      pageLenis.stop();
    } else {
      const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
      prevOverflow = document.body.style.overflow;
      prevPaddingRight = document.body.style.paddingRight;
      document.body.style.overflow = 'hidden';
      if (scrollbarW > 0) document.body.style.paddingRight = `${scrollbarW}px`;
    }

    // A second Lenis instance scoped to the modal panel gives the content the
    // same buttery scroll as the page. Same easing/duration keeps the "voice"
    // consistent with App.tsx's main instance.
    let modalLenis: Lenis | null = null;
    let rafId = 0;
    if (panel && contentEl) {
      modalLenis = new Lenis({
        wrapper: panel,
        content: contentEl,
        duration: 1.6,
        easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
        smoothWheel: true,
        syncTouch: false,
      });

      // Read-progress bar in the sticky header, driven by Lenis (not scrollTop —
      // Lenis transforms the content, so scrollTop stays 0).
      modalLenis.on('scroll', (e: { progress: number }) => {
        const bar = progressRef.current;
        if (bar) bar.style.transform = `scaleX(${e.progress})`;
      });

      const raf = (time: number) => {
        modalLenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    panel?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      cancelAnimationFrame(rafId);
      modalLenis?.destroy();
      if (pageLenis) {
        pageLenis.start();
      } else {
        document.body.style.overflow = prevOverflow;
        document.body.style.paddingRight = prevPaddingRight;
      }
    };
  }, []);

  const modal = (
    <div className="modal-root fixed inset-0 z-[9500]" role="dialog" aria-modal="true" aria-label={`${caseStudy.title} case study`}>
      {/* Backdrop */}
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-black/60 opacity-0"
        onClick={() => close.current()}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        tabIndex={-1}
        className="modal-panel absolute inset-0 bg-primary text-bg overflow-y-auto overflow-x-hidden outline-none"
      >
        {/* Sticky chrome: label + title + read progress */}
        <div
          ref={chromeRef}
          className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 md:px-12 lg:px-20 h-16 bg-primary/70 backdrop-blur-xl border-b border-white/[0.06]"
        >
          <div className="flex items-baseline gap-3 min-w-0">
            <span className="font-serif text-lg font-semibold tracking-tight truncate">{caseStudy.title}</span>
            <span className="hidden sm:inline text-[10px] uppercase tracking-[0.3em] text-bg/35">{caseStudy.label}</span>
          </div>
          <button
            type="button"
            onClick={() => close.current()}
            className="modal-close shrink-0 w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-bg/70 transition-all duration-300 hover:text-primary hover:bg-bg hover:border-bg"
            aria-label="Close case study"
          >
            <span className="text-base leading-none">✕</span>
          </button>
          {/* Read-progress bar pinned to the bottom edge of the chrome */}
          <div className="absolute left-0 bottom-0 h-px w-full bg-white/[0.06]">
            <div ref={progressRef} className="h-full bg-accent origin-left" style={{ transform: 'scaleX(0)' }} />
          </div>
        </div>

        <div ref={contentRef} className="px-6 md:px-12 lg:px-20 pt-16 md:pt-24 pb-20 md:pb-28 max-w-6xl mx-auto">
          {/* Hero */}
          <div className="relative grid md:grid-cols-2 gap-10 md:gap-16 items-center mb-28 md:mb-40">
            {/* Ambient accent glow behind the hero */}
            <div
              className="pointer-events-none absolute -top-24 -left-32 w-[36rem] h-[36rem] rounded-full opacity-60"
              style={{ background: 'radial-gradient(circle, rgba(248,231,49,0.08), transparent 65%)' }}
              aria-hidden="true"
            />
            <div className="relative">
              <div className="flex items-center gap-4 mb-8" data-modal-item>
                <span className="w-10 h-px bg-accent/60" />
                <span className="text-xs uppercase tracking-[0.3em] font-medium text-bg/50">
                  {caseStudy.label}
                </span>
              </div>
              <h2 className="text-5xl md:text-7xl font-serif font-semibold tracking-tight leading-[0.92] mb-6" data-modal-item>
                {caseStudy.title}
              </h2>
              <p className="text-xl md:text-2xl font-light leading-snug text-bg/80 mb-10 max-w-md" data-modal-item>
                {caseStudy.tagline}
              </p>
              <div className="flex flex-wrap items-end gap-6" data-modal-item>
                <a
                  href={caseStudy.liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-btn group text-bg"
                >
                  <span className="relative overflow-hidden inline-block h-[1.2em]">
                    <span className="block transition-transform duration-500 group-hover:-translate-y-full">Visit live</span>
                    <span className="block absolute top-full left-0 transition-transform duration-500 group-hover:-translate-y-full text-accent">Visit live</span>
                  </span>
                  <span className="inline-block transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:-rotate-45">↗</span>
                </a>
                <a
                  href={caseStudy.codeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm uppercase tracking-[0.2em] font-medium text-bg/40 hover:text-bg pb-1 transition-colors duration-300"
                >
                  View code
                </a>
              </div>
            </div>

            <div className="relative" data-modal-item>
              <EditorMockup variant="full" />
            </div>
          </div>

          {/* Architecture */}
          <div className="flex items-center gap-4 mb-8" data-modal-item>
            <span className="text-xs uppercase tracking-[0.3em] font-medium text-bg/40">Architecture</span>
            <span className="flex-1 h-px bg-white/10" />
          </div>
          <h3 className="text-3xl md:text-5xl font-serif font-semibold tracking-tight leading-[1.05] mb-12 md:mb-16 max-w-2xl" data-modal-item>
            Not just a UI —
            {' '}
            <em className="text-accent">an architecture.</em>
          </h3>
          <div className="grid md:grid-cols-3 gap-px bg-white/[0.08] rounded-2xl overflow-hidden mb-28 md:mb-40">
            {caseStudy.architecture.map((item, i) => (
              <div key={item.index} className="arch-card group relative bg-primary p-8 md:p-10 flex flex-col overflow-hidden" data-modal-item>
                <span className="absolute top-6 right-8 font-serif text-6xl font-semibold text-white/[0.04] group-hover:text-accent/10 transition-colors duration-500 select-none">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-xs font-mono text-accent mb-6">{item.index}</span>
                <h4 className="text-xl md:text-2xl font-serif font-semibold mb-4 leading-tight">
                  {item.title}
                </h4>
                <p className="text-sm md:text-[15px] text-bg/50 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>

          {/* Tech stack */}
          <div className="flex items-center gap-4 mb-10" data-modal-item>
            <span className="text-xs uppercase tracking-[0.3em] font-medium text-bg/40">Stack</span>
            <span className="flex-1 h-px bg-white/10" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {caseStudy.stack.map((group) => (
              <div key={group.group} className="pt-5 border-t border-white/10" data-modal-item>
                <div className="flex items-center gap-3 mb-5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  <span className="text-xs uppercase tracking-[0.2em] font-medium text-bg/40">
                    {group.group}
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {group.items.map((item) => (
                    <li key={item} className="text-sm text-bg/70">{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
