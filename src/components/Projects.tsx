import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { projects, caseStudies, type CaseStudy } from '../data';
import EditorMockup from './EditorMockup';
import ProjectModal from './ProjectModal';

interface ModalState {
  caseStudy: CaseStudy;
  /** Viewport point where the user clicked — the circular reveal grows from here. */
  origin: { x: number; y: number };
}

export default function Projects() {
  const wrapperRef = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [modal, setModal] = useState<ModalState | null>(null);

  // A card with a `caseStudy` key expands into the modal with a circular reveal
  // growing from the exact click point. External projects keep their link.
  const openCaseStudy = (
    e: React.MouseEvent<HTMLAnchorElement>,
    key: string | undefined,
  ) => {
    if (!key) return;
    const study = caseStudies[key];
    if (!study) return;
    e.preventDefault();
    setModal({ caseStudy: study, origin: { x: e.clientX, y: e.clientY } });
  };

  useGSAP(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const cards = gsap.utils.toArray<HTMLElement>('.project-card');
    const total = cards.length;
    let lastIdx = 0;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapper,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 2,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = Math.min(total - 1, Math.floor(p * total * 0.99));
          if (counterRef.current && lastIdx !== idx) {
            counterRef.current.textContent = String(idx + 1).padStart(2, '0');
            gsap.fromTo(
              counterRef.current,
              { y: idx > lastIdx ? 12 : -12, opacity: 0 },
              {
                y: 0, opacity: 1, duration: 0.4, ease: 'power3.out', overwrite: true,
              },
            );
            lastIdx = idx;
          }
          if (progressRef.current) progressRef.current.style.width = `${p * 100}%`;
        },
      },
    });

    // Dwell zone on the first card before it starts leaving. Card 1 lives at
    // progress 0 — the very edge of the pinned section — so without a hold you
    // slip straight out to the section above (especially with Lenis momentum
    // when scrolling up). This hold is ~1.5× a card's exit segment (~1.07), so
    // there's a real stretch of scroll where card 1 sits fully visible before
    // you leave the section. Paired with a taller wrapper (see index.css) it
    // becomes a comfortable "landing" rather than a knife-edge.
    tl.to({}, { duration: 1.6 });

    cards.forEach((card, i) => {
      if (i === total - 1) return;
      const img = card.querySelector<HTMLElement>('.project-img');
      const desc = card.querySelector<HTMLElement>('.project-desc');
      const ctaEl = card.querySelector<HTMLElement>('.project-cta');
      const tags = card.querySelectorAll<HTMLElement>('.project-tag');
      const title = card.querySelector<HTMLElement>('.project-title');
      const label = `r${i}`;

      // Scrubbed timelines play in reverse when scrolling up. Asymmetric eases
      // (.in / .out) look smooth one way and rough the other — reversed .out
      // behaves like .in and vice versa. Use symmetric eases (inOut / none) so
      // every transition feels identical scrolling down AND up.
      if (desc) {
        tl.to(desc, {
          opacity: 0, y: -15, duration: 0.3, ease: 'power1.inOut',
        }, label);
      }
      if (ctaEl) tl.to(ctaEl, { opacity: 0, duration: 0.25, ease: 'power1.inOut' }, label);
      if (tags.length) {
        tl.to(tags, {
          opacity: 0, scale: 0.9, stagger: 0.02, duration: 0.2, ease: 'power1.inOut',
        }, label);
      }
      if (img) tl.to(img, { scale: 1.15, duration: 0.9, ease: 'power1.inOut' }, `${label}+=0.1`);
      if (title) {
        tl.to(title, {
          y: -30, opacity: 0, duration: 0.45, ease: 'power1.inOut',
        }, `${label}+=0.2`);
      }
      // Outgoing card eases back into depth (slight scale + lift) as it's
      // clipped, so revealing the next card feels continuous, not a hard cut.
      tl.to(card, {
        scale: 0.96, y: -20, transformOrigin: 'center top', duration: 0.8, ease: 'power2.inOut',
      }, `${label}+=0.15`);
      tl.to(card, {
        clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'power2.inOut',
      }, `${label}+=0.15`);
      tl.to({}, { duration: 0.12 });
    });

    // Image mouse tracking with quickTo
    const cleanups: (() => void)[] = [];
    cards.forEach((card) => {
      const media = card.querySelector<HTMLElement>('.project-media');
      const img = card.querySelector<HTMLElement>('.project-img');
      if (!media || !img) return;

      const xTo = gsap.quickTo(img, 'x', { duration: 0.7, ease: 'power2.out' });
      const yTo = gsap.quickTo(img, 'y', { duration: 0.7, ease: 'power2.out' });

      const onMove = (event: MouseEvent) => {
        const rect = media.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        xTo(x * 12);
        yTo(y * 8);
      };
      const onLeave = () => {
        gsap.to(img, {
          x: 0, y: 0, duration: 0.9, ease: 'power3.out', overwrite: 'auto',
        });
      };

      media.addEventListener('mousemove', onMove);
      media.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        media.removeEventListener('mousemove', onMove);
        media.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => cleanups.forEach((c) => c());
  }, { scope: wrapperRef });

  return (
    <section id="projects" ref={wrapperRef} className="project-wrapper dark-section relative bg-ink text-paper">
      <div className="project-sticky sticky top-0 h-screen w-full flex flex-col px-6 md:px-10 pt-24 pb-6">
        {/* Header row — editorial statement + oversized index */}
        <div className="w-full flex items-end justify-between mb-4 border-b border-paper/15 pb-4">
          <div className="flex items-center gap-4">
            <span className="text-accent">✳</span>
            <h2 className="eyebrow">[ 01 — Selected Work ]</h2>
          </div>
          <div className="project-counter flex items-baseline gap-1.5 font-mono">
            <span ref={counterRef} className="counter-current display text-4xl md:text-6xl font-bold leading-none tabular-nums text-accent">01</span>
            <span className="text-sm opacity-30">/</span>
            <span className="text-sm opacity-30">{String(projects.length).padStart(2, '0')}</span>
          </div>
        </div>

        {/* Progress bar — hard-edged brutalist rail */}
        <div className="w-full h-[3px] bg-paper/10 mb-4 overflow-hidden">
          <div ref={progressRef} className="project-progress h-full bg-accent" style={{ width: '0%' }} />
        </div>

        {/* Card stack — sharp corners, hard border */}
        <div className="project-stack relative flex-1 w-full overflow-hidden border border-paper/25">
          {projects.map((p, i) => (
            <a
              key={p.index}
              href={p.href}
              target={p.caseStudy ? undefined : '_blank'}
              rel={p.caseStudy ? undefined : 'noopener noreferrer'}
              onClick={(e) => openCaseStudy(e, p.caseStudy)}
              data-cursor={p.caseStudy ? 'Read ↗' : 'View ↗'}
              className="project-card absolute inset-0 flex flex-col md:flex-row overflow-hidden cursor-pointer group"
              style={{ zIndex: (projects.length - i) * 10 }}
            >
              {/* Info — ink panel, mono typographic system */}
              <div className="project-info w-full md:w-[42%] p-6 md:p-10 flex flex-col justify-between bg-ink text-paper relative z-10">
                <div>
                  <div className="flex items-start justify-between mb-8">
                    <span className="text-4xl md:text-5xl font-serif font-bold leading-none text-paper/15 tabular-nums">
                      {p.index}
                    </span>
                    <div className="flex flex-wrap gap-2 justify-end max-w-[60%]">
                      {p.tags.map((tag) => (
                        <span
                          key={tag}
                          className="project-tag text-[10px] uppercase tracking-widest px-2.5 py-1 border border-paper/20 font-mono text-paper/60"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <h3 className="project-title text-4xl md:text-6xl font-serif font-bold uppercase tracking-tight leading-[0.9] mb-6">
                    {p.title}
                  </h3>
                  <div className="project-desc">
                    <p className="text-sm md:text-base text-paper/50 leading-relaxed max-w-sm">{p.description}</p>
                  </div>
                </div>
                <div className="project-cta flex items-center gap-3 pt-6 border-t border-paper/10">
                  <span className="text-xs uppercase tracking-[0.25em] font-mono font-medium text-paper/50 group-hover:text-accent transition-colors duration-300">
                    {p.caseStudy ? 'View case study' : 'View project'}
                  </span>
                  <span className="text-sm text-paper/50 group-hover:text-accent group-hover:translate-x-1 transition-all duration-300">→</span>
                </div>
              </div>

              {/* Media — hard divider, grayscale→color on hover */}
              <div className={`project-media w-full md:w-[58%] h-60 md:h-auto overflow-hidden relative border-t md:border-t-0 md:border-l border-paper/25 ${p.mediaBg}`}>
                {p.image ? (
                  <img
                    src={p.image}
                    className="project-img w-full h-full object-cover origin-right grayscale contrast-[1.1] group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-500"
                    alt={p.imageAlt}
                  />
                ) : (
                  <div className="project-img w-full h-full flex items-center justify-center p-6 md:p-10">
                    <EditorMockup variant="compact" />
                  </div>
                )}
              </div>
            </a>
          ))}
        </div>
      </div>

      {modal && (
        <ProjectModal
          caseStudy={modal.caseStudy}
          origin={modal.origin}
          onClose={() => setModal(null)}
        />
      )}
    </section>
  );
}
