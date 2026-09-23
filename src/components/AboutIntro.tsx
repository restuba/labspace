import { about } from '../data';

// Reveal animation is handled centrally in App.tsx via initRevealLines()
export default function AboutIntro() {
  return (
    <section id="about-intro" className="bg-paper text-primary pt-32 md:pt-48 pb-24 md:pb-40 px-6 md:px-10">
      {/* Eyebrow + coordinate, mepet edge */}
      <div className="flex items-center justify-between border-b border-primary/15 pb-5 mb-16 md:mb-24">
        <span className="reveal-line eyebrow inline-block" data-reveal>
          [ 00 —
          {' '}
          {about.label}
          {' '}
          ]
        </span>
        <span className="eyebrow opacity-30 hidden md:inline">↓ Scroll</span>
      </div>

      {/* Oversized statement — no max-width, breaks toward the left edge */}
      <p className="display text-[10.5vw] md:text-[7.2vw] font-medium uppercase max-w-[16ch]">
        {about.lines.map((line, i) => (
          <span key={i} className="reveal-line" data-reveal>{line}</span>
        ))}
      </p>
    </section>
  );
}
