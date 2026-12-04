interface BottomStatsBarProps {
  totalPairs: number;
  passingPairs: number;
  aaLargePairs: number;
  failingPairs: number;
  onJumpToFailing?: () => void;
}

export function BottomStatsBar({
  totalPairs,
  passingPairs,
  aaLargePairs,
  failingPairs,
  onJumpToFailing,
}: BottomStatsBarProps) {
  return (
    <footer className="h-9 shrink-0 border-t border-zinc-800/80 bg-[#09090B] px-4 flex items-center justify-between text-xs">
      <div className="flex items-center gap-4 sm:gap-6">
        <div className="flex items-center gap-1.5">
          <span className="text-zinc-500">Total Pairs</span>
          <span className="font-mono font-semibold text-zinc-200">{totalPairs}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-zinc-500">Passing</span>
          <span className="font-mono font-semibold text-emerald-400">{passingPairs}</span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          <span className="text-zinc-500">Large Only</span>
          <span className="font-mono font-semibold text-amber-400">{aaLargePairs}</span>
        </div>

        <button
          type="button"
          onClick={onJumpToFailing}
          disabled={failingPairs === 0 || !onJumpToFailing}
          title={failingPairs > 0 ? 'Click to inspect a failing pair' : undefined}
          className={`flex items-center gap-1.5 rounded px-1.5 py-0.5 -mx-1.5 transition-colors ${
            failingPairs > 0 && onJumpToFailing
              ? 'hover:bg-rose-500/10 cursor-pointer'
              : 'cursor-default'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-rose-500" />
          <span className="text-zinc-500">Failing</span>
          <span className="font-mono font-semibold text-rose-400">{failingPairs}</span>
        </button>
      </div>

      <span className="hidden md:inline-block font-mono text-[11px] text-zinc-600">
        WCAG 2.1 · sRGB Relative Luminance
      </span>
    </footer>
  );
}
