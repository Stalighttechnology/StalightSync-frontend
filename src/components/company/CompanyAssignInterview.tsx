'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { apiFetch } from '@/lib/api'
import { Briefcase, Building2, Send, Users, FileText, CheckCircle2, UserCheck, Calendar, Loader2, ArrowRight } from 'lucide-react'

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

  const [loading, setLoading] = useState(true)
  const [loadingJobRoles, setLoadingJobRoles] = useState(false)
  const [submitting, setSubmitting] = useState(false)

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
          org_id: parseInt(selectedOrg)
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

        const requestsRes = await apiFetch('/company/interview-requests/')
        if (requestsRes.ok) {
          const freshRequests = await requestsRes.json()
          setRequests(freshRequests)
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
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 font-sans">
      <div className="max-w-[1400px] mx-auto space-y-8">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/50 text-purple-700 text-sm font-medium mb-3">
              <Calendar className="w-4 h-4" />
              <span>Assignment Dashboard</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Interview Assignments</h1>
            <p className="text-slate-500 mt-1.5 text-base">
              Bridge your candidate pools with active interview cycles effortlessly.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Sidebar: Form Panel */}
          <div className="lg:col-span-4 w-full">
            <Card className="bg-white border-0 shadow-sm ring-1 ring-slate-900/5 rounded-2xl overflow-hidden sticky top-8">
              <CardHeader className="border-b border-slate-100 bg-slate-50/50 px-6 py-5">
                <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <div className="p-2 bg-white rounded-lg text-purple-600 shadow-sm ring-1 ring-slate-900/5">
                    <Send className="w-4 h-4" />
                  </div>
                  New Assignment
                </CardTitle>
                <p className="text-sm text-slate-500 mt-1">Configure criteria to dispatch a candidate pool.</p>
              </CardHeader>

              <CardContent className="p-6 space-y-6">

                {/* Target Interview */}
                <div className="space-y-2.5">
                  <Label htmlFor="interview" className="text-sm font-semibold text-slate-700">Target Interview</Label>
                  <Select value={selectedInterview} onValueChange={setSelectedInterview}>
                    <SelectTrigger id="interview" className="w-full h-11 bg-slate-50 border-0 ring-1 ring-slate-200 focus:ring-2 focus:ring-purple-600 rounded-xl transition-all">
                      <div className="flex items-center gap-2.5 text-slate-700">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <SelectValue placeholder="Select an interview" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200 shadow-lg">
                      {interviews.length === 0 ? (
                        <SelectItem value="none" disabled>No interviews available</SelectItem>
                      ) : (
                        interviews.map((iv) => (
                          <SelectItem key={iv.id} value={iv.id.toString()} className="cursor-pointer rounded-lg my-1">
                            <span className="font-medium text-slate-700">{iv.title}</span>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Target Organization */}
                <div className="space-y-2.5">
                  <Label htmlFor="organization" className="text-sm font-semibold text-slate-700">Organization</Label>
                  <Select value={selectedOrg} onValueChange={setSelectedOrg}>
                    <SelectTrigger id="organization" className="w-full h-11 bg-slate-50 border-0 ring-1 ring-slate-200 focus:ring-2 focus:ring-purple-600 rounded-xl transition-all">
                      <div className="flex items-center gap-2.5 text-slate-700">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        <SelectValue placeholder="Select organization" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200 shadow-lg">
                      {organizations.length === 0 ? (
                        <SelectItem value="none" disabled>No organizations found</SelectItem>
                      ) : (
                        organizations.map((org) => (
                          <SelectItem key={org.id} value={org.id.toString()} className="cursor-pointer rounded-lg my-1">
                            {org.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Job Role Filter */}
                <div className="space-y-2.5">
                  <Label htmlFor="job-role" className="text-sm font-semibold text-slate-700">Target Role</Label>
                  <Select value={selectedJobRole} onValueChange={setSelectedJobRole} disabled={!selectedInterview || !selectedOrg || loadingJobRoles}>
                    <SelectTrigger id="job-role" className="w-full h-11 bg-slate-50 border-0 ring-1 ring-slate-200 focus:ring-2 focus:ring-purple-600 rounded-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                      <div className="flex items-center gap-2.5 text-slate-700">
                        {loadingJobRoles ? <Loader2 className="w-4 h-4 text-purple-600 animate-spin" /> : <Briefcase className="w-4 h-4 text-slate-400" />}
                        <SelectValue placeholder={loadingJobRoles ? "Loading roles..." : (!selectedInterview || !selectedOrg) ? "Awaiting dependencies" : "Select job role"} />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200 shadow-lg">
                      {jobRoles.length === 0 && !loadingJobRoles ? (
                        <SelectItem value="none" disabled>No roles found</SelectItem>
                      ) : (
                        jobRoles.map((role) => (
                          <SelectItem key={role.id} value={role.id.toString()} className="cursor-pointer rounded-lg my-1">
                            <div className="flex items-center justify-between w-full gap-4">
                              <span className="font-medium text-slate-700">{role.title}</span>
                              {role.applicant_count !== undefined && (
                                <span className="text-[11px] bg-purple-100 text-purple-700 py-0.5 px-2 rounded-md font-semibold">
                                  {role.applicant_count} apps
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
                <div className="space-y-2.5">
                  <Label htmlFor="applicant-type" className="text-sm font-semibold text-slate-700">Candidate Pool</Label>
                  <Select value={applicantType} onValueChange={setApplicantType}>
                    <SelectTrigger id="applicant-type" className="w-full h-11 bg-slate-50 border-0 ring-1 ring-slate-200 focus:ring-2 focus:ring-purple-600 rounded-xl transition-all">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200 shadow-lg">
                      <SelectItem value="all" className="cursor-pointer rounded-lg my-1">
                        <div className="flex items-center gap-2.5 font-medium text-slate-700">
                          <Users className="w-4 h-4 text-blue-500" /> All Applicants
                        </div>
                      </SelectItem>
                      <SelectItem value="shortlisted" className="cursor-pointer rounded-lg my-1">
                        <div className="flex items-center gap-2.5 font-medium text-slate-700">
                          <UserCheck className="w-4 h-4 text-emerald-500" /> Shortlisted Only
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <Button
                    onClick={handleSubmitRequest}
                    disabled={submitting}
                    className="w-full h-11 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-xl shadow-sm transition-all disabled:opacity-70 flex items-center justify-center gap-2"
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
          <div className="lg:col-span-8 w-full">
            <Card className="bg-white border-0 shadow-sm ring-1 ring-slate-900/5 rounded-2xl overflow-hidden min-h-[600px] flex flex-col">
              <CardHeader className="bg-white border-b border-slate-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                    Submission History
                  </CardTitle>
                  <p className="text-sm text-slate-500 mt-1">
                    Track and review your assigned candidate pools
                  </p>
                </div>
                <div className="flex items-center bg-slate-50 px-3 py-1.5 rounded-lg ring-1 ring-slate-900/5 text-sm font-medium text-slate-600">
                  Total Requests: <span className="text-slate-900 ml-2 font-semibold bg-white px-2 py-0.5 rounded shadow-sm">{requests.length}</span>
                </div>
              </CardHeader>

              <CardContent className="p-0 flex-1 flex flex-col overflow-hidden">
                {requests.length === 0 ? (
                  <div className="flex flex-col items-center justify-center flex-1 py-32 px-4 text-center">
                    <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-2xl flex items-center justify-center mb-4 ring-1 ring-slate-900/5 shadow-sm">
                      <FileText className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">No active requests</h3>
                    <p className="text-sm text-slate-500 max-w-sm">
                      When you submit a new candidate pool assignment, it will appear here for tracking.
                    </p>
                  </div>
                ) : (
                  <div className="w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse whitespace-nowrap">
                      <thead className="bg-slate-50/50 border-b border-slate-200">
                        <tr>
                          <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Interview Details</th>
                          <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned Role</th>
                          <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Candidate Pool</th>
                          <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {requests.map((req) => (
                          <tr key={req.id} className="hover:bg-slate-50/50 transition-colors group">
                            <td className="py-4 px-6 align-middle">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                                  <CheckCircle2 className="w-5 h-5" />
                                </div>
                                <div>
                                  <p className="font-semibold text-slate-900 group-hover:text-purple-700 transition-colors">{req.interview_name}</p>
                                  <p className="text-xs text-slate-500 mt-0.5">Request #{req.id}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-6 align-middle">
                              <div className="flex items-center gap-2 text-sm text-slate-700 font-medium bg-slate-50 px-3 py-1.5 rounded-lg ring-1 ring-slate-900/5 w-fit">
                                <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                                {req.job_role_title}
                              </div>
                            </td>
                            <td className="py-4 px-6 align-middle">
                              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] font-medium capitalize ring-1 ${req.applicant_type === 'all'
                                  ? 'bg-blue-50 text-blue-700 ring-blue-600/20'
                                  : 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                                }`}>
                                {req.applicant_type === 'all' ? <Users className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                                {req.applicant_type}
                              </div>
                            </td>
                            <td className="py-4 px-6 text-right align-middle">
                              <div className="flex flex-col items-end gap-1">
                                {req.status === 'approved' && (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-emerald-700 bg-emerald-50 ring-1 ring-emerald-600/20 shadow-sm">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                    Approved
                                  </span>
                                )}
                                {req.status === 'rejected' && (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-red-700 bg-red-50 ring-1 ring-red-600/20 shadow-sm">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                    Rejected
                                  </span>
                                )}
                                {(req.status === 'pending' || !req.status) && (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-amber-700 bg-amber-50 ring-1 ring-amber-600/20 shadow-sm">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                                    Pending
                                  </span>
                                )}
                                {req.admin_remarks && (
                                  <span className="text-[10px] text-slate-500 max-w-[180px] truncate block" title={req.admin_remarks}>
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
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  )
}

export default CompanyAssignInterview