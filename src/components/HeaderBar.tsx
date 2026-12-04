import { useState } from 'react';
import { BookmarkPlus, Check, ChevronDown, Code2, Contrast, Trash2, X } from 'lucide-react';
import { PALETTE_PRESETS } from '../data/presets';
import type { PalettePreset } from '../types/palette';

interface HeaderBarProps {
  activePresetId: string;
  customPresets: PalettePreset[];
  canSaveSample: boolean;
  onSelectPreset: (presetId: string) => void;
  onSaveCustomPreset: (name: string) => void;
  onDeleteCustomPreset: (presetId: string) => void;
  onOpenImportModal: () => void;
}

export function HeaderBar({
  activePresetId,
  customPresets,
  canSaveSample,
  onSelectPreset,
  onSaveCustomPreset,
  onDeleteCustomPreset,
  onOpenImportModal,
}: HeaderBarProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [sampleName, setSampleName] = useState('');

  const isCustomActive = customPresets.some((p) => p.id === activePresetId);

  const handleConfirmSave = () => {
    const trimmed = sampleName.trim();
    if (!trimmed) return;
    onSaveCustomPreset(trimmed);
    setSampleName('');
    setIsSaving(false);
  };

  return (
    <header className="h-12 shrink-0 border-b border-zinc-800/80 bg-[#09090B] px-4 flex items-center justify-between gap-4 relative z-30">
      <div className="flex items-center gap-2.5">
        <div className="h-7 w-7 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-100">
          <Contrast className="w-4 h-4 text-blue-400" />
        </div>
        <div className="flex items-baseline gap-2.5">
          <h1 className="text-sm font-semibold tracking-tight text-zinc-100">
            Contrast Audit
          </h1>
          <span className="hidden sm:inline-block text-xs text-zinc-500">
            Color &amp; Contrast Checker
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex items-center gap-1">
          <div className="relative">
            <select
              aria-label="Load Sample Palette"
              value={activePresetId}
              onChange={(e) => {
                if (e.target.value) {
                  onSelectPreset(e.target.value);
                }
              }}
              className="appearance-none h-8 pl-3 pr-8 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer transition-colors"
            >
              <option value="" disabled>
                Load Sample...
              </option>
              {customPresets.length > 0 && (
                <optgroup label="Custom Samples" className="bg-zinc-900 text-zinc-400">
                  {customPresets.map((preset) => (
                    <option key={preset.id} value={preset.id} className="bg-zinc-900 text-zinc-100">
                      Custom: {preset.name}
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Built-in Samples" className="bg-zinc-900 text-zinc-400">
                {PALETTE_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id} className="bg-zinc-900 text-zinc-100">
                    Sample: {preset.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>

          {isCustomActive && (
            <button
              type="button"
              onClick={() => onDeleteCustomPreset(activePresetId)}
              title="Delete selected custom sample"
              className="h-8 w-8 rounded-md bg-zinc-900 hover:bg-rose-500/15 border border-zinc-800 hover:border-rose-500/40 text-zinc-400 hover:text-rose-300 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsSaving((prev) => !prev)}
            disabled={!canSaveSample}
            title="Save current palette as a custom sample"
            className="h-8 px-2.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 disabled:opacity-40 disabled:pointer-events-none text-xs font-medium text-zinc-200 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden md:inline">Save Sample</span>
          </button>

          {isSaving && (
            <div className="absolute right-0 top-10 w-64 rounded-lg border border-zinc-800 bg-[#0E0E12] p-2.5 shadow-2xl z-50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-200">
                  Save Custom Sample
                </span>
                <button
                  type="button"
                  onClick={() => setIsSaving(false)}
                  className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={sampleName}
                  onChange={(e) => setSampleName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleConfirmSave();
                    if (e.key === 'Escape') setIsSaving(false);
                  }}
                  placeholder="e.g. My Brand Theme"
                  autoFocus
                  className="flex-1 min-w-0 h-7 px-2 rounded bg-zinc-950 border border-zinc-800 focus:border-blue-500 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleConfirmSave}
                  disabled={!sampleName.trim()}
                  className="h-7 px-2.5 rounded bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:pointer-events-none text-xs font-medium text-white flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenImportModal}
          className="h-8 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Code2 className="w-3.5 h-3.5 text-zinc-400" />
          <span>Import CSS</span>
        </button>
      </div>
    </header>
  );
}
