import { expertiseHeading } from '../data';

// Reveal animation is handled centrally in App.tsx via initRevealLines()
export default function ExpertiseHeading() {
  return (
    <section
      id="expertise-heading"
      className="bg-accent text-ink py-24 md:py-40 px-6 md:px-10 relative overflow-hidden"
    >
      {/* Eyebrow row */}
      <div className="flex items-center justify-between border-b border-ink/20 pb-5 mb-14 md:mb-20">
        <span className="reveal-line eyebrow inline-block" data-reveal>
          [ 02 —
          {' '}
          {expertiseHeading.label}
          {' '}
          ]
        </span>
        <span className="eyebrow hidden md:inline">✳ ✳ ✳</span>
      </div>

      {/* Giant ink-on-lime statement, mepet edge */}
      <h2 className="display display-tight text-[13vw] md:text-[8.5vw] font-semibold uppercase">
        {expertiseHeading.lines.map((line, i) => (
          <span key={i} className="reveal-line" data-reveal>{line}</span>
        ))}
      </h2>
    </section>
  );
}
