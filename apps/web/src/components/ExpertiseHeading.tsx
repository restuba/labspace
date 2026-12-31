import { expertiseHeading } from '../data';

// Reveal animation is handled centrally in App.tsx via initRevealLines()
export default function ExpertiseHeading() {
  return (
    <section
      id="expertise-heading"
      className="dark-section relative bg-ink text-paper section-pad px-gutter overflow-hidden"
    >
      {/* Red actor — a disc anchored bottom-right */}
      <div
        className="absolute rounded-full swiss-disc z-[1] pointer-events-none"
        style={{
          width: 'clamp(240px, 30vw, 480px)',
          height: 'clamp(240px, 30vw, 480px)',
          bottom: '-12%',
          right: '6%',
        }}
        aria-hidden="true"
      />

      {/* Vertical label on the right edge */}
      <div className="absolute top-0 bottom-0 right-0 flex items-center z-[3] pointer-events-none" style={{ right: 'calc(var(--gutter) - 0.75rem)' }}>
        <span className="vertical-label on-ink-subtle">Toolkit — build, break, rebuild</span>
      </div>

      {/* Numbered header */}
      <div className="grid-12 hairline-b pb-4 mb-14 md:mb-20 items-baseline relative z-[2]">
        <span className="swiss-num text-accent col-span-2 md:col-span-1">02</span>
        <span className="reveal-line eyebrow inline-block col-span-6" data-reveal>{expertiseHeading.label}</span>
        <span className="eyebrow on-ink-subtle col-span-4 md:col-span-5 text-right">02 / 06</span>
      </div>

      {/* Poster headline */}
      <div className="grid-12 relative z-[2] mix-blend-difference">
        <h2 className="swiss-poster-lines text-paper col-span-12">
          {expertiseHeading.lines.map((line, i) => (
            <span key={i} className="reveal-line block" data-reveal>{line}</span>
          ))}
        </h2>
      </div>
    </section>
  );
}
