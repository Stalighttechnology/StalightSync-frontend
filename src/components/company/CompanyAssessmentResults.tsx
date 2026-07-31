"use client";

import React, { useEffect, useState } from 'react'
import { useDebounce } from '@/hooks/use-debounce'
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


/* Score pill                                                           */
/* ------------------------------------------------------------------ */

const scorePill = (score: number | null | undefined) => {
  if (score == null) return 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
  if (score >= 75) return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800'
  if (score >= 50) return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800'
  return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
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
/* Result card                                                          */
/* ------------------------------------------------------------------ */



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
  const [results, setResults] = useState<AssessmentResult[]>([])
  const [stats, setStats] = useState<AssessmentStats>(emptyStats)
  const [organizations, setOrganizations] = useState<OrgOption[]>([])
  const [jobs, setJobs] = useState<JobOption[]>([])
  const [interviews, setInterviews] = useState<InterviewOption[]>([])

  const [orgFilter, setOrgFilter] = useState('all')
  const [jobFilter, setJobFilter] = useState('all')
  const [interviewFilter, setInterviewFilter] = useState('all')
  const [thresholdFilter, setThresholdFilter] = useState('all')
  const [searchInput, setSearchInput] = useState('')

  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [shortlistingId, setShortlistingId] = useState<string | null>(null)
  const [isBulkShortlisting, setIsBulkShortlisting] = useState(false)
  const [viewResultId, setViewResultId] = useState<string | null>(null)

  const debouncedSearch = useDebounce(searchInput.trim().toLowerCase(), 300)

  /* Refetch on filter change */
  useEffect(() => {
    setPage(1)
    fetchResults(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgFilter, jobFilter, thresholdFilter, interviewFilter, debouncedSearch])



  /* ---------------------------------------------------------------- */
  /* Fetch                                                             */
  /* ---------------------------------------------------------------- */

  const fetchResults = async (pageNumber: number = 1) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (orgFilter !== 'all') params.set('org_id', orgFilter)
      if (jobFilter !== 'all') params.set('job_id', jobFilter)
      if (thresholdFilter !== 'all') params.set('threshold', thresholdFilter)
      if (interviewFilter !== 'all') params.set('interview_id', interviewFilter)
      if (debouncedSearch) params.set('search', debouncedSearch)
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
      setPage(1)

      // Compute total items and pages for client-side pagination (since backend might return all results)
      const tItems = data?.total ?? data?.total_results ?? data?.stats?.totalInterviews ?? normalized.length
      const tPages = Math.ceil(normalized.length / 10)

      setTotalPages(tPages)
      setTotalItems(tItems)
      setSelectedIds(new Set()) // clear selection on page change
      setStats({
        totalStudents: Number(data?.stats?.totalStudents ?? 0),
        totalInterviews: Number(data?.stats?.totalInterviews ?? normalized.length),
        totalBatches: Number(data?.stats?.totalBatches ?? 0),
        averageScore: Number(data?.stats?.averageScore ?? 0),
        completionRate: Number(data?.stats?.completionRate ?? 0),
        topPerformers: Number(data?.stats?.topPerformers ?? 0),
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
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 md:gap-5 xl:gap-6">
        {[
          { label: 'Total Candidates', value: stats.totalStudents, icon: Users, theme: 'purple' as const, subtext: "Enrolled candidates" },
          { label: 'Total Interviews', value: stats.totalInterviews, icon: Layers, theme: 'blue' as const, subtext: "Assigned assessments" },
          { label: 'Avg. Score', value: `${Number((stats.averageScore ?? 0).toFixed(2))}%`, icon: TrendingUp, theme: 'emerald' as const, subtext: "Overall performance" },
          { label: 'Top Performers', value: stats.topPerformers, icon: Trophy, theme: 'orange' as const, subtext: "Scored > 80%" },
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

        {/* Filter bar */}
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/40">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 flex-1 w-full">

              {/* Search */}
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search students…"
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  className="pl-9 h-10 w-full bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus-visible:ring-violet-400"
                />
              </div>

              {/* Organization */}
              <FilterSelect value={orgFilter} onChange={v => { setOrgFilter(v); setJobFilter('all'); setInterviewFilter('all'); setPage(1) }} placeholder="Organization" width="w-full">
                <SelectItem value="all">All Organizations</SelectItem>
                {organizations.map(org => (
                  <SelectItem key={org.id} value={String(org.id)}>{org.name}</SelectItem>
                ))}
              </FilterSelect>

              {/* Job Role */}
              <FilterSelect disabled={orgFilter === 'all'} value={jobFilter} onChange={v => { setJobFilter(v); setInterviewFilter('all'); setPage(1) }} placeholder="Job Role" width="w-full">
                <SelectItem value="all">All Jobs</SelectItem>
                {jobs.filter(job => String(job.org_id) === orgFilter).map(job => (
                  <SelectItem key={job.id} value={String(job.id)}>{job.title}</SelectItem>
                ))}
              </FilterSelect>

              {/* Interview */}
              <FilterSelect disabled={jobFilter === 'all'} value={interviewFilter} onChange={v => { setInterviewFilter(v); setPage(1) }} placeholder="Interview Name" width="w-full">
                <SelectItem value="all">All Interviews</SelectItem>
                {interviews.filter(iv => String(iv.job_id) === jobFilter).map(iv => (
                  <SelectItem key={iv.id} value={String(iv.id)}>{iv.name}</SelectItem>
                ))}
              </FilterSelect>

              {/* Score threshold */}
              <FilterSelect value={thresholdFilter} onChange={v => { setThresholdFilter(v); setPage(1) }} placeholder="Score Threshold" width="w-full">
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
                    <Th className="w-[40px] px-4">
                      <Checkbox
                        checked={allSelected}
                        ref={el => {
                          if (el) (el as any).indeterminate = someSelected
                        }}
                        onCheckedChange={toggleAll}
                        className="data-[state=checked]:bg-violet-600 data-[state=checked]:border-violet-600"
                      />
                    </Th>
                    <Th>Candidate Name</Th>
                    <Th>Organization</Th>
                    <Th>Job Role</Th>
                    <Th>Interview Name</Th>
                    <Th className="text-right">Score</Th>
                    <Th>Date</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {paginatedResults.map(result => (
                    <tr key={result.id} className={`transition-colors ${selectedIds.has(result.id) ? 'bg-violet-50/50 dark:bg-violet-900/10' : 'hover:bg-gray-50/70 dark:hover:bg-gray-800/30'}`}>
                      <Td className="w-[40px] px-4">
                        <Checkbox
                          checked={selectedIds.has(result.id)}
                          onCheckedChange={() => toggleSelection(result.id)}
                          className="data-[state=checked]:bg-violet-600 data-[state=checked]:border-violet-600"
                        />
                      </Td>
                      <Td><StudentCell name={result.student_name} /></Td>
                      <Td className="text-gray-600 dark:text-gray-400">{result.organization_name || '—'}</Td>
                      <Td className="text-gray-600 dark:text-gray-400">{result.job_name || '—'}</Td>
                      <Td className="font-medium">{result.interview_name || result.type || '—'}</Td>
                      <Td className="text-right"><ScoreCell score={result.score} /></Td>
                      <Td className="text-gray-500 dark:text-gray-400 text-xs whitespace-nowrap">{formatDate(result.date)}</Td>
                      <Td className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {result.shortlisted ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Shortlisted
                            </span>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => shortlistOne(result.id)}
                              disabled={shortlistingId === result.id}
                              className="h-8 gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white text-xs whitespace-nowrap shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
                            >
                              {shortlistingId === result.id
                                ? <Loader2 className="w-3 h-3 animate-spin" />
                                : <CheckSquare className="w-3 h-3" />
                              }
                              Shortlist
                            </Button>
                          )}
                          <Button size="sm" onClick={() => setViewResultId(result.id)} className="h-8 bg-violet-600 hover:bg-violet-700 text-white text-xs shadow-sm transition-colors">
                            View Result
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
          )}
        </div>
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