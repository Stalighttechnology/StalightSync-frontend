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
import { exportAssessmentCSV } from '../shared/assessment-export'
import { toast } from 'sonner'

/* ------------------------------------------------------------------ */
/* Types                                                                */
/* ------------------------------------------------------------------ */

interface OrgOption { id: number; name: string }
interface JobOption { id: number; title: string }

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
  isShortlisting: boolean
}

const ResultCard = ({ result, selected, onToggle, onShortlist, isShortlisting }: ResultCardProps) => {
  const score = result.score

  return (
    <div className={`group flex flex-col sm:flex-row gap-4 p-4 sm:p-5 border rounded-xl transition-all duration-200
      ${selected
        ? 'bg-violet-50/50 dark:bg-violet-900/10 border-violet-300 dark:border-violet-700 shadow-sm'
        : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-md'
      }`}
    >
      {/* Checkbox */}
      <div className="flex items-center shrink-0 pt-0.5 sm:pt-0">
        <Checkbox
          checked={selected}
          onCheckedChange={onToggle}
          className="data-[state=checked]:bg-violet-600 data-[state=checked]:border-violet-600"
        />
      </div>

      {/* Avatar + identity */}
      <div className="flex items-center gap-3 sm:w-60 shrink-0 min-w-0">
        <div className={`w-11 h-11 bg-gradient-to-br ${avatarGradient(result.student_name || '?')} rounded-xl flex items-center justify-center text-white font-bold text-base shadow-sm shrink-0`}>
          {(result.student_name || '?').charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 dark:text-white text-sm leading-tight truncate">
            {result.student_name || '—'}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
            {result.email || '—'}
          </p>
          {result.organization_name && (
            <Badge variant="outline" className="text-[10px] mt-1 px-1.5 py-0 h-4 font-medium text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 w-fit">
              <Building2 className="w-2.5 h-2.5 mr-0.5" />
              {result.organization_name}
            </Badge>
          )}
        </div>
      </div>

      {/* Vertical divider (desktop) */}
      <div className="hidden sm:block w-px bg-gray-100 dark:bg-gray-800 self-stretch shrink-0" />

      {/* Data cells */}
      <div className="flex flex-wrap items-center gap-4 sm:gap-6 flex-1">

        {/* Score */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500">Score</span>
          <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-sm font-bold border w-fit ${scorePill(score)}`}>
            {score != null ? `${score}%` : '—'}
          </span>
        </div>

        {/* Job Role */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500">Job Role</span>
          <span className="text-sm font-medium text-gray-800 dark:text-gray-200 flex items-center gap-1">
            <Briefcase className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="truncate max-w-[140px]">{result.job_name || '—'}</span>
          </span>
        </div>

        {/* Date — pushed right */}
        <div className="flex flex-col gap-1 sm:ml-auto">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500">Date</span>
          <span className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1">
            <CalendarDays className="w-3.5 h-3.5 shrink-0" />
            {formatDate(result.date)}
          </span>
        </div>
      </div>

      {/* Shortlist action */}
      <div className="flex items-center shrink-0">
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
/* Main component                                                       */
/* ------------------------------------------------------------------ */

const CompanyAssessmentResults = () => {
  const [results, setResults]           = useState<AssessmentResult[]>([])
  const [stats, setStats]               = useState<AssessmentStats>(emptyStats)
  const [organizations, setOrganizations] = useState<OrgOption[]>([])
  const [jobs, setJobs]                 = useState<JobOption[]>([])

  const [orgFilter, setOrgFilter]                     = useState('all')
  const [jobFilter, setJobFilter]                     = useState('all')
  const [interviewNameFilter, setInterviewNameFilter] = useState('')
  const [thresholdFilter, setThresholdFilter]         = useState('all')
  const [searchInput, setSearchInput]                 = useState('')

  const [loading, setLoading]           = useState(true)
  const [page, setPage]                 = useState(1)
  const [totalPages, setTotalPages]     = useState(1)

  const [selectedIds, setSelectedIds]   = useState<Set<string>>(new Set())
  const [shortlistingId, setShortlistingId] = useState<string | null>(null)
  const [isBulkShortlisting, setIsBulkShortlisting] = useState(false)

  const debouncedSearch = useDebouncedValue(searchInput.trim().toLowerCase())

  /* Refetch on filter change */
  useEffect(() => {
    setPage(1)
    fetchResults(1)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgFilter, jobFilter, thresholdFilter, interviewNameFilter, debouncedSearch])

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
      if (interviewNameFilter)       params.set('interview_name', interviewNameFilter)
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
      setPage(data?.page ?? pageNumber)
      setTotalPages(data?.total_pages ?? 1)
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
      setResults([]); setOrganizations([]); setJobs([]); setStats(emptyStats)
    } finally {
      setLoading(false)
    }
  }

  /* ---------------------------------------------------------------- */
  /* Selection                                                         */
  /* ---------------------------------------------------------------- */

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    setSelectedIds(prev =>
      prev.size === results.length ? new Set() : new Set(results.map(r => r.id))
    )
  }

  const allSelected = results.length > 0 && selectedIds.size === results.length
  const someSelected = selectedIds.size > 0 && !allSelected

  /* ---------------------------------------------------------------- */
  /* Shortlist                                                         */
  /* ---------------------------------------------------------------- */

  const shortlistOne = async (id: string) => {
    setShortlistingId(id)
    try {
      const res = await apiFetch('/company/assessment-shortlist/', {
        method: 'POST',
        body: JSON.stringify({ assignment_ids: [id] }),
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
    setIsBulkShortlisting(true)
    try {
      const res = await apiFetch('/company/assessment-shortlist/', {
        method: 'POST',
        body: JSON.stringify({ assignment_ids: Array.from(selectedIds) }),
      })
      if (!res.ok) throw new Error('Failed')
      toast.success(`${selectedIds.size} candidate(s) shortlisted successfully.`)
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
    setThresholdFilter('all'); setInterviewNameFilter(''); setSearchInput('')
  }

  const hasActiveFilters =
    orgFilter !== 'all' || jobFilter !== 'all' ||
    thresholdFilter !== 'all' || interviewNameFilter !== '' || searchInput !== ''

  /* ---------------------------------------------------------------- */
  /* Render                                                            */
  /* ---------------------------------------------------------------- */

  return (
    <div className="space-y-6">

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Candidates', value: stats.totalStudents,           icon: Users,        bg: 'bg-violet-100 dark:bg-violet-900/30',  color: 'text-violet-600 dark:text-violet-400' },
          { label: 'Total Interviews', value: stats.totalInterviews,         icon: Layers,       bg: 'bg-blue-100 dark:bg-blue-900/30',      color: 'text-blue-600 dark:text-blue-400' },
          { label: 'Avg. Score',       value: `${stats.averageScore ?? 0}%`, icon: TrendingUp,   bg: 'bg-emerald-100 dark:bg-emerald-900/30',color: 'text-emerald-600 dark:text-emerald-400' },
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
                <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main card */}
      <Card className="border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden bg-white dark:bg-gray-900">

        {/* Filter bar */}
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/40">
          <div className="flex flex-col xl:flex-row gap-4 xl:items-start justify-between">

            <div className="flex flex-wrap gap-3 flex-1">

              {/* Search */}
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name or email…"
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  className="pl-9 pr-9 h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus-visible:ring-violet-400"
                />
                {searchInput && (
                  <button
                    onClick={() => setSearchInput('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Organization */}
              <Select value={orgFilter} onValueChange={v => { setOrgFilter(v); setPage(1) }}>
                <SelectTrigger className="w-[168px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-violet-400">
                  <SelectValue placeholder="All Organizations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Organizations</SelectItem>
                  {organizations.map(org => (
                    <SelectItem key={org.id} value={String(org.id)}>
                      <span className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-gray-400" />
                        {org.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Job Role */}
              <Select value={jobFilter} onValueChange={v => { setJobFilter(v); setPage(1) }}>
                <SelectTrigger className="w-[160px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-violet-400">
                  <SelectValue placeholder="All Jobs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Jobs</SelectItem>
                  {jobs.map(job => (
                    <SelectItem key={job.id} value={String(job.id)}>
                      <span className="flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                        {job.title}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Score threshold */}
              <Select value={thresholdFilter} onValueChange={v => { setThresholdFilter(v); setPage(1) }}>
                <SelectTrigger className="w-[140px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-violet-400">
                  <SelectValue placeholder="All Scores" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Scores</SelectItem>
                  <SelectItem value="50">Above 50%</SelectItem>
                  <SelectItem value="60">Above 60%</SelectItem>
                  <SelectItem value="75">Above 75%</SelectItem>
                  <SelectItem value="90">Above 90%</SelectItem>
                </SelectContent>
              </Select>

              {/* Interview name */}
              <Input
                placeholder="Interview name…"
                value={interviewNameFilter}
                onChange={e => { setInterviewNameFilter(e.target.value); setPage(1) }}
                className="w-[152px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus-visible:ring-violet-400"
              />
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2 shrink-0">
              {hasActiveFilters && (
                <Button
                  variant="ghost" size="sm"
                  onClick={clearAllFilters}
                  className="h-9 px-3 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                >
                  <X className="h-3.5 w-3.5 mr-1" /> Clear filters
                </Button>
              )}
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
                onClick={() => exportAssessmentCSV(results, 'company')}
                variant="outline"
                className="h-9 gap-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg text-sm"
              >
                <Download className="w-4 h-4" /> Export
              </Button>
            </div>
          </div>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              {orgFilter !== 'all' && (
                <Chip
                  label={`Org: ${organizations.find(o => String(o.id) === orgFilter)?.name ?? orgFilter}`}
                  onRemove={() => setOrgFilter('all')}
                />
              )}
              {jobFilter !== 'all' && (
                <Chip
                  label={`Job: ${jobs.find(j => String(j.id) === jobFilter)?.title ?? jobFilter}`}
                  onRemove={() => setJobFilter('all')}
                />
              )}
              {thresholdFilter !== 'all' && (
                <Chip label={`Score ≥ ${thresholdFilter}%`} onRemove={() => setThresholdFilter('all')} />
              )}
              {interviewNameFilter && (
                <Chip label={`Name: "${interviewNameFilter}"`} onRemove={() => setInterviewNameFilter('')} />
              )}
              {searchInput && (
                <Chip label={`Search: "${searchInput}"`} onRemove={() => setSearchInput('')} />
              )}
            </div>
          )}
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
                  Showing <span className="font-semibold text-gray-700 dark:text-gray-300">{results.length}</span> result{results.length !== 1 ? 's' : ''}
                  {hasActiveFilters ? ' matching filters' : ''}
                </p>
              </div>

              <div className="space-y-3">
                {results.map(result => (
                  <ResultCard
                    key={result.id}
                    result={result}
                    selected={selectedIds.has(result.id)}
                    onToggle={() => toggleSelection(result.id)}
                    onShortlist={() => shortlistOne(result.id)}
                    isShortlisting={shortlistingId === result.id}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Page{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">{page}</span>{' '}
                  of{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">{totalPages}</span>
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline" size="sm"
                    onClick={() => setPage(p => p - 1)}
                    disabled={page <= 1 || loading}
                    className="gap-1 rounded-lg border-gray-200 dark:border-gray-700"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </Button>
                  <Button
                    variant="outline" size="sm"
                    onClick={() => setPage(p => p + 1)}
                    disabled={page >= totalPages || loading}
                    className="gap-1 rounded-lg border-gray-200 dark:border-gray-700"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default CompanyAssessmentResults