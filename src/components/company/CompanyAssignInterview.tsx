'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { apiFetch, getCurrentUser } from '@/lib/api'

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
    // Clear previously loaded job roles & selection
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
    if (!selectedInterview) {
      toast.error('Please choose an interview')
      return
    }
    if (!selectedOrg) {
      toast.error('Please choose an organization')
      return
    }
    if (!selectedJobRole) {
      toast.error('Please choose a job role')
      return
    }

    const jobRoleObj = jobRoles.find(role => role.id.toString() === selectedJobRole)
    if (jobRoleObj) {
      if (applicantType === 'all') {
        if (jobRoleObj.applicant_count === undefined || jobRoleObj.applicant_count === 0) {
          toast.error('This job role has no applicants. Please wait for applications before assigning interviews.')
          return
        }
      } else if (applicantType === 'shortlisted') {
        if (jobRoleObj.shortlisted_count === undefined || jobRoleObj.shortlisted_count === 0) {
          toast.error('This job role has no shortlisted candidates. Please shortlist candidates before assigning interviews.')
          return
        }
      }
    }

    setSubmitting(true)
    try {
      const res = await apiFetch('/company/interview-request/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
        console.error('Non-JSON response received:', text)
      }

      if (res.ok) {
        toast.success(data.message || 'Interview assignment request submitted for admin approval.')
        setSelectedInterview('')
        setSelectedOrg('')
        setSelectedJobRole('')
        setApplicantType('all')
        // Refresh requests table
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

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200 shadow-sm">Pending</span>
      case 'approved':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-200 shadow-sm">Approved</span>
      case 'rejected':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 border border-red-200 shadow-sm">Rejected</span>
      default:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800 border border-gray-200 shadow-sm">{status}</span>
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-4">
      {/* Design Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          Interview Assignment Workflow
        </h1>
        <p className="text-muted-foreground text-sm">
          Submit interview assignment requests for target candidates based on job roles to get admin approval.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Request Panel */}
        <div className="lg:col-span-1">
          <Card className="shadow-lg border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden backdrop-blur-md bg-white/80 dark:bg-slate-900/80">
            <CardHeader className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                Create Assignment Request
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              {/* Choose Interview */}
              <div className="space-y-2">
                <Label htmlFor="interview" className="text-sm font-semibold text-slate-700 dark:text-slate-300">Choose Interview</Label>
                <Select value={selectedInterview} onValueChange={setSelectedInterview}>
                  <SelectTrigger id="interview" className="rounded-xl border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800 h-11">
                    <SelectValue placeholder="Choose an Interview to Assign" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
                    {interviews.length === 0 ? (
                      <SelectItem value="none" disabled>No interviews found</SelectItem>
                    ) : (
                      interviews.map((iv) => (
                        <SelectItem key={iv.id} value={iv.id.toString()}>
                          {iv.title}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Select Organization */}
              <div className="space-y-2">
                <Label htmlFor="organization" className="text-sm font-semibold text-slate-700 dark:text-slate-300">Select Target Organization</Label>
                <Select value={selectedOrg} onValueChange={setSelectedOrg}>
                  <SelectTrigger id="organization" className="rounded-xl border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800 h-11">
                    <SelectValue placeholder="Select an Organization" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
                    {organizations.length === 0 ? (
                      <SelectItem value="none" disabled>No approved organizations found</SelectItem>
                    ) : (
                      organizations.map((org) => (
                        <SelectItem key={org.id} value={org.id.toString()}>
                          {org.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Job Role Filter */}
              <div className="space-y-2">
                <Label htmlFor="job-role" className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Role Filter</Label>
                <Select 
                  value={selectedJobRole} 
                  onValueChange={setSelectedJobRole} 
                  disabled={!selectedInterview || !selectedOrg || loadingJobRoles}
                >
                  <SelectTrigger id="job-role" className="rounded-xl border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800 h-11">
                    <SelectValue placeholder={
                      loadingJobRoles 
                        ? "Loading job roles..." 
                        : (!selectedInterview || !selectedOrg) 
                          ? "Select Interview & Organization first" 
                          : "Select a Job Role"
                    } />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
                    {loadingJobRoles ? (
                      <SelectItem value="loading" disabled>Loading job roles...</SelectItem>
                    ) : jobRoles.length === 0 ? (
                      <SelectItem value="none" disabled>No job roles found</SelectItem>
                    ) : (
                      jobRoles.map((role) => (
                        <SelectItem key={role.id} value={role.id.toString()}>
                          {role.title}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Applicant Type */}
              <div className="space-y-2">
                <Label htmlFor="applicant-type" className="text-sm font-semibold text-slate-700 dark:text-slate-300">Applicant Type Filter</Label>
                <Select value={applicantType} onValueChange={setApplicantType}>
                  <SelectTrigger id="applicant-type" className="rounded-xl border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800 h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
                    <SelectItem value="all">All Applicants</SelectItem>
                    <SelectItem value="shortlisted">Shortlisted Applicants</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleSubmitRequest}
                disabled={submitting}
                className="w-full h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
              >
                {submitting ? 'Submitting...' : 'Request Admin Approval'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Requests Table */}
        <div className="lg:col-span-2">
          <Card className="shadow-lg border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Your Requests & Submissions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {requests.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                  <p className="text-sm">No assignment requests submitted yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 text-xs font-semibold uppercase">
                        <th className="py-3 px-4">Interview</th>
                        <th className="py-3 px-4">Job Role</th>
                        <th className="py-3 px-4">Applicant Type</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {requests.map((req) => (
                        <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors duration-150">
                          <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-200">{req.interview_name}</td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{req.job_role_title}</td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 capitalize">{req.applicant_type}</td>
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
  )
}

export default CompanyAssignInterview
