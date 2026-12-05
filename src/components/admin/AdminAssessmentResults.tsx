"use client";

import React, { useState, useEffect, useMemo } from 'react'
import { useDebounce } from '@/hooks/use-debounce'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import DashboardCard from '@/components/common/DashboardCard'
import { AdminPagination } from '@/components/common/AdminPagination'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Download, Search, Loader2,
  Users, Trophy, TrendingUp, Layers,
  Code2, Brain, Mic, MessageSquareText,
  SearchX,
  ClipboardList, BarChart3,
} from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { AssessmentResult, AssessmentStats, emptyStats } from '../shared/assessment-types'
import { normalizeResult, formatDate } from '../shared/assessment-helpers'
import { exportAssessmentPDF } from '../shared/assessment-export'
import { AssessmentResultModal } from '@/components/company/AssessmentResultModal'

/* ------------------------------------------------------------------ */
/* Types                                                                */
/* ------------------------------------------------------------------ */

interface CompanyOption { id: number; name: string }
interface JobOption     { id: number; title: string; company_id?: number }
interface BatchOption   { id: number; name: string }
interface InterviewOption { id: number; name: string; type?: string }

type TabId = 'assessment' | 'interview'

/* ------------------------------------------------------------------ */
/* Score pill                                                           */
/* ------------------------------------------------------------------ */

const scorePill = (score: number | null | undefined) => {
  if (score == null) return 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
  if (score >= 75)   return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400'
  if (score >= 50)   return 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'
  return               'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
}

/* ------------------------------------------------------------------ */
/* Type badge (small, inline for table cell)                            */
/* ------------------------------------------------------------------ */

const TYPE_META: Record<string, { icon: React.ElementType; classes: string }> = {
  coding:   { icon: Code2,             classes: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800' },
  aptitude: { icon: Brain,             classes: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800' },
  voice:    { icon: Mic,               classes: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-900/20 dark:text-pink-400 dark:border-pink-800' },
}

const TypeBadge = ({ type }: { type?: string | null }) => {
  if (!type) return <span className="text-sm text-gray-400 dark:text-gray-500">—</span>
  const key = type.toLowerCase().split(' ')[0]
  const meta = TYPE_META[key] ?? { icon: MessageSquareText, classes: 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700' }
  const Icon = meta.icon
  return (
    <Badge variant="outline" className={`gap-1 text-xs font-medium whitespace-nowrap ${meta.classes}`}>
      <Icon className="w-3 h-3" />{type}
    </Badge>
  )
}

/* ------------------------------------------------------------------ */
/* Stat cards                                                           */
/* ------------------------------------------------------------------ */

const StatsRow = ({ stats }: { stats: AssessmentStats }) => (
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
)

/* ------------------------------------------------------------------ */
/* Empty / Loading states                                               */
/* ------------------------------------------------------------------ */

const EmptyState = ({ label }: { label: string }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 rounded-lg border-2 border-dashed border-border bg-muted/20">
    <div className="p-4 rounded-full mb-3 bg-primary/10">
      <SearchX className="h-8 w-8 text-primary/60" />
    </div>
    <h3 className="text-base font-semibold text-foreground mb-1">No results found</h3>
    <p className="text-sm text-muted-foreground text-center max-w-sm">No {label} results match the current filters.</p>
  </div>
)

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
/* Filter select wrapper (consistent sizing)                            */
/* ------------------------------------------------------------------ */

interface FilterOption { value: string; label: React.ReactNode }

const FilterSelect = ({
  value, onChange, placeholder, disabled, width = 'w-[160px]', children, searchable, options
}: {
  value: string; onChange: (v: string) => void; placeholder: string
  disabled?: boolean; width?: string; children?: React.ReactNode; searchable?: boolean; options?: FilterOption[]
}) => {
  const [search, setSearch] = useState('')

  const renderContent = () => {
    if (options && searchable) {
      const filtered = options.filter(opt => 
        opt.value === 'all' || 
        (typeof opt.label === 'string' ? opt.label : opt.value).toLowerCase().includes(search.toLowerCase())
      )
      return (
        <>
          <div className="p-2 pb-1 sticky top-0 bg-white dark:bg-gray-900 z-10">
            <div className="flex items-center px-2 py-1.5 border border-gray-200 dark:border-gray-800 rounded-md">
              <Search className="w-4 h-4 mr-2 text-gray-500" />
              <input
                className="flex-1 bg-transparent border-none outline-none text-sm min-w-0"
                placeholder="Search..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.stopPropagation()}
              />
            </div>
          </div>
          {filtered.map(opt => (
            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
          ))}
        </>
      )
    }
    return children
  }

  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className={`${width} shrink-0 h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-violet-400 disabled:opacity-50 [&>span]:truncate`}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="max-h-[220px]">
        {renderContent()}
      </SelectContent>
    </Select>
  )
}

/* ================================================================== */
/* Root component                                                       */
/* ================================================================== */

const AdminAssessmentResults = () => {
  const [activeTab, setActiveTab] = useState<TabId>('assessment')
  const [viewResultId, setViewResultId] = useState<string | null>(null)

  const [results, setResults]     = useState<AssessmentResult[]>([])
  const [stats, setStats]         = useState<AssessmentStats>(emptyStats)
  const [companies, setCompanies] = useState<CompanyOption[]>([])
  const [jobs, setJobs]           = useState<JobOption[]>([])
  const [batches, setBatches]     = useState<BatchOption[]>([])
  const [interviews, setInterviews] = useState<InterviewOption[]>([])

  /* Tab 1 (assessment) filters — dependent chain: name → batch */
  const [assessmentNameFilter, setAssessmentNameFilter] = useState('all')
  const [assessmentTypeFilter, setAssessmentTypeFilter] = useState('all')
  const [assessmentBatchFilter, setAssessmentBatchFilter] = useState('all')

  /* Tab 2 (interview) filters — dependent chain: org → job → interview */
  const [orgFilter, setOrgFilter]                     = useState('all')
  const [jobFilter, setJobFilter]                     = useState('all')
  const [interviewFilter, setInterviewFilter]         = useState('all')

  /* Shared */
  const [thresholdFilter, setThresholdFilter] = useState('all')
  const [searchInput, setSearchInput]         = useState('')

  const [loading, setLoading]       = useState(true)
  const [page, setPage]             = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const debouncedSearch = useDebounce(searchInput.trim().toLowerCase(), 400)

  /* -------------------------------------------------------------- */
  /* Tab switch resets everything                                    */
  /* -------------------------------------------------------------- */

  const handleTabChange = (val: string) => {
    setActiveTab(val as TabId)
    setAssessmentNameFilter('all'); setAssessmentTypeFilter('all'); setAssessmentBatchFilter('all')
    setOrgFilter('all'); setJobFilter('all'); setInterviewFilter('all')
    setThresholdFilter('all'); setSearchInput('')
    setPage(1)
  }

  /* -------------------------------------------------------------- */
  /* Fetch                                                            */
  /* -------------------------------------------------------------- */

  useEffect(() => { setPage(1); fetchResults(1) },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeTab, assessmentNameFilter, assessmentTypeFilter, assessmentBatchFilter,
     orgFilter, jobFilter, interviewFilter, thresholdFilter, debouncedSearch])



  const fetchResults = async (pageNumber = 1) => {
    try {
      setLoading(true)
      const p = new URLSearchParams()
      p.set('tab', activeTab)

      if (activeTab === 'assessment') {
        if (assessmentNameFilter !== 'all') p.set('assessment_name', assessmentNameFilter)
        if (assessmentTypeFilter !== 'all') p.set('assessment_type', assessmentTypeFilter)
        if (assessmentBatchFilter !== 'all') p.set('batch_id', assessmentBatchFilter)
      } else {
        if (orgFilter !== 'all')       p.set('company_id', orgFilter)
        if (jobFilter !== 'all')       p.set('job_id', jobFilter)
        if (interviewFilter !== 'all') p.set('interview_name', interviewFilter)
      }

      if (thresholdFilter !== 'all') p.set('threshold', thresholdFilter)
      if (debouncedSearch)           p.set('search', debouncedSearch)
      p.set('page', String(pageNumber))

      const query = p.toString()
      const res = await apiFetch(`/assessment/results/${query ? `?${query}` : ''}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const data = await res.json()
      const normalized = Array.isArray(data?.results) ? data.results.map(normalizeResult) : []

      setResults(normalized)
      setCompanies(Array.isArray(data?.companies) ? data.companies : [])
      setJobs(Array.isArray(data?.jobs) ? data.jobs : [])
      setBatches(Array.isArray(data?.batches) ? data.batches : [])
      setInterviews(Array.isArray(data?.interviews) ? data.interviews : [])
      setPage(1)
      setTotalPages(Math.ceil(normalized.length / 10))
      setStats({
        totalStudents:   Number(data?.stats?.totalStudents  ?? 0),
        totalInterviews: Number(data?.stats?.totalInterviews ?? normalized.length),
        totalBatches:    Number(data?.stats?.totalBatches   ?? 0),
        averageScore:    Number(data?.stats?.averageScore   ?? 0),
        completionRate:  Number(data?.stats?.completionRate ?? 0),
        topPerformers:   Number(data?.stats?.topPerformers  ?? 0),
      })
    } catch (err) {
      console.error('Error fetching results:', err)
      setResults([]); setCompanies([]); setJobs([]); setBatches([]); setInterviews([]); setStats(emptyStats)
    } finally {
      setLoading(false)
    }
  }

  /* -------------------------------------------------------------- */
  /* Derived / dependent dropdown data                                */
  /* -------------------------------------------------------------- */

  // Org -> Sync vs Campus is per-result; for filter purposes we look at currently loaded results
  const isCampusOrg = results.length > 0 && !!results[0].is_campus_org

  // Tab 1: unique assessment names from server's unfiltered interviews list
  const assessmentNames = useMemo(
    () => Array.from(new Set(interviews.map(i => i.name).filter(Boolean))) as string[],
    [interviews]
  )

  // Tab 1: batches narrowed to the selected assessment name (server applies real filtering;
  // this keeps the dropdown in sync with what's actually been loaded)
  const assessmentBatches = useMemo(() => {
    if (assessmentNameFilter === 'all') return batches
    const namesInBatch = new Set(
      results.filter(r => r.interview_name === assessmentNameFilter).map(r => r.batch)
    )
    return batches.filter(b => namesInBatch.has(b.name))
  }, [batches, results, assessmentNameFilter])

  // Tab 2: jobs narrowed to selected organization
  const availableJobs = useMemo(
    () => (orgFilter === 'all' ? jobs : jobs.filter((j: any) => String(j.company_id) === orgFilter)),
    [jobs, orgFilter]
  )

  // Tab 2: interview names from server's unfiltered interviews list
  const availableInterviews = useMemo(
    () => Array.from(new Set(interviews.map((i: any) => i.name).filter(Boolean))) as string[],
    [interviews]
  )

  const showBranchSemester = isCampusOrg

  /* -------------------------------------------------------------- */
  /* Render                                                           */
  /* -------------------------------------------------------------- */

  return (
    <div className="space-y-6">

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="bg-muted p-1 h-auto rounded-xl">
          <TabsTrigger value="assessment" className="gap-2 rounded-lg px-4 py-2 data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary">
            <ClipboardList className="w-4 h-4" /> Assessment Results
          </TabsTrigger>
          <TabsTrigger value="interview" className="gap-2 rounded-lg px-4 py-2 data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary">
            <BarChart3 className="w-4 h-4" /> Interview Results
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <StatsRow stats={stats} />

      <Card className="border-border shadow-sm overflow-hidden bg-card">

        {/* Filter bar — search left, dropdowns center, export right */}
        <CardHeader className="p-4 sm:p-5 border-b border-border bg-muted/30 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-foreground tracking-tight">
              {activeTab === 'interview' ? 'Interview Results' : 'Assessment Results'}
            </h2>
            <p className="text-xs text-muted-foreground font-medium">
              {results.length} {results.length === 1 ? 'result' : 'results'} found
            </p>
          </div>
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 w-full">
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

              {activeTab === 'assessment' ? (
                <>
                  {/* Assessment Name */}
                  <FilterSelect
                    value={assessmentNameFilter}
                    onChange={v => { setAssessmentNameFilter(v); setAssessmentBatchFilter('all') }}
                    placeholder="Assessment Name"
                    width="w-full sm:w-[160px]"
                  >
                    <SelectItem value="all">All Assessments</SelectItem>
                    {Array.from(new Set(interviews.map((i: any) => i.name))).map((name: any, i: number) => <SelectItem key={i} value={name}>{name}</SelectItem>)}
                  </FilterSelect>

                  {/* Assessment Type */}
                  <FilterSelect value={assessmentTypeFilter} onChange={setAssessmentTypeFilter} placeholder="Assessment Type" width="w-full sm:w-[140px]">
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="Coding"><span className="flex items-center gap-1.5"><Code2 className="w-3.5 h-3.5 text-blue-500" />Coding</span></SelectItem>
                    <SelectItem value="Aptitude"><span className="flex items-center gap-1.5"><Brain className="w-3.5 h-3.5 text-purple-500" />Aptitude</span></SelectItem>
                    <SelectItem value="Voice"><span className="flex items-center gap-1.5"><Mic className="w-3.5 h-3.5 text-pink-500" />Voice</span></SelectItem>
                  </FilterSelect>

                  {/* Batch — narrowed by assessment name */}
                  <FilterSelect value={assessmentBatchFilter} onChange={setAssessmentBatchFilter} placeholder="Batch" width="w-full sm:w-[140px]">
                    <SelectItem value="all">All Batches</SelectItem>
                    {assessmentBatches.map(b => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
                  </FilterSelect>
                </>
              ) : (
                <>
                  {/* Organization */}
                  <FilterSelect
                    value={orgFilter}
                    onChange={v => { setOrgFilter(v); setJobFilter('all'); setInterviewFilter('all') }}
                    placeholder="Organization"
                    width="w-full sm:w-[160px]"
                  >
                    <SelectItem value="all">All Companies</SelectItem>
                    {companies.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                  </FilterSelect>

                  {/* Job Role — narrowed by org */}
                  <FilterSelect
                    value={jobFilter}
                    onChange={v => { setJobFilter(v); setInterviewFilter('all') }}
                    placeholder="Job Role"
                    width="w-full sm:w-[140px]"
                  >
                    <SelectItem value="all">All Jobs</SelectItem>
                    {availableJobs.map(j => <SelectItem key={j.id} value={String(j.id)}>{j.title}</SelectItem>)}
                  </FilterSelect>

                  {/* Interview Name — narrowed by job */}
                  <FilterSelect 
                    value={interviewFilter} 
                    onChange={setInterviewFilter} 
                    placeholder="Interview Name" 
                    width="w-full sm:w-[160px]"
                    searchable
                    options={[
                      { value: 'all', label: 'All Interviews' },
                      ...availableInterviews.map(name => ({ value: name, label: name }))
                    ]}
                  />
                </>
              )}

              {/* Score Threshold — shared */}
              <FilterSelect value={thresholdFilter} onChange={setThresholdFilter} placeholder="Score Threshold" width="w-full sm:w-[140px]">
                <SelectItem value="all">All Scores</SelectItem>
                <SelectItem value="50">Above 50%</SelectItem>
                <SelectItem value="60">Above 60%</SelectItem>
                <SelectItem value="75">Above 75%</SelectItem>
                <SelectItem value="90">Above 90%</SelectItem>
              </FilterSelect>
            </div>

            {/* Export — pinned right */}
            <Button
              onClick={() => exportAssessmentPDF(results, 'admin', isCampusOrg)}
              variant="outline"
              className="h-10 gap-2 shrink-0 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg text-sm w-full xl:w-auto justify-center"
            >
              <Download className="w-4 h-4" /> Export PDF
            </Button>
          </div>
        </CardHeader>

        {/* Table */}
        <CardContent className="relative min-h-[400px] p-0">
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/60 backdrop-blur-[2px]">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm mt-2 text-muted-foreground font-medium">Loading {activeTab === 'interview' ? 'interview' : 'assessment'} results…</p>
            </div>
          )}

          {results.length === 0 && !loading ? (
            <div className="p-6"><EmptyState label={activeTab === 'interview' ? 'interview' : 'assessment'} /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <Th>Student Name</Th>
                  {activeTab === 'interview' && <Th>Companies</Th>}
                  {activeTab === 'interview' && <Th>Job Role</Th>}
                  <Th>{activeTab === 'interview' ? 'Interview Name' : 'Assessment Name'}</Th>
                  {activeTab === 'assessment' && <Th>Assessment Type</Th>}
                  {showBranchSemester && <Th>Branch</Th>}
                  {showBranchSemester && <Th>Semester</Th>}
                  {!isCampusOrg && <Th>Batch</Th>}
                  <Th className="text-right">Score</Th>
                  {activeTab === 'assessment' && <Th>Attempt Date</Th>}
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {results.slice((page - 1) * 10, page * 10).map(r => (
                  <tr key={r.id} className="hover:bg-accent/50 transition-colors">
                    <Td><StudentCell name={r.student_name} /></Td>

                    {activeTab === 'interview' && (
                      <Td className="text-gray-600 dark:text-gray-400">{r.organization_name || '—'}</Td>
                    )}
                    {activeTab === 'interview' && (
                      <Td className="text-gray-600 dark:text-gray-400">{r.job_name || '—'}</Td>
                    )}

                    <Td className="font-medium">{r.interview_name || '—'}</Td>

                    {activeTab === 'assessment' && (
                      <Td><TypeBadge type={r.interview_type || r.type} /></Td>
                    )}

                    {showBranchSemester && <Td className="text-gray-600 dark:text-gray-400">{r.branch || '—'}</Td>}
                    {showBranchSemester && <Td className="text-gray-600 dark:text-gray-400">{r.semester || '—'}</Td>}
                    {!isCampusOrg && <Td className="text-gray-600 dark:text-gray-400">{r.batch || '—'}</Td>}

                    <Td className="text-right"><ScoreCell score={r.score} /></Td>

                    {activeTab === 'assessment' && (
                      <Td className="text-gray-500 dark:text-gray-400 text-xs whitespace-nowrap">{formatDate(r.date)}</Td>
                    )}

                    <Td className="text-right">
                      <Button size="sm" onClick={() => setViewResultId(String(r.id))}>
                        View Result
                      </Button>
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
                totalItems: results.length,
              }}
              onPageChange={(p) => setPage(p)}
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

export default AdminAssessmentResults