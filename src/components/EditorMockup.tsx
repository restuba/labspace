/**
 * Hand-built preview of the Tatalaku editor: a browser chrome frame wrapping a
 * sidebar + block editor. Pure markup so it stays crisp at any size and needs
 * no image asset.
 *
 * ponytail: placeholder until a real screenshot/GIF exists. Swap the usages
 * (card media slot + modal hero) for an <img>/<video> once assets land.
 *
 * `variant` only changes sizing — 'compact' fits a card media slot, 'full'
 * fills the modal hero. Structure is identical so there's one source of truth.
 */
export default function EditorMockup({ variant }: { variant: 'compact' | 'full' }) {
  const compact = variant === 'compact';
  const url = compact ? 'tatalaku.up.railway.app' : 'tatalaku.up.railway.app/workspace';

  return (
    <div
      className={`tatalaku-mockup relative overflow-hidden border border-paper/15 bg-gradient-to-b from-[#141414] to-[#0B0B0B] shadow-2xl select-none ${compact ? 'w-full max-w-md' : 'w-full'}`}
      aria-hidden="true"
    >
      {/* Browser chrome */}
      <div className={`flex items-center gap-2 border-b border-paper/10 bg-paper/[0.03] ${compact ? 'px-3 h-8' : 'px-4 h-10'}`}>
        <span className={`bg-paper/15 ${compact ? 'w-2 h-2' : 'w-3 h-3'}`} />
        <span className={`bg-paper/15 ${compact ? 'w-2 h-2' : 'w-3 h-3'}`} />
        <span className={`bg-accent ${compact ? 'w-2 h-2' : 'w-3 h-3'}`} />
        <div className={`flex-1 bg-paper/[0.04] flex items-center px-3 ${compact ? 'ml-2 h-4' : 'ml-4 h-5'}`}>
          <span className="text-[10px] font-mono text-paper/30 truncate">{url}</span>
        </div>
      </div>

      {/* Body: sidebar + editor */}
      <div className={`flex ${compact ? 'h-40 md:h-48' : 'h-[320px] md:h-[420px]'}`}>
        {/* Sidebar */}
        <div className={`hidden sm:flex flex-col shrink-0 border-r border-paper/10 ${compact ? 'w-24 p-3 gap-2' : 'w-44 p-5 gap-4'}`}>
          <div className="flex items-center gap-2">
            <span className={`bg-accent ${compact ? 'w-4 h-4' : 'w-5 h-5'}`} />
            {!compact && <span className="h-2 w-16 bg-paper/15" />}
          </div>
          <div className={`flex flex-col ${compact ? 'gap-2 mt-1' : 'gap-2.5 mt-2'}`}>
            <span className={`bg-paper/20 ${compact ? 'h-1.5 w-16' : 'h-2 w-28'}`} />
            <span className={`bg-paper/10 ${compact ? 'h-1.5 w-12' : 'h-2 w-20'}`} />
            <span className={`bg-paper/10 ${compact ? 'h-1.5 w-14' : 'h-2 w-24'}`} />
            {!compact && <span className="h-2 w-16 bg-paper/10" />}
          </div>
          {!compact && (
            <div className="mt-auto flex items-center gap-2">
              <span className="w-6 h-6 bg-paper/10" />
              <span className="h-2 w-14 bg-paper/10" />
            </div>
          )}
        </div>

        {/* Editor canvas */}
        <div className={`flex-1 flex flex-col ${compact ? 'p-4 md:p-5 gap-2.5' : 'p-6 md:p-10 gap-4'}`}>
          {/* Title block */}
          <div className="mock-block">
            <span className={`block bg-paper/80 ${compact ? 'h-3 w-2/3' : 'h-6 w-2/3'}`} />
          </div>
          {/* Paragraph */}
          <div className={`mock-block flex flex-col ${compact ? 'gap-1.5' : 'gap-2.5'}`}>
            <span className={`block w-full bg-paper/20 ${compact ? 'h-1.5' : 'h-2.5'}`} />
            <span className={`block w-11/12 bg-paper/20 ${compact ? 'h-1.5' : 'h-2.5'}`} />
            <span className={`block w-4/5 bg-paper/20 ${compact ? 'h-1.5' : 'h-2.5'}`} />
          </div>
          {/* Heading */}
          <div className={`mock-block ${compact ? '' : 'mt-2'}`}>
            <span className={`block bg-paper/60 ${compact ? 'h-2.5 w-1/2' : 'h-4 w-1/2'}`} />
          </div>
          {/* Bulleted list */}
          <div className={`mock-block flex flex-col ${compact ? 'gap-2' : 'gap-3'}`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className="flex items-center gap-2.5">
                <span className="bg-accent shrink-0 w-1.5 h-1.5" />
                <span className={`block bg-paper/20 ${compact ? 'h-1.5' : 'h-2.5'}`} style={{ width: `${70 - i * 12}%` }} />
              </span>
            ))}
          </div>
          {/* Cursor line — blinking caret hints "live editing" */}
          <div className="mock-block flex items-center gap-0.5">
            <span className={`block w-1/3 bg-paper/20 ${compact ? 'h-1.5' : 'h-2.5'}`} />
            <span className={`mock-caret block w-px bg-accent ${compact ? 'h-3' : 'h-4'}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
