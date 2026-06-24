import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, XCircle } from 'lucide-react';

export interface VoiceScores {
  communication_score: number | null;
  technical_score: number | null;
  behavioral_score: number | null;
  hr_score: number | null;
  overall_score: number | null;
  ai_recommendation: string | null;
  summary?: string | null;
  feedback_text?: string | null;
}

export interface VoiceInterviewResultModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  isLoading: boolean;
  fetchError: boolean;
  interviewName: string;
  companyName?: string;
  role?: string;
  assignedByName?: string;
  voiceScores: VoiceScores | null;
}

export function VoiceInterviewResultModal({
  isOpen,
  onOpenChange,
  isLoading,
  fetchError,
  interviewName,
  companyName,
  role,
  assignedByName,
  voiceScores
}: VoiceInterviewResultModalProps) {
  const scoreValueColor = (s: number | null | undefined): string => {
    if (s === null || s === undefined) return 'text-slate-400';
    if (s >= 80) return 'text-emerald-600 dark:text-emerald-400';
    if (s >= 60) return 'text-blue-600 dark:text-blue-400';
    if (s >= 40) return 'text-orange-500 dark:text-orange-400';
    return 'text-rose-600 dark:text-rose-400';
  };

  const hasScores = voiceScores && (
    voiceScores.communication_score !== null ||
    voiceScores.technical_score !== null ||
    voiceScores.behavioral_score !== null ||
    voiceScores.hr_score !== null
  );

  const categories = hasScores ? [
    { label: 'Communication', value: voiceScores!.communication_score },
    { label: 'Technical', value: voiceScores!.technical_score },
    { label: 'Behavioral', value: voiceScores!.behavioral_score },
    { label: 'HR', value: voiceScores!.hr_score },
  ] : [];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[92vw] h-[85vh] p-0 gap-0 overflow-hidden bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 flex flex-col shadow-2xl rounded-2xl">
        {/* Sticky Header */}
        <DialogHeader className="px-8 py-5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 sticky top-0 z-20 shrink-0">
          <div className="flex items-start justify-between">
            <div className="flex flex-col space-y-1">
              <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">
                {interviewName || 'Voice Interview'}
              </DialogTitle>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-gray-600 dark:text-gray-400">
                {companyName && (
                  <span className="font-medium text-gray-700 dark:text-gray-300">{companyName}</span>
                )}
                {companyName && role && <span>•</span>}
                {role && (
                  <span className="font-medium text-gray-700 dark:text-gray-300">{role}</span>
                )}
                {assignedByName && <span>•</span>}
                {assignedByName && (
                  <span>Assigned by {assignedByName}</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3 ml-6 shrink-0">
              <button
                onClick={() => onOpenChange(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
          </div>
        </DialogHeader>

        {/* Scrollable Body */}
        <ScrollArea className="flex-1 px-8 pt-6 pb-8 min-h-0 bg-white dark:bg-gray-900">
          <div className="space-y-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                <div className="w-8 h-8 border-4 border-slate-200 border-t-purple-600 rounded-full animate-spin mb-4" />
                <p className="text-sm">Loading Interview Report...</p>
              </div>
            ) : fetchError ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500 text-center">
                <AlertTriangle className="w-8 h-8 text-rose-500 mb-4" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Unable to load interview report.</p>
                <p className="text-xs mt-1">Please try again later.</p>
              </div>
            ) : hasScores ? (
              <>
                {/* Overall Score Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 text-center shadow-sm">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Overall Score</div>
                  <div className={`text-4xl font-black mb-2 ${scoreValueColor(voiceScores!.overall_score)}`}>
                    {voiceScores!.overall_score !== null && voiceScores!.overall_score !== undefined ? `${voiceScores!.overall_score}%` : '--'}
                  </div>
                  {voiceScores!.ai_recommendation && (
                    <span className="inline-block px-3 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-[#1d243c] border border-slate-200">
                      {voiceScores!.ai_recommendation}
                    </span>
                  )}
                </div>

                {/* Category Score Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {categories.map(({ label, value }) => (
                    <div key={label} className="bg-white border border-slate-200 rounded-xl p-3 text-center shadow-sm min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1 truncate">{label}</div>
                      <div className={`text-xl font-bold ${scoreValueColor(value)}`}>
                        {value !== null && value !== undefined ? `${value}%` : '--'}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-center text-slate-500">
                <p className="text-sm">Score data is not yet available for this interview.</p>
              </div>
            )}

            {/* Analysis Summary */}
            {(voiceScores?.summary || voiceScores?.feedback_text) && (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-slate-50 px-5 py-3 border-b border-slate-100 font-semibold text-slate-800">
                  Analysis Summary
                </div>
                <div className="p-5">
                  <p className="text-sm text-slate-600 leading-relaxed">{voiceScores.summary || voiceScores.feedback_text}</p>
                </div>
              </div>
            )}

            {(!isLoading && !fetchError && !hasScores && !voiceScores?.summary && !voiceScores?.feedback_text) && (
              <div className="text-center py-16 text-slate-500">
                <p className="text-sm">No AI evaluation report available yet. Please check back after the interview is processed.</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
