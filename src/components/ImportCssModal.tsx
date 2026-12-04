import { useMemo, useRef, useState } from 'react';
import { X, AlertCircle, Check, Upload, Eraser } from 'lucide-react';
import { parseCssVariables } from '../utils/colorMath';

interface ImportCssModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (parsed: Array<{ name: string; hex: string }>) => void;
}

const PLACEHOLDER_CSS = `:root {
  --bg-canvas: #09090b;
  --bg-surface: #18181b;
  --text-primary: #fafafa;
  --text-muted: #a1a1aa;
  --accent-brand: #3b82f6;
  --border-subtle: #27272a;
}`;

export function ImportCssModal({ isOpen, onClose, onImport }: ImportCssModalProps) {
  const [cssText, setCssText] = useState(PLACEHOLDER_CSS);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parsedTokens = useMemo(() => parseCssVariables(cssText), [cssText]);

  if (!isOpen) return null;

  const handleImport = () => {
    if (parsedTokens.length < 2) return;
    onImport(parsedTokens);
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCssText(text);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-zinc-800 bg-[#0E0E12] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Import CSS</h2>
            <p className="text-xs text-zinc-400">
              Paste CSS rules or <code className="font-mono text-zinc-300">:root</code> variables, or upload a{' '}
              <code className="font-mono text-zinc-300">.css</code> file.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-zinc-400">
              CSS Input
            </span>
            <div className="flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".css,.txt"
                onChange={handleFileUpload}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-6 px-2 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-medium text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Upload className="w-3 h-3 text-zinc-400" />
                <span>Upload .css</span>
              </button>
              <button
                type="button"
                onClick={() => setCssText('')}
                className="h-6 px-2 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-medium text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Eraser className="w-3 h-3 text-zinc-400" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <textarea
            value={cssText}
            onChange={(e) => setCssText(e.target.value)}
            rows={8}
            spellCheck={false}
            placeholder={PLACEHOLDER_CSS}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 resize-y"
          />

          <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/50 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-zinc-300">
                Detected Tokens
              </span>
              <span className="font-mono text-xs text-zinc-400">
                {parsedTokens.length} found
              </span>
            </div>

            {parsedTokens.length === 0 ? (
              <div className="flex items-center gap-2 text-xs text-amber-400">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>No valid `--var: #hex | rgb() | hsl()` pairs detected yet.</span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {parsedTokens.map((item) => (
                  <span
                    key={item.name}
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-zinc-950 border border-zinc-800 font-mono text-[11px] text-zinc-300"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-xs border border-white/15"
                      style={{ backgroundColor: item.hex }}
                    />
                    <span>{item.name}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-950/60 flex items-center justify-between gap-3">
          <span className="text-[11px] text-zinc-500">
            {parsedTokens.length === 1
              ? 'Add at least 1 more token (2 minimum).'
              : 'Requires at least 2 color tokens to audit.'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-8 px-3 rounded-md border border-zinc-800 hover:bg-zinc-800 text-xs font-medium text-zinc-300 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleImport}
              disabled={parsedTokens.length < 2}
              className="h-8 px-3.5 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:pointer-events-none text-xs font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Import Palette</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
