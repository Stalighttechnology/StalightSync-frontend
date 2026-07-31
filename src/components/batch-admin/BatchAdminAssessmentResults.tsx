"use client";

import React, { useEffect, useState, useMemo } from 'react'
import { useDebounce } from '@/hooks/use-debounce'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import {
  Download, Search, X, Loader2, Eye,
  Users, Trophy, Layers, TrendingUp,
  Code2, Brain, Mic, MessageSquareText,
  ChevronLeft, ChevronRight, SearchX,
  GraduationCap, CalendarDays, Trash2,
} from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { AssessmentResult, AssessmentStats, emptyStats } from '../shared/assessment-types'
import { normalizeResult, formatDate } from '../shared/assessment-helpers'
import { exportAssessmentCSV } from '../shared/assessment-export'
import { AssessmentResultModal } from '@/components/company/AssessmentResultModal'
import { toast } from 'sonner'
import Swal from 'sweetalert2'

/* ------------------------------------------------------------------ */
/* Types                                                                */
/* ------------------------------------------------------------------ */

interface BatchOption { id: number; name: string }

/* ------------------------------------------------------------------ */
/* Score styling                                                        */
/* ------------------------------------------------------------------ */

const scorePill = (score: number | null | undefined) => {
  if (score == null) return 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
  if (score >= 75)   return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800'
  if (score >= 50)   return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800'
  return               'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
}

/* ------------------------------------------------------------------ */
/* Interview type badge                                                 */
/* ------------------------------------------------------------------ */

const TYPE_META: Record<string, { icon: React.ElementType; classes: string }> = {
  coding:   { icon: Code2,             classes: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800' },
  aptitude: { icon: Brain,             classes: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800' },
  voice:    { icon: Mic,               classes: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-900/20 dark:text-pink-400 dark:border-pink-800' },
  'voice interview': { icon: Mic,      classes: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-900/20 dark:text-pink-400 dark:border-pink-800' },
}

const InterviewTypeBadge = ({ type }: { type?: string | null }) => {
  if (!type) return <span className="text-sm text-gray-400 dark:text-gray-500">—</span>
  const meta = TYPE_META[type.toLowerCase()] ?? { icon: MessageSquareText, classes: 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700' }
  const Icon = meta.icon
  return (
    <Badge variant="outline" className={`gap-1 text-xs font-medium ${meta.classes}`}>
      <Icon className="w-3 h-3" />{type}
    </Badge>
  )
}

/* ------------------------------------------------------------------ */
/* Avatar gradient                                                      */
/* ------------------------------------------------------------------ */

const GRADIENTS = [
  'from-violet-500 to-purple-600',
  'from-emerald-500 to-teal-600',
  'from-blue-500 to-indigo-600',
  'from-rose-500 to-pink-600',
  'from-amber-500 to-orange-600',
]
const avatarGradient = (name: string) => GRADIENTS[(name.charCodeAt(0) || 0) % GRADIENTS.length]

/* ------------------------------------------------------------------ */
/* Filter chip                                                          */
/* ------------------------------------------------------------------ */

const Chip = ({ label, onRemove }: { label: string; onRemove: () => void }) => (
  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-900/20 dark:text-violet-300 dark:border-violet-800">
    {label}
    <button onClick={onRemove} className="hover:text-violet-900 dark:hover:text-violet-100 ml-0.5">
      <X className="w-3 h-3" />
    </button>
  </span>
)

/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/* Avatar + name cell                                                    */
/* ------------------------------------------------------------------ */

const StudentCell = ({ name }: { name: string }) => (
  <div className="flex items-center gap-3 min-w-0">
    <div className={`w-8 h-8 bg-gradient-to-br ${avatarGradient(name || '?')} rounded-lg flex items-center justify-center text-white font-semibold text-xs shadow-sm shrink-0`}>
      {(name || '?').charAt(0).toUpperCase()}
    </div>
    <span className="font-medium text-gray-900 dark:text-white text-sm truncate">{name || '—'}</span>
  </div>
)

/* ------------------------------------------------------------------ */
/* Score cell                                                           */
/* ------------------------------------------------------------------ */

const ScoreCell = ({ score }: { score: number | null | undefined }) => (
  <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-bold ${scorePill(score)}`}>
    {score != null ? `${Number(score.toFixed(2))}%` : '—'}
  </span>
)

/* ------------------------------------------------------------------ */
/* Table shell                                                          */
/* ------------------------------------------------------------------ */

const Th = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <th className={`text-left text-[11px] uppercase tracking-wider font-semibold text-gray-500 dark:text-gray-400 px-4 py-3 ${className}`}>
    {children}
  </th>
)

const Td = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <td className={`px-4 py-3 text-sm text-gray-800 dark:text-gray-200 ${className}`}>{children}</td>
)

/* ------------------------------------------------------------------ */
/* Empty state                                                          */
/* ------------------------------------------------------------------ */

const EmptyState = ({ hasActiveFilters }: { hasActiveFilters: boolean }) => (
  <div className="text-center py-20 bg-gray-50/50 dark:bg-gray-800/20 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
    <div className="w-16 h-16 bg-white dark:bg-gray-800 shadow-sm rounded-full flex items-center justify-center mx-auto mb-4">
      <SearchX className="h-7 w-7 text-gray-400" />
    </div>
    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">No results found</h3>
    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
      {hasActiveFilters
        ? 'Try adjusting or clearing your filters to see more results.'
        : 'No assessment results are available yet.'}
    </p>
  </div>
)


/* ------------------------------------------------------------------ */
/* Filter select wrapper (consistent sizing)                            */
/* ------------------------------------------------------------------ */

const FilterSelect = ({
  value, onChange, placeholder, disabled, width = 'w-[160px]', children,
}: {
  value: string; onChange: (v: string) => void; placeholder: string
  disabled?: boolean; width?: string; children: React.ReactNode
}) => (
  <Select value={value} onValueChange={onChange} disabled={disabled}>
    <SelectTrigger className={`${width} shrink-0 h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-violet-400 disabled:opacity-50 [&>span]:truncate`}>
      <SelectValue placeholder={placeholder} />
    </SelectTrigger>
    <SelectContent className="max-h-[200px]">{children}</SelectContent>
  </Select>
)

/* ------------------------------------------------------------------ */
/* Main component                                                       */
/* ------------------------------------------------------------------ */

const BatchAdminAssessmentResults = () => {
  const [results, setResults]       = useState<AssessmentResult[]>([])
  const [stats, setStats]           = useState<AssessmentStats>(emptyStats)
  const [batches, setBatches]       = useState<BatchOption[]>([])
  const [availableInterviews, setAvailableInterviews] = useState<string[]>([])
  const [viewResultId, setViewResultId] = useState<string | null>(null)

  const [batchFilter, setBatchFilter]                   = useState('all')
  const [interviewNameFilter, setInterviewNameFilter]   = useState('all')
  const [interviewTypeFilter, setInterviewTypeFilter]   = useState('all')
  const [thresholdFilter, setThresholdFilter]           = useState('all')
  const [searchInput, setSearchInput]                   = useState('')

  const [loading, setLoading]       = useState(true)
  const [page, setPage]             = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [exporting, setExporting]   = useState(false)

  const debouncedSearch = useDebounce(searchInput.trim().toLowerCase(), 400)

  useEffect(() => {
    setPage(1)
    fetchResults(1)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchFilter, thresholdFilter, interviewNameFilter, interviewTypeFilter, debouncedSearch])



  const fetchResults = async (pageNumber: number = 1) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (batchFilter !== 'all')         params.set('batch_id',       batchFilter)
      if (thresholdFilter !== 'all')     params.set('threshold',      thresholdFilter)
      if (interviewNameFilter !== 'all') params.set('interview_name', interviewNameFilter)
      if (interviewTypeFilter !== 'all') params.set('interview_type', interviewTypeFilter)
      if (debouncedSearch)               params.set('search',         debouncedSearch)
      params.set('page', String(pageNumber))

      const query = params.toString()
      const response = await apiFetch(`/batch-admin/assessment-results/${query ? `?${query}` : ''}`)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const data = await response.json()
      const normalized = Array.isArray(data?.results) ? data.results.map(normalizeResult) : []

      setResults(normalized)
      setBatches(Array.isArray(data?.batches) ? data.batches : [])
      setAvailableInterviews(Array.isArray(data?.interviews) ? data.interviews : [])
      setPage(pageNumber)
      // Use backend-provided pagination metadata
      const backendTotalPages = data?.total_pages ?? Math.max(1, Math.ceil((data?.total_results ?? normalized.length) / 10))
      setTotalPages(backendTotalPages)
      setStats({
        totalStudents:   Number(data?.stats?.totalStudents  ?? 0),
        totalInterviews: Number(data?.stats?.totalInterviews ?? normalized.length),
        totalBatches:    Number(data?.stats?.totalBatches   ?? 0),
        averageScore:    Number(data?.stats?.averageScore   ?? 0),
        completionRate:  Number(data?.stats?.completionRate ?? 0),
        topPerformers:   Number(data?.stats?.topPerformers  ?? 0),
      })
    } catch (err) {
      console.error('Error fetching assessment results:', err)
      setResults([]); setBatches([]); setStats(emptyStats)
    } finally {
      setLoading(false)
    }
  }

  const handleExportCSV = async () => {
    try {
      setExporting(true)
      const params = new URLSearchParams()
      if (batchFilter !== 'all')         params.set('batch_id',       batchFilter)
      if (thresholdFilter !== 'all')     params.set('threshold',      thresholdFilter)
      if (interviewNameFilter !== 'all') params.set('interview_name', interviewNameFilter)
      if (interviewTypeFilter !== 'all') params.set('interview_type', interviewTypeFilter)
      if (debouncedSearch)               params.set('search',         debouncedSearch)
      params.set('all', 'true')

      const query = params.toString()
      const response = await apiFetch(`/batch-admin/assessment-results/${query ? `?${query}` : ''}`)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const data = await response.json()
      const normalized = Array.isArray(data?.results) ? data.results.map(normalizeResult) : []

      if (normalized.length === 0) {
        toast.error('No results to export')
        return
      }

      exportAssessmentCSV(normalized)
      toast.success(`Exported ${normalized.length} results successfully`)
    } catch (err) {
      console.error('Error exporting CSV:', err)
      toast.error('Failed to export CSV')
    } finally {
      setExporting(false)
    }
  }

  const handleDeleteAttempt = async (id: string | number) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "This will permanently delete their result and allow them to retake the interview/assessment.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#7c3aed',
      cancelButtonColor: '#f43f5e',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    try {
      const response = await apiFetch(`/assignments/${id}/`, {
        method: 'DELETE'
      });
      if (response.ok) {
        Swal.fire({
          title: 'Deleted!',
          text: 'Attempt deleted successfully. The candidate can now retake the assessment.',
          icon: 'success',
          confirmButtonColor: '#7c3aed',
        });
        fetchResults(page);
      } else {
        Swal.fire({
          title: 'Error!',
          text: 'Failed to delete attempt. Please try again.',
          icon: 'error',
          confirmButtonColor: '#7c3aed',
        });
      }
    } catch (e) {
      console.error(e);
      Swal.fire({
        title: 'Error!',
        text: 'An error occurred while deleting the attempt.',
        icon: 'error',
        confirmButtonColor: '#7c3aed',
      });
    }
  }

  const isCampusOrg = results.length > 0 && !!results[0].is_campus_org

  const clearAllFilters = () => {
    setBatchFilter('all'); setThresholdFilter('all')
    setInterviewTypeFilter('all'); setInterviewNameFilter('all'); setSearchInput('')
  }

  const hasActiveFilters =
    batchFilter !== 'all' || thresholdFilter !== 'all' ||
    interviewNameFilter !== 'all' || interviewTypeFilter !== 'all' || searchInput !== ''

  return (
    <div className="space-y-6">

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Students',   value: stats.totalStudents,           icon: Users,      theme: 'purple' as const, subtext: "Enrolled candidates" },
          { label: 'Total Interviews', value: stats.totalInterviews,         icon: Layers,     theme: 'blue' as const,   subtext: "Assigned assessments" },
          { label: 'Avg. Score',       value: `${Number((stats.averageScore ?? 0).toFixed(2))}%`, icon: TrendingUp, theme: 'emerald' as const, subtext: "Overall performance" },
          { label: 'Top Performers',   value: stats.topPerformers,           icon: Trophy,     theme: 'orange' as const, subtext: "Scored > 80%" },
        ].map(({ label, value, icon: Icon, theme, subtext }) => {
          const themeClasses = {
            blue: {
              bg: "bg-blue-50/40 dark:bg-blue-950/10",
              border: "border-blue-100 dark:border-blue-900/30",
              text: "text-blue-600 dark:text-blue-400",
              iconBg: "bg-blue-100/60 dark:bg-blue-900/30",
              iconColor: "text-blue-600 dark:text-blue-400"
            },
            orange: {
              bg: "bg-orange-50/40 dark:bg-orange-950/10",
              border: "border-orange-100 dark:border-orange-900/30",
              text: "text-orange-600 dark:text-orange-400",
              iconBg: "bg-orange-100/60 dark:bg-orange-900/30",
              iconColor: "text-orange-600 dark:text-orange-400"
            },
            emerald: {
              bg: "bg-emerald-50/40 dark:bg-emerald-950/10",
              border: "border-emerald-100 dark:border-emerald-900/30",
              text: "text-emerald-600 dark:text-emerald-400",
              iconBg: "bg-emerald-100/60 dark:bg-emerald-900/30",
              iconColor: "text-emerald-600 dark:text-emerald-400"
            },
            purple: {
              bg: "bg-purple-50/40 dark:bg-purple-950/10",
              border: "border-purple-100 dark:border-purple-900/30",
              text: "text-purple-600 dark:text-purple-400",
              iconBg: "bg-purple-100/60 dark:bg-purple-900/30",
              iconColor: "text-purple-600 dark:text-purple-400"
            }
          };
          const cfg = themeClasses[theme] || themeClasses.blue;
          return (
            <div
              key={label}
              className={`relative rounded-2xl border ${cfg.bg} ${cfg.border} bg-white dark:bg-slate-900/60
                shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group backdrop-blur-md`}
            >
              <div className="p-5 pl-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      {label}
                    </p>
                    <div className={`text-3xl font-black ${cfg.text} tracking-tight leading-none`}>
                      {value}
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-3.5 font-medium">
                      {subtext}
                    </p>
                  </div>

                  <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${cfg.iconBg}`}>
                    <span className="flex items-center justify-center w-4 h-4" style={{ color: "currentColor" }}>
                      <Icon className={`w-4 h-4 ${cfg.iconColor}`} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main card */}
      <Card className="border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden bg-white dark:bg-gray-900">

        {/* ── Filter bar ─────────────────────────────────────────── */}
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/40">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 w-full">
            <div className="flex flex-wrap items-center gap-3 flex-1">

              {/* Search */}
              <div className="relative w-full sm:w-[200px] shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search students…"
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  className="pl-9 h-10 w-full bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus-visible:ring-violet-400"
                />
              </div>

              {/* Batch */}
              <FilterSelect value={batchFilter} onChange={v => { setBatchFilter(v); setInterviewNameFilter('all'); setPage(1) }} placeholder="All Batches" width="w-full sm:w-[150px]">
                <SelectItem value="all">All Batches</SelectItem>
                {batches.map(b => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
              </FilterSelect>

              {/* Interview Name — narrowed by batch */}
              <FilterSelect value={interviewNameFilter} onChange={v => { setInterviewNameFilter(v); setPage(1) }} placeholder="Interview Name" width="w-full sm:w-[150px]">
                <SelectItem value="all">All Interviews</SelectItem>
                {availableInterviews.map((name, i) => <SelectItem key={i} value={name}>{name}</SelectItem>)}
              </FilterSelect>

              {/* Score threshold */}
              <FilterSelect value={thresholdFilter} onChange={v => { setThresholdFilter(v); setPage(1) }} placeholder="Score Threshold" width="w-full sm:w-[140px]">
                <SelectItem value="all">All Scores</SelectItem>
                <SelectItem value="50">Above 50%</SelectItem>
                <SelectItem value="60">Above 60%</SelectItem>
                <SelectItem value="75">Above 75%</SelectItem>
                <SelectItem value="90">Above 90%</SelectItem>
              </FilterSelect>

            </div>

            {/* Export */}
            <Button
              onClick={handleExportCSV}
              disabled={exporting}
              variant="outline"
              className="h-10 gap-2 shrink-0 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg text-sm w-full lg:w-auto justify-center"
            >
              {exporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-violet-500" /> Exporting...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" /> Export CSV
                </>
              )}
            </Button>
          </div>
        </div>

        {/* ── Content ────────────────────────────────────────────── */}
        <div className="relative min-h-[400px]">
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/60 dark:bg-gray-900/60 backdrop-blur-[2px]">
              <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
              <p className="text-sm mt-2 text-gray-700 dark:text-gray-300 font-medium">Loading assessment results…</p>
            </div>
          )}

          {results.length === 0 && !loading ? (
            <div className="py-20"><EmptyState hasActiveFilters={hasActiveFilters} /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <Th>Student Name</Th>
                  <Th>Interview Name</Th>
                  <Th>Assessment Type</Th>
                  {isCampusOrg ? (
                    <>
                      <Th>Branch</Th>
                      <Th>Semester</Th>
                    </>
                  ) : (
                    <Th>Batch</Th>
                  )}
                  <Th className="text-right">Score</Th>
                  <Th>Status</Th>
                  <Th>Attempt Date</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {results.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/30 transition-colors">
                    <Td><StudentCell name={r.student_name} /></Td>
                    <Td className="font-medium">{r.interview_name || '—'}</Td>
                    <Td><InterviewTypeBadge type={r.interview_type || r.type} /></Td>

                    {isCampusOrg ? (
                      <>
                        <Td className="text-gray-600 dark:text-gray-400">{r.branch || '—'}</Td>
                        <Td className="text-gray-600 dark:text-gray-400">{r.semester || '—'}</Td>
                      </>
                    ) : (
                      <Td className="text-gray-600 dark:text-gray-400">{r.batch || '—'}</Td>
                    )}

                    <Td className="text-right"><ScoreCell score={r.score} /></Td>
                    <Td>
                      <Badge variant="outline" className={`font-bold text-xs ${
                        r.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-800' :
                        r.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-800' :
                        r.status === 'Absent' ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-800' :
                        'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                      }`}>
                        {r.status || 'Not Started'}
                      </Badge>
                    </Td>
                    <Td className="text-gray-500 dark:text-gray-400 text-xs whitespace-nowrap">{formatDate(r.date)}</Td>
                     <Td className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" onClick={() => setViewResultId(String(r.id))} className="bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors">
                          View Result
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteAttempt(r.id)}
                          className="bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/30 hover:border-rose-300 transition-colors p-2 rounded-lg"
                          title="Delete/Reset Attempt"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </Button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}

          {/* Pagination */}
          {!loading && results.length > 0 && (
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Page <span className="font-semibold text-gray-900 dark:text-white">{page}</span> of{' '}
                <span className="font-semibold text-gray-900 dark:text-white">{totalPages}</span>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchResults(page - 1)}
                  disabled={page <= 1 || loading}
                  className="gap-1 rounded-lg border-gray-200 dark:border-gray-700"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </Button>

                {/* Page number pills */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    // Show a window of 7 pages centred on current page
                    let pageNum: number
                    if (totalPages <= 7) {
                      pageNum = i + 1
                    } else if (page <= 4) {
                      pageNum = i + 1
                    } else if (page >= totalPages - 3) {
                      pageNum = totalPages - 6 + i
                    } else {
                      pageNum = page - 3 + i
                    }
                    const isActive = pageNum === page
                    return (
                      <button
                        key={pageNum}
                        onClick={() => fetchResults(pageNum)}
                        disabled={loading}
                        className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-violet-600 text-white shadow-sm'
                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchResults(page + 1)}
                  disabled={page >= totalPages || loading}
                  className="gap-1 rounded-lg border-gray-200 dark:border-gray-700"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      <AssessmentResultModal
        result={results.find(r => String(r.id) === String(viewResultId)) || null}
        open={!!viewResultId}
        onOpenChange={(open) => !open && setViewResultId(null)}
      />
    </div>
  )
}

export default BatchAdminAssessmentResults