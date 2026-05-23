import React from 'react';
import { ViolationState } from './types';
import { getViolationLevel } from './violationTracker';

interface ViolationSummaryPanelProps {
  violations: ViolationState;
}

const summaryItems = [
  { key: 'tabSwitches', label: 'Tab switches' },
  { key: 'fullscreenExits', label: 'Fullscreen exits' },
  { key: 'developerToolsAttempts', label: 'DevTools attempts' },
];

const levelStyles: Record<string, string> = {
  none: 'text-green-600 bg-green-50 border-green-200',
  low: 'text-blue-600 bg-blue-50 border-blue-200',
  moderate: 'text-amber-600 bg-amber-50 border-amber-200',
  high: 'text-orange-600 bg-orange-50 border-orange-200',
  critical: 'text-red-600 bg-red-50 border-red-200',
};

const ViolationSummaryPanel: React.FC<ViolationSummaryPanelProps> = ({ violations }) => {
  const level = getViolationLevel(violations);
  const levelLabel = level === 'none' ? 'Safe' : level === 'critical' ? 'Critical' : level.charAt(0).toUpperCase() + level.slice(1);

  return (
    <div className="fixed top-4 right-4 z-50 w-72 rounded-2xl border p-3 shadow-xl shadow-slate-900/10 backdrop-blur-sm bg-white/95 dark:border-slate-700 dark:bg-slate-950/95">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Monitoring summary</p>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Interview protection status</p>
        </div>
        <span className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase ${levelStyles[level]}`}>
          {levelLabel}
        </span>
      </div>

      <div className="mt-4 grid gap-3 text-sm text-slate-700 dark:text-slate-200">
        <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-900/90">
          <span>Total violations</span>
          <span className="font-semibold">{violations.totalViolations}</span>
        </div>

        {summaryItems.map(item => (
          <div key={item.key} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900/95">
            <span>{item.label}</span>
            <span className="font-semibold">{(violations as any)[item.key]}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ViolationSummaryPanel;
