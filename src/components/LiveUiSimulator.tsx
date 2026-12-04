import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Search, Sparkles } from 'lucide-react';
import type { ColorToken, SelectedPair, VisionMode } from '../types/palette';
import {
  findNearestAccessibleShade,
  formatRatio,
  getContrastRatio,
  getRelativeLuminance,
} from '../utils/colorMath';

export type LiveUiSlotKey =
  | 'bgCanvas'
  | 'bgSurface'
  | 'textPrimary'
  | 'textMuted'
  | 'accent'
  | 'buttonText'
  | 'border'
  | 'status';

interface LiveUiSimulatorProps {
  tokens: ColorToken[];
  slotOverrides?: Partial<Record<LiveUiSlotKey, string>>;
  onChangeSlot?: (slot: LiveUiSlotKey, tokenId: string) => void;
  onInspectPair?: (pair: SelectedPair) => void;
  onApplyFix?: (tokenId: string, newHex: string) => void;
}

const VISION_OPTIONS: Array<{ value: VisionMode; label: string }> = [
  { value: 'normal', label: 'Normal Vision' },
  { value: 'protanopia', label: 'Protanopia (Red-Blind)' },
  { value: 'deuteranopia', label: 'Deuteranopia (Green-Blind)' },
  { value: 'tritanopia', label: 'Tritanopia (Blue-Blind)' },
  { value: 'achromatopsia', label: 'Achromatopsia (Monochrome)' },
];

const CVD_MATRICES: Record<Exclude<VisionMode, 'normal'>, string> = {
  protanopia:
    '0.567 0.433 0     0 0 ' +
    '0.558 0.442 0     0 0 ' +
    '0     0.242 0.758 0 0 ' +
    '0     0     0     1 0',
  deuteranopia:
    '0.625 0.375 0   0 0 ' +
    '0.700 0.300 0   0 0 ' +
    '0     0.300 0.7 0 0 ' +
    '0     0     0   1 0',
  tritanopia:
    '0.950 0.050 0     0 0 ' +
    '0     0.433 0.567 0 0 ' +
    '0     0.475 0.525 0 0 ' +
    '0     0     0     1 0',
  achromatopsia:
    '0.2126 0.7152 0.0722 0 0 ' +
    '0.2126 0.7152 0.0722 0 0 ' +
    '0.2126 0.7152 0.0722 0 0 ' +
    '0      0      0      1 0',
};

export function LiveUiSimulator({
  tokens = [],
  slotOverrides = {},
  onChangeSlot,
  onInspectPair,
  onApplyFix,
}: LiveUiSimulatorProps) {
  const [visionMode, setVisionMode] = useState<VisionMode>('normal');
  const [inputValue, setInputValue] = useState('hello@example.com');
  const [hoveredBtn, setHoveredBtn] = useState<'cancel' | 'save' | null>(null);

  const defaultIds = useMemo(() => {
    const findIdByRole = (role: ColorToken['role'], fallbackIdx: number) =>
      tokens.find((t) => t.role === role)?.id ?? tokens[fallbackIdx % Math.max(1, tokens.length)]?.id ?? '';

    const bgId = findIdByRole('background', 0);

    return {
      bgCanvas: bgId,
      bgSurface: findIdByRole('surface', 1),
      textPrimary: findIdByRole('text', 2),
      textMuted: findIdByRole('muted', 3),
      accent: findIdByRole('accent', 4),
      buttonText: bgId,
      border: findIdByRole('border', 5),
      status: findIdByRole('status', 6),
    };
  }, [tokens]);

  const getTokenHex = (slot: LiveUiSlotKey, fallbackHex: string) => {
    const overrideId = slotOverrides[slot];
    const overrideToken = overrideId ? tokens.find((t) => t.id === overrideId) : undefined;
    const defaultToken = tokens.find((t) => t.id === defaultIds[slot]);
    return overrideToken?.hex ?? defaultToken?.hex ?? fallbackHex;
  };

  const getActiveId = (slot: LiveUiSlotKey) => {
    const overrideId = slotOverrides[slot];
    if (overrideId && tokens.some((t) => t.id === overrideId)) return overrideId;
    return defaultIds[slot];
  };

  const resolved = {
    bgCanvas: getTokenHex('bgCanvas', '#09090B'),
    bgSurface: getTokenHex('bgSurface', '#18181B'),
    textPrimary: getTokenHex('textPrimary', '#FAFAFA'),
    textMuted: getTokenHex('textMuted', '#A1A1AA'),
    accent: getTokenHex('accent', '#3B82F6'),
    buttonText: getTokenHex('buttonText', '#FAFAFA'),
    border: getTokenHex('border', '#27272A'),
    status: getTokenHex('status', '#10B981'),
  };

  const slots: Array<{ key: LiveUiSlotKey; label: string }> = [
    { key: 'bgCanvas', label: 'Page BG' },
    { key: 'bgSurface', label: 'Card' },
    { key: 'textPrimary', label: 'Text' },
    { key: 'textMuted', label: 'Muted' },
    { key: 'accent', label: 'Button BG' },
    { key: 'buttonText', label: 'Button Text' },
    { key: 'status', label: 'Alert' },
  ];

  const filterStyle =
    visionMode === 'normal' ? undefined : { filter: `url(#cvd-${visionMode})` };

  const isLightSurface = getRelativeLuminance(resolved.bgSurface) > 0.179;
  const sameBgAndSurface = resolved.bgCanvas === resolved.bgSurface;
  const adaptiveBorder = isLightSurface ? 'rgba(0, 0, 0, 0.18)' : 'rgba(255, 255, 255, 0.16)';
  const adaptiveInsetBg = sameBgAndSurface
    ? isLightSurface
      ? 'rgba(0, 0, 0, 0.05)'
      : 'rgba(255, 255, 255, 0.05)'
    : resolved.bgCanvas;

  const suggestions = (() => {
    const checks: Array<{ label: string; bgSlot: LiveUiSlotKey; fgSlot: LiveUiSlotKey; minRatio: number }> = [
      { label: 'Page · Text', bgSlot: 'bgCanvas', fgSlot: 'textPrimary', minRatio: 4.5 },
      { label: 'Page · Muted', bgSlot: 'bgCanvas', fgSlot: 'textMuted', minRatio: 4.5 },
      { label: 'Card · Text', bgSlot: 'bgSurface', fgSlot: 'textPrimary', minRatio: 4.5 },
      { label: 'Card · Muted', bgSlot: 'bgSurface', fgSlot: 'textMuted', minRatio: 4.5 },
      { label: 'Card · Badge', bgSlot: 'bgCanvas', fgSlot: 'accent', minRatio: 4.5 },
      { label: 'Button · Text', bgSlot: 'accent', fgSlot: 'buttonText', minRatio: 4.5 },
      { label: 'Alert · Text', bgSlot: 'bgSurface', fgSlot: 'status', minRatio: 4.5 },
      { label: 'Alert · Notice', bgSlot: 'status', fgSlot: 'bgCanvas', minRatio: 4.5 },
      { label: 'Card · Border', bgSlot: 'bgSurface', fgSlot: 'border', minRatio: 3.0 },
    ];

    return checks
      .map((item) => {
        const bgId = getActiveId(item.bgSlot);
        const fgId = getActiveId(item.fgSlot);
        const bgHex = resolved[item.bgSlot];
        const fgHex = resolved[item.fgSlot];
        if (!bgId || !fgId || bgId === fgId) return null;

        const ratio = getContrastRatio(bgHex, fgHex);
        if (ratio >= item.minRatio) return null;

        const fix = findNearestAccessibleShade(fgHex, bgHex, item.minRatio);
        if (!fix.changed) return null;

        return {
          label: item.label,
          bgId,
          fgId,
          ratio,
          fixedHex: fix.fixedHex,
          newRatio: fix.newRatio,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  })();

  const handleApplyAll = () => {
    if (!onApplyFix) return;
    const appliedTokens = new Set<string>();
    for (const s of suggestions) {
      if (!appliedTokens.has(s.fgId)) {
        appliedTokens.add(s.fgId);
        onApplyFix(s.fgId, s.fixedHex);
      }
    }
  };

  return (
    <div className="h-full flex flex-col">
      <svg className="sr-only" aria-hidden="true">
        <defs>
          {(Object.keys(CVD_MATRICES) as Array<Exclude<VisionMode, 'normal'>>).map((mode) => (
            <filter key={mode} id={`cvd-${mode}`}>
              <feColorMatrix type="matrix" values={CVD_MATRICES[mode]} />
            </filter>
          ))}
        </defs>
      </svg>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">Live UI Preview</h2>
          <p className="text-xs text-zinc-400">
            See how your colors look together on real components and under color blindness.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400 flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Vision:</span>
          </span>
          <select
            aria-label="Vision Simulator Mode"
            value={visionMode}
            onChange={(e) => setVisionMode(e.target.value as VisionMode)}
            className="h-8 px-2.5 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
          >
            {VISION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-zinc-900 text-zinc-100">
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Simple Slot Mapper Bar */}
      {tokens.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-2">
          {slots.map((slot) => {
            const activeId = getActiveId(slot.key);
            const hex = resolved[slot.key];
            return (
              <label
                key={slot.key}
                className="flex items-center gap-1.5 rounded-md bg-zinc-900/80 border border-zinc-800 px-2 py-1 text-[11px]"
              >
                <span
                  className="w-2.5 h-2.5 rounded-xs border border-white/15 shrink-0"
                  style={{ backgroundColor: hex }}
                />
                <span className="text-zinc-400">{slot.label}:</span>
                <select
                  value={activeId}
                  onChange={(e) => onChangeSlot?.(slot.key, e.target.value)}
                  className="bg-transparent font-mono text-[11px] text-zinc-200 focus:outline-none cursor-pointer max-w-[110px]"
                >
                  {tokens.map((t) => (
                    <option key={t.id} value={t.id} className="bg-zinc-900 text-zinc-100">
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>
      )}

      {/* Live UI Suggestions */}
      {tokens.length > 0 && (
        <div className="mb-3 rounded-lg border border-zinc-800/80 bg-zinc-900/50 px-3 py-2.5">
          {suggestions.length === 0 ? (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>All Live UI pairs (Page, Card, Muted, Badge, Button, Alert, Border) pass readability.</span>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-300 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  Suggestions ({suggestions.length} to improve)
                </span>
                {onApplyFix && suggestions.length > 1 && (
                  <button
                    type="button"
                    onClick={handleApplyAll}
                    className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-blue-600 border border-zinc-700 hover:border-blue-500 text-[10px] font-medium text-zinc-100 cursor-pointer transition-colors"
                  >
                    Apply All Fixes
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {suggestions.map((s) => (
                  <div
                    key={`${s.label}-${s.bgId}-${s.fgId}`}
                    className="inline-flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-950/80 px-2 py-1 text-[11px]"
                  >
                    <button
                      type="button"
                      onClick={() => onInspectPair?.({ bgId: s.bgId, fgId: s.fgId })}
                      className="text-zinc-300 hover:text-white cursor-pointer"
                      title="Inspect this pair"
                    >
                      {s.label}{' '}
                      <span className="font-mono text-amber-400">{formatRatio(s.ratio)}:1</span>
                    </button>
                    <span className="text-zinc-600">→</span>
                    <span className="inline-flex items-center gap-1 font-mono text-zinc-200">
                      <span
                        className="w-2.5 h-2.5 rounded-xs border border-white/20"
                        style={{ backgroundColor: s.fixedHex }}
                      />
                      {s.fixedHex}
                    </span>
                    {onApplyFix && (
                      <button
                        type="button"
                        onClick={() => onApplyFix(s.fgId, s.fixedHex)}
                        className="px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-blue-600 text-[10px] font-medium text-zinc-200 hover:text-white cursor-pointer transition-colors"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tokens.length === 0 ? (
        <div className="flex-1 rounded-xl border border-zinc-800/80 bg-[#0B0B0E] flex items-center justify-center p-6 text-xs text-zinc-500">
          Add color tokens in the left sidebar to preview them on UI components.
        </div>
      ) : (
        <div
          className="flex-1 overflow-y-auto rounded-xl border border-zinc-800/80 p-5 sm:p-6 transition-colors"
          style={{
            backgroundColor: resolved.bgCanvas,
            color: resolved.textPrimary,
            ...filterStyle,
          }}
        >
          <div className="max-w-2xl mx-auto space-y-5">
            {/* Alert Banner */}
            <div
              onClick={() =>
                onInspectPair?.({
                  bgId: getActiveId('bgSurface'),
                  fgId: getActiveId('textPrimary'),
                })
              }
              title="Click to inspect Alert contrast"
              className="rounded-lg p-3.5 border flex items-start gap-3 cursor-pointer transition-transform hover:scale-[1.005]"
              style={{
                backgroundColor: resolved.bgSurface,
                borderColor: resolved.status,
              }}
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: resolved.status }} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold" style={{ color: resolved.textPrimary }}>
                    Sample Alert Banner
                  </p>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                    style={{
                      backgroundColor: resolved.status,
                      color: resolved.bgCanvas,
                    }}
                  >
                    Notice
                  </span>
                </div>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: resolved.textMuted }}>
                  Check if alert text and badges stay easy to read{' '}
                  {visionMode === 'normal'
                    ? 'with your current palette.'
                    : `under ${VISION_OPTIONS.find((v) => v.value === visionMode)?.label}.`}
                </p>
              </div>
            </div>

            {/* Card Component */}
            <div
              className="rounded-xl border p-5 space-y-4 shadow-lg"
              style={{
                backgroundColor: resolved.bgSurface,
                borderColor: sameBgAndSurface ? adaptiveBorder : resolved.border,
                boxShadow: isLightSurface
                  ? '0 8px 24px rgba(0,0,0,0.08)'
                  : '0 12px 32px rgba(0,0,0,0.35)',
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold tracking-tight" style={{ color: resolved.textPrimary }}>
                      Sample Card Title
                    </h3>
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border"
                      style={{
                        borderColor: sameBgAndSurface ? adaptiveBorder : resolved.border,
                        backgroundColor: adaptiveInsetBg,
                        color: resolved.accent,
                      }}
                    >
                      <Sparkles className="w-3 h-3" />
                      Badge
                    </span>
                  </div>
                  <p className="text-xs mt-1" style={{ color: resolved.textMuted }}>
                    Secondary description text using your muted color.
                  </p>
                </div>

                <span
                  className="inline-flex items-center gap-1 text-xs font-medium"
                  style={{ color: resolved.status }}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Active
                </span>
              </div>

              {/* Form Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium" style={{ color: resolved.textPrimary }}>
                  Email Address
                </label>
                <div className="relative">
                  <Search
                    className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: resolved.textMuted }}
                  />
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="w-full h-9 pl-9 pr-3 rounded-lg border text-xs focus:outline-none"
                    style={{
                      backgroundColor: adaptiveInsetBg,
                      borderColor: sameBgAndSurface ? adaptiveBorder : resolved.border,
                      color: resolved.textPrimary,
                    }}
                  />
                </div>
                <p className="text-[11px]" style={{ color: resolved.textMuted }}>
                  Helper caption below the input field.
                </p>
              </div>

              {/* Buttons */}
              <div
                className="pt-3 border-t flex flex-wrap items-center justify-between gap-3"
                style={{ borderColor: sameBgAndSurface ? adaptiveBorder : resolved.border }}
              >
                <span className="text-xs" style={{ color: resolved.textMuted }}>
                  Updated just now
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredBtn('cancel')}
                    onMouseLeave={() => setHoveredBtn(null)}
                    className="h-8 px-3 rounded-lg border text-xs font-medium cursor-pointer transition-all"
                    style={{
                      backgroundColor:
                        hoveredBtn === 'cancel'
                          ? isLightSurface
                            ? 'rgba(0, 0, 0, 0.1)'
                            : 'rgba(255, 255, 255, 0.1)'
                          : adaptiveInsetBg,
                      borderColor: sameBgAndSurface ? adaptiveBorder : resolved.border,
                      color: resolved.textPrimary,
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredBtn('save')}
                    onMouseLeave={() => setHoveredBtn(null)}
                    onClick={() =>
                      onInspectPair?.({
                        bgId: getActiveId('accent'),
                        fgId: getActiveId('buttonText'),
                      })
                    }
                    title="Click to inspect Button contrast"
                    className="h-8 px-3.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
                    style={{
                      backgroundColor: resolved.accent,
                      color: resolved.buttonText,
                      filter:
                        hoveredBtn === 'save'
                          ? getRelativeLuminance(resolved.accent) > 0.35
                            ? 'brightness(0.9)'
                            : 'brightness(1.15)'
                          : undefined,
                    }}
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
