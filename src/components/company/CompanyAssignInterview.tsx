'use client'

import React, { useEffect, useState, useRef } from 'react'
import { useDebounce } from '@/hooks/use-debounce'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { apiFetch } from '@/lib/api'
import { Briefcase, Building2, Send, Users, FileText, CheckCircle2, UserCheck, Calendar, Loader2, ArrowRight, Search, ChevronDown, CheckSquare } from 'lucide-react'
import CandidateSelectionModal from './CandidateSelectionModal'

interface Interview {
  id: number;
  title: string;
  job_role: string;
}

interface JobRole {
  id: number;
  title: string;
  org_id: number;
  applicant_count?: number;
  shortlisted_count?: number;
}

interface Organization {
  id: number;
  name: string;
}

interface RequestItem {
  id: number;
  interview_name: string;
  job_role_title: string;
  applicant_type: string;
  status: string;
  admin_remarks?: string;
}

const CompanyAssignInterview = () => {
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [jobRoles, setJobRoles] = useState<JobRole[]>([])
  const [requests, setRequests] = useState<RequestItem[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])

  const [selectedInterview, setSelectedInterview] = useState<string>('')
  const [selectedOrg, setSelectedOrg] = useState<string>('')
  const [selectedJobRole, setSelectedJobRole] = useState<string>('')
  const [applicantType, setApplicantType] = useState<string>('all')

  const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false)
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<number[]>([])

  // Custom dropdown states removed in favor of shadcn Select
  const [interviewSearch, setInterviewSearch] = useState('')
  const [orgSearch, setOrgSearch] = useState('')
  const [jobRoleSearch, setJobRoleSearch] = useState('')

  const filteredInterviews = interviews.filter(iv =>
    iv.title.toLowerCase().includes(interviewSearch.toLowerCase())
  )

  const filteredOrgs = organizations.filter(org =>
    org.name.toLowerCase().includes(orgSearch.toLowerCase())
  )

  const filteredJobRoles = jobRoles.filter(role =>
    role.title.toLowerCase().includes(jobRoleSearch.toLowerCase())
  )

  const [loading, setLoading] = useState(true)
  const [loadingJobRoles, setLoadingJobRoles] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearchQuery = useDebounce(searchQuery, 300)
  const itemsPerPage = 10

  const filteredRequests = requests.filter(req => {
    if (!debouncedSearchQuery) return true;
    const query = debouncedSearchQuery.toLowerCase();
    return (
      req.interview_name.toLowerCase().includes(query) ||
      req.job_role_title.toLowerCase().includes(query) ||
      (req.status || 'pending').toLowerCase().includes(query)
    );
  });

  const selectedInterviewObj = interviews.find(iv => iv.id.toString() === selectedInterview)

  const applicantOptions = [
    { value: 'all', label: 'All Applicants', icon: Users, color: 'text-blue-500' },
    { value: 'shortlisted', label: 'Shortlisted Only', icon: UserCheck, color: 'text-emerald-500' },
    { value: 'selected', label: 'Selected Candidates', icon: CheckCircle2, color: 'text-purple-500' }
  ]
  const selectedApplicantObj = applicantOptions.find(opt => opt.value === applicantType)

  const fetchData = async () => {
    try {
      setLoading(true)
      const [interviewsRes, requestsRes] = await Promise.all([
        apiFetch('/company/interviews/'),
        apiFetch('/company/interview-requests/')
      ])

      if (interviewsRes.ok) {
        const data = await interviewsRes.json()
        setInterviews(data.interviews || [])

        const orgsList = data.organizations || []
        const approvedOrgs = orgsList
          .filter((item: any) => item.access_enabled)
          .map((item: any) => ({
            id: item.organization_id,
            name: item.organization_name
          }))
        setOrganizations(approvedOrgs)
      }
      if (requestsRes.ok) {
        const data = await requestsRes.json()
        setRequests(data)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Failed to load workflow data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    setCurrentPage(1)
  }, [debouncedSearchQuery])

  useEffect(() => {
    setJobRoles([])
    setSelectedJobRole('')

    if (selectedInterview && selectedOrg && selectedOrg !== 'none') {
      const fetchJobRoles = async () => {
        try {
          setLoadingJobRoles(true)
          const res = await apiFetch(`/company/job-roles/?org_id=${selectedOrg}`)
          if (res.ok) {
            const data = await res.json()
            const resolvedRoles = Array.isArray(data) ? data : (data.jobs || data.results || [])
            setJobRoles(resolvedRoles)
          }
        } catch (error) {
          console.error('Error fetching job roles:', error)
        } finally {
          setLoadingJobRoles(false)
        }
      }
      fetchJobRoles()
    }
  }, [selectedInterview, selectedOrg])

  const handleSubmitRequest = async () => {
    if (!selectedInterview) return toast.error('Please choose an interview')
    if (!selectedOrg) return toast.error('Please choose an organization')
    if (!selectedJobRole) return toast.error('Please choose a job role')

    const jobRoleObj = jobRoles.find(role => role.id.toString() === selectedJobRole)
    if (jobRoleObj) {
      if (applicantType === 'all') {
        if (jobRoleObj.applicant_count === undefined || jobRoleObj.applicant_count === 0) {
          return toast.error('This job role has no applicants. Please wait for applications.')
        }
      } else if (applicantType === 'shortlisted') {
        if (jobRoleObj.shortlisted_count === undefined || jobRoleObj.shortlisted_count === 0) {
          return toast.error('This job role has no shortlisted candidates. Please shortlist first.')
        }
      } else if (applicantType === 'selected') {
        if (selectedCandidateIds.length === 0) {
          return toast.error('Please select at least one candidate.')
        }
      }
    }

    setSubmitting(true)
    try {
      const res = await apiFetch('/company/interview-request/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interview_id: parseInt(selectedInterview),
          job_role_id: parseInt(selectedJobRole),
          applicant_type: applicantType,
          org_id: parseInt(selectedOrg),
          selected_candidate_ids: applicantType === 'selected' ? selectedCandidateIds : []
        })
      })

      let data: any = {}
      if (res.headers.get('content-type')?.includes('application/json')) {
        data = await res.json()
      } else {
        const text = await res.text()
        console.error('Non-JSON response:', text)
      }

      if (res.ok) {
        toast.success(data.message || 'Interview assignment request submitted.')
        setSelectedInterview('')
        setSelectedOrg('')
        setSelectedJobRole('')
        setApplicantType('all')
        setSelectedCandidateIds([])

        const requestsRes = await apiFetch('/company/interview-requests/')
        if (requestsRes.ok) {
          const freshRequests = await requestsRes.json()
          setRequests(freshRequests)
          setCurrentPage(1)
        }
      } else {
        toast.error(data.error || 'Failed to submit request')
      }
    } catch (error) {
      console.error('Submit request error:', error)
      toast.error('Failed to submit assignment request')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50/50">
        <div className="p-4 rounded-full bg-white shadow-sm ring-1 ring-slate-900/5 mb-4">
          <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
        </div>
        <p className="text-slate-500 font-medium animate-pulse">Loading workspace...</p>
      </div>
    )
  }

  return (
    <div className="xl:h-[calc(100vh-112px)] flex flex-col font-sans xl:overflow-hidden">
      <div className="w-full px-6 flex flex-col xl:h-full gap-5">

        {/* Header Section */}
        <div className="flex-shrink-0 flex flex-col gap-1 pb-2">
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Interview Assignments</h1>
          <p className="text-sm text-slate-500">
            Bridge your candidate pools with active interview cycles effortlessly.
          </p>
        </div>

        <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-12 gap-6">

          {/* Left Sidebar: Form Panel */}
          <div className="xl:col-span-4 w-full xl:h-full flex flex-col min-h-0">
            <Card className="bg-white border border-slate-200/80 shadow-xs rounded-xl flex flex-col xl:h-full xl:overflow-hidden overflow-visible">
              <CardHeader className="flex-shrink-0 border-b border-slate-100 px-6 py-4">
                <CardTitle className="text-lg font-semibold text-slate-900">
                  New Assignment
                </CardTitle>
                <p className="text-xs text-slate-500 mt-1">Configure criteria to dispatch a candidate pool.</p>
              </CardHeader>

              <CardContent className="flex-1 xl:overflow-y-auto p-6 space-y-5">

                {/* Target Interview */}
                <div className="space-y-1.5">
                  <Label htmlFor="interview" className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Target Interview</Label>
                  <Select value={selectedInterview} onValueChange={setSelectedInterview} onOpenChange={(open) => !open && setInterviewSearch('')}>
                    <SelectTrigger id="interview" className="w-full h-11 border-slate-200 hover:border-purple-400 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 rounded-xl bg-white px-3.5 transition-all text-slate-800 text-sm font-semibold shadow-xs">
                      <div className="flex items-center gap-2.5 truncate">
                        <div className="w-6 h-6 rounded-lg bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-100 dark:border-purple-900/40">
                          <Briefcase className="w-3.5 h-3.5" />
                        </div>
                        <SelectValue placeholder="Choose an interview to assign…" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border border-slate-200 shadow-xl max-h-[300px]">
                      <div className="px-2.5 py-2 sticky top-0 bg-white dark:bg-slate-900 z-10 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <Input
                          placeholder="Search interviews..."
                          className="h-8 text-xs border-none focus-visible:ring-0 shadow-none px-0"
                          value={interviewSearch}
                          onChange={(e) => setInterviewSearch(e.target.value)}
                          onKeyDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                          onPointerDown={(e) => e.stopPropagation()}
                        />
                      </div>
                      {interviews.length === 0 ? (
                        <SelectItem value="none" disabled className="text-xs text-slate-400">No interviews found</SelectItem>
                      ) : filteredInterviews.length === 0 ? (
                        <SelectItem value="none" disabled className="text-xs text-slate-400">No matching interviews</SelectItem>
                      ) : (
                        filteredInterviews.map((iv) => (
                          <SelectItem key={iv.id} value={iv.id.toString()} className="rounded-lg text-sm font-medium py-2.5 cursor-pointer">
                            <div className="flex items-center gap-2">
                              <span className="truncate font-semibold text-slate-800 dark:text-slate-200">{iv.title}</span>
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Target Organization */}
                <div className="space-y-1.5">
                  <Label htmlFor="organization" className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Organization</Label>
                  <Select value={selectedOrg} onValueChange={setSelectedOrg} onOpenChange={(open) => !open && setOrgSearch('')}>
                    <SelectTrigger id="organization" className="w-full h-10 border-slate-200 hover:border-slate-300 focus:ring-1 focus:ring-purple-600 focus:border-purple-600 rounded-lg bg-white px-3 transition-all text-slate-800 text-sm font-normal">
                      <SelectValue placeholder="Select organization" />
                    </SelectTrigger>
                    <SelectContent>
                      <div className="px-2 py-1.5 sticky top-0 bg-white dark:bg-slate-900 z-10 border-b border-slate-100 dark:border-slate-800">
                        <Input
                          placeholder="Search organizations..."
                          className="h-8 text-xs focus-visible:ring-1 focus-visible:ring-purple-500"
                          value={orgSearch}
                          onChange={(e) => setOrgSearch(e.target.value)}
                          onKeyDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                          onPointerDown={(e) => e.stopPropagation()}
                        />
                      </div>
                      {organizations.length === 0 ? (
                        <SelectItem value="none" disabled>No organizations found</SelectItem>
                      ) : filteredOrgs.length === 0 ? (
                        <SelectItem value="none" disabled>No matching organizations</SelectItem>
                      ) : (
                        filteredOrgs.map((org) => (
                          <SelectItem key={org.id} value={org.id.toString()}>{org.name}</SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Job Role Filter */}
                <div className="space-y-1.5">
                  <Label htmlFor="job-role" className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Target Role</Label>
                  <Select value={selectedJobRole} onValueChange={setSelectedJobRole} disabled={!selectedInterview || !selectedOrg || loadingJobRoles} onOpenChange={(open) => !open && setJobRoleSearch('')}>
                    <SelectTrigger id="job-role" className="w-full h-10 border-slate-200 hover:border-slate-300 focus:ring-1 focus:ring-purple-600 focus:border-purple-600 rounded-lg bg-white px-3 transition-all text-slate-800 text-sm font-normal disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed">
                      <SelectValue placeholder={loadingJobRoles ? "Loading roles..." : (!selectedInterview || !selectedOrg) ? "Awaiting dependencies" : "Select job role"} />
                    </SelectTrigger>
                    <SelectContent>
                      <div className="px-2 py-1.5 sticky top-0 bg-white dark:bg-slate-900 z-10 border-b border-slate-100 dark:border-slate-800">
                        <Input
                          placeholder="Search job roles..."
                          className="h-8 text-xs focus-visible:ring-1 focus-visible:ring-purple-500"
                          value={jobRoleSearch}
                          onChange={(e) => setJobRoleSearch(e.target.value)}
                          onKeyDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                          onPointerDown={(e) => e.stopPropagation()}
                        />
                      </div>
                      {jobRoles.length === 0 && !loadingJobRoles ? (
                        <SelectItem value="none" disabled>No roles found</SelectItem>
                      ) : filteredJobRoles.length === 0 && !loadingJobRoles ? (
                        <SelectItem value="none" disabled>No matching roles</SelectItem>
                      ) : (
                        filteredJobRoles.map((role) => (
                          <SelectItem key={role.id} value={role.id.toString()}>
                            <div className="flex items-center justify-between w-full gap-4">
                              <span className="truncate">{role.title}</span>
                              {role.applicant_count !== undefined && (
                                <span className={`text-[11px] py-0.5 px-2 rounded-full font-medium shrink-0 bg-slate-100 text-slate-600`}>
                                  {role.applicant_count} applications
                                </span>
                              )}
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Applicant Filter */}
                <div className="space-y-1.5">
                  <Label htmlFor="applicant-type" className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Candidate Pool</Label>
                  <Select value={applicantType} onValueChange={setApplicantType}>
                    <SelectTrigger id="applicant-type" className="w-full h-10 border-slate-200 hover:border-slate-300 focus:ring-1 focus:ring-purple-600 focus:border-purple-600 rounded-lg bg-white px-3 transition-all text-slate-800 text-sm font-normal">
                      <SelectValue placeholder="Select applicant type" />
                    </SelectTrigger>
                    <SelectContent>
                      {applicantOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          <div className="flex items-center gap-2">
                            <opt.icon className={`w-4 h-4 shrink-0 ${opt.color}`} />
                            <span>{opt.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {applicantType === 'selected' && (
                  <div className="pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsSelectionModalOpen(true)}
                      disabled={!selectedJobRole || !selectedOrg}
                      className="w-full h-10 border border-slate-200 hover:border-slate-300 text-slate-700 font-medium rounded-lg text-sm transition-colors flex items-center justify-between px-3 cursor-pointer"
                    >
                      <span>
                        {selectedCandidateIds.length > 0
                          ? `${selectedCandidateIds.length} candidate(s) selected`
                          : 'Select Candidates...'}
                      </span>
                      <CheckSquare className="w-4 h-4 text-slate-400" />
                    </Button>
                  </div>
                )}

                {/* Submit Button */}
                <div className="pt-2">
                  <Button
                    onClick={handleSubmitRequest}
                    disabled={submitting}
                    className="w-full h-10 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Submit Request
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Main Area: Table Panel */}
          <div className="xl:col-span-8 w-full xl:h-full flex flex-col min-h-0">
            <Card className="bg-white border border-slate-200/80 shadow-xs rounded-xl flex flex-col xl:h-full overflow-hidden">
              <CardHeader className="flex-shrink-0 border-b border-slate-100 px-6 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg font-semibold text-slate-900">
                    Submission History
                  </CardTitle>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Track and review your assigned candidate pools
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <div className="relative">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search requests..."
                        className="pl-10 h-10 bg-white border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all"
                      />
                    </div>
                  </div>
                  <div className="bg-[#eff6ff] text-[#1d4ed8] border border-[#dbeafe] rounded-full px-2.5 py-0.5 text-xs font-semibold select-none whitespace-nowrap hidden sm:block">
                    Total: {filteredRequests.length}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 xl:overflow-y-auto p-0 flex flex-col">
                {requests.length === 0 ? (
                  <div className="flex flex-col items-center justify-center flex-1 py-32 px-4 text-center">
                    <div className="w-16 h-16 bg-slate-50 border border-slate-100 text-slate-350 rounded-2xl flex items-center justify-center mb-4 shadow-xs">
                      <FileText className="w-8 h-8" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-800 mb-1">No active requests</h3>
                    <p className="text-xs text-slate-500 max-w-sm">
                      When you submit a new candidate pool assignment, it will appear here for tracking.
                    </p>
                  </div>
                ) : (
                  <>
                  {/* Tablet/Mobile Card Feed (hidden on md tablet and wider) */}
                  <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredRequests.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((req) => (
                      <div key={req.id} className="p-5 flex flex-col gap-3 hover:bg-slate-50/40 dark:hover:bg-slate-900/40 transition-colors">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate" title={req.interview_name}>
                                {req.interview_name}
                              </p>
                              <p className="text-[11px] text-slate-400 mt-0.5">Request #{req.id}</p>
                            </div>
                          </div>
                          <div className="shrink-0">
                            {req.status === 'approved' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30">
                                Approved
                              </span>
                            )}
                            {req.status === 'rejected' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold text-red-700 bg-red-50 border border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30">
                                Rejected
                              </span>
                            )}
                            {(req.status === 'pending' || !req.status) && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30">
                                Pending
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-6 text-xs text-slate-650 dark:text-slate-350 pl-10.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate" title={req.job_role_title}>{req.job_role_title}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {req.applicant_type === 'all' ? (
                              <Users className="w-3.5 h-3.5 text-slate-400" />
                            ) : (
                              <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                            )}
                            <span className="capitalize">{req.applicant_type}</span>
                          </div>
                        </div>
                        {req.admin_remarks && (
                          <p className="text-[11px] text-slate-400 pl-10.5 mt-0.5">
                            <span className="font-semibold">Remarks:</span> {req.admin_remarks}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Desktop & Tablet Table (md breakpoint and wider) */}
                  <div className="w-full overflow-x-auto hidden md:block">
                    <table className="w-full text-left border-collapse whitespace-nowrap">
                      <thead className="sticky top-0 z-20 bg-white border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-3 lg:px-6 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Interview Details</th>
                          <th className="py-3 px-3 lg:px-6 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Assigned Role</th>
                          <th className="py-3 px-3 lg:px-6 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Candidate Pool</th>
                          <th className="py-3 px-3 lg:px-6 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredRequests.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((req) => (
                           <tr key={req.id} className="hover:bg-slate-50/40 transition-colors">
                             <td className="py-4 px-3 lg:px-6 align-middle">
                               <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                                   <CheckCircle2 className="w-4 h-4" />
                                 </div>
                                 <div className="min-w-0 flex-1">
                                   <p className="text-sm font-semibold text-slate-800 truncate max-w-[130px] lg:max-w-[250px]" title={req.interview_name}>{req.interview_name}</p>
                                   <p className="text-[11px] text-slate-400 mt-0.5 truncate">Request #{req.id}</p>
                                 </div>
                               </div>
                             </td>
                             <td className="py-4 px-3 lg:px-6 align-middle">
                               <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium min-w-0">
                                 <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                 <span className="truncate max-w-[110px] lg:max-w-[200px]" title={req.job_role_title}>{req.job_role_title}</span>
                               </div>
                             </td>
                             <td className="py-4 px-3 lg:px-6 align-middle">
                               <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                                 {req.applicant_type === 'all' ? (
                                   <Users className="w-3.5 h-3.5 text-slate-400" />
                                 ) : (
                                   <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                                 )}
                                 <span className="capitalize truncate max-w-[120px]" title={req.applicant_type}>{req.applicant_type}</span>
                               </div>
                             </td>
                             <td className="py-4 px-3 lg:px-6 text-right align-middle">
                              <div className="flex flex-col items-end gap-1">
                                {req.status === 'approved' && (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100">
                                    Approved
                                  </span>
                                )}
                                {req.status === 'rejected' && (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-semibold text-red-700 bg-red-50 border border-red-100">
                                    Rejected
                                  </span>
                                )}
                                {(req.status === 'pending' || !req.status) && (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-100">
                                    Pending
                                  </span>
                                )}
                                {req.admin_remarks && (
                                  <span className="text-[10px] text-slate-400 max-w-[180px] truncate block mt-0.5" title={req.admin_remarks}>
                                    Remarks: {req.admin_remarks}
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {filteredRequests.length > 0 && (
                    <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between bg-white shrink-0 gap-4 mt-auto">
                      <span className="text-sm text-slate-500 font-medium">
                        Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredRequests.length)} of {filteredRequests.length} requests
                      </span>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                          className="font-medium shadow-sm"
                        >
                          Previous
                        </Button>
                        <div className="flex items-center px-4 text-sm font-semibold text-slate-700 bg-slate-50/50 border border-slate-200 rounded-md">
                          Page {currentPage} of {Math.ceil(filteredRequests.length / itemsPerPage) || 1}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={currentPage >= Math.ceil(filteredRequests.length / itemsPerPage)}
                          onClick={() => setCurrentPage(p => Math.min(Math.ceil(filteredRequests.length / itemsPerPage), p + 1))}
                          className="font-medium shadow-sm"
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  )}
                  {requests.length > 0 && filteredRequests.length === 0 && (
                    <div className="py-12 text-center text-slate-500 text-sm mt-auto">
                      No requests matched your search.
                    </div>
                  )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      </div>

      <CandidateSelectionModal
        isOpen={isSelectionModalOpen}
        onClose={() => setIsSelectionModalOpen(false)}
        jobId={selectedJobRole ? parseInt(selectedJobRole) : null}
        orgId={selectedOrg ? parseInt(selectedOrg) : null}
        selectedCandidateIds={selectedCandidateIds}
        onSelectionChange={setSelectedCandidateIds}
      />
    </div>
  )
}

export default CompanyAssignInterview