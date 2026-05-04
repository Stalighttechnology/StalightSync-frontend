"use client";

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { BarChart3, Calendar, Download, Search, Target, TrendingUp, Users, X, Loader2 } from 'lucide-react'
import { apiFetch } from '@/lib/api'

type InterviewTypeFilter = 'all' | 'coding' | 'aptitude' | 'coding + aptitude'
type StatusFilter = 'all' | 'assigned' | 'in_progress' | 'completed'

interface BatchOption {
  id: number
  name: string
}

interface AssessmentResult {
  id: string
  student_name: string
  email: string
  type: string
  score: number | null
  total_questions: number
  correct_answers: number | null
  date: string | null
  duration: number
  status: 'Assigned' | 'In Progress' | 'Completed'
}

interface AssessmentStats {
  totalStudents: number
  totalInterviews: number
  totalBatches: number
  averageScore: number
  completionRate: number
  topPerformers: number
}

const emptyStats: AssessmentStats = {
  totalStudents: 0,
  totalInterviews: 0,
  totalBatches: 0,
  averageScore: 0,
  completionRate: 0,
  topPerformers: 0,
}

const formatDate = (value: string | null) => {
  if (!value) return 'N/A'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return 'N/A'
  return parsed.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  })
}

const normalizeResult = (item: any): AssessmentResult => {
  const totalQuestions = Number(item?.total_questions ?? item?.totalQuestions ?? 0) || 0
  const rawScore = item?.score
  const score = rawScore == null || rawScore === '' ? null : Number(rawScore)
  const correctAnswersRaw = item?.correct_answers ?? item?.correctAnswers
  const numericCorrectAnswers = correctAnswersRaw == null || correctAnswersRaw === '' ? null : Number(correctAnswersRaw)
  const safeCorrectAnswers = Number.isFinite(numericCorrectAnswers as number)
    ? Math.max(0, Math.min(totalQuestions, numericCorrectAnswers as number))
    : null

  let status: 'Assigned' | 'In Progress' | 'Completed' = 'Assigned'
  const statusValue = String(item?.status ?? '').toLowerCase()
  
  if (statusValue === 'completed') {
    status = 'Completed'
  } else if (statusValue === 'in_progress') {
    status = 'In Progress'
  } else if (statusValue === 'in progress') {
    status = 'In Progress'
  }

  return {
    id: String(item?.id ?? ''),
    student_name: item?.student_name ?? item?.studentName ?? 'Unknown Student',
    email: item?.email ?? item?.studentEmail ?? 'No email',
    type: item?.type ?? item?.interviewType ?? 'Coding + Aptitude',
    score: Number.isFinite(score as number) ? (score as number) : null,
    total_questions: totalQuestions,
    correct_answers: safeCorrectAnswers,
    date: item?.date ?? item?.completedAt ?? null,
    duration: Number(item?.duration ?? 0) || 0,
    status,
  }
}

const buildCsv = (results: AssessmentResult[]) => {
  const headers = ['Name', 'Email', 'Type', 'Correct Answers', 'Total Questions', 'Score %', 'Date', 'Duration (min)', 'Status']
  const rows = results.map((result) => [
    result.student_name,
    result.email,
    result.type,
    result.correct_answers == null ? '--' : String(result.correct_answers),
    String(result.total_questions),
    String(
      result.score == null
        ? '--'
        : Math.round(
            result.total_questions > 0 && result.correct_answers != null
              ? (result.correct_answers / result.total_questions) * 100
              : result.score
          )
    ),
    formatDate(result.date),
    String(result.duration),
    result.status,
  ])

  return [headers, ...rows]
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
    .join('\n')
}

const getScoreColor = (percentage: number) => {
  if (percentage >= 80) return 'text-green-600 dark:text-green-400'
  if (percentage >= 60) return 'text-yellow-600 dark:text-yellow-400'
  return 'text-red-600 dark:text-red-400'
}

const AssessmentResultsTab = () => {
  const [results, setResults] = useState<AssessmentResult[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [stats, setStats] = useState<AssessmentStats>(emptyStats)
  const [batches, setBatches] = useState<BatchOption[]>([])
  const [typeFilter, setTypeFilter] = useState<InterviewTypeFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [batchFilter, setBatchFilter] = useState('all')
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSearching, setIsSearching] = useState(false)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalResults, setTotalResults] = useState(0)
  const pageSize = 10

  // Debounce search with 500ms delay
  useEffect(() => {
    setIsSearching(true)
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase())
      setIsSearching(false)
    }, 500)

    return () => {
      window.clearTimeout(timer)
      setIsSearching(false)
    }
  }, [searchInput])

  // Fetch results when filters or page changes
  useEffect(() => {
    setPage(1)
    fetchAssessmentResults(1)
  }, [typeFilter, statusFilter, batchFilter, debouncedSearch])

  // Fetch when page changes
  useEffect(() => {
    if (page > 1) {
      fetchAssessmentResults(page)
    }
  }, [page])

  const fetchAssessmentResults = async (pageNumber: number = 1) => {
    try {
      setLoading(true)

      const params = new URLSearchParams()
      if (typeFilter !== 'all') params.set('type', typeFilter)
      if (statusFilter !== 'all') params.set('status', statusFilter)
      if (batchFilter !== 'all') params.set('batch_id', batchFilter)
      if (debouncedSearch) params.set('email', debouncedSearch)
      params.set('page', String(pageNumber))
      params.set('page_size', String(pageSize))

      const query = params.toString()
      const response = await apiFetch(`/batch-admin/assessment-results/${query ? `?${query}` : ''}`)
      
      if (!response.ok) {
        throw new Error(`Failed to fetch assessment results: ${response.status}`)
      }

      const data = await response.json()
      const normalizedResults = Array.isArray(data?.results) ? data.results.map(normalizeResult) : []

      setResults(normalizedResults)
      setStudents(Array.isArray(data?.students) ? data.students : [])
      setPage(data?.page || pageNumber)
      setTotalPages(data?.total_pages || 1)
      setTotalResults(data?.total_results || 0)
      setBatches(Array.isArray(data?.batches) ? data.batches : [])
      setStats({
        totalStudents: Number(data?.stats?.totalStudents ?? 0) || 0,
        totalInterviews: Number(data?.stats?.totalInterviews ?? normalizedResults.length) || 0,
        totalBatches: Number(data?.stats?.totalBatches ?? 0) || 0,
        averageScore: Number(data?.stats?.averageScore ?? 0) || 0,
        completionRate: Number(data?.stats?.completionRate ?? 0) || 0,
        topPerformers: Number(data?.stats?.topPerformers ?? 0) || 0,
      })
    } catch (error) {
      console.error('Error fetching assessment results:', error)
      setResults([])
      setStudents([])
      setStats(emptyStats)
      setBatches([])
    } finally {
      setLoading(false)
    }
  }

  const filteredResults = results

  const handleExport = () => {
    const csv = buildCsv(filteredResults)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `assessment-results-${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  const clearSearch = () => {
    setSearchInput('')
  }

  const hasActiveFilters = typeFilter !== 'all' || statusFilter !== 'all' || batchFilter !== 'all' || searchInput !== ''

  const clearAllFilters = () => {
    setTypeFilter('all')
    setStatusFilter('all')
    setBatchFilter('all')
    setSearchInput('')
  }


  return (
    <div className="w-full space-y-6 p-1">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Assessment Results</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Track and analyze student performance across all assessments
          </p>
        </div>
        <Button 
          variant="outline" 
          className="flex items-center gap-2 self-start lg:self-auto shadow-sm hover:shadow-md transition-shadow" 
          onClick={handleExport} 
          disabled={filteredResults.length === 0}
        >
          <Download className="w-4 h-4" />
          Export to CSV
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/50 flex-shrink-0 min-w-[80px] min-h-[80px] flex items-center justify-center">
                <img src={`/images/${encodeURIComponent('total students.png')}`} alt="Total Students" className="h-16 w-16 object-contain rounded-md shadow-md" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Total Students</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalStudents}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/50 flex-shrink-0 min-w-[80px] min-h-[80px] flex items-center justify-center">
                <img src={`/images/${encodeURIComponent('Total Batches.png')}`} alt="Total Batches" className="h-16 w-16 object-contain rounded-md shadow-md" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Total Batches</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalBatches}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/50 flex-shrink-0 min-w-[80px] min-h-[80px] flex items-center justify-center">
                <img src={`/images/${encodeURIComponent('Average Score.png')}`} alt="Average Score" className="h-16 w-16 object-contain rounded-md shadow-md" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Average Score</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{Math.round(stats.averageScore)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/50 flex-shrink-0 min-w-[80px] min-h-[80px] flex items-center justify-center">
                <img src={`/images/${encodeURIComponent('completion rate.png')}`} alt="Completion Rate" className="h-16 w-16 object-contain rounded-md shadow-md" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Completion Rate</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{Math.round(stats.completionRate)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Filters</h3>
              {hasActiveFilters && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearAllFilters}
                  className="text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                >
                  Clear All
                </Button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Batch Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Batch
                </label>
                <Select value={batchFilter} onValueChange={(value) => setBatchFilter(value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Batches</SelectItem>
                    {batches.map((batch) => (
                      <SelectItem key={batch.id} value={String(batch.id)}>
                        {batch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Interview Type Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Interview Type
                </label>
                <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as InterviewTypeFilter)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="coding">Coding</SelectItem>
                    <SelectItem value="aptitude">Aptitude</SelectItem>
                    <SelectItem value="coding + aptitude">Coding + Aptitude</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Status Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Status
                </label>
                <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as StatusFilter)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="assigned">Assigned</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Search Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Search Students
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search by name or email..."
                    className="pl-10 pr-10"
                  />
                  {searchInput && !isSearching && (
                    <button
                      onClick={clearSearch}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  {isSearching && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card className="shadow-sm">
        <CardHeader className="border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">
                Assessment Results
                <span className="ml-2 text-sm font-normal text-gray-600 dark:text-gray-400">
                  ({filteredResults.length} {filteredResults.length === 1 ? 'result' : 'results'} - Page {totalPages > 0 ? page : 0} of {totalPages})
                </span>
              </CardTitle>
              {totalResults > 0 && (
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, totalResults)} of {totalResults} total
                </p>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
  {loading ? (
    <div className="flex justify-center items-center py-10">
      <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
    </div>
  ) : filteredResults.length === 0 ? (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
        <Search className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No results found</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md">
        {hasActiveFilters 
          ? "Try adjusting your filters to see more results" 
          : "No assessment results available yet"}
      </p>
    </div>
  ) : (
    <>
      <div className="space-y-4">
              {filteredResults.map((result, index) => {
                const percentage = result.score == null
                  ? null
                  : result.total_questions > 0 && result.correct_answers != null
                    ? Math.round((result.correct_answers / result.total_questions) * 100)
                    : Math.round(result.score)
                
                const rowNumber = (page - 1) * pageSize + index + 1

                return (
                  <div
                    key={result.id}
                    className="group relative grid grid-cols-1 xl:grid-cols-[minmax(0,0.3fr)_minmax(0,1.2fr)_minmax(0,1.8fr)] gap-4 p-5 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all duration-200 bg-white dark:bg-gray-900"
                  >
                    {/* Row Number */}
                    <div className="flex items-center justify-center">
                      <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          #{rowNumber}
                        </span>
                      </div>
                    </div>

                    {/* Student Info */}
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                        <span className="text-xl font-bold text-white">
                          {(result.student_name || '?').charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 space-y-2">
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white text-lg truncate">
                            {result.student_name}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                            {result.email}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className="text-xs font-medium">
                            {result.type}
                          </Badge>
                          <Badge 
                            variant={result.status === 'Completed' ? 'default' : 'secondary'}
                            className={
                              result.status === 'Completed'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800'
                                : result.status === 'In Progress'
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                            }
                          >
                            {result.status}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="rounded-lg bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 p-4 border border-slate-200 dark:border-slate-700">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Score</p>
                        {percentage == null ? (
                          <>
                            <p className="text-xl font-bold text-gray-500">--</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Not evaluated</p>
                          </>
                        ) : (
                          <>
                            <p className={`text-xl font-bold ${getScoreColor(percentage)}`}>
                              {result.correct_answers ?? '--'}/{result.total_questions || 0}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{percentage}%</p>
                          </>
                        )}
                      </div>
                      
                      <div className="rounded-lg bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 p-4 border border-slate-200 dark:border-slate-700">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Date</p>
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 dark:text-white">
                          <Calendar className="w-3.5 h-3.5 text-gray-500" />
                          <span className="truncate">{formatDate(result.date)}</span>
                        </div>
                      </div>
                      
                      <div className="rounded-lg bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 p-4 border border-slate-200 dark:border-slate-700">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Duration</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {result.duration} min
                        </p>
                      </div>
                      
                      <div className="rounded-lg bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 p-4 border border-slate-200 dark:border-slate-700">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Raw Score</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {result.score == null ? '--' : `${Math.round(result.score)}%`}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Page <span className="font-semibold text-gray-900 dark:text-white">{page}</span> of <span className="font-semibold text-gray-900 dark:text-white">{totalPages}</span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page <= 1 || loading}
                  className="flex items-center gap-1"
                >
                  ← Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages || loading}
                  className="flex items-center gap-1"
                >
                  Next →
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

export default AssessmentResultsTab
