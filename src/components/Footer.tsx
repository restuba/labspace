import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { site, footer } from '../data';

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const footerElement = footerRef.current;
    if (!footerElement) return;

    const children = footerElement.querySelectorAll<HTMLElement>('[data-section-reveal-item]');
    if (!children.length) return;

    gsap.from(children, {
      y: 60,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.12,
      scrollTrigger: {
        trigger: footerElement,
        start: 'top 80%',
        once: true,
      },
    });
  }, { scope: footerRef });

  return (
    <footer ref={footerRef} className="dark-section bg-ink on-ink-body px-gutter pt-16 md:pt-24 pb-8" data-section-reveal>
      {/* Info grid — aligned to the 12-column system */}
      <div className="grid-12 gap-y-8 border-t border-paper/20 pt-10 mb-16 md:mb-24" data-section-reveal-item>
        <div className="col-span-6 md:col-span-3">
          <span className="eyebrow text-muted block mb-3">Name</span>
          <p className="text-sm text-paper">{footer.personal.name}</p>
        </div>
        <div className="col-span-6 md:col-span-3">
          <span className="eyebrow text-muted block mb-3">Location</span>
          <p className="text-sm text-paper">{footer.personal.location}</p>
        </div>
        <div className="col-span-6 md:col-span-3">
          <span className="eyebrow text-muted block mb-3">Email</span>
          <a href={`mailto:${footer.personal.email}`} className="text-sm footer-link text-paper inline-block" data-cursor="Email">
            {footer.personal.email}
          </a>
        </div>
        <div className="col-span-6 md:col-span-3">
          <span className="eyebrow text-muted block mb-3">Social</span>
          <ul className="flex flex-col gap-1.5 text-sm">
            {footer.social.map((item) => (
              <li key={item.label}>
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="footer-link text-paper" data-magnetic="0.2" data-cursor="Visit ↗">
                  {item.label}
                  {' '}
                  ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Wordmark — sized to sit fully within the gutters on one line, so the
          red period (the single accent) stays visible; not clipped by bleed. */}
      <div data-section-reveal-item className="mb-10 md:mb-16">
        <h2 className="lowercase text-paper font-extrabold leading-[0.8] tracking-[-0.05em] whitespace-nowrap" style={{ fontSize: 'min(15.5vw, 22vh)' }}>
          {site.name}
          <span className="text-accent">.</span>
        </h2>
      </div>

      <div className="border-t border-paper/20 pt-6 grid-12 items-baseline" data-section-reveal-item>
        <span className="eyebrow text-muted col-span-12 md:col-span-6">
          &copy;
          {' '}
          {site.year}
          {' '}
          {footer.personal.name}
        </span>
        <span className="eyebrow text-muted col-span-12 md:col-span-6 md:text-right">A personal playground — always half-finished</span>
      </div>
    </footer>
  );
}
