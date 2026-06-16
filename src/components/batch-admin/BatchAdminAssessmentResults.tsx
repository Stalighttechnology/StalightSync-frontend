"use client";

import React, { useEffect, useState } from 'react'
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
  GraduationCap, CalendarDays,
} from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { AssessmentResult, AssessmentStats, emptyStats } from '../shared/assessment-types'
import { normalizeResult, formatDate } from '../shared/assessment-helpers'
import { exportAssessmentCSV } from '../shared/assessment-export'

/* ------------------------------------------------------------------ */
/* Types                                                                */
/* ------------------------------------------------------------------ */

interface BatchOption { id: number; name: string }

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

const ResultCard = ({ result, isCampusOrg }: { result: AssessmentResult; isCampusOrg: boolean }) => {
  const score = result.score
  return (
    <div className="group flex flex-col sm:flex-row gap-4 p-4 sm:p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-md transition-all duration-200">

      {/* Avatar + identity */}
      <div className="flex items-center gap-3 sm:w-56 shrink-0">
        <div className={`w-11 h-11 bg-gradient-to-br ${avatarGradient(result.student_name || '?')} rounded-xl flex items-center justify-center text-white font-bold text-base shadow-sm shrink-0`}>
          {(result.student_name || '?').charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 dark:text-white text-sm leading-tight truncate">
            {result.student_name || '—'}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
            {result.batch || 'No Batch'}
          </p>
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

        {/* Interview type */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500">Type</span>
          <InterviewTypeBadge type={result.type} />
        </div>

        {/* Campus-org fields */}
        {isCampusOrg ? (
          <>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500">Branch</span>
              <span className="text-sm font-medium text-gray-800 dark:text-gray-200 flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                {result.branch || '—'}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500">Semester</span>
              <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{result.semester || '—'}</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500">Batch</span>
            <Badge variant="outline" className="text-xs font-medium text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 w-fit">
              {result.batch || '—'}
            </Badge>
          </div>
        )}

        {/* Date — pushed right */}
        <div className="flex flex-col gap-1 sm:ml-auto">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500">Date</span>
          <span className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1">
            <CalendarDays className="w-3.5 h-3.5 shrink-0" />
            {formatDate(result.date)}
          </span>
        </div>
      </div>

      {/* Action */}
      <div className="flex items-center shrink-0">
        <Button
          variant="ghost"
          size="sm"
          className="h-9 gap-1.5 rounded-lg text-violet-600 hover:text-violet-700 hover:bg-violet-50 dark:hover:bg-violet-900/20 whitespace-nowrap text-sm"
        >
          <Eye className="w-4 h-4" />
          View Report
        </Button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Main component                                                       */
/* ------------------------------------------------------------------ */

const BatchAdminAssessmentResults = () => {
  const [results, setResults]       = useState<AssessmentResult[]>([])
  const [stats, setStats]           = useState<AssessmentStats>(emptyStats)
  const [batches, setBatches]       = useState<BatchOption[]>([])

  const [batchFilter, setBatchFilter]                   = useState('all')
  const [interviewNameFilter, setInterviewNameFilter]   = useState('')
  const [interviewTypeFilter, setInterviewTypeFilter]   = useState('all')
  const [thresholdFilter, setThresholdFilter]           = useState('all')
  const [searchInput, setSearchInput]                   = useState('')

  const [loading, setLoading]       = useState(true)
  const [page, setPage]             = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const debouncedSearch = useDebouncedValue(searchInput.trim().toLowerCase())

  useEffect(() => {
    setPage(1)
    fetchResults(1)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchFilter, thresholdFilter, interviewNameFilter, interviewTypeFilter, debouncedSearch])

  useEffect(() => {
    if (page > 1) fetchResults(page)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])

  const fetchResults = async (pageNumber: number = 1) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (batchFilter !== 'all')         params.set('batch_id',       batchFilter)
      if (thresholdFilter !== 'all')     params.set('threshold',      thresholdFilter)
      if (interviewNameFilter)           params.set('interview_name', interviewNameFilter)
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
      setPage(data?.page ?? pageNumber)
      setTotalPages(data?.total_pages ?? 1)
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

  const isCampusOrg = results.length > 0 && results[0].is_campus_org

  const clearAllFilters = () => {
    setBatchFilter('all'); setThresholdFilter('all')
    setInterviewTypeFilter('all'); setInterviewNameFilter(''); setSearchInput('')
  }

  const hasActiveFilters =
    batchFilter !== 'all' || thresholdFilter !== 'all' ||
    interviewNameFilter !== '' || interviewTypeFilter !== 'all' || searchInput !== ''

  return (
    <div className="space-y-6">

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Students',   value: stats.totalStudents,           icon: Users,      bg: 'bg-violet-100 dark:bg-violet-900/30',  color: 'text-violet-600 dark:text-violet-400' },
          { label: 'Total Interviews', value: stats.totalInterviews,         icon: Layers,     bg: 'bg-blue-100 dark:bg-blue-900/30',      color: 'text-blue-600 dark:text-blue-400' },
          { label: 'Avg. Score',       value: `${stats.averageScore ?? 0}%`, icon: TrendingUp, bg: 'bg-emerald-100 dark:bg-emerald-900/30',color: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Top Performers',   value: stats.topPerformers,           icon: Trophy,     bg: 'bg-amber-100 dark:bg-amber-900/30',    color: 'text-amber-600 dark:text-amber-400' },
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

        {/* ── Filter bar ─────────────────────────────────────────── */}
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/40">
          <div className="flex flex-col xl:flex-row gap-4 xl:items-start justify-between">

            <div className="flex flex-wrap gap-3 flex-1">

              {/* Search */}
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search students…"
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

              {/* Batch */}
              <Select value={batchFilter} onValueChange={v => { setBatchFilter(v); setPage(1) }}>
                <SelectTrigger className="w-[152px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-violet-400">
                  <SelectValue placeholder="All Batches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Batches</SelectItem>
                  {batches.map(b => (
                    <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Interview Type */}
              <Select value={interviewTypeFilter} onValueChange={v => { setInterviewTypeFilter(v); setPage(1) }}>
                <SelectTrigger className="w-[152px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-violet-400">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Coding">
                    <span className="flex items-center gap-1.5"><Code2 className="w-3.5 h-3.5 text-blue-500" />Coding</span>
                  </SelectItem>
                  <SelectItem value="Aptitude">
                    <span className="flex items-center gap-1.5"><Brain className="w-3.5 h-3.5 text-purple-500" />Aptitude</span>
                  </SelectItem>
                  <SelectItem value="Voice">
                    <span className="flex items-center gap-1.5"><Mic className="w-3.5 h-3.5 text-pink-500" />Voice</span>
                  </SelectItem>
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

              {/* Interview name (text) */}
              <Input
                placeholder="Interview name…"
                value={interviewNameFilter}
                onChange={e => { setInterviewNameFilter(e.target.value); setPage(1) }}
                className="w-[152px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus-visible:ring-violet-400"
              />
            </div>

            {/* Export + clear */}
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
              <Button
                onClick={() => exportAssessmentCSV(results, 'batch_admin', isCampusOrg)}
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
              {batchFilter !== 'all' && (
                <Chip
                  label={`Batch: ${batches.find(b => String(b.id) === batchFilter)?.name ?? batchFilter}`}
                  onRemove={() => setBatchFilter('all')}
                />
              )}
              {interviewTypeFilter !== 'all' && (
                <Chip label={`Type: ${interviewTypeFilter}`} onRemove={() => setInterviewTypeFilter('all')} />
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

        {/* ── Content ────────────────────────────────────────────── */}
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
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                Showing{' '}
                <span className="font-semibold text-gray-700 dark:text-gray-300">{results.length}</span>{' '}
                result{results.length !== 1 ? 's' : ''}
                {hasActiveFilters ? ' matching your filters' : ''}
              </p>

              <div className="space-y-3">
                {results.map(result => (
                  <ResultCard key={result.id} result={result} isCampusOrg={isCampusOrg} />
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

export default BatchAdminAssessmentResults