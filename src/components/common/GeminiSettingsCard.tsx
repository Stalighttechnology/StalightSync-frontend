import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Bot, TestTube, Check, Clock, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { SectionHeading } from "@/components/admin/Profile"; // Note: Might need to extract SectionHeading/InfoRow/ProfileField if they aren't globally available.

export default function GeminiSettingsCard() {
  const [geminiKey, setGeminiKey] = useState('');
  const [isValidatingKey, setIsValidatingKey] = useState(false);
  const [keyLastValidatedAt, setKeyLastValidatedAt] = useState<string | null>(null);
  const [recordingRetentionDays, setRecordingRetentionDays] = useState('30');
  const [hasExistingKey, setHasExistingKey] = useState(false);

  // We should ideally fetch the current configuration from the backend if it exists.
  useEffect(() => {
    const fetchGeminiStatus = async () => {
      try {
        const res = await apiFetch('/api/profile/gemini-key/?context=organization');
        const data = await res.json();
        if (res.ok && data.has_key) {
          setHasExistingKey(true);
          setKeyLastValidatedAt(new Date(data.last_validated_at).toLocaleString());
        }
      } catch (err) {
        console.error('Failed to load gemini key status:', err);
      }
    };
    fetchGeminiStatus();
  }, []);

  const handleValidateGeminiKey = async () => {
    if (!geminiKey.trim()) {
      toast.error('Please enter a Gemini API Key to validate.');
      return;
    }
    setIsValidatingKey(true);
    try {
      const res = await apiFetch('/api/gemini/validate-key/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: geminiKey, context: 'organization' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || 'API Key successfully validated and saved!');
        setKeyLastValidatedAt(new Date().toLocaleString());
        setGeminiKey(''); // clear input after saving
        setHasExistingKey(true);
      } else {
        toast.error(data.message || 'Invalid API Key.');
      }
    } catch (err) {
      toast.error('Error validating API key.');
    } finally {
      setIsValidatingKey(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-5">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-[#9333ea]/10 text-[#9333ea] shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">AI Interview Integration</h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 max-w-2xl">
          Configure your organization's Google Gemini API Key. This key will be used to power all AI Voice Interviews assigned to candidates by your organization.
        </p>

        <div className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Gemini API Key
            </label>
            <div className="flex gap-3">
              <Input
                type="password"
                placeholder={hasExistingKey ? "AIzaSy... (Key is configured)" : "AIzaSy..."}
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                className="w-full max-w-md h-10 px-3.5 rounded-xl border-slate-200 dark:border-slate-700 text-sm"
              />
              <button
                onClick={handleValidateGeminiKey}
                disabled={isValidatingKey || !geminiKey.trim()}
                className="flex items-center justify-center gap-2 px-5 h-10 rounded-xl text-xs font-bold text-white bg-[#9333ea] hover:bg-[#7e22ce] transition-all disabled:opacity-50"
              >
                {isValidatingKey ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <TestTube className="w-3.5 h-3.5" />
                )}
                Validate & Save
              </button>
            </div>
          </div>

          {keyLastValidatedAt && (
            <div className="flex items-center gap-3 py-3 px-4 rounded-xl border border-emerald-200/50 dark:border-emerald-900/30 bg-emerald-50 dark:bg-emerald-900/10">
              <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                <Check className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-0.5">
                  Last Validated
                </p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate">
                  {keyLastValidatedAt}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-5">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-[#9333ea]/10 text-[#9333ea] shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Data Retention</h2>
        </div>
        <div className="max-w-xs">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1.5 block">
            Recording Retention (Days)
          </label>
          <div className="relative">
            <Clock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              type="number"
              value={recordingRetentionDays}
              onChange={(e) => setRecordingRetentionDays(e.target.value)}
              className="pl-10 h-10 rounded-xl border-slate-200 dark:border-slate-700 text-sm focus:border-[#9333ea]"
            />
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2">
          Note: Audio recordings will be automatically deleted from cloud storage after the specified retention period.
        </p>
      </div>
    </div>
  );
}
