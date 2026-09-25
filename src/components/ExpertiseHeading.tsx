import { expertiseHeading } from '../data';

// Reveal animation is handled centrally in App.tsx via initRevealLines()
export default function ExpertiseHeading() {
  return (
    <section
      id="expertise-heading"
      className="dark-section bg-ink text-paper py-24 md:py-40 px-6 md:px-10"
    >
      {/* Numbered header */}
      <div className="pb-4 mb-14 md:mb-20 grid grid-cols-12 gap-4 items-baseline border-b border-paper/20">
        <span className="swiss-num text-accent col-span-2 md:col-span-1">02</span>
        <span className="reveal-line eyebrow inline-block col-span-10" data-reveal>{expertiseHeading.label}</span>
      </div>

      {/* Statement */}
      <div className="grid grid-cols-12 gap-4">
        <h2 className="display display-tight text-[11vw] md:text-[6.5vw] font-bold col-span-12 md:col-span-11">
          {expertiseHeading.lines.map((line, i) => (
            <span key={i} className="reveal-line" data-reveal>{line}</span>
          ))}
        </h2>
      </div>
    </section>
  );
}
