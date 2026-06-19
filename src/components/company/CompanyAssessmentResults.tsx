"use client";

import React, { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Download, Search, X, Loader2,
  Users, Trophy, TrendingUp, CheckSquare,
  ChevronLeft, ChevronRight, SearchX,
  CalendarDays, Briefcase, Building2,
  CheckCircle2, Layers,
} from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { AssessmentResult, AssessmentStats, emptyStats } from '../shared/assessment-types'
import { normalizeResult, formatDate } from '../shared/assessment-helpers'
import { exportAssessmentPDF } from '../shared/assessment-export'
import { toast } from 'sonner'
import { AssessmentResultModal } from './AssessmentResultModal'

/* ------------------------------------------------------------------ */
/* Types                                                                */
/* ------------------------------------------------------------------ */

interface OrgOption { id: number; name: string }
interface JobOption { id: number; title: string; org_id?: number }
interface InterviewOption { id: number; name: string; job_id?: number; org_id?: number }

/* ------------------------------------------------------------------ */
/* Debounce hook                                                        */
/* ------------------------------------------------------------------ */

function useDebouncedValue<T>(value: T, delay = 500): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(t)
  }, [value, delay])
  return debounced
}

/* ------------------------------------------------------------------ */
/* Score pill                                                           */
/* ------------------------------------------------------------------ */

const scorePill = (score: number | null | undefined) => {
  if (score == null) return 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
  if (score >= 75)   return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800'
  if (score >= 50)   return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800'
  return               'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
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
/* Result card                                                          */
/* ------------------------------------------------------------------ */

interface ResultCardProps {
  result: AssessmentResult
  selected: boolean
  onToggle: () => void
  onShortlist: () => void
  onViewResult: () => void
  isShortlisting: boolean
}

const ResultCard = ({ result, selected, onToggle, onShortlist, onViewResult, isShortlisting }: ResultCardProps) => {
  const score = result.score

  const getScoreDotColor = (s: number | null) => {
    if (s == null) return 'bg-gray-400'
    if (s >= 70) return 'bg-emerald-500'
    if (s >= 40) return 'bg-amber-500'
    return 'bg-red-500'
  }


  return (
    <div className={`group flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 sm:p-5 border rounded-xl transition-all duration-200
      ${selected
        ? 'bg-violet-50/50 dark:bg-violet-900/10 border-violet-300 dark:border-violet-700 shadow-sm'
        : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-md'
      }`}
    >
      {/* Checkbox & Avatar */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <Checkbox
          checked={selected}
          onCheckedChange={onToggle}
          className="data-[state=checked]:bg-violet-600 data-[state=checked]:border-violet-600 mt-1 sm:mt-0"
        />
        <div className={`w-11 h-11 bg-gradient-to-br ${avatarGradient(result.student_name || '?')} rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm shrink-0`}>
          {(result.student_name || '?').charAt(0).toUpperCase()}
        </div>
      </div>

      {/* Info Hierarchy */}
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        {/* 1. Candidate Name */}
        <p className="font-semibold text-gray-900 dark:text-white text-base leading-tight truncate">
          {result.student_name || '—'}
        </p>

        {/* 2. Organization */}
        {result.organization_name && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 flex items-center gap-1.5 truncate">
            <Building2 className="w-3.5 h-3.5 shrink-0 text-gray-400" />
            {result.organization_name}
          </p>
        )}

        {/* 3. Job Role • Interview Name */}
        <p className="text-sm text-gray-700 dark:text-gray-300 mt-1.5 truncate flex items-center gap-2">
          <span className="font-medium">{result.job_name || '—'}</span>
          <span className="text-gray-300 dark:text-gray-600">•</span>
          <span>{result.interview_name || result.type || '—'}</span>
        </p>

        {/* 4. Score • Date */}
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 truncate flex items-center gap-2">
          <span className="flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-300">
            <span className={`w-2 h-2 rounded-full ${getScoreDotColor(score)}`} />
            {score != null ? `${Number(score.toFixed(2))}% Score` : 'No Score'}
          </span>
          <span className="text-gray-300 dark:text-gray-600">•</span>
          <span className="flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5 shrink-0" />
            {formatDate(result.date)}
          </span>
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0 sm:ml-auto w-full sm:w-auto mt-2 sm:mt-0 justify-end">
        <Button
          size="sm"
          variant="outline"
          onClick={onViewResult}
          className="h-9 rounded-lg border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm shadow-sm"
        >
          View Result
        </Button>
        {result.shortlisted ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" /> Shortlisted
          </span>
        ) : (
          <Button
            size="sm"
            onClick={onShortlist}
            disabled={isShortlisting}
            className="h-9 gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white text-sm whitespace-nowrap shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
          >
            {isShortlisting
              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
              : <CheckSquare className="w-3.5 h-3.5" />
            }
            Shortlist
          </Button>
        )}
      </div>
    </div>
  )
}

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

const CompanyAssessmentResults = () => {
  const [results, setResults]           = useState<AssessmentResult[]>([])
  const [stats, setStats]               = useState<AssessmentStats>(emptyStats)
  const [organizations, setOrganizations] = useState<OrgOption[]>([])
  const [jobs, setJobs]                 = useState<JobOption[]>([])
  const [interviews, setInterviews]     = useState<InterviewOption[]>([])

  const [orgFilter, setOrgFilter]                     = useState('all')
  const [jobFilter, setJobFilter]                     = useState('all')
  const [interviewFilter, setInterviewFilter]         = useState('all')
  const [thresholdFilter, setThresholdFilter]         = useState('all')
  const [searchInput, setSearchInput]                 = useState('')

  const [loading, setLoading]           = useState(true)
  const [page, setPage]                 = useState(1)
  const [totalPages, setTotalPages]     = useState(1)
  const [totalItems, setTotalItems]     = useState(0)

  const [selectedIds, setSelectedIds]   = useState<Set<string>>(new Set())
  const [shortlistingId, setShortlistingId] = useState<string | null>(null)
  const [isBulkShortlisting, setIsBulkShortlisting] = useState(false)
  const [viewResultId, setViewResultId] = useState<string | null>(null)

  const debouncedSearch = useDebouncedValue(searchInput.trim().toLowerCase())

  /* Refetch on filter change */
  useEffect(() => {
    setPage(1)
    fetchResults(1)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgFilter, jobFilter, thresholdFilter, interviewFilter, debouncedSearch])

  useEffect(() => {
    if (page > 1) fetchResults(page)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])

  /* ---------------------------------------------------------------- */
  /* Fetch                                                             */
  /* ---------------------------------------------------------------- */

  const fetchResults = async (pageNumber: number = 1) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (orgFilter !== 'all')       params.set('org_id',         orgFilter)
      if (jobFilter !== 'all')       params.set('job_id',         jobFilter)
      if (thresholdFilter !== 'all') params.set('threshold',      thresholdFilter)
      if (interviewFilter !== 'all') params.set('interview_id',   interviewFilter)
      if (debouncedSearch)           params.set('search',         debouncedSearch)
      params.set('page', String(pageNumber))

      const query = params.toString()
      const response = await apiFetch(`/company/assessment-results/${query ? `?${query}` : ''}`)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const data = await response.json()
      const normalized = Array.isArray(data?.results) ? data.results.map(normalizeResult) : []

      setResults(normalized)
      setOrganizations(Array.isArray(data?.organizations) ? data.organizations : [])
      setJobs(Array.isArray(data?.jobs) ? data.jobs : [])
      setInterviews(Array.isArray(data?.interviews) ? data.interviews : [])
      setPage(data?.page ?? pageNumber)
      
      // Compute total items and pages for client-side pagination (since backend might return all results)
      const tItems = data?.total ?? data?.total_results ?? data?.stats?.totalInterviews ?? normalized.length
      const tPages = Math.max(data?.total_pages || 1, Math.ceil(normalized.length / 10))
      
      setTotalPages(tPages)
      setTotalItems(tItems)
      setSelectedIds(new Set()) // clear selection on page change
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
      setResults([]); setOrganizations([]); setJobs([]); setInterviews([]); setStats(emptyStats)
    } finally {
      setLoading(false)
    }
  }

  /* ---------------------------------------------------------------- */
  /* Selection                                                         */
  /* ---------------------------------------------------------------- */
  // Calculate paginated results for current page
  const itemsPerPage = 10
  const paginatedResults = results.slice((page - 1) * itemsPerPage, page * itemsPerPage)

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    setSelectedIds(prev => {
      const allInPageSelected = paginatedResults.length > 0 && paginatedResults.every(r => prev.has(r.id))
      const next = new Set(prev)
      if (allInPageSelected) {
        paginatedResults.forEach(r => next.delete(r.id))
      } else {
        paginatedResults.forEach(r => next.add(r.id))
      }
      return next
    })
  }

  const allSelected = paginatedResults.length > 0 && paginatedResults.every(r => selectedIds.has(r.id))
  const someSelected = paginatedResults.some(r => selectedIds.has(r.id)) && !allSelected

  /* ---------------------------------------------------------------- */
  /* Shortlist                                                         */
  /* ---------------------------------------------------------------- */

  const shortlistOne = async (id: string) => {
    const result = results.find(r => r.id === id)
    if (!result || !result.student_id || !result.job_id) {
      toast.error('Missing student or job information.')
      return
    }
    
    setShortlistingId(id)
    try {
      const res = await apiFetch('/company/assessment-shortlist/', {
        method: 'POST',
        body: JSON.stringify({ student_id: result.student_id, job_id: result.job_id }),
      })
      if (!res.ok) throw new Error('Failed')
      toast.success('Candidate shortlisted successfully.')
      fetchResults(page)
    } catch {
      toast.error('Failed to shortlist candidate.')
    } finally {
      setShortlistingId(null)
    }
  }

  const shortlistBulk = async () => {
    if (selectedIds.size === 0) return
    
    const items = Array.from(selectedIds)
      .map(id => results.find(r => r.id === id))
      .filter(r => r && r.student_id && r.job_id)
      .map(r => ({ student_id: r!.student_id, job_id: r!.job_id }))
      
    if (items.length === 0) {
      toast.error('No valid candidates selected.')
      return
    }

    setIsBulkShortlisting(true)
    try {
      const res = await apiFetch('/company/assessment-shortlist/', {
        method: 'POST',
        body: JSON.stringify({ items }),
      })
      if (!res.ok) throw new Error('Failed')
      toast.success(`${items.length} candidate(s) shortlisted successfully.`)
      setSelectedIds(new Set())
      fetchResults(page)
    } catch {
      toast.error('Failed to shortlist candidates.')
    } finally {
      setIsBulkShortlisting(false)
    }
  }

  /* ---------------------------------------------------------------- */
  /* Filters                                                           */
  /* ---------------------------------------------------------------- */

  const clearAllFilters = () => {
    setOrgFilter('all'); setJobFilter('all')
    setThresholdFilter('all'); setInterviewFilter('all'); setSearchInput('')
  }

  const hasActiveFilters =
    orgFilter !== 'all' || jobFilter !== 'all' ||
    thresholdFilter !== 'all' || interviewFilter !== 'all' || searchInput !== ''

  /* ---------------------------------------------------------------- */
  /* Render                                                            */
  /* ---------------------------------------------------------------- */

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col gap-1 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Assessment Results</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Review candidate interview performance and shortlist top performers</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Candidates', value: stats.totalStudents,           icon: Users,        bg: 'bg-violet-100 dark:bg-violet-900/30',  color: 'text-violet-600 dark:text-violet-400' },
          { label: 'Total Interviews', value: stats.totalInterviews,         icon: Layers,       bg: 'bg-blue-100 dark:bg-blue-900/30',      color: 'text-blue-600 dark:text-blue-400' },
          { label: 'Avg. Score',       value: `${Number((stats.averageScore ?? 0).toFixed(2))}%`, icon: TrendingUp,   bg: 'bg-emerald-100 dark:bg-emerald-900/30',color: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Top Performers',   value: stats.topPerformers,           icon: Trophy,       bg: 'bg-amber-100 dark:bg-amber-900/30',    color: 'text-amber-600 dark:text-amber-400' },
        ].map(({ label, value, icon: Icon, bg, color }) => (
          <div
            key={label}
            className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm p-4 sm:p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2.5 ${bg} rounded-xl shrink-0`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium truncate">{label}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white truncate">{value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main card */}
      <Card className="border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden bg-white dark:bg-gray-900">

        {/* Filter bar */}
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/40">
          <div className="flex flex-row items-center justify-between gap-4 w-full">
            <div className="flex flex-nowrap overflow-x-auto items-center gap-3 flex-1 pb-1 custom-scrollbar">

              {/* Search */}
              <div className="relative w-[160px] shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search students…"
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  className="pl-9 h-10 w-full bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus-visible:ring-violet-400"
                />
              </div>

              {/* Organization */}
              <FilterSelect value={orgFilter} onChange={v => { setOrgFilter(v); setJobFilter('all'); setInterviewFilter('all'); setPage(1) }} placeholder="Organization" width="w-[140px]">
                <SelectItem value="all">All Organizations</SelectItem>
                {organizations.map(org => (
                  <SelectItem key={org.id} value={String(org.id)}>{org.name}</SelectItem>
                ))}
              </FilterSelect>

              {/* Job Role */}
              <FilterSelect disabled={orgFilter === 'all'} value={jobFilter} onChange={v => { setJobFilter(v); setInterviewFilter('all'); setPage(1) }} placeholder="Job Role" width="w-[140px]">
                <SelectItem value="all">All Jobs</SelectItem>
                {jobs.filter(job => String(job.org_id) === orgFilter).map(job => (
                  <SelectItem key={job.id} value={String(job.id)}>{job.title}</SelectItem>
                ))}
              </FilterSelect>

              {/* Interview */}
              <FilterSelect disabled={jobFilter === 'all'} value={interviewFilter} onChange={v => { setInterviewFilter(v); setPage(1) }} placeholder="Interview Name" width="w-[140px]">
                <SelectItem value="all">All Interviews</SelectItem>
                {interviews.filter(iv => String(iv.job_id) === jobFilter).map(iv => (
                  <SelectItem key={iv.id} value={String(iv.id)}>{iv.name}</SelectItem>
                ))}
              </FilterSelect>

              {/* Score threshold */}
              <FilterSelect value={thresholdFilter} onChange={v => { setThresholdFilter(v); setPage(1) }} placeholder="Score Threshold" width="w-[120px]">
                <SelectItem value="all">All Scores</SelectItem>
                <SelectItem value="50">Above 50%</SelectItem>
                <SelectItem value="60">Above 60%</SelectItem>
                <SelectItem value="75">Above 75%</SelectItem>
                <SelectItem value="90">Above 90%</SelectItem>
              </FilterSelect>

            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2 shrink-0">
              {selectedIds.size > 0 && (
                <Button
                  onClick={shortlistBulk}
                  disabled={isBulkShortlisting}
                  className="h-9 gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm shadow-sm"
                >
                  {isBulkShortlisting
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <CheckSquare className="w-4 h-4" />
                  }
                  Shortlist ({selectedIds.size})
                </Button>
              )}
                <Button
                  onClick={() => exportAssessmentPDF(results, 'company')}
                  variant="outline"
                  className="h-10 gap-2 shrink-0 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg text-sm"
                >
                  <Download className="w-4 h-4" /> Export PDF
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <CardContent className="p-4 sm:p-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 text-gray-500 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
              <p className="text-sm">Loading assessment results…</p>
            </div>
          ) : results.length === 0 ? (
            <EmptyState hasActiveFilters={hasActiveFilters} />
          ) : (
            <>
              {/* Select-all row */}
              <div className="flex items-center justify-between mb-4 px-1">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <Checkbox
                    checked={allSelected}
                    ref={el => {
                      if (el) (el as any).indeterminate = someSelected
                    }}
                    onCheckedChange={toggleAll}
                    className="data-[state=checked]:bg-violet-600 data-[state=checked]:border-violet-600"
                  />
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    {allSelected
                      ? 'Deselect all'
                      : someSelected
                        ? `${selectedIds.size} selected`
                        : 'Select all on this page'}
                  </span>
                </label>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Showing <span className="font-semibold text-gray-700 dark:text-gray-300">{paginatedResults.length}</span> result{paginatedResults.length !== 1 ? 's' : ''} on this page
                  {hasActiveFilters ? ' (matching filters)' : ''}
                </p>
              </div>

              <div className="space-y-3">
                {paginatedResults.map(result => (
                  <ResultCard
                    key={result.id}
                    result={result}
                    selected={selectedIds.has(result.id)}
                    onToggle={() => toggleSelection(result.id)}
                    onShortlist={() => shortlistOne(result.id)}
                    onViewResult={() => setViewResultId(result.id)}
                    isShortlisting={shortlistingId === result.id}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Showing <span className="font-semibold text-gray-900 dark:text-white">{results.length === 0 ? 0 : (page - 1) * 10 + 1}</span> to{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">{Math.min(page * 10, totalItems || results.length)}</span> of{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">{totalItems || results.length}</span> results
                </p>
                <div className="flex gap-1.5 items-center">
                  <Button
                    variant="outline" size="sm"
                    onClick={() => setPage(p => p - 1)}
                    disabled={page <= 1 || loading}
                    className="gap-1 rounded-lg border-gray-200 dark:border-gray-700 px-3"
                  >
                    Previous
                  </Button>
                  
                  {/* Page Numbers */}
                  <div className="hidden sm:flex items-center gap-1 mx-2">
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const p = idx + 1;
                      if (p === 1 || p === totalPages || (p >= page - 1 && p <= page + 1)) {
                        return (
                          <Button
                            key={p}
                            variant={page === p ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setPage(p)}
                            className={`w-8 h-8 p-0 rounded-md ${page === p ? 'bg-violet-600 hover:bg-violet-700 text-white' : 'text-gray-600 dark:text-gray-400'}`}
                          >
                            {p}
                          </Button>
                        )
                      }
                      if (p === page - 2 || p === page + 2) {
                        return <span key={p} className="text-gray-400 text-sm">...</span>
                      }
                      return null;
                    })}
                  </div>

                  <Button
                    variant="outline" size="sm"
                    onClick={() => setPage(p => p + 1)}
                    disabled={page >= totalPages || loading}
                    className="gap-1 rounded-lg border-gray-200 dark:border-gray-700 px-3"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AssessmentResultModal 
        result={results.find(r => r.id === viewResultId) || null}
        open={!!viewResultId}
        onOpenChange={(open) => !open && setViewResultId(null)}
        onShortlist={shortlistOne}
        isShortlisting={!!shortlistingId && shortlistingId === viewResultId}
      />
    </div>
  )
}

export default CompanyAssessmentResults