import { useEffect, useRef, useState } from 'react';
import type { ColorToken, SelectedPair, WcagRating } from '../types/palette';
import { formatRatio, getContrastRatio, getWcagRating } from '../utils/colorMath';

interface ContrastMatrixProps {
  tokens: ColorToken[];
  selectedPair: SelectedPair;
  focusedTokenId?: string | null;
  onSelectPair: (pair: SelectedPair) => void;
  onSelectColumn?: (tokenId: string) => void;
}

function getBadgeStyle(rating: WcagRating): string {
  switch (rating) {
    case 'AAA':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    case 'AA':
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25';
    case 'AA Large':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'Fail':
      return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
  }
}

function getSimpleLabel(rating: WcagRating): string {
  switch (rating) {
    case 'AAA':
      return 'Best';
    case 'AA':
      return 'Pass';
    case 'AA Large':
      return 'Large';
    case 'Fail':
      return 'Fail';
  }
}

type CategoryFilter = 'ALL' | 'bg-text' | 'buttons' | 'status-border';

function matchesRowCategory(
  role: ColorToken['role'],
  category: CategoryFilter,
  hasAccent: boolean,
  hasStatusOrBorder: boolean
): boolean {
  if (category === 'ALL') return true;
  if (category === 'bg-text') return role === 'background' || role === 'surface' || role === 'custom';
  if (category === 'buttons') {
    return (
      role === 'accent' ||
      role === 'background' ||
      role === 'surface' ||
      (!hasAccent && role === 'custom')
    );
  }
  if (category === 'status-border') {
    return (
      role === 'background' ||
      role === 'surface' ||
      role === 'status' ||
      (!hasStatusOrBorder && role === 'custom')
    );
  }
  return true;
}

function matchesColCategory(
  role: ColorToken['role'],
  category: CategoryFilter,
  hasAccent: boolean,
  hasStatusOrBorder: boolean
): boolean {
  if (category === 'ALL') return true;
  if (category === 'bg-text') return role === 'text' || role === 'muted' || role === 'custom';
  if (category === 'buttons') {
    return (
      role === 'accent' ||
      role === 'text' ||
      role === 'background' ||
      (!hasAccent && role === 'custom')
    );
  }
  if (category === 'status-border') {
    return (
      role === 'status' ||
      role === 'border' ||
      role === 'text' ||
      (!hasStatusOrBorder && role === 'custom')
    );
  }
  return true;
}

export function ContrastMatrix({
  tokens,
  selectedPair,
  focusedTokenId,
  onSelectPair,
  onSelectColumn,
}: ContrastMatrixProps) {
  const [ratingFilter, setRatingFilter] = useState<'ALL' | WcagRating>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');
  const columnRefs = useRef<Record<string, HTMLTableCellElement | null>>({});

  useEffect(() => {
    if (!focusedTokenId) return;
    const colEl = columnRefs.current[focusedTokenId];
    if (colEl) {
      colEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [focusedTokenId]);

  const filterOptions: Array<{
    value: 'ALL' | WcagRating;
    label: string;
    dotClass: string;
    activeClass: string;
  }> = [
      {
        value: 'ALL',
        label: 'All',
        dotClass: 'bg-zinc-400',
        activeClass: 'bg-zinc-800 text-zinc-100 border-zinc-600',
      },
      {
        value: 'AAA',
        label: 'Best (7:1+)',
        dotClass: 'bg-emerald-400',
        activeClass: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/50',
      },
      {
        value: 'AA',
        label: 'Pass (4.5:1+)',
        dotClass: 'bg-emerald-500',
        activeClass: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/40',
      },
      {
        value: 'AA Large',
        label: 'Large (3:1+)',
        dotClass: 'bg-amber-400',
        activeClass: 'bg-amber-500/15 text-amber-200 border-amber-500/45',
      },
      {
        value: 'Fail',
        label: 'Fail (<3:1)',
        dotClass: 'bg-rose-400',
        activeClass: 'bg-rose-500/15 text-rose-200 border-rose-500/45',
      },
    ];

  const categoryOptions: Array<{ value: CategoryFilter; label: string }> = [
    { value: 'ALL', label: 'All Categories' },
    { value: 'bg-text', label: 'Background → Text' },
    { value: 'buttons', label: 'Buttons & Accents' },
    { value: 'status-border', label: 'Status & Borders' },
  ];

  const hasAccent = tokens.some((t) => t.role === 'accent');
  const hasStatusOrBorder = tokens.some((t) => t.role === 'status' || t.role === 'border');

  const categoryBgTokens = tokens.filter((bg) =>
    matchesRowCategory(bg.role, categoryFilter, hasAccent, hasStatusOrBorder)
  );
  const categoryFgTokens = tokens.filter((fg) =>
    matchesColCategory(fg.role, categoryFilter, hasAccent, hasStatusOrBorder)
  );

  const visibleBgTokens =
    ratingFilter === 'ALL'
      ? categoryBgTokens
      : categoryBgTokens.filter((bg) =>
        categoryFgTokens.some(
          (fg) =>
            bg.id !== fg.id &&
            getWcagRating(getContrastRatio(bg.hex, fg.hex)) === ratingFilter
        )
      );

  const visibleFgTokens =
    ratingFilter === 'ALL'
      ? categoryFgTokens
      : categoryFgTokens.filter((fg) =>
        categoryBgTokens.some(
          (bg) =>
            bg.id !== fg.id &&
            getWcagRating(getContrastRatio(bg.hex, fg.hex)) === ratingFilter
        )
      );

  return (
    <div className="h-full flex flex-col">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">Contrast Matrix</h2>
          <p className="text-xs text-zinc-400">
            Compare every <span className="text-zinc-200">background (row)</span> with every{' '}
            <span className="text-zinc-200">text color (column)</span>. Click any box to inspect or fix it.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-1 mr-2 pr-2 border-r border-zinc-800">
            {categoryOptions.map((cat) => {
              const isActive = categoryFilter === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() =>
                    setCategoryFilter((prev) =>
                      prev === cat.value && cat.value !== 'ALL' ? 'ALL' : cat.value
                    )
                  }
                  className={`px-2.5 py-1 rounded-md border transition-all cursor-pointer ${isActive
                      ? 'bg-blue-500/15 text-blue-200 border-blue-500/50 font-medium'
                      : 'bg-zinc-900/60 text-zinc-400 border-zinc-800/80 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {filterOptions.map((opt) => {
            const isActive = ratingFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  setRatingFilter((prev) =>
                    prev === opt.value && opt.value !== 'ALL' ? 'ALL' : opt.value
                  )
                }
                className={`px-2.5 py-1 rounded-md border transition-all cursor-pointer inline-flex items-center gap-1.5 ${isActive
                    ? `${opt.activeClass} font-medium`
                    : 'bg-zinc-900/60 text-zinc-400 border-zinc-800/80 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${opt.dotClass}`} />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {tokens.length === 0 ? (
        <div className="flex-1 rounded-lg border border-zinc-800/80 bg-[#0B0B0E] flex items-center justify-center p-6 text-xs text-zinc-500">
          Add at least one color token in the left sidebar to view contrast pairs.
        </div>
      ) : visibleBgTokens.length === 0 || visibleFgTokens.length === 0 ? (
        <div className="flex-1 rounded-lg border border-zinc-800/80 bg-[#0B0B0E] flex flex-col items-center justify-center gap-2 p-6 text-xs text-zinc-400">
          <span>No color pairs match the active category and grade filters.</span>
          <button
            type="button"
            onClick={() => {
              setRatingFilter('ALL');
              setCategoryFilter('ALL');
            }}
            className="h-7 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-medium text-zinc-200 cursor-pointer transition-colors"
          >
            Show All Pairs
          </button>
        </div>
      ) : (
        <div className="flex-1 overflow-auto rounded-lg border border-zinc-800/80 bg-[#0B0B0E]">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-700/80 bg-[#121216]">
                <th className="sticky top-0 left-0 z-20 bg-[#121216] p-2.5 min-w-[152px] border-r border-zinc-700/80">
                  <span className="text-[11px] font-semibold text-zinc-100 block">
                    Background ↓
                  </span>
                  <span className="text-[11px] font-medium text-blue-400 block mt-0.5">
                    Text Color →
                  </span>
                </th>
                {visibleFgTokens.map((fg) => {
                  const isFocusedCol = focusedTokenId === fg.id;
                  return (
                    <th
                      key={fg.id}
                      ref={(el) => {
                        columnRefs.current[fg.id] = el;
                      }}
                      onClick={() => onSelectColumn?.(fg.id)}
                      title={`Focus ${fg.name} column`}
                      className={`sticky top-0 z-10 backdrop-blur-xs p-2.5 min-w-[120px] border-r border-zinc-800/80 last:border-r-0 transition-colors cursor-pointer hover:bg-zinc-800/80 ${isFocusedCol
                          ? 'bg-[#172133] border-b-2 border-b-blue-500'
                          : 'bg-[#121216]/95'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-white/25 shrink-0 shadow-xs"
                          style={{ backgroundColor: fg.hex }}
                        />
                        <span className="font-mono text-xs font-semibold text-zinc-100 truncate">
                          {fg.name}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-zinc-300 mt-0.5 pl-5.5">
                        {fg.hex}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {visibleBgTokens.map((bg) => {
                const isSelectedRow = selectedPair.bgId === bg.id;
                return (
                  <tr key={bg.id} className="border-b border-zinc-800/70 last:border-b-0">
                    <th
                      className={`sticky left-0 z-10 backdrop-blur-xs p-2.5 border-r border-zinc-700/80 align-middle transition-colors ${isSelectedRow
                          ? 'bg-[#172133] border-r-2 border-r-blue-500'
                          : 'bg-[#121216]/95'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-white/25 shrink-0 shadow-xs"
                          style={{ backgroundColor: bg.hex }}
                        />
                        <span className="font-mono text-xs font-semibold text-zinc-100 truncate max-w-[122px]">
                          {bg.name}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-zinc-300 mt-0.5 pl-5.5">
                        {bg.hex}
                      </div>
                    </th>

                    {visibleFgTokens.map((fg) => {
                      const isSelf = bg.id === fg.id;
                      const isFocusedCol = focusedTokenId === fg.id;
                      const ratio = getContrastRatio(bg.hex, fg.hex);
                      const rating = getWcagRating(ratio);
                      const isFilteredOut = ratingFilter !== 'ALL' && rating !== ratingFilter;
                      const isSelected =
                        selectedPair.bgId === bg.id && selectedPair.fgId === fg.id;

                      if (isSelf || isFilteredOut) {
                        return (
                          <td
                            key={`${bg.id}-${fg.id}`}
                            className={`p-1.5 border-r border-zinc-800/50 last:border-r-0 align-middle ${isFocusedCol ? 'bg-blue-500/5' : ''
                              }`}
                          >
                            <div className="h-[68px] rounded-md border border-zinc-800/30 bg-zinc-950/25 flex items-center justify-center text-[10px] text-zinc-700">
                              {isSelf ? 'Same color' : '—'}
                            </div>
                          </td>
                        );
                      }

                      return (
                        <td
                          key={`${bg.id}-${fg.id}`}
                          className={`p-1.5 border-r border-zinc-800/50 last:border-r-0 align-top ${isFocusedCol ? 'bg-blue-500/5' : ''
                            }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectPair({ bgId: bg.id, fgId: fg.id })}
                            className={`w-full rounded-md p-2 text-left transition-all cursor-pointer border ${isSelected
                                ? 'ring-2 ring-blue-500 border-blue-400/60 bg-zinc-900'
                                : 'border-zinc-800/70 hover:border-zinc-600 bg-zinc-900/40 hover:bg-zinc-900/80'
                              }`}
                          >
                            <div
                              className="h-9 rounded flex items-center justify-center font-semibold text-sm border border-white/10 mb-1.5"
                              style={{
                                backgroundColor: bg.hex,
                                color: fg.hex,
                              }}
                            >
                              Aa
                            </div>

                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono text-[11px] font-medium text-zinc-200">
                                {formatRatio(ratio)}:1
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${getBadgeStyle(
                                  rating
                                )}`}
                              >
                                {getSimpleLabel(rating)}
                              </span>
                            </div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
