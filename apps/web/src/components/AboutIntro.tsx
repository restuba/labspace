import { about } from '../data';

// Reveal animation is handled centrally in App.tsx via initRevealLines()
export default function AboutIntro() {
  const body = about.lines.join(' ');

  return (
    <section id="about-intro" className="relative bg-paper text-ink section-pad px-gutter overflow-hidden">
      {/* Numbered header */}
      <div className="grid-12 hairline-b pb-4 mb-12 md:mb-20 items-baseline">
        <span className="swiss-num text-accent col-span-2 md:col-span-1">01</span>
        <span className="eyebrow col-span-6" data-reveal>{about.label}</span>
        <span className="eyebrow text-subtle col-span-4 md:col-span-5 text-right">01 / 06</span>
      </div>

      <div className="grid-12 gap-y-10 items-start">
        {/* Giant figure as a graphic element */}
        <div className="col-span-12 md:col-span-4">
          <span className="swiss-figure block text-accent">01</span>
        </div>

        {/* Statement, flush-left, spanning the right measure */}
        <div className="col-span-12 md:col-span-8">
          <h2 className="swiss-h1 mb-10 max-w-[16ch]">
            {about.lines.map((line, i) => (
              <span key={i} className="reveal-line" data-reveal>{line}</span>
            ))}
          </h2>
          {/* Justified body block in a narrow column */}
          <p className="swiss-justify on-paper-body leading-relaxed max-w-md" data-reveal>
            {body}
            {' '}
            Every experiment here starts as a question and ends either shipped or archived — both count as an answer.
          </p>
        </div>
      </div>
    </section>
  );
}
