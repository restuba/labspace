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
    <section id="services" ref={wrapperRef} className="services-wrapper relative bg-ink">
      <div className="services-sticky sticky top-0 h-screen w-full flex flex-col justify-center px-6 md:px-10 py-8">
        <div className="flex items-center justify-between border-b border-paper/15 pb-5 mb-6 md:mb-8">
          <span className="eyebrow text-paper">[ Toolkit ]</span>
          <span className="eyebrow text-accent hidden md:inline">What it&apos;s built with</span>
        </div>

        <div className="services-list flex flex-col md:flex-row w-full flex-1 max-h-[68vh] border-t border-l border-paper/20">
          {services.map((svc) => (
            <div
              key={svc.title}
              className="service-panel bg-ink text-paper border-b border-r border-paper/20 p-5 md:p-7 flex flex-col justify-between overflow-hidden relative cursor-pointer group hover:bg-paper hover:text-ink transition-colors duration-300"
            >
              <div>
                <div className="flex justify-between items-start mb-6">
                  <span className="display text-5xl md:text-6xl font-semibold opacity-15 leading-none">{svc.index.replace(/[()]/g, '')}</span>
                </div>
                <h3 className="display text-2xl md:text-3xl font-semibold uppercase whitespace-nowrap group-hover:text-accent transition-colors duration-300 mb-4">
                  {svc.title}
                </h3>
                <div className="service-line w-full h-px bg-current opacity-15 mb-4" />
              </div>
              <div className="service-desc">
                <ul className="text-[13px] font-mono opacity-60 leading-relaxed space-y-1.5">
                  {svc.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </div>
          ))}

          {/* All Services panel — full lime block */}
          <div className="service-panel service-panel-last bg-accent text-ink border-b border-r border-paper/20 p-5 md:p-7 flex flex-col justify-between overflow-hidden relative">
            <div>
              <div className="flex justify-between items-start mb-6">
                <span className="display text-5xl md:text-6xl font-semibold opacity-20 leading-none">✳</span>
                <span className="text-2xl">↗</span>
              </div>
              <h3 className="display text-2xl md:text-3xl font-semibold uppercase whitespace-nowrap">Always adding</h3>
              <div className="w-full h-px bg-ink/20 my-4" />
            </div>
            <div className="service-desc">
              <p className="text-[13px] font-mono leading-relaxed mb-6 opacity-70">The kit grows with every experiment.</p>
              <button
                type="button"
                className="px-6 py-3 bg-ink text-accent text-[13px] font-mono font-semibold uppercase tracking-widest hover:bg-ink/90 active:scale-[0.98] transition-all duration-300"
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
