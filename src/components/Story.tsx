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
  const renderLine = (line: string, i: number) => {
    if (line.startsWith('em:')) {
      return (
        <span key={i} className="reveal-line" data-reveal>
          <em>{line.slice(3)}</em>
        </span>
      );
    }
    return <span key={i} className="reveal-line" data-reveal>{line}</span>;
  };

  return (
    <section id="story" ref={wrapperRef} className="story-wrapper relative bg-paper text-primary py-32 md:py-0">
      <div className="story-sticky sticky top-0 min-h-screen w-full flex flex-col md:flex-row items-stretch px-6 md:px-10">
        {/* Desktop image — height animated by GSAP from 0 → 80vh, hard border */}
        <div className="hidden md:flex w-full md:w-[42%] items-center py-20">
          <div ref={imageWrapRef} className="story-image-wrap w-full h-0 overflow-hidden border border-primary/80 grayscale">
            <img
              src={story.image}
              className="w-full h-[80vh] object-cover"
              alt={story.imageAlt}
            />
          </div>
        </div>

        {/* Text — asymmetric, pushed off the image */}
        <div className="w-full md:w-[58%] flex flex-col justify-center md:pl-16 py-20">
          <div className="flex items-center justify-between border-b border-primary/15 pb-5 mb-10">
            <span className="reveal-line eyebrow inline-block" data-reveal>
              [ 04 —
              {story.label}
              {' '}
              ]
            </span>
            <span className="eyebrow opacity-30 hidden md:inline">EST.</span>
          </div>
          <h2 className="display display-tight text-5xl md:text-[5.5vw] font-semibold uppercase mb-8">
            {story.titleLines.map(renderLine)}
          </h2>

          {/* Mobile image */}
          <div className="md:hidden w-full h-[300px] overflow-hidden mb-8 img-reveal border border-primary/80 grayscale">
            <img src={story.image} className="w-full h-full object-cover" alt={story.imageAlt} />
          </div>

          <p className="reveal-line text-base md:text-lg font-mono opacity-60 leading-relaxed max-w-lg border-l-2 border-accent pl-6" data-reveal>
            {story.body}
          </p>
        </div>
      </div>
    </section>
  );
}
