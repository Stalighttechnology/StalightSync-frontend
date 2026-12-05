"use client";

import React, { useEffect, useState, useMemo } from 'react'
import { useDebounce } from '@/hooks/use-debounce'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { AdminPagination } from '@/components/common/AdminPagination'
import DashboardCard from '@/components/common/DashboardCard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import {
  Download, Search, X, Loader2, Eye,
  Users, Trophy, Layers, TrendingUp,
  Code2, Brain, Mic, MessageSquareText,
  SearchX,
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
  <span className="font-medium text-foreground text-sm truncate block max-w-[220px]">{name || '—'}</span>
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
  <th className={`text-left text-xs uppercase tracking-wider font-semibold text-muted-foreground px-4 py-3 ${className}`}>
    {children}
  </th>
)

const Td = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <td className={`px-4 py-3 text-sm text-foreground ${className}`}>{children}</td>
)

/* ------------------------------------------------------------------ */
/* Empty state                                                          */
/* ------------------------------------------------------------------ */

const EmptyState = ({ hasActiveFilters }: { hasActiveFilters: boolean }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 rounded-lg border-2 border-dashed border-border bg-muted/20">
    <div className="p-4 rounded-full mb-3 bg-primary/10">
      <SearchX className="h-8 w-8 text-primary/60" />
    </div>
    <h3 className="text-base font-semibold text-foreground mb-1">No results found</h3>
    <p className="text-sm text-muted-foreground text-center max-w-sm">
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Students',   value: stats.totalStudents,           icon: Users,      subtext: "Enrolled candidates" },
          { label: 'Total Interviews', value: stats.totalInterviews,         icon: Layers,     subtext: "Assigned assessments" },
          { label: 'Avg. Score',       value: `${Number((stats.averageScore ?? 0).toFixed(2))}%`, icon: TrendingUp, subtext: "Overall performance" },
          { label: 'Top Performers',   value: stats.topPerformers,           icon: Trophy,     subtext: "Scored > 80%" },
        ].map(({ label, value, icon: Icon, subtext }) => (
          <DashboardCard
            key={label}
            title={label}
            value={value}
            description={subtext}
            icon={<Icon className="w-4 h-4" />}
          />
        ))}
      </div>

      {/* Main card */}
      <Card className="border-border shadow-sm overflow-hidden bg-card">

        {/* ── Filter bar ─────────────────────────────────────────── */}
        <CardHeader className="p-4 sm:p-5 border-b border-border bg-muted/30 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-foreground tracking-tight">
              Assessment Results
            </h2>
            <p className="text-xs text-muted-foreground font-medium">
              Review batch student performance and detailed feedback
            </p>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 w-full">
            <div className="flex flex-wrap items-center gap-3 flex-1">

              {/* Search */}
              <div className="relative w-full sm:w-[200px] shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students…"
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  className="pl-9 h-10 w-full bg-background border-border rounded-lg focus-visible:ring-primary"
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
        </CardHeader>

        {/* ── Content ────────────────────────────────────────────── */}
        <CardContent className="relative min-h-[400px] p-0">
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/60 backdrop-blur-[2px]">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm mt-2 text-muted-foreground font-medium">Loading assessment results…</p>
            </div>
          )}

          {results.length === 0 && !loading ? (
            <div className="p-6"><EmptyState hasActiveFilters={hasActiveFilters} /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
              <thead className="border-b border-border bg-muted/30">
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
              <tbody className="divide-y divide-border">
                {results.map(r => (
                  <tr key={r.id} className="hover:bg-accent/50 transition-colors">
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
                        <Button size="sm" onClick={() => setViewResultId(String(r.id))}>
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

        </CardContent>
        {!loading && results.length > 0 && (
          <CardFooter className="p-0">
            <AdminPagination
              pagination={{
                page,
                pageSize: 10,
                totalPages,
                totalItems: totalPages * 10,
              }}
              onPageChange={(p) => fetchResults(p)}
            />
          </CardFooter>
        )}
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