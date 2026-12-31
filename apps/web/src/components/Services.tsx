import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { services } from '../data';
import { folio } from '../lib/folio';

export default function Services() {
  const wrapperRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const panels = gsap.utils.toArray<HTMLElement>('.service-panel:not(.service-panel-last)');
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.5,
        },
      });

      // Collapse each passed panel to exactly one 12-column unit. The freed
      // column is absorbed by the flex-grow last panel, so every panel edge
      // stays on a grid line at rest and at each slide-end.
      const ONE_COL = `${100 / 12}%`;
      panels.forEach((panel, i) => {
        const desc = panel.querySelector<HTMLElement>('.service-desc');
        const line = panel.querySelector<HTMLElement>('.service-line');
        const label = `s${i}`;
        tl.to(panel, { width: ONE_COL, duration: 1, ease: 'power2.inOut' }, label);
        if (desc) tl.to(desc, { opacity: 0, duration: 0.5, ease: 'power2.in' }, label);
        if (line) tl.to(line, { width: 0, duration: 0.6 }, label);
        tl.to({}, { duration: 0.08 });
      });
    });

    return () => mm.revert();
  }, { scope: wrapperRef });

  return (
    <section id="services" ref={wrapperRef} className="services-wrapper relative bg-paper text-ink">
      <div className="services-sticky sticky top-0 h-screen w-full flex flex-col justify-center px-gutter py-8">
        <div className="grid-12 items-baseline border-b border-ink/15 pb-5 mb-6 md:mb-8">
          <span className="swiss-num text-accent col-span-2 md:col-span-1">04</span>
          <span className="eyebrow col-span-6 md:col-span-7">Toolkit</span>
          <span className="eyebrow text-muted col-span-4 text-right hidden md:block">What it&apos;s built with</span>
        </div>

        <div className="services-list flex flex-col md:flex-row w-full flex-1 max-h-[68vh] border-t border-ink/15">
          {services.map((svc, i) => (
            <div
              key={svc.title}
              className="service-panel bg-paper text-ink border-b border-ink/15 p-5 md:p-7 flex flex-col justify-between overflow-hidden relative cursor-pointer group hover:bg-ink hover:text-paper transition-colors duration-300"
              style={{ boxShadow: '1px 0 0 0 color-mix(in srgb, var(--color-ink) 15%, transparent)' }}
            >
              <div>
                <div className="flex justify-between items-start mb-6">
                  <span className="swiss-figure text-muted leading-none group-hover:text-accent transition-colors duration-300" style={{ fontSize: 'clamp(3.5rem, 6vw, 6rem)' }}>{folio(i)}</span>
                </div>
                <h3 className="swiss-h2 whitespace-nowrap mb-4">
                  {svc.title}
                </h3>
                <div className="service-line w-full h-px bg-current opacity-15 mb-4" />
              </div>
              <div className="service-desc">
                <ul className="text-[13px] opacity-60 leading-relaxed space-y-1.5">
                  {svc.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </div>
          ))}

          {/* All Services panel — the single red accent block */}
          <div className="service-panel service-panel-last bg-accent text-paper border-b border-ink/15 p-5 md:p-7 flex flex-col justify-between overflow-hidden relative">
            <div>
              <div className="flex justify-between items-start mb-6">
                <span className="swiss-num text-4xl md:text-5xl opacity-40 leading-none">+</span>
                <span className="text-2xl">↗</span>
              </div>
              <h3 className="swiss-h2 whitespace-nowrap">Always adding</h3>
              <div className="w-full h-px bg-paper/30 my-4" />
            </div>
            <div className="service-desc">
              <p className="text-[13px] leading-relaxed mb-6 opacity-90">The kit grows with every experiment.</p>
              <button
                type="button"
                className="eyebrow inline-flex items-center gap-2 border-b border-paper pb-1 hover:gap-3 transition-all duration-300"
                data-cursor="View"
              >
                See the stack →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
