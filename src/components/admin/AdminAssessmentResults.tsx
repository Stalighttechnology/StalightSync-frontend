"use client";

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Download, Search, X, Loader2, Eye } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { AssessmentResult, AssessmentStats, emptyStats } from '../shared/assessment-types'
import { normalizeResult, getScoreColor, formatDate } from '../shared/assessment-helpers'
import { exportAssessmentCSV } from '../shared/assessment-export'

interface OrgOption { id: number; name: string }
interface JobOption { id: number; title: string }

const AdminAssessmentResults = () => {
  const [results, setResults] = useState<AssessmentResult[]>([])
  const [stats, setStats] = useState<AssessmentStats>(emptyStats)
  const [organizations, setOrganizations] = useState<OrgOption[]>([])
  const [jobs, setJobs] = useState<JobOption[]>([])
  
  const [orgFilter, setOrgFilter] = useState('all')
  const [jobFilter, setJobFilter] = useState('all')
  const [interviewNameFilter, setInterviewNameFilter] = useState('')
  const [interviewTypeFilter, setInterviewTypeFilter] = useState('all')
  const [thresholdFilter, setThresholdFilter] = useState('all')
  
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSearching, setIsSearching] = useState(false)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    setIsSearching(true)
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase())
      setIsSearching(false)
    }, 500)
    return () => { window.clearTimeout(timer); setIsSearching(false) }
  }, [searchInput])

  useEffect(() => {
    setPage(1)
    fetchAssessmentResults(1)
  }, [orgFilter, jobFilter, thresholdFilter, interviewNameFilter, interviewTypeFilter, debouncedSearch])

  useEffect(() => {
    if (page > 1) fetchAssessmentResults(page)
  }, [page])

  const fetchAssessmentResults = async (pageNumber: number = 1) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (orgFilter !== 'all') params.set('org_id', orgFilter)
      if (jobFilter !== 'all') params.set('job_id', jobFilter)
      if (thresholdFilter !== 'all') params.set('threshold', thresholdFilter)
      if (interviewNameFilter) params.set('interview_name', interviewNameFilter)
      if (interviewTypeFilter !== 'all') params.set('interview_type', interviewTypeFilter)
      if (debouncedSearch) params.set('search', debouncedSearch)
      params.set('page', String(pageNumber))

      const query = params.toString()
      const response = await apiFetch(`/assessment/results/${query ? `?${query}` : ''}`)
      if (!response.ok) throw new Error(`Failed to fetch assessment results: ${response.status}`)

      const data = await response.json()
      const normalizedResults = Array.isArray(data?.results) ? data.results.map(normalizeResult) : []

      setResults(normalizedResults)
      setOrganizations(Array.isArray(data?.organizations) ? data.organizations : [])
      setJobs(Array.isArray(data?.jobs) ? data.jobs : [])
      setPage(data?.page || pageNumber)
      setTotalPages(data?.total_pages || 1)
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
      setResults([]); setOrganizations([]); setJobs([]); setStats(emptyStats)
    } finally {
      setLoading(false)
    }
  }

  const isCampusOrg = results.length > 0 && results[0].is_campus_org

  const handleExport = () => exportAssessmentCSV(results, 'admin', isCampusOrg)

  const clearAllFilters = () => {
    setOrgFilter('all')
    setJobFilter('all')
    setThresholdFilter('all')
    setInterviewTypeFilter('all')
    setInterviewNameFilter('')
    setSearchInput('')
  }

  const hasActiveFilters = orgFilter !== 'all' || jobFilter !== 'all' || thresholdFilter !== 'all' || interviewNameFilter !== '' || interviewTypeFilter !== 'all' || searchInput !== ''

  return (
    <div className="space-y-6">
      <Card className="border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden bg-white dark:bg-gray-900">
        <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
          <div className="flex flex-col xl:flex-row gap-4 justify-between xl:items-end">
            <div className="space-y-4 flex-1">
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search students..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="pl-9 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 h-10"
                  />
                  {searchInput && (
                    <button
                      onClick={() => setSearchInput('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                
                <Select value={orgFilter} onValueChange={setOrgFilter}>
                  <SelectTrigger className="w-[160px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 focus:ring-blue-500">
                    <SelectValue placeholder="Organization" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Organizations</SelectItem>
                    {organizations.map(org => <SelectItem key={org.id} value={String(org.id)}>{org.name}</SelectItem>)}
                  </SelectContent>
                </Select>

                <Select value={jobFilter} onValueChange={setJobFilter}>
                  <SelectTrigger className="w-[160px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 focus:ring-blue-500">
                    <SelectValue placeholder="Job Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Jobs</SelectItem>
                    {jobs.map(job => <SelectItem key={job.id} value={String(job.id)}>{job.title}</SelectItem>)}
                  </SelectContent>
                </Select>

                <Select value={interviewTypeFilter} onValueChange={setInterviewTypeFilter}>
                  <SelectTrigger className="w-[160px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 focus:ring-blue-500">
                    <SelectValue placeholder="Interview Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="Coding">Coding</SelectItem>
                    <SelectItem value="Aptitude">Aptitude</SelectItem>
                    <SelectItem value="Voice">Voice</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={thresholdFilter} onValueChange={setThresholdFilter}>
                  <SelectTrigger className="w-[160px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 focus:ring-blue-500">
                    <SelectValue placeholder="Threshold" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Scores</SelectItem>
                    <SelectItem value="50">Above 50%</SelectItem>
                    <SelectItem value="60">Above 60%</SelectItem>
                    <SelectItem value="75">Above 75%</SelectItem>
                    <SelectItem value="90">Above 90%</SelectItem>
                  </SelectContent>
                </Select>
                
                <Input
                  placeholder="Interview Name"
                  value={interviewNameFilter}
                  onChange={(e) => setInterviewNameFilter(e.target.value)}
                  className="w-[160px] h-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700"
                />
              </div>

              {hasActiveFilters && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">Active filters:</span>
                  <Button variant="ghost" size="sm" onClick={clearAllFilters} className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20">
                    <X className="h-3 w-3 mr-1" /> Clear all
                  </Button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button onClick={handleExport} variant="outline" className="h-10 gap-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800">
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>
          </div>
        </div>

        <CardContent className="p-4 sm:p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <p>Loading assessment results...</p>
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-20 bg-gray-50/50 dark:bg-gray-800/20 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
              <div className="w-16 h-16 bg-white dark:bg-gray-800 shadow-sm rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No results found</h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                {hasActiveFilters ? "Try adjusting your filters to see more results" : "No assessment results available yet"}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {results.map((result) => {
                  const percentage = result.score
                  
                  return (
                    <div
                      key={result.id}
                      className="group relative flex flex-col md:flex-row gap-4 p-5 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all duration-200 bg-white dark:bg-gray-900 items-start md:items-center"
                    >
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shrink-0 shadow-sm text-white font-bold text-lg">
                          {(result.student_name || '?').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white text-base truncate">
                            {result.student_name}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                            {result.organization_name || 'No Organization'}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 flex-1 w-full md:w-auto">
                        <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Score</p>
                          <p className={`text-lg font-bold ${percentage ? getScoreColor(percentage) : 'text-gray-500'}`}>
                            {percentage != null ? `${percentage}%` : '--'}
                          </p>
                        </div>
                        
                        {isCampusOrg ? (
                          <>
                            <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                              <p className="text-xs text-gray-500 mb-1">Branch</p>
                              <p className="text-sm font-semibold truncate text-gray-900 dark:text-gray-200">
                                {result.branch || '--'}
                              </p>
                            </div>
                            <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                              <p className="text-xs text-gray-500 mb-1">Semester</p>
                              <p className="text-sm font-semibold truncate text-gray-900 dark:text-gray-200">
                                {result.semester || '--'}
                              </p>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                              <p className="text-xs text-gray-500 mb-1">Batch</p>
                              <p className="text-sm font-semibold truncate text-gray-900 dark:text-gray-200">
                                {result.batch || '--'}
                              </p>
                            </div>
                            <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                              <p className="text-xs text-gray-500 mb-1">Interview Type</p>
                              <p className="text-sm font-semibold truncate text-gray-900 dark:text-gray-200">
                                {result.type || '--'}
                              </p>
                            </div>
                          </>
                        )}
                        <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hidden md:block">
                          <p className="text-xs text-gray-500 mb-1">Job Role</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-gray-200 truncate">
                            {result.job_name || '--'}
                          </p>
                        </div>
                      </div>

                      <div className="w-full md:w-auto flex justify-end shrink-0 mt-2 md:mt-0">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="w-full md:w-auto text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Only
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Page <span className="font-semibold text-gray-900 dark:text-white">{page}</span> of <span className="font-semibold text-gray-900 dark:text-white">{totalPages}</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1 || loading}>Previous</Button>
                  <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= totalPages || loading}>Next</Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default AdminAssessmentResults
