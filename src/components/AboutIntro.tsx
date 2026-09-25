import { about } from '../data';

// Reveal animation is handled centrally in App.tsx via initRevealLines()
export default function AboutIntro() {
  return (
    <section id="about-intro" className="bg-paper text-ink pt-28 md:pt-40 pb-24 md:pb-36 px-6 md:px-10">
      {/* Numbered section header on a hairline — Swiss index style */}
      <div className="hairline-b pb-4 mb-16 md:mb-24 grid grid-cols-12 gap-4 items-baseline">
        <span className="swiss-num text-accent col-span-2 md:col-span-1">01</span>
        <span className="reveal-line eyebrow inline-block col-span-6" data-reveal>{about.label}</span>
        <span className="eyebrow text-muted col-span-4 md:col-span-5 text-right hidden md:block">Indonesia</span>
      </div>

      {/* Statement — grid-aligned, flush-left, sentence case */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-start-2 md:col-span-10">
          <p className="display text-[8vw] md:text-[4.6vw] font-semibold leading-[1.05] max-w-[18ch]">
            {about.lines.map((line, i) => (
              <span key={i} className="reveal-line" data-reveal>{line}</span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
