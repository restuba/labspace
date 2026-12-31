import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { projects, type CaseStudy, type Project } from '../data';
import { folio } from '../lib/folio';
import EditorMockup from './EditorMockup';
import ProjectModal from './ProjectModal';

interface ModalState {
  caseStudy: CaseStudy;
  /** Display number of the project, e.g. '01'. */
  number: string;
  /** Viewport point where the user clicked — the circular reveal grows from here. */
  origin: { x: number; y: number };
}

// What clicking a card does: open its case study, follow its link, or nothing
// at all (client work without a public link).
const ctaOf = (p: Project) => {
  if (p.caseStudy) return { cursor: 'Read ↗', label: 'Read teardown' };
  if (p.href) return { cursor: 'View ↗', label: 'Visit build' };
  return null;
};

const projectCards = projects.map((p, i) => ({ p, number: folio(i), cta: ctaOf(p) }));

export default function Projects() {
  const wrapperRef = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [modal, setModal] = useState<ModalState | null>(null);

  // A card with a case study expands into the modal with a circular reveal
  // growing from the exact click point. External projects keep their link.
  const openCaseStudy = (
    e: React.MouseEvent<HTMLAnchorElement>,
    study: CaseStudy | undefined,
    number: string,
  ) => {
    if (!study) return;
    e.preventDefault();
    setModal({ caseStudy: study, number, origin: { x: e.clientX, y: e.clientY } });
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
    <section id="projects" ref={wrapperRef} className="project-wrapper relative bg-paper text-ink">
      <div className="project-sticky sticky top-0 h-screen w-full flex flex-col px-gutter pt-24 pb-6">
        {/* Numbered section header */}
        <div className="w-full grid-12 items-baseline pb-4">
          <span className="swiss-num text-accent col-span-2 md:col-span-1">03</span>
          <h2 className="eyebrow col-span-6 md:col-span-7">Experiments</h2>
          <div className="project-counter col-span-4 text-right swiss-num text-sm">
            <span ref={counterRef} className="counter-current text-accent">01</span>
            <span className="text-muted">
              {' '}
              /
              {String(projects.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Single rule — the header underline AND the scroll progress indicator */}
        <div className="w-full h-px bg-ink/15 mb-4 relative overflow-hidden">
          <div ref={progressRef} className="project-progress absolute inset-0 h-full bg-accent" style={{ width: '0%' }} />
        </div>

        {/* Card stack — top hairline only; cards snap to the page grid */}
        <div className="project-stack relative flex-1 w-full overflow-hidden border-t border-ink/15 bg-paper">
          {projectCards.map(({ p, number, cta }, i) => (
            // Without an href the anchor is a placeholder: not focusable, not a link.
            <a
              key={p.slug}
              href={p.href}
              target={p.href && !p.caseStudy ? '_blank' : undefined}
              rel={p.href && !p.caseStudy ? 'noopener noreferrer' : undefined}
              onClick={(e) => openCaseStudy(e, p.caseStudy, number)}
              data-cursor={cta?.cursor}
              className={`project-card absolute inset-0 grid-12 overflow-hidden group bg-paper ${cta ? 'cursor-pointer' : ''}`}
              style={{ zIndex: (projects.length - i) * 10 }}
            >
              {/* Info — columns 1–5, flush to the page grid (no left padding) */}
              <div className="project-info col-span-12 md:col-span-5 py-6 md:py-10 pr-6 md:pr-10 flex flex-col justify-between bg-paper text-ink relative z-10">
                <div>
                  {/* Giant folio + tags */}
                  <div className="flex items-start justify-between mb-6">
                    <span className="swiss-figure block text-accent" style={{ fontSize: 'clamp(4.5rem, 9vw, 9rem)' }}>
                      {number}
                    </span>
                    <div className="flex flex-col items-end gap-1 max-w-[55%] pt-2">
                      {p.tags.map((tag) => (
                        <span
                          key={tag}
                          className="project-tag eyebrow text-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <h3 className="project-title swiss-h1 mb-6">
                    {p.title}
                  </h3>
                  <div className="project-desc">
                    <p className="swiss-justify text-sm md:text-base on-paper-body leading-relaxed max-w-sm">{p.description}</p>
                  </div>
                </div>
                {cta && (
                  <div className="project-cta flex items-center gap-3 pt-6 hairline">
                    <span className="eyebrow text-ink group-hover:text-accent transition-colors duration-300">
                      {cta.label}
                    </span>
                    <span className="text-sm text-ink group-hover:text-accent group-hover:translate-x-1 transition-all duration-300">→</span>
                  </div>
                )}
              </div>

              {/* Media — columns 6–12, hairline divider on the column line */}
              <div className="project-media col-span-12 md:col-span-7 h-60 md:h-auto overflow-hidden relative border-t md:border-t-0 md:border-l border-ink/15" style={{ backgroundColor: p.mediaBg }}>
                {p.image ? (
                  <img
                    src={p.image}
                    className="project-img duotone-lime w-full h-full object-cover origin-right"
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
          number={modal.number}
          origin={modal.origin}
          onClose={() => setModal(null)}
        />
      )}
    </section>
  );
}
