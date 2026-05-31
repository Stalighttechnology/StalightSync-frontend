import React from 'react';
import { ShieldAlert, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SessionBlockedUIProps {
  reason: string;
}

const SessionBlockedUI: React.FC<SessionBlockedUIProps> = ({ reason }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
    <div className="w-full max-w-md rounded-3xl border border-red-200 bg-white p-6 shadow-2xl shadow-slate-900/10 dark:border-red-900/40 dark:bg-slate-950">
      <div className="mb-4 flex items-center gap-3 text-red-700 dark:text-red-300">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-900/20">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <div>
          <p className="text-lg font-semibold">Interview Terminated</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">The session has been blocked for your safety.</p>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
        <p>{reason}</p>
        <p className="text-slate-500 dark:text-slate-400">Please refresh or return to the dashboard when you are ready to continue.</p>
      </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={() => window.location.reload()} className="inline-flex items-center gap-2">
          <RefreshCcw className="h-4 w-4" />
          Refresh page
        </Button>
      </div>
    </div>
  </div>
);

export default SessionBlockedUI;
