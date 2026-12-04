import { ArrowLeftRight, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import type { ColorToken } from '../types/palette';
import type { LiveUiSlotKey } from './LiveUiSimulator';
import {
  findNearestAccessibleShade,
  formatRatio,
  getBetterPaletteSuggestions,
  getContrastRatio,
  getWcagRating,
} from '../utils/colorMath';

interface RightInspectorProps {
  tokens: ColorToken[];
  bgToken: ColorToken | undefined;
  fgToken: ColorToken | undefined;
  onChangePair: (pair: { bgId: string; fgId: string }) => void;
  onSwapPair: () => void;
  onApplyAutoFix: (tokenId: string, newHex: string) => void;
  onApplyToLiveUi?: (slot: LiveUiSlotKey, tokenId: string) => void;
}

export function RightInspector({
  tokens = [],
  bgToken,
  fgToken,
  onChangePair,
  onSwapPair,
  onApplyAutoFix,
  onApplyToLiveUi,
}: RightInspectorProps) {
  if (!bgToken || !fgToken) {
    return (
      <aside className="w-full lg:w-[320px] xl:w-[340px] shrink-0 border-t lg:border-t-0 lg:border-l border-zinc-800/80 bg-[#0B0B0E] p-4 flex items-center justify-center text-xs text-zinc-500">
        Select a pair from the Contrast Matrix to inspect.
      </aside>
    );
  }

  const ratio = getContrastRatio(bgToken.hex, fgToken.hex);
  const rating = getWcagRating(ratio);
  const passesNormal = ratio >= 4.5;
  const passesLarge = ratio >= 3.0;
  const passesAAA = ratio >= 7.0;

  const autoFix = findNearestAccessibleShade(fgToken.hex, bgToken.hex, 4.5);
  const paletteSuggestions = getBetterPaletteSuggestions(fgToken.hex, bgToken.hex);

  return (
    <aside className="w-full lg:w-[320px] xl:w-[340px] shrink-0 border-t lg:border-t-0 lg:border-l border-zinc-800/80 bg-[#0B0B0E] flex flex-col lg:h-full lg:overflow-y-auto">
      <div className="px-4 py-2.5 border-b border-zinc-800/80 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Pair Inspector
        </span>
        <button
          type="button"
          onClick={onSwapPair}
          title="Swap foreground and background"
          className="h-6 px-2 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-medium text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
        >
          <ArrowLeftRight className="w-3 h-3" />
          <span>Swap</span>
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Selected Tokens */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 block mb-1">
              Text Color
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className="w-3.5 h-3.5 rounded-xs border border-white/15 shrink-0"
                style={{ backgroundColor: fgToken.hex }}
              />
              <select
                aria-label="Select text color token"
                value={fgToken.id}
                onChange={(e) => onChangePair({ bgId: bgToken.id, fgId: e.target.value })}
                className="w-full min-w-0 bg-transparent font-mono text-xs text-zinc-100 focus:outline-none cursor-pointer truncate"
              >
                {tokens.map((t) => (
                  <option key={t.id} value={t.id} className="bg-zinc-900 text-zinc-100">
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <span className="font-mono text-[11px] text-zinc-400 mt-1 block">{fgToken.hex}</span>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 block mb-1">
              Background
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className="w-3.5 h-3.5 rounded-xs border border-white/15 shrink-0"
                style={{ backgroundColor: bgToken.hex }}
              />
              <select
                aria-label="Select background token"
                value={bgToken.id}
                onChange={(e) => onChangePair({ bgId: e.target.value, fgId: fgToken.id })}
                className="w-full min-w-0 bg-transparent font-mono text-xs text-zinc-100 focus:outline-none cursor-pointer truncate"
              >
                {tokens.map((t) => (
                  <option key={t.id} value={t.id} className="bg-zinc-900 text-zinc-100">
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <span className="font-mono text-[11px] text-zinc-400 mt-1 block">{bgToken.hex}</span>
          </div>
        </div>

        {/* Contrast Score */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-zinc-400">Contrast Ratio</span>
            <span
              className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold border ${
                passesNormal
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : passesLarge
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
              }`}
            >
              {rating}
            </span>
          </div>

          <div className="mt-1 font-mono text-3xl font-bold tracking-tight text-zinc-50">
            {formatRatio(ratio)} <span className="text-zinc-500 text-xl">: 1</span>
          </div>

          <div className="mt-3 pt-3 border-t border-zinc-800/80 grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between rounded-md bg-zinc-900/70 px-2.5 py-1.5 border border-zinc-800/70">
              <span className="text-zinc-400">Normal (4.5)</span>
              {passesNormal ? (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  PASS
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-rose-400 font-semibold">
                  <XCircle className="w-3.5 h-3.5" />
                  FAIL
                </span>
              )}
            </div>

            <div className="flex items-center justify-between rounded-md bg-zinc-900/70 px-2.5 py-1.5 border border-zinc-800/70">
              <span className="text-zinc-400">Large (3.0)</span>
              {passesLarge ? (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  PASS
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-rose-400 font-semibold">
                  <XCircle className="w-3.5 h-3.5" />
                  FAIL
                </span>
              )}
            </div>
          </div>

          {passesAAA && (
            <p className="mt-2 text-[11px] text-emerald-400/90">
              ✓ Best contrast (AAA · 7:1+)
            </p>
          )}
        </div>

        {/* Interactive Text Preview */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-zinc-400 block">Live Typography Preview</span>
          <div
            className="rounded-xl border border-zinc-800 p-4 space-y-2.5"
            style={{ backgroundColor: bgToken.hex, color: fgToken.hex }}
          >
            <p className="text-xl font-bold tracking-tight leading-snug">
              Large Heading Text (20px)
            </p>
            <p className="text-sm font-semibold">
              Bold UI Label (14px Semibold)
            </p>
            <p className="text-sm leading-relaxed">
              Normal body copy at 14px. Good contrast keeps interfaces effortless to scan in any lighting.
            </p>
          </div>
        </div>

        {/* Smart Auto-Fix Engine */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-xs font-semibold text-zinc-200">Smart Auto-Fix</span>
            </div>
            <span className="font-mono text-[10px] text-zinc-500">HSL Lightness</span>
          </div>

          {!autoFix.changed ? (
            <p className="text-xs text-emerald-400/90">
              This pair already meets WCAG AA Normal Text (≥ 4.5:1). No adjustment needed.
            </p>
          ) : (
            <>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Adjusts <code className="font-mono text-zinc-300">{fgToken.name}</code> lightness{' '}
                ({autoFix.direction}) while preserving Hue &amp; Saturation to reach ≥ 4.5:1.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-zinc-800 overflow-hidden">
                  <div
                    className="h-10 flex items-center justify-center text-xs font-semibold"
                    style={{ backgroundColor: bgToken.hex, color: fgToken.hex }}
                  >
                    Before
                  </div>
                  <div className="bg-zinc-950 px-2 py-1 flex items-center justify-between font-mono text-[10px] text-zinc-400">
                    <span>{fgToken.hex}</span>
                    <span className="text-rose-400">{formatRatio(ratio)}:1</span>
                  </div>
                </div>

                <div className="rounded-lg border border-emerald-500/30 overflow-hidden">
                  <div
                    className="h-10 flex items-center justify-center text-xs font-semibold"
                    style={{ backgroundColor: bgToken.hex, color: autoFix.fixedHex }}
                  >
                    After
                  </div>
                  <div className="bg-zinc-950 px-2 py-1 flex items-center justify-between font-mono text-[10px] text-zinc-200">
                    <span>{autoFix.fixedHex}</span>
                    <span className="text-emerald-400">{formatRatio(autoFix.newRatio)}:1</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onApplyAutoFix(fgToken.id, autoFix.fixedHex)}
                className="w-full h-8 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Apply Fix to {fgToken.name}
              </button>
            </>
          )}

          {paletteSuggestions.length > 0 && (
            <div className="pt-2.5 border-t border-zinc-800/80 space-y-2">
              <span className="text-[11px] font-medium text-zinc-400 block">
                Better Palette Suggestions for {fgToken.name}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {paletteSuggestions.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => onApplyAutoFix(fgToken.id, s.hex)}
                    title={`Apply ${s.hex} (${formatRatio(s.ratio)}:1)`}
                    className="rounded-lg border border-zinc-800 hover:border-blue-500/60 bg-zinc-950 p-1.5 text-left transition-colors cursor-pointer"
                  >
                    <div
                      className="h-5 rounded border border-white/10 mb-1 flex items-center justify-center text-[10px] font-semibold"
                      style={{ backgroundColor: bgToken.hex, color: s.hex }}
                    >
                      Aa
                    </div>
                    <div className="text-[10px] font-medium text-zinc-200 truncate">{s.label}</div>
                    <div className="font-mono text-[9px] text-zinc-400">{s.hex}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {onApplyToLiveUi && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3.5 space-y-2">
            <span className="text-xs font-semibold text-zinc-200 block">
              Apply {fgToken.name} to Live UI Part
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { slot: 'textPrimary', label: 'Text' },
                  { slot: 'textMuted', label: 'Muted' },
                  { slot: 'bgSurface', label: 'Card BG' },
                  { slot: 'bgCanvas', label: 'Page BG' },
                  { slot: 'accent', label: 'Button BG' },
                  { slot: 'buttonText', label: 'Button Text' },
                  { slot: 'status', label: 'Alert' },
                ] as Array<{ slot: LiveUiSlotKey; label: string }>
              ).map((item) => (
                <button
                  key={item.slot}
                  type="button"
                  onClick={() => onApplyToLiveUi(item.slot, fgToken.id)}
                  className="h-6 px-2 rounded bg-zinc-950 hover:bg-blue-600 border border-zinc-800 hover:border-blue-500 text-[11px] font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
