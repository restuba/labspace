import { about } from '../data';

// Reveal animation is handled centrally in App.tsx via initRevealLines()
export default function AboutIntro() {
  const body = about.lines.join(' ');

  return (
    <section id="about-intro" className="relative bg-paper text-ink pt-28 md:pt-40 pb-24 md:pb-36 px-gutter overflow-hidden">
      {/* Numbered header */}
      <div className="grid-12 hairline-b pb-4 mb-12 md:mb-20 items-baseline">
        <span className="eyebrow col-span-6" data-reveal>{about.label}</span>
        <span className="eyebrow text-muted col-span-6 text-right">Indonesia</span>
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
          <p className="swiss-justify text-ink/70 leading-relaxed max-w-md" data-reveal>
            {body}
            {' '}
            Every experiment here starts as a question and ends either shipped or archived — both count as an answer.
          </p>
        </div>
      </div>
    </section>
  );
}
