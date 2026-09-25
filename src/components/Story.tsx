import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { story } from '../data';

export default function Story() {
  const wrapperRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const wrapper = wrapperRef.current;
    const imageWrap = imageWrapRef.current;
    if (!wrapper || !imageWrap) return;

    gsap.to(imageWrap, {
      height: '80vh',
      ease: 'none',
      scrollTrigger: {
        trigger: wrapper,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.2,
      },
    });

    const img = imageWrap.querySelector<HTMLElement>('img');
    if (img) {
      gsap.to(img, {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapper,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }

    const mobileImg = wrapper.querySelector<HTMLElement>('.img-reveal');
    if (mobileImg) {
      gsap.to(mobileImg, {
        clipPath: 'inset(0 0 0 0)',
        duration: 1.2,
        ease: 'power4.inOut',
        scrollTrigger: {
          trigger: mobileImg,
          start: 'top 85%',
          once: true,
        },
      });
    }
  }, { scope: wrapperRef });
  // "em:" prefix → italic
  // Swiss purist: no italic emphasis — strip the em: marker, set plainly.
  const renderLine = (line: string, i: number) => (
    <span key={i} className="reveal-line" data-reveal>{line.startsWith('em:') ? line.slice(3) : line}</span>
  );

  return (
    <section id="story" ref={wrapperRef} className="story-wrapper relative bg-paper text-ink py-32 md:py-0">
      <div className="story-sticky sticky top-0 min-h-screen w-full grid-12 items-stretch px-gutter">
        {/* Desktop image — columns 1–5, height animated by GSAP 0 → 80vh */}
        <div className="hidden md:flex md:col-span-5 items-center py-20">
          <div ref={imageWrapRef} className="story-image-wrap w-full h-0 overflow-hidden border border-ink/15 grayscale">
            <img
              src={story.image}
              className="w-full h-[80vh] object-cover"
              alt={story.imageAlt}
            />
          </div>
        </div>

        {/* Text — columns 7–12 (column 6 left as a gutter), flush to the grid */}
        <div className="col-span-12 md:col-start-7 md:col-span-6 flex flex-col justify-center py-20">
          <div className="flex items-baseline gap-4 border-b border-ink/15 pb-5 mb-10">
            <span className="swiss-num text-accent">05</span>
            <span className="reveal-line eyebrow inline-block" data-reveal>{story.label}</span>
            <span className="eyebrow text-muted ml-auto hidden md:block">Est. 2019</span>
          </div>
          <h2 className="swiss-h1 mb-8">
            {story.titleLines.map(renderLine)}
          </h2>

          {/* Mobile image */}
          <div className="md:hidden w-full h-[300px] overflow-hidden mb-8 img-reveal border border-ink/15 grayscale">
            <img src={story.image} className="w-full h-full object-cover" alt={story.imageAlt} />
          </div>

          <p className="reveal-line swiss-justify text-base md:text-lg on-paper-body leading-relaxed max-w-lg" data-reveal>
            {story.body}
          </p>
        </div>
      </div>
    </section>
  );
}
