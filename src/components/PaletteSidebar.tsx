import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ColorToken, SemanticRole } from '../types/palette';
import { SEMANTIC_ROLES } from '../data/presets';
import { normalizeHex } from '../utils/colorMath';

interface PaletteSidebarProps {
  tokens: ColorToken[];
  focusedTokenId: string | null;
  onSelectToken: (id: string) => void;
  onAddToken: () => void;
  onUpdateToken: (id: string, patch: Partial<Omit<ColorToken, 'id'>>) => void;
  onRemoveToken: (id: string) => void;
  onClearAll: () => void;
}

interface TokenRowProps {
  token: ColorToken;
  isFocused: boolean;
  onSelect: (id: string) => void;
  onUpdate: (id: string, patch: Partial<Omit<ColorToken, 'id'>>) => void;
  onRemove: (id: string) => void;
}

function TokenRow({ token, isFocused, onSelect, onUpdate, onRemove }: TokenRowProps) {
  const [hexDraft, setHexDraft] = useState(token.hex);
  const [isEditingHex, setIsEditingHex] = useState(false);

  const displayHex = isEditingHex ? hexDraft : token.hex;

  const commitHex = (raw: string) => {
    const normalized = normalizeHex(raw);
    if (normalized) {
      onUpdate(token.id, { hex: normalized });
      setHexDraft(normalized);
    } else {
      setHexDraft(token.hex);
    }
    setIsEditingHex(false);
  };

  return (
    <div
      onClick={() => onSelect(token.id)}
      className={`group rounded-lg border p-2.5 transition-colors cursor-pointer ${
        isFocused
          ? 'border-blue-500/70 bg-blue-500/10'
          : 'border-zinc-800/80 bg-zinc-900/50 hover:border-zinc-700/80'
      }`}
    >
      <div className="flex items-center gap-2">
        <label className="relative shrink-0 cursor-pointer" title="Pick color">
          <input
            type="color"
            value={token.hex}
            onChange={(e) => {
              const next = e.target.value.toUpperCase();
              onUpdate(token.id, { hex: next });
              setHexDraft(next);
            }}
            className="sr-only"
          />
          <span
            className="block w-7 h-7 rounded-md border border-white/15 shadow-inner"
            style={{ backgroundColor: token.hex }}
          />
        </label>

        <div className="min-w-0 flex-1">
          <input
            type="text"
            value={token.name}
            onChange={(e) => onUpdate(token.id, { name: e.target.value })}
            aria-label="Token name"
            spellCheck={false}
            className="w-full bg-transparent text-xs font-mono font-medium text-zinc-100 focus:outline-none focus:bg-zinc-950/70 rounded px-1 py-0.5 -ml-1 border border-transparent focus:border-zinc-700"
          />
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(token.id);
          }}
          title="Remove token"
          className="opacity-60 group-hover:opacity-100 p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800/80 transition-all cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <input
          type="text"
          value={displayHex}
          onFocus={() => {
            setHexDraft(token.hex);
            setIsEditingHex(true);
          }}
          onChange={(e) => {
            const val = e.target.value;
            setHexDraft(val);
            const normalized = normalizeHex(val);
            if (normalized && val.trim().replace(/^#/, '').length === 6) {
              onUpdate(token.id, { hex: normalized });
            }
          }}
          onBlur={() => commitHex(hexDraft)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              commitHex(hexDraft);
              e.currentTarget.blur();
            } else if (e.key === 'Escape') {
              setHexDraft(token.hex);
              setIsEditingHex(false);
              e.currentTarget.blur();
            }
          }}
          aria-label="Hex value"
          spellCheck={false}
          className="w-[88px] h-6 px-1.5 rounded bg-zinc-950 border border-zinc-800 focus:border-blue-500 font-mono text-[11px] text-zinc-300 focus:outline-none"
        />

        <select
          value={token.role}
          onChange={(e) => onUpdate(token.id, { role: e.target.value as SemanticRole })}
          aria-label="Semantic role"
          className="flex-1 h-6 px-1.5 rounded bg-zinc-950 border border-zinc-800 focus:border-blue-500 text-[11px] text-zinc-400 focus:text-zinc-200 focus:outline-none cursor-pointer"
        >
          {SEMANTIC_ROLES.map((r) => (
            <option key={r.value} value={r.value} className="bg-zinc-900 text-zinc-200">
              {r.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function PaletteSidebar({
  tokens,
  focusedTokenId,
  onSelectToken,
  onAddToken,
  onUpdateToken,
  onRemoveToken,
  onClearAll,
}: PaletteSidebarProps) {
  return (
    <aside className="w-full lg:w-[290px] xl:w-[310px] shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-800/80 bg-[#0B0B0E] flex flex-col lg:h-full lg:overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-zinc-800/80 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Palette Tokens
            </span>
            <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 font-mono text-[10px] text-zinc-400">
              {tokens.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onAddToken}
            className="h-6 px-2.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-[11px] font-medium text-zinc-200 flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Add</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onClearAll}
          disabled={tokens.length === 0}
          title="Delete all tokens"
          className="w-full h-7 px-2.5 rounded bg-transparent hover:bg-rose-500/10 border border-zinc-800/80 hover:border-rose-500/30 text-[11px] font-medium text-zinc-400 hover:text-rose-300 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>Delete All</span>
        </button>
      </div>

      <div className="p-3 space-y-2 lg:flex-1 lg:overflow-y-auto">
        {tokens.length === 0 ? (
          <div className="rounded-lg border border-dashed border-zinc-800 p-4 text-center text-xs text-zinc-500">
            No color tokens yet. Click <span className="text-zinc-300">+ Add</span> or import CSS.
          </div>
        ) : (
          tokens.map((token) => (
            <TokenRow
              key={token.id}
              token={token}
              isFocused={focusedTokenId === token.id}
              onSelect={onSelectToken}
              onUpdate={onUpdateToken}
              onRemove={onRemoveToken}
            />
          ))
        )}
      </div>
    </aside>
  );
}
