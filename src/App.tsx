import { useEffect, useMemo, useState } from 'react';
import { Code, Eye, Grid } from 'lucide-react';
import type { ColorToken, PalettePreset, SelectedPair, WorkspaceTab } from './types/palette';
import { PALETTE_PRESETS, inferRoleFromName, instantiatePreset } from './data/presets';
import { getContrastRatio, normalizeHex } from './utils/colorMath';
import { HeaderBar } from './components/HeaderBar';
import { PaletteSidebar } from './components/PaletteSidebar';
import { ContrastMatrix, type CategoryFilter } from './components/ContrastMatrix';
import { LiveUiSimulator, type LiveUiSlotKey } from './components/LiveUiSimulator';
import { ExportCssTab } from './components/ExportCssTab';
import { RightInspector } from './components/RightInspector';
import { ImportCssModal } from './components/ImportCssModal';
import { BottomStatsBar } from './components/BottomStatsBar';

const STORAGE_KEY = 'a11y_audit_palette_v1';
const CUSTOM_PRESETS_KEY = 'a11y_audit_custom_presets_v1';

function loadCustomPresets(): PalettePreset[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (p): p is PalettePreset =>
            typeof p === 'object' &&
            p !== null &&
            typeof p.id === 'string' &&
            typeof p.name === 'string' &&
            Array.isArray(p.tokens)
        );
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

function loadInitialTokens(): { tokens: ColorToken[]; presetId: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(
          (item): item is ColorToken =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.id === 'string' &&
            typeof item.name === 'string' &&
            typeof item.hex === 'string' &&
            normalizeHex(item.hex) !== null
        );
        return { tokens: valid, presetId: '' };
      }
    }
  } catch {
    // Ignore storage read errors and fall back to default preset
  }
  return {
    tokens: instantiatePreset(PALETTE_PRESETS[0]),
    presetId: PALETTE_PRESETS[0].id,
  };
}

function getDefaultPair(tokens: ColorToken[]): SelectedPair {
  if (tokens.length === 0) {
    return { bgId: '', fgId: '' };
  }
  const bg = tokens[1] ?? tokens[0];
  const fg = tokens[3] ?? tokens[2] ?? tokens[1] ?? tokens[0];
  return { bgId: bg.id, fgId: fg.id };
}

export function App() {
  const initial = useMemo(() => loadInitialTokens(), []);
  const [tokens, setTokens] = useState<ColorToken[]>(initial.tokens);
  const [customPresets, setCustomPresets] = useState<PalettePreset[]>(() => loadCustomPresets());
  const [activePresetId, setActivePresetId] = useState<string>(initial.presetId);
  const [selectedPair, setSelectedPair] = useState<SelectedPair>(() =>
    getDefaultPair(initial.tokens)
  );
  const [focusedTokenId, setFocusedTokenId] = useState<string | null>(null);
  const [liveUiSlots, setLiveUiSlots] = useState<Partial<Record<LiveUiSlotKey, string>>>({});
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('matrix');
  const [isImportOpen, setIsImportOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
    } catch {
      // Ignore quota / private-mode storage errors
    }
  }, [tokens]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(customPresets));
    } catch {
      // Ignore quota / private-mode storage errors
    }
  }, [customPresets]);

  // Ensure selectedPair always points to existing tokens
  const resolvedPair = useMemo<SelectedPair>(() => {
    const hasBg = tokens.some((t) => t.id === selectedPair.bgId);
    const hasFg = tokens.some((t) => t.id === selectedPair.fgId);
    if (hasBg && hasFg) return selectedPair;
    return getDefaultPair(tokens);
  }, [tokens, selectedPair]);

  const bgToken = useMemo(
    () => tokens.find((t) => t.id === resolvedPair.bgId),
    [tokens, resolvedPair.bgId]
  );
  const fgToken = useMemo(
    () => tokens.find((t) => t.id === resolvedPair.fgId),
    [tokens, resolvedPair.fgId]
  );

  const stats = useMemo(() => {
    let totalPairs = 0;
    let passingPairs = 0;
    let aaLargePairs = 0;
    let failingPairs = 0;

    for (const bg of tokens) {
      for (const fg of tokens) {
        if (bg.id === fg.id) continue;
        totalPairs++;
        const ratio = getContrastRatio(bg.hex, fg.hex);
        if (ratio >= 4.5) {
          passingPairs++;
        } else if (ratio >= 3.0) {
          aaLargePairs++;
        } else {
          failingPairs++;
        }
      }
    }

    return { totalPairs, passingPairs, aaLargePairs, failingPairs };
  }, [tokens]);

  const handleSelectPreset = (presetId: string) => {
    const preset =
      customPresets.find((p) => p.id === presetId) ??
      PALETTE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const nextTokens = instantiatePreset(preset);
    setTokens(nextTokens);
    setActivePresetId(preset.id);
    setSelectedPair(getDefaultPair(nextTokens));
    setLiveUiSlots({});
  };

  const handleSaveCustomPreset = (name: string) => {
    if (tokens.length === 0) return;
    const newPreset: PalettePreset = {
      id: `custom-${Date.now()}`,
      name,
      description: 'Custom saved palette',
      tokens: tokens.map(({ name: tName, hex, role }) => ({ name: tName, hex, role })),
    };
    setCustomPresets((prev) => [...prev, newPreset]);
    setActivePresetId(newPreset.id);
  };

  const handleDeleteCustomPreset = (presetId: string) => {
    setCustomPresets((prev) => prev.filter((p) => p.id !== presetId));
    if (activePresetId === presetId) {
      setActivePresetId('');
    }
  };

  const handleAddToken = () => {
    const nextIndex = tokens.length + 1;
    const newToken: ColorToken = {
      id: `tok-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `--color-token-${nextIndex}`,
      hex: '#6366F1',
      role: 'custom',
    };
    setTokens((prev) => [...prev, newToken]);
    setActivePresetId('');
  };

  const handleUpdateToken = (id: string, patch: Partial<Omit<ColorToken, 'id'>>) => {
    setTokens((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
    );
    setActivePresetId('');
  };

  const handleRemoveToken = (id: string) => {
    setTokens((prev) => prev.filter((t) => t.id !== id));
    setActivePresetId('');
  };

  const handleClearAllTokens = () => {
    setTokens([]);
    setFocusedTokenId(null);
    setLiveUiSlots({});
    setActivePresetId('');
  };

  const handleImportCss = (parsed: Array<{ name: string; hex: string }>) => {
    const nextTokens: ColorToken[] = parsed.map((item, idx) => ({
      id: `import-${Date.now()}-${idx}`,
      name: item.name,
      hex: item.hex,
      role: inferRoleFromName(item.name),
    }));
    setTokens(nextTokens);
    setActivePresetId('');
    setSelectedPair(getDefaultPair(nextTokens));
    setLiveUiSlots({});
  };

  const handleSelectToken = (tokenId: string) => {
    setFocusedTokenId(tokenId);
    setActiveTab('matrix');
    setSelectedPair((prev) => {
      const nextBg =
        prev.bgId && prev.bgId !== tokenId
          ? prev.bgId
          : tokens.find((t) => t.id !== tokenId)?.id ?? tokenId;
      return { bgId: nextBg, fgId: tokenId };
    });
  };

  const handleSelectPair = (pair: SelectedPair, category: CategoryFilter = 'ALL') => {
    setSelectedPair(pair);
    setFocusedTokenId(pair.fgId);

    setLiveUiSlots((prev) => {
      if (category === 'buttons') {
        return { ...prev, accent: pair.bgId, buttonText: pair.fgId };
      }
      if (category === 'status-border') {
        const fgTokenRole = tokens.find((t) => t.id === pair.fgId)?.role;
        if (fgTokenRole === 'border') {
          return { ...prev, bgSurface: pair.bgId, border: pair.fgId };
        }
        return { ...prev, bgSurface: pair.bgId, status: pair.fgId };
      }
      if (category === 'bg-text') {
        const fgTokenRole = tokens.find((t) => t.id === pair.fgId)?.role;
        if (fgTokenRole === 'muted') {
          return { ...prev, bgSurface: pair.bgId, textMuted: pair.fgId };
        }
        return { ...prev, bgSurface: pair.bgId, textPrimary: pair.fgId };
      }
      // ALL: update Card BG + Text only (keeping Page BG & other parts independent)
      return { ...prev, bgSurface: pair.bgId, textPrimary: pair.fgId };
    });
  };

  const handleSwapPair = () => {
    setSelectedPair({
      bgId: resolvedPair.fgId,
      fgId: resolvedPair.bgId,
    });
    setFocusedTokenId(resolvedPair.bgId);
  };

  const handleJumpToFailing = () => {
    const failingList: SelectedPair[] = [];
    for (const bg of tokens) {
      for (const fg of tokens) {
        if (bg.id === fg.id) continue;
        if (getContrastRatio(bg.hex, fg.hex) < 3.0) {
          failingList.push({ bgId: bg.id, fgId: fg.id });
        }
      }
    }
    if (failingList.length === 0) return;
    const currentIdx = failingList.findIndex(
      (p) => p.bgId === resolvedPair.bgId && p.fgId === resolvedPair.fgId
    );
    const next = failingList[(currentIdx + 1) % failingList.length];
    setActiveTab('matrix');
    handleSelectPair(next);
  };

  const tabs: Array<{ id: WorkspaceTab; label: string; icon: typeof Grid }> = [
    { id: 'matrix', label: 'Contrast Matrix', icon: Grid },
    { id: 'simulator', label: 'Live UI Preview', icon: Eye },
    { id: 'export', label: 'Export CSS', icon: Code },
  ];

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#09090B] text-zinc-100">
      <HeaderBar
        activePresetId={activePresetId}
        customPresets={customPresets}
        canSaveSample={tokens.length > 0}
        onSelectPreset={handleSelectPreset}
        onSaveCustomPreset={handleSaveCustomPreset}
        onDeleteCustomPreset={handleDeleteCustomPreset}
        onOpenImportModal={() => setIsImportOpen(true)}
      />

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <PaletteSidebar
          tokens={tokens}
          focusedTokenId={focusedTokenId}
          onSelectToken={handleSelectToken}
          onAddToken={handleAddToken}
          onUpdateToken={handleUpdateToken}
          onRemoveToken={handleRemoveToken}
          onClearAll={handleClearAllTokens}
        />

        <main className="flex-1 min-w-0 flex flex-col min-h-0 bg-[#09090B]">
          {/* Workspace Tab Bar */}
          <div className="px-4 border-b border-zinc-800/80 flex items-center gap-1 bg-[#09090B] overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative h-10 px-3 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-400' : 'text-zinc-500'}`} />
                  <span>{tab.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-500 rounded-t-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="flex-1 min-h-0 p-4 overflow-hidden">
            {activeTab === 'matrix' && (
              <ContrastMatrix
                tokens={tokens}
                selectedPair={resolvedPair}
                focusedTokenId={focusedTokenId}
                onSelectPair={handleSelectPair}
                onSelectColumn={handleSelectToken}
              />
            )}
            {activeTab === 'simulator' && (
              <LiveUiSimulator
                tokens={tokens}
                slotOverrides={liveUiSlots}
                onChangeSlot={(slot, tokenId) =>
                  setLiveUiSlots((prev) => ({ ...prev, [slot]: tokenId }))
                }
                onInspectPair={(pair) => {
                  setSelectedPair(pair);
                  setFocusedTokenId(pair.fgId);
                }}
                onApplyFix={(tokenId, newHex) => handleUpdateToken(tokenId, { hex: newHex })}
              />
            )}
            {activeTab === 'export' && <ExportCssTab tokens={tokens} />}
          </div>
        </main>

        <RightInspector
          tokens={tokens}
          bgToken={bgToken}
          fgToken={fgToken}
          onChangePair={handleSelectPair}
          onSwapPair={handleSwapPair}
          onApplyAutoFix={(tokenId, newHex) => handleUpdateToken(tokenId, { hex: newHex })}
          onApplyToLiveUi={(slot, tokenId) =>
            setLiveUiSlots((prev) => ({ ...prev, [slot]: tokenId }))
          }
        />
      </div>

      <BottomStatsBar
        totalPairs={stats.totalPairs}
        passingPairs={stats.passingPairs}
        aaLargePairs={stats.aaLargePairs}
        failingPairs={stats.failingPairs}
        onJumpToFailing={handleJumpToFailing}
      />

      <ImportCssModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImportCss}
      />
    </div>
  );
}

export default App;
