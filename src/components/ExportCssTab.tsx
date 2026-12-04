import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { ColorToken } from '../types/palette';

interface ExportCssTabProps {
  tokens: ColorToken[];
}

export function ExportCssTab({ tokens }: ExportCssTabProps) {
  const [copied, setCopied] = useState(false);

  const exportSnippet = useMemo(() => {
    const cssVars = tokens
      .map((t) => {
        const varName = t.name.startsWith('--') ? t.name : `--${t.name}`;
        return `  ${varName}: ${t.hex};`;
      })
      .join('\n');

    const tailwindThemeVars = tokens
      .map((t) => {
        const clean = t.name.replace(/^--+/, '').replace(/[^a-zA-Z0-9_-]/g, '-');
        return `  --color-${clean}: ${t.hex};`;
      })
      .join('\n');

    return `/* CSS Custom Properties */\n:root {\n${cssVars}\n}\n\n/* Tailwind CSS v4 @theme Colors */\n@theme {\n${tailwindThemeVars}\n}`;
  }, [tokens]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = exportSnippet;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">Export CSS &amp; Tailwind</h2>
          <p className="text-xs text-zinc-400">
            Ready-to-paste <code className="font-mono text-zinc-300">:root</code> variables and Tailwind color tokens.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="h-8 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-zinc-400" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-auto rounded-lg border border-zinc-800/80 bg-zinc-950 p-4">
        <pre className="font-mono text-xs leading-relaxed text-zinc-200 whitespace-pre">
          <code>{exportSnippet}</code>
        </pre>
      </div>
    </div>
  );
}
