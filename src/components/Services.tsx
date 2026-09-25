import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { services } from '../data';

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

      panels.forEach((panel, i) => {
        const desc = panel.querySelector<HTMLElement>('.service-desc');
        const line = panel.querySelector<HTMLElement>('.service-line');
        const label = `s${i}`;
        tl.to(panel, { width: 90, duration: 1, ease: 'power2.inOut' }, label);
        if (desc) tl.to(desc, { opacity: 0, duration: 0.5, ease: 'power2.in' }, label);
        if (line) tl.to(line, { width: 0, duration: 0.6 }, label);
        tl.to({}, { duration: 0.08 });
      });
    });

    return () => mm.revert();
  }, { scope: wrapperRef });

  return (
    <section id="services" ref={wrapperRef} className="services-wrapper relative bg-paper text-ink">
      <div className="services-sticky sticky top-0 h-screen w-full flex flex-col justify-center px-6 md:px-10 py-8">
        <div className="grid grid-cols-12 gap-4 items-baseline border-b border-ink/15 pb-5 mb-6 md:mb-8">
          <span className="swiss-num text-accent col-span-2 md:col-span-1">04</span>
          <span className="eyebrow col-span-6 md:col-span-7">Toolkit</span>
          <span className="eyebrow text-muted col-span-4 text-right hidden md:block">What it&apos;s built with</span>
        </div>

        <div className="services-list flex flex-col md:flex-row w-full flex-1 max-h-[68vh] border-t border-l border-ink/15">
          {services.map((svc) => (
            <div
              key={svc.title}
              className="service-panel bg-paper text-ink border-b border-r border-ink/15 p-5 md:p-7 flex flex-col justify-between overflow-hidden relative cursor-pointer group hover:bg-ink hover:text-paper transition-colors duration-300"
            >
              <div>
                <div className="flex justify-between items-start mb-6">
                  <span className="swiss-num text-4xl md:text-5xl text-muted leading-none group-hover:text-accent transition-colors duration-300">{svc.index.replace(/[()]/g, '')}</span>
                </div>
                <h3 className="display text-2xl md:text-3xl font-bold whitespace-nowrap mb-4">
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
          <div className="service-panel service-panel-last bg-accent text-paper border-b border-r border-ink/15 p-5 md:p-7 flex flex-col justify-between overflow-hidden relative">
            <div>
              <div className="flex justify-between items-start mb-6">
                <span className="swiss-num text-4xl md:text-5xl opacity-40 leading-none">+</span>
                <span className="text-2xl">↗</span>
              </div>
              <h3 className="display text-2xl md:text-3xl font-bold whitespace-nowrap">Always adding</h3>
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
