import React, { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Search, FileText, Loader2, Calendar, FileCode, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export interface AssessmentTemplate {
  id: number;
  name: string;
  interview_type: string;
  difficulty: string;
  questions_count: number;
  created_at: string | null;
}

interface AssessmentTemplateSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (templateId: number, templates: AssessmentTemplate[]) => void;
  type: 'coding' | 'aptitude';
}

export const AssessmentTemplateSelector: React.FC<AssessmentTemplateSelectorProps> = ({
  isOpen,
  onClose,
  onSelect,
  type,
}) => {
  const [templates, setTemplates] = useState<AssessmentTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    console.log(`AssessmentTemplateSelector useEffect running: isOpen=${isOpen}, type=${type}`);
    if (isOpen) {
      console.log('Fetching templates now...');
      fetchTemplates();
      setSearchQuery('');
      setSelectedId(null);
    }
  }, [isOpen, type]);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const response = await apiFetch(`/interview/templates/?type=${type}`);
      if (response.ok) {
        const data = await response.json();
        setTemplates(data.templates || []);
      } else {
        console.error('Failed to fetch templates');
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTemplates = useMemo(() => {
    if (!searchQuery.trim()) return templates;
    const query = searchQuery.toLowerCase();
    return templates.filter((template) =>
      template.name.toLowerCase().includes(query)
    );
  }, [searchQuery, templates]);

  const handleSelect = () => {
    if (selectedId) {
      onSelect(selectedId, templates);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl h-[90vh] sm:h-[600px] flex flex-col p-0 overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl">
        <DialogHeader className="shrink-0 px-6 py-5 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50">
          <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            {type === 'coding' ? <FileCode className="w-5 h-5 text-blue-500" /> : <FileText className="w-5 h-5 text-indigo-500" />}
            Select Existing {type === 'coding' ? 'Coding' : 'Aptitude'} Assessment
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-slate-400">
            Choose an existing assessment to use as a template. This will not modify the original assessment.
          </DialogDescription>
        </DialogHeader>

        <div className="shrink-0 px-6 py-4 border-b border-slate-100 dark:border-slate-800/50 bg-white dark:bg-slate-900">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search assessments by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 
                rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="p-6 flex-1 overflow-y-auto bg-slate-50/30 dark:bg-slate-900/30">
          {/* Loading state */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              <p className="text-sm font-medium text-slate-500">Loading templates...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTemplates.length > 0 ? (
                filteredTemplates.map((template) => (
                  <div
                    key={template.id}
                    onClick={() => setSelectedId(template.id)}
                    className={`relative p-5 rounded-xl border-2 transition-all cursor-pointer group ${
                      selectedId === template.id
                        ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10'
                        : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700/50 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {selectedId === template.id && (
                      <div className="absolute top-4 right-4 text-indigo-500">
                        <CheckCircle2 className="w-5 h-5 fill-current text-white dark:text-slate-900" />
                      </div>
                    )}
                    <h3 className="font-semibold text-slate-900 dark:text-white pr-8 line-clamp-1 mb-3">
                      {template.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                        <FileText className="w-3.5 h-3.5" />
                        {template.questions_count} {template.questions_count === 1 ? 'Question' : 'Questions'}
                      </div>
                      {template.difficulty && (
                        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md capitalize ${
                          template.difficulty.toLowerCase() === 'easy' ? 'bg-emerald-100/50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400' :
                          template.difficulty.toLowerCase() === 'medium' ? 'bg-amber-100/50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400' :
                          'bg-rose-100/50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400'
                        }`}>
                          {template.difficulty}
                        </div>
                      )}
                      {template.created_at && (
                        <div className="flex items-center gap-1.5 ml-auto">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(template.created_at).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-16 text-center">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 border border-slate-200 dark:border-slate-700">
                    {searchQuery ? (
                      <Search className="w-5 h-5 text-slate-400" />
                    ) : type === 'coding' ? (
                      <FileCode className="w-5 h-5 text-indigo-400" />
                    ) : (
                      <FileText className="w-5 h-5 text-indigo-400" />
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5">
                    {searchQuery ? 'No templates found' : `No ${type === 'coding' ? 'Coding' : 'Aptitude'} Assessments Found`}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                    {searchQuery 
                      ? `No assessments matching "${searchQuery}"` 
                      : `Create a ${type} assessment first, then you can reuse it as a template.`}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="shrink-0 px-6 py-4 border-t border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50 sm:justify-between">
          <Button variant="ghost" onClick={onClose} className="text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800">
            Cancel
          </Button>
          <Button 
            onClick={handleSelect} 
            disabled={!selectedId}
            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm disabled:opacity-50"
          >
            Use Selected Assessment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
