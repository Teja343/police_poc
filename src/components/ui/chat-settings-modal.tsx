"use client";

import { GlassToggle } from '@/components/ui/GlassToggle';
import { InfoTooltip } from '@/components/ui/InfoTooltip';

export interface ToggleOption {
  type: 'toggle';
  label: string;
  checked: boolean;
  setter: (v: boolean) => void;
}

export interface SliderOption {
  type: 'slider';
  label: string;
  value: number;
  setter: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
}

export interface DropdownOption {
  type: 'dropdown';
  label: string;
  value: string;
  setter: (v: string) => void;
  options: { value: string; label: string }[];
}

export type SettingOption = ToggleOption | SliderOption | DropdownOption;

interface Props {
  options: SettingOption[];
  onClose: () => void;
}

const optionHelp: Record<string, string> = {
  'Query decomposition': 'Breaks a complex question into sub-queries to improve recall (adds latency).',
  'Compose sub-answers': 'Merges answers from decomposed sub-queries into a single response.',
  'Pruning': 'Removes sentences deemed irrelevant by a lightweight model before synthesis.',
  'RAG (no-triage)': 'Force retrieval on every query; disables index-selection triage.',
  'Verify answer': 'Runs an extra LLM pass to self-critique the draft answer.',
  'Streaming': 'Send tokens to the UI as they are generated.',
  'AI reranker': 'Re-orders retrieved chunks with a cross-encoder (higher quality, more latency).',
  'Expand context window': 'Adds neighbour chunks around each top chunk to provide more context.',
  'Context window size': 'How many neighbour chunks to include on each side.',
  'Retrieval chunks': 'Number of chunks fetched before reranking.',
  'LLM': 'Select which model generates the final answer.',
  'Search type': 'Choose retrieval strategy (Hybrid recommended).',
  'Reranker top chunks': 'Limit how many chunks are re-ranked to speed up processing.'
};

export function ChatSettingsModal({ options, onClose }: Props) {
  const gridToggleLabels: string[] = [
    'Query decomposition',
    'Compose sub-answers',
    'Prune irrelevant sentences',
    'Always search documents', // will be displayed as RAG (no-triage)
    'Verify answer',
    'Stream phases',
  ];

  const retrievalGridLabels = ['LLM model', 'Search type'];

  const displayName = (label: string) => {
    if (label === 'Always search documents') return 'RAG (no-triage)';
    if (label === 'LLM model') return 'LLM';
    if (label === 'Prune irrelevant sentences') return 'Pruning';
    if (label === 'Stream phases') return 'Streaming';
    return label;
  };

  const renderOption = (opt: SettingOption) => {
    switch (opt.type) {
      case 'toggle':
        return (
          <div key={opt.label} className="flex items-center justify-between">
            <span className="text-sm text-gray-800 dark:text-gray-100 flex items-center gap-1 whitespace-nowrap">
              {displayName(opt.label)}
              {optionHelp[displayName(opt.label)] && (
                <span className="inline-flex items-center">
                  <InfoTooltip text={optionHelp[displayName(opt.label)]} size={14} />
                </span>
              )}
            </span>
            <GlassToggle checked={opt.checked} onChange={opt.setter} />
          </div>
        );

      case 'slider':
        return (
          <div key={opt.label} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-800 dark:text-gray-100 flex items-center gap-1">
                {displayName(opt.label)}
                {optionHelp[displayName(opt.label)] && (
                  <span className="inline-flex items-center">
                    <InfoTooltip text={optionHelp[displayName(opt.label)]} size={14} />
                  </span>
                )}
              </span>
              <span className="text-sm text-gray-500">{opt.value}{opt.unit || ''}</span>
            </div>
            <input
              type="range"
              min={opt.min}
              max={opt.max}
              step={opt.step || 1}
              value={opt.value}
              onChange={(e) => opt.setter(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((opt.value - opt.min) / (opt.max - opt.min)) * 100}%, #e5e7eb ${((opt.value - opt.min) / (opt.max - opt.min)) * 100}%, #e5e7eb 100%)`
              }}
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>{opt.min}{opt.unit || ''}</span>
              <span>{opt.max}{opt.unit || ''}</span>
            </div>
          </div>
        );

      case 'dropdown':
        return (
          <div key={opt.label} className="space-y-2">
            <span className="text-sm text-gray-800 dark:text-gray-100 flex items-center gap-1">
              {displayName(opt.label)}
              {optionHelp[displayName(opt.label)] && (
                <span className="inline-flex items-center z-50">
                  <InfoTooltip text={optionHelp[displayName(opt.label)]} size={14} />
                </span>
              )}
            </span>
            <select
              value={opt.value}
              onChange={(e) => opt.setter(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {opt.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        );

      default:
        return null;
    }
  };

  const renderOptionOrdered = (label: string) => {
    const opt = options.find(o => o.label === label);
    if (!opt) return null;
    const clone = { ...opt, label: displayName(label) } as SettingOption;
    return renderOption(clone);
  };

return (
  <div className="fixed inset-0 bg-black/30 dark:bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white dark:bg-gray-900 rounded-xl w-full max-w-xl max-h-full overflow-y-auto p-6 text-gray-900 dark:text-gray-100 space-y-8 shadow-2xl border border-gray-200 dark:border-gray-800">
      {/* Modal Header */}
      <h2 className="text-2xl font-bold mb-2 tracking-tight border-b border-gray-200 dark:border-gray-700 pb-3">
        Chat Settings
      </h2>

      <div className="space-y-4">
        {/* General Settings */}
        <div className="">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800 dark:text-gray-100">
            General Settings
            <InfoTooltip text="High-level toggles that affect how the assistant thinks and whether it always performs RAG." />
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {gridToggleLabels.map(renderOptionOrdered)}
          </div>
        </div>

        {/* Retrieval Settings */}
        <div className="">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800 dark:text-gray-100">
            Retrieval Settings
            <InfoTooltip text="Configure which LLM answers and how the system searches your indexes." />
          </h3>
          {(() => {
            const arr: SettingOption[] = retrievalGridLabels
              .map(lbl => {
                const opt = options.find(o => o.label === lbl);
                return opt ? ({ ...opt, label: displayName(lbl) } as SettingOption) : undefined;
              })
              .filter((o): o is SettingOption => !!o);
            return <div className="grid grid-cols-2 gap-4 mb-4">{arr.map(renderOption)}</div>;
          })()}
          <div className="space-y-4">
            {options.filter(opt => ['Retrieval chunks'].includes(opt.label)).map(renderOption)}
          </div>
        </div>

        {/* Reranking & Context */}
        <div className="">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800 dark:text-gray-100">
            Reranking & Context
            <InfoTooltip text="Controls post-retrieval reordering, context window expansion and pruning (may add latency)." />
          </h3>
          <div className="space-y-4">
            {options.filter(opt =>
              ['AI reranker', 'Reranker top chunks', 'Expand context window', 'Context window size'].includes(opt.label)
            ).map(renderOption)}
          </div>
        </div>
      </div>

      {/* Modal Footer */}
      <div className="flex justify-end pt-6 mt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={onClose}
          className="px-5 py-2.5 bg-[#0db4c7] hover:bg-[#0aa0b3] text-white font-medium rounded-lg shadow transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  </div>
);
}
