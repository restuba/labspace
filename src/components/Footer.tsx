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
    <footer ref={footerRef} className="dark-section bg-ink text-paper/70 px-6 md:px-10 pt-16 md:pt-24 pb-8" data-section-reveal>
      {/* Info grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-paper/15 pt-10 mb-16 md:mb-24" data-section-reveal-item>
        <div>
          <span className="eyebrow opacity-60 block mb-3">Name</span>
          <p className="text-sm text-paper">{footer.personal.name}</p>
        </div>
        <div>
          <span className="eyebrow opacity-60 block mb-3">Location</span>
          <p className="text-sm text-paper">{footer.personal.location}</p>
        </div>
        <div>
          <span className="eyebrow opacity-60 block mb-3">Email</span>
          <a href={`mailto:${footer.personal.email}`} className="text-sm footer-link text-paper inline-block" data-cursor="Email">
            {footer.personal.email}
          </a>
        </div>
        <div>
          <span className="eyebrow opacity-60 block mb-3">Social</span>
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

      {/* Giant edge-to-edge wordmark */}
      <div data-section-reveal-item>
        <h2 className="display font-semibold uppercase text-accent leading-[0.8] text-[26vw] md:text-[22vw] -ml-1">
          {site.name}
        </h2>
      </div>

      <div className="border-t border-paper/10 pt-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4" data-section-reveal-item>
        <span className="eyebrow opacity-40">
          &copy;
          {' '}
          {site.year}
          {' '}
          {footer.personal.name}
        </span>
        <span className="eyebrow opacity-40">A personal playground — always half-finished</span>
      </div>
    </footer>
  );
}
