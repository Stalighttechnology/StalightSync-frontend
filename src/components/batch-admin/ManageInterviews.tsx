'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Trash2, FileText, Calendar, User, Eye, Pencil, Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import ConfirmationDialog from '@/components/ui/confirmation-dialog'
import { apiFetch, getCurrentUser } from '@/lib/api'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'

interface Interview {
  id: string
  name?: string
  title: string
  description: string
  role?: string
  difficulty_level?: string
  interview_type?: string
  questions?: any[]
  createdBy: string | { id: number; name: string }
  createdAt: string
  difficulty?: string
  questionsCount?: number
  deadline?: string
}

const ManageInterviewsTab = () => {
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const pageSize = 10
  const [deleting, setDeleting] = useState<string | null>(null)
  const [saving, setSaving] = useState<string | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean
    interviewId: string | null
    interviewTitle: string
  }>({
    isOpen: false,
    interviewId: null,
    interviewTitle: '',
  })
  const [viewDialog, setViewDialog] = useState<{ isOpen: boolean; interview: Interview | null }>({
    isOpen: false,
    interview: null,
  })
  const [editDialog, setEditDialog] = useState<{
    isOpen: boolean
    interview: Interview | null
    name: string
    description: string
    role: string
    difficultyLevel: string
    interviewType: string
    questions: any[]
    deadline: string
  }>({
    isOpen: false,
    interview: null,
    name: '',
    description: '',
    role: '',
    difficultyLevel: 'Medium',
    interviewType: 'Coding Round',
    questions: [],
    deadline: '',
  })

  useEffect(() => {
    fetchInterviews(1)
  }, [])

  useEffect(() => {
    fetchInterviews(page)
  }, [page])
  
  const fetchInterviews = async (pageNumber: number = 1) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.set('page', String(pageNumber))
      params.set('page_size', String(pageSize))
      
      const res = await apiFetch(`/admin/interviews/?${params.toString()}`)
      if (!res.ok) throw new Error('Failed to fetch interviews')
      const data = await res.json()
      const items = Array.isArray(data) ? data : data.interviews || []
      setInterviews(items.map((interview: Interview) => ({
        ...interview,
        questionsCount: Array.isArray(interview.questions) ? interview.questions.length : interview.questionsCount,
      })))
      setPage(data.page || pageNumber)
      setTotalPages(data.total_pages || 1)
      setTotalCount(data.total_interviews || 0)
    } catch (error) {
      console.error('Error fetching interviews:', error)
      toast.error('Failed to load interviews')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteInterview = (interviewId: string, interviewTitle: string) => {
    setConfirmDialog({
      isOpen: true,
      interviewId,
      interviewTitle,
    })
  }

  const handleViewInterview = (interview: Interview) => {
    setViewDialog({ isOpen: true, interview })
  }
  const normalizeDifficulty = (value?: string) => {
  if (!value) return 'Medium'
  const v = value.toLowerCase()
  if (v === 'easy') return 'Easy'
  if (v === 'hard') return 'Hard'
  return 'Medium'
}

const normalizeInterviewType = (value?: string) => {
  if (!value) return 'Coding Round'
  const map: any = {
    'coding': 'Coding Round',
    'coding round': 'Coding Round',
    'aptitude': 'Aptitude Round',
    'aptitude round': 'Aptitude Round',
    'technical': 'Technical',
    'live voice': 'Live Voice'
  }
  return map[value.toLowerCase()] || 'Coding Round'
}
  const handleEditInterview = (interview: Interview) => {
      let formattedDeadline = '';
      const rawDeadline = (interview as any).deadline || (interview as any).deadline_date || (interview as any).endDate || (interview as any).end_date || '';
      if (rawDeadline && !isNaN(Date.parse(rawDeadline))) {
        formattedDeadline = new Date(rawDeadline).toISOString().split('T')[0];
      }

    setEditDialog({
      isOpen: true,
      interview,
      name: interview.title || interview.name || '',
      description: interview.description || '',
      role: interview.role || '',
      difficultyLevel: normalizeDifficulty(
  interview.difficulty || interview.difficulty_level
),
      interviewType: normalizeInterviewType(
  interview.interview_type
),
      questions: Array.isArray(interview.questions) ? JSON.parse(JSON.stringify(interview.questions)) : [],
      deadline: formattedDeadline,
    })
  }

  const updateQuestion = (index: number, field: string, value: any) => {
    setEditDialog(current => {
      const newQuestions = [...current.questions]
      newQuestions[index] = { ...newQuestions[index], [field]: value }
      return { ...current, questions: newQuestions }
    })
  }

  const updateQuestionOption = (questionIndex: number, optionIndex: number, value: string) => {
    setEditDialog(current => {
      const newQuestions = [...current.questions]
      const options = [...(newQuestions[questionIndex].options || [])]
      options[optionIndex] = value
      newQuestions[questionIndex] = { ...newQuestions[questionIndex], options }
      return { ...current, questions: newQuestions }
    })
  }

  const addQuestionOption = (questionIndex: number) => {
    setEditDialog(current => {
      const newQuestions = [...current.questions]
      const options = [...(newQuestions[questionIndex].options || []), '']
      newQuestions[questionIndex] = { ...newQuestions[questionIndex], options }
      return { ...current, questions: newQuestions }
    })
  }

  const removeQuestionOption = (questionIndex: number, optionIndex: number) => {
    setEditDialog(current => {
      const newQuestions = [...current.questions]
      const options = [...(newQuestions[questionIndex].options || [])]
      options.splice(optionIndex, 1)
      newQuestions[questionIndex] = { ...newQuestions[questionIndex], options }
      return { ...current, questions: newQuestions }
    })
  }

  const addQuestion = () => {
    const newQuestion = editDialog.interviewType === 'Aptitude Round'
      ? {
          id: Date.now(),
          question: '',
          options: ['', ''],
          correctAnswer: '',
          type: 'aptitude'
        }
      : {
          id: Date.now(),
          title: '',
          description: '',
          difficulty: editDialog.difficultyLevel,
          sampleTestCases: []
        }
    
    setEditDialog(current => ({
      ...current,
      questions: [...current.questions, newQuestion]
    }))
  }

  const removeQuestion = (index: number) => {
    setEditDialog(current => {
      const newQuestions = [...current.questions]
      newQuestions.splice(index, 1)
      return { ...current, questions: newQuestions }
    })
  }

  const saveInterviewEdits = async () => {
    if (!editDialog.interview) return
    if (!editDialog.name.trim()) {
      toast.error('Interview name is required')
      return
    }

    // Deadline validation
    const today = new Date().toISOString().split('T')[0]
    if (!editDialog.deadline) {
      toast.error('Deadline is required')
      return
    }
    if (editDialog.deadline < today) {
      toast.error('Deadline cannot be in the past')
      return
    }

    // Validate questions based on interview type
    for (let i = 0; i < editDialog.questions.length; i++) {
      const q = editDialog.questions[i]
      if (editDialog.interviewType === 'Aptitude Round') {
        if (!q.question?.trim()) {
          toast.error(`Question ${i + 1} is missing question text`)
          return
        }
        if (!q.options || q.options.length < 2) {
          toast.error(`Question ${i + 1} needs at least 2 options`)
          return
        }
        if (!q.correctAnswer?.trim()) {
          toast.error(`Question ${i + 1} is missing correct answer`)
          return
        }
      } else {
        if (!q.title?.trim()) {
          toast.error(`Question ${i + 1} is missing title`)
          return
        }
        if (!q.description?.trim()) {
          toast.error(`Question ${i + 1} is missing description`)
          return
        }
      }
    }

    try {
      setSaving(editDialog.interview.id)
      const res = await apiFetch('/admin/interviews/', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          interviewId: editDialog.interview.id,
          name: editDialog.name.trim(),
          description: editDialog.description,
          role: editDialog.role,
          difficultyLevel: editDialog.difficultyLevel,
          interviewType: editDialog.interviewType,
          questions: editDialog.questions,
          deadline: editDialog.deadline,
          endDate: new Date(editDialog.deadline + 'T23:59:59').toISOString(),
          end_date: new Date(editDialog.deadline + 'T23:59:59').toISOString(),
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update interview')
      }

      const updatedInterview = data.interview || {}
      setInterviews((current) =>
        current.map((interview) =>
          interview.id === editDialog.interview?.id
            ? {
                ...interview,
                ...updatedInterview,
                title: updatedInterview.title || updatedInterview.name || editDialog.name.trim(),
                description: updatedInterview.description ?? editDialog.description,
                role: updatedInterview.role ?? editDialog.role,
                difficulty: updatedInterview.difficulty || updatedInterview.difficulty_level || editDialog.difficultyLevel,
                difficulty_level: updatedInterview.difficulty_level || editDialog.difficultyLevel,
                interview_type: updatedInterview.interview_type || editDialog.interviewType,
                questions: editDialog.questions,
                questionsCount: editDialog.questions.length,
                deadline: updatedInterview.deadline ?? editDialog.deadline,
              }
            : interview
        )
      )

      toast.success('Interview updated successfully')
      setEditDialog({
        isOpen: false,
        interview: null,
        name: '',
        description: '',
        role: '',
        difficultyLevel: 'Medium',
        interviewType: 'Coding Round',
        questions: [],
        deadline: '',
      })
    } catch (error) {
      console.error('Error updating interview:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to update interview')
    } finally {
      setSaving(null)
    }
  }

  const confirmDeleteInterview = async () => {
    if (!confirmDialog.interviewId) return

    try {
      // Check assignments for this interview to ensure none are completed
      const checkRes = await apiFetch(`/admin/assignments/?interviewId=${confirmDialog.interviewId}`)
      if (!checkRes.ok) {
        throw new Error('Failed to fetch assignments for delete check')
      }
      const checkJson = await checkRes.json().catch(() => ({}))
      const assignmentsList: any[] = Array.isArray(checkJson) ? checkJson : (checkJson.assignments || [])
      const hasCompleted = assignmentsList.some(a => (a?.status === 'completed' || a?.completed === true))
      if (hasCompleted) {
        toast.error('Cannot delete this interview because some students have already completed it.')
        return
      }

      setDeleting(confirmDialog.interviewId)
      const res = await apiFetch('/admin/interviews/', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ interviewId: confirmDialog.interviewId }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to delete interview')
      }

      toast.success('Interview deleted successfully')
      fetchInterviews(page)
      setConfirmDialog({ isOpen: false, interviewId: null, interviewTitle: '' })
    } catch (error) {
      console.error('Error deleting interview:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to delete interview')
    } finally {
      setDeleting(null)
    }
  }

  const closeConfirmDialog = () => {
    setConfirmDialog({ isOpen: false, interviewId: null, interviewTitle: '' })
  }

  const closeEditDialog = () => {
    setEditDialog({
      isOpen: false,
      interview: null,
      name: '',
      description: '',
      role: '',
      difficultyLevel: 'Medium',
      interviewType: 'Coding Round',
      questions: [],
      deadline: '',
    })
  }

  const [userRole, setUserRole] = useState<string>('')
  
  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const user = await getCurrentUser()
        if (user?.role) {
          setUserRole(user.role)
        } else {
          const res = await apiFetch('/auth/me/')
          if (res.ok) {
            const data = await res.json()
            setUserRole(data.role)
          }
        }
      } catch (error) {
        console.error('Error fetching user role:', error)
      }
    }
    fetchUserRole()
  }, [])

  // Nested Request component for the admin tab
  const InterviewRequestsSection = () => {
    const [reqs, setReqs] = useState<any[]>([])
    const [loadingReqs, setLoadingReqs] = useState(true)
    const [remarks, setRemarks] = useState<string>('')
    const [selectedReqId, setSelectedReqId] = useState<number | null>(null)
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false)

    const fetchReqs = async () => {
      try {
        setLoadingReqs(true)
        const res = await apiFetch('/admin/interview-requests/')
        if (res.ok) {
          const data = await res.json()
          setReqs(data)
        }
      } catch (error) {
        console.error('Error fetching interview requests:', error)
      } finally {
        setLoadingReqs(false)
      }
    }

    useEffect(() => {
      fetchReqs()
    }, [])

    const handleApprove = async (id: number) => {
      try {
        const res = await apiFetch(`/admin/interview-requests/${id}/approve/`, { method: 'POST' })
        const data = await res.json()
        if (res.ok) {
          toast.success(data.message || 'Interview assignment request approved.')
          fetchReqs()
        } else {
          toast.error(data.error || 'Failed to approve request')
        }
      } catch (error) {
        console.error('Approve error:', error)
        toast.error('Failed to approve request')
      }
    }

    const handleRejectSubmit = async () => {
      if (!selectedReqId) return
      try {
        const res = await apiFetch(`/admin/interview-requests/${selectedReqId}/reject/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ admin_remarks: remarks })
        })
        const data = await res.json()
        if (res.ok) {
          toast.success(data.message || 'Interview assignment request rejected.')
          setRejectDialogOpen(false)
          setRemarks('')
          setSelectedReqId(null)
          fetchReqs()
        } else {
          toast.error(data.error || 'Failed to reject request')
        }
      } catch (error) {
        console.error('Reject error:', error)
        toast.error('Failed to reject request')
      }
    }

    const openRejectDialog = (id: number) => {
      setSelectedReqId(id)
      setRejectDialogOpen(true)
    }

    const getStatusBadge = (status: string) => {
      switch (status.toLowerCase()) {
        case 'pending':
          return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200">Pending</span>
        case 'approved':
          return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-200">Approved</span>
        case 'rejected':
          return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 border border-red-200">Rejected</span>
        default:
          return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800 border border-gray-200">{status}</span>
      }
    }

    if (loadingReqs) {
      return <div className="text-center py-8">Loading requests...</div>
    }

    return (
      <div className="space-y-4">
        {reqs.length === 0 ? (
          <p className="text-muted-foreground py-4 text-center">No interview requests found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 text-xs font-semibold uppercase">
                  <th className="py-3 px-4">Interview</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Job Role</th>
                  <th className="py-3 px-4">Applicant Type</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {reqs.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-200">{req.interview_name}</td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{req.company_name}</td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{req.job_role_title}</td>
                    <td className="py-3.5 px-4 capitalize">{req.applicant_type}</td>
                    <td className="py-3.5 px-4">{getStatusBadge(req.status)}</td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {new Date(req.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      {req.status === 'pending' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleApprove(req.id)}
                            className="bg-green-50 text-green-700 hover:bg-green-100 border-green-200 rounded-lg text-xs"
                          >
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openRejectDialog(req.id)}
                            className="bg-red-50 text-red-700 hover:bg-red-100 border-red-200 rounded-lg text-xs"
                          >
                            Reject
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Reject Dialog */}
        <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Reject Assignment Request</DialogTitle>
              <DialogDescription>
                Provide feedback or reason for rejecting this assignment request.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="remarks">Admin Remarks</Label>
                <Textarea
                  id="remarks"
                  placeholder="e.g. Candidates do not meet CGPA criteria."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="min-h-24"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleRejectSubmit}>
                Confirm Reject
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading interviews...</div>
  }

  // Render setup with tab layouts for admin
  if (userRole === 'admin') {
    return (
      <div className="space-y-6">
        <Tabs defaultValue="manage" className="w-full">
          <TabsList className="grid w-[400px] grid-cols-2 mb-4 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <TabsTrigger value="manage" className="rounded-lg">Manage Interviews</TabsTrigger>
            <TabsTrigger value="requests" className="rounded-lg">Interview Requests</TabsTrigger>
          </TabsList>

          <TabsContent value="manage">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Manage Interviews ({totalCount})
                    </CardTitle>
                    {totalCount > 0 && (
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, totalCount)} of {totalCount} total • Page {totalPages > 0 ? page : 0} of {totalPages}
                      </p>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {interviews.length === 0 ? (
                  <p className="text-muted-foreground">No interviews found.</p>
                ) : (
                  <div className="space-y-4">
                    {interviews.map((interview, index) => {
                      const rowNumber = (page - 1) * pageSize + index + 1
                      return (
                      <div key={interview.id} className="flex items-center justify-between p-4 border rounded-lg hover:border-blue-300 transition-colors">
                        {/* Row Number */}
                        <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 mr-4">
                          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            #{rowNumber}
                          </span>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium">
                            {interview.name || interview.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            {interview.description || 'No description'}
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {interview.createdAt || (interview as any).created_at
                                ? new Date(interview.createdAt || (interview as any).created_at).toLocaleDateString()
                                : 'N/A'}
                            </div>
                            {interview.difficulty && (
                              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                                {interview.difficulty}
                              </span>
                            )}
                            {interview.questionsCount !== undefined && (
                              <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 rounded text-xs">
                                {interview.questionsCount} Questions
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewInterview(interview)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleEditInterview(interview)}
                          >
                            <Pencil className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteInterview(interview.id, interview.title)}
                            disabled={deleting === interview.id}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            {deleting === interview.id ? 'Deleting...' : 'Delete'}
                          </Button>
                        </div>
                      </div>
                      )
                    })}
                  </div>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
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
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests">
            <Card>
              <CardHeader>
                <CardTitle>Interview Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <InterviewRequestsSection />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Manage Interviews ({totalCount})
              </CardTitle>
              {totalCount > 0 && (
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, totalCount)} of {totalCount} total • Page {totalPages > 0 ? page : 0} of {totalPages}
                </p>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {interviews.length === 0 ? (
            <p className="text-muted-foreground">No interviews found.</p>
          ) : (
            <div className="space-y-4">
              {interviews.map((interview, index) => {
                const rowNumber = (page - 1) * pageSize + index + 1
                return (
                <div key={interview.id} className="flex items-center justify-between p-4 border rounded-lg hover:border-blue-300 transition-colors">
                  {/* Row Number */}
                  <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 mr-4">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      #{rowNumber}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">
  {interview.name || interview.title}
</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {interview.description || 'No description'}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
  <Calendar className="h-3 w-3" />
  {interview.createdAt || (interview as any).created_at
    ? new Date(interview.createdAt || (interview as any).created_at).toLocaleDateString()
    : 'N/A'}
</div>
                      {interview.difficulty && (
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                          {interview.difficulty}
                        </span>
                      )}
                      {interview.questionsCount !== undefined && (
                        <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 rounded text-xs">
                          {interview.questionsCount} Questions
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewInterview(interview)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEditInterview(interview)}
                    >
                      <Pencil className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteInterview(interview.id, interview.title)}
                      disabled={deleting === interview.id}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      {deleting === interview.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                </div>
              )
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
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
          )}
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={closeConfirmDialog}
        onConfirm={confirmDeleteInterview}
        title="Delete Interview"
        description={`Are you sure you want to delete "${confirmDialog.interviewTitle}"? This will also remove all assignments for this interview. This action cannot be undone.`}
        confirmText="Delete Interview"
        isLoading={deleting === confirmDialog.interviewId}
      />

      {/* View Dialog */}
      <Dialog open={viewDialog.isOpen} onOpenChange={(open) => setViewDialog((current) => ({ ...current, isOpen: open }))}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{viewDialog.interview?.title || 'Interview Details'}</DialogTitle>
            <DialogDescription>
              Complete interview information and questions
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh] pr-4">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                  <p className="text-xs text-muted-foreground">Role</p>
                  <p className="font-medium">{viewDialog.interview?.role || 'Not specified'}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                  <p className="text-xs text-muted-foreground">Difficulty</p>
                  <p className="font-medium">{viewDialog.interview?.difficulty || viewDialog.interview?.difficulty_level || 'Not specified'}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                  <p className="text-xs text-muted-foreground">Interview Type</p>
                  <p className="font-medium">{viewDialog.interview?.interview_type || 'Not specified'}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                  <p className="text-xs text-muted-foreground">Questions</p>
                  <p className="font-medium">{viewDialog.interview?.questionsCount ?? (viewDialog.interview?.questions || []).length}</p>
                </div>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-xs text-muted-foreground mb-2">Description</p>
                <p className="text-sm whitespace-pre-wrap">{viewDialog.interview?.description || 'No description available.'}</p>
              </div>
              <div className="rounded-lg border p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Total Questions</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{(viewDialog.interview?.questions || []).length}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground mb-1">Type</p>
                    <p className="text-sm font-semibold">{viewDialog.interview?.interview_type || 'Not specified'}</p>
                  </div>
                </div>
                <div className="space-y-3 mt-4">
                  {(viewDialog.interview?.questions || []).length > 0 ? (
                    (viewDialog.interview?.questions || []).map((question: any, index: number) => (
                      <div key={question?.id || index} className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900 border hover:border-blue-300 transition-colors">
                        <p className="text-sm font-medium mb-2">
                          <span className="inline-block mr-2 px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded text-xs">Q{index + 1}</span>
                          {question?.title || question?.question || 'Untitled question'}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground whitespace-pre-wrap line-clamp-2">
                          {question?.description || question?.question || 'No preview available'}
                        </p>
                        {question?.options && (
                          <div className="mt-3 space-y-1">
                            <p className="text-xs font-medium text-muted-foreground">Options:</p>
                            {question.options.map((option: string, idx: number) => (
                              <div key={idx} className="text-xs pl-3 py-1 bg-white dark:bg-slate-800 rounded border-l-2 border-gray-300">
                                <span className="font-semibold text-gray-600 dark:text-gray-400">{String.fromCharCode(65 + idx)}.</span> {option}
                              </div>
                            ))}
                            {question.correctAnswer && (
                              <p className="text-xs mt-2 px-2 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded font-medium">
                                ✓ Correct Answer: <span className="font-bold">{question.correctAnswer}</span>
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No questions available.</p>
                  )}
                </div>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
  <Button
    variant="outline"
    onClick={() => setViewDialog({ isOpen: false, interview: null })}
  >
    Cancel
  </Button>
</DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialog.isOpen} onOpenChange={(open) => !open && closeEditDialog()}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Edit Interview</DialogTitle>
            <DialogDescription>
              Update interview details and questions
            </DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="details" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="details">Interview Details</TabsTrigger>
              <TabsTrigger value="questions">Questions ({editDialog.questions.length})</TabsTrigger>
            </TabsList>
            
            <ScrollArea className="max-h-[60vh] mt-4">
              <TabsContent value="details" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="interview-name">Interview Name *</Label>
                  <Input
                    id="interview-name"
                    value={editDialog.name}
                    onChange={(e) => setEditDialog((current) => ({ ...current, name: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="interview-type">Interview Type</Label>
                    <Select
                      value={editDialog.interviewType || ''}
                      onValueChange={(value) => setEditDialog((current) => ({ ...current, interviewType: value }))}
                    >
                      <SelectTrigger id="interview-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Coding Round">Coding Round</SelectItem>
                        <SelectItem value="Aptitude Round">Aptitude Round</SelectItem>
                        <SelectItem value="Technical">Technical</SelectItem>
                        <SelectItem value="Live Voice">Live Voice</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="interview-difficulty">Difficulty</Label>
                    <Select
                      value={editDialog.difficultyLevel || ''}
                      onValueChange={(value) => setEditDialog((current) => ({ ...current, difficultyLevel: value }))}
                    >
                      <SelectTrigger id="interview-difficulty">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Easy">Easy</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                  <div className="space-y-2">
                    <Label htmlFor="interview-deadline">Deadline *</Label>
                    {
                      (() => {
                        const today = new Date().toISOString().split('T')[0]
                        return (
                          <Input
                            id="interview-deadline"
                            type="date"
                            value={editDialog.deadline}
                            min={today}
                            onChange={(e) => setEditDialog((current) => ({ ...current, deadline: e.target.value }))}
                          />
                        )
                      })()
                    }
                  </div>
                <div className="space-y-2">
                  <Label htmlFor="interview-description">Description</Label>
                  <Textarea
                    id="interview-description"
                    value={editDialog.description}
                    onChange={(e) => setEditDialog((current) => ({ ...current, description: e.target.value }))}
                    className="min-h-28"
                  />
                </div>
              </TabsContent>

              <TabsContent value="questions" className="space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    {editDialog.interviewType === 'Aptitude Round' ? 'Aptitude Questions' : 'Coding Challenges'}
                  </p>
                  <Button onClick={addQuestion} size="sm" variant="outline">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Question
                  </Button>
                </div>

                {editDialog.questions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                    No questions added yet. Click "Add Question" to create one.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {editDialog.questions.map((question, qIndex) => (
                      <Card key={qIndex} className="relative">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute top-2 right-2"
                          onClick={() => removeQuestion(qIndex)}
                        >
                          <X className="h-4 w-4 text-red-500" />
                        </Button>
                        <CardHeader>
                          <CardTitle className="text-sm">Question {qIndex + 1}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {editDialog.interviewType === 'Aptitude Round' ? (
                            <>
                              <div className="space-y-2">
                                <Label>Question Text *</Label>
                                <Textarea
                                  value={question.question || ''}
                                  onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                                  placeholder="Enter the question..."
                                  className="min-h-20"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Options *</Label>
                                {(question.options || []).map((option: string, oIndex: number) => (
                                  <div key={oIndex} className="flex gap-2">
                                    <span className="w-8 flex items-center justify-center text-sm text-muted-foreground">
                                      {String.fromCharCode(65 + oIndex)}.
                                    </span>
                                    <Input
                                      value={option}
                                      onChange={(e) => updateQuestionOption(qIndex, oIndex, e.target.value)}
                                      placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                                    />
                                    {(question.options || []).length > 2 && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeQuestionOption(qIndex, oIndex)}
                                      >
                                        <X className="h-4 w-4 text-red-500" />
                                      </Button>
                                    )}
                                  </div>
                                ))}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => addQuestionOption(qIndex)}
                                  className="w-full"
                                >
                                  <Plus className="h-4 w-4 mr-1" />
                                  Add Option
                                </Button>
                              </div>
                              <div className="space-y-2">
                                <Label>Correct Answer *</Label>
                                <Input
                                  value={question.correctAnswer || ''}
                                  onChange={(e) => updateQuestion(qIndex, 'correctAnswer', e.target.value)}
                                  placeholder="Enter correct answer (e.g., A, B, C, D)"
                                />
                              </div>
                            </>
                          ) : (
                            <>
                              {/* Title */}
                              <div className="space-y-2">
                                <Label>Title *</Label>
                                <Input
                                  value={question.title || ''}
                                  onChange={(e) => updateQuestion(qIndex, 'title', e.target.value)}
                                  placeholder="Enter problem title..."
                                />
                              </div>

                              {/* Difficulty */}
                              <div className="space-y-2">
                                <Label>Difficulty</Label>
                                <Select
                                  value={question.difficulty || editDialog.difficultyLevel}
                                  onValueChange={(value) => updateQuestion(qIndex, 'difficulty', value)}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="Easy">Easy</SelectItem>
                                    <SelectItem value="Medium">Medium</SelectItem>
                                    <SelectItem value="Hard">Hard</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>

                              {/* Description */}
                              <div className="space-y-2">
                                <Label>Problem Description *</Label>
                                <Textarea
                                  value={question.description || ''}
                                  onChange={(e) => updateQuestion(qIndex, 'description', e.target.value)}
                                  placeholder="Describe the coding problem in detail..."
                                  className="min-h-32"
                                />
                              </div>

                              {/* Sample Input/Output */}
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Sample Input</Label>
                                  <Textarea
                                    value={
                                      question.sampleInput ||
                                      (question.sampleTestCases?.[0]?.input || '')
                                    }
                                    onChange={(e) => {
                                      updateQuestion(qIndex, 'sampleInput', e.target.value)
                                      const sampleCases = question.sampleTestCases || [{}]
                                      sampleCases[0] = { ...sampleCases[0], input: e.target.value }
                                      updateQuestion(qIndex, 'sampleTestCases', sampleCases)
                                    }}
                                    placeholder="[2, 7, 11, 15]&#10;target = 9"
                                    className="min-h-24 font-mono text-sm"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Sample Output</Label>
                                  <Textarea
                                    value={
                                      question.sampleOutput ||
                                      (question.sampleTestCases?.[0]?.output || '')
                                    }
                                    onChange={(e) => {
                                      updateQuestion(qIndex, 'sampleOutput', e.target.value)
                                      const sampleCases = question.sampleTestCases || [{}]
                                      sampleCases[0] = { ...sampleCases[0], output: e.target.value }
                                      updateQuestion(qIndex, 'sampleTestCases', sampleCases)
                                    }}
                                    placeholder="[0, 1]"
                                    className="min-h-24 font-mono text-sm"
                                  />
                                </div>
                              </div>

                              {/* Input/Output Format */}
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Input Format (Optional)</Label>
                                  <Input
                                    value={question.inputFormat || ''}
                                    onChange={(e) => updateQuestion(qIndex, 'inputFormat', e.target.value)}
                                    placeholder="e.g., Standard input"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Output Format (Optional)</Label>
                                  <Input
                                    value={question.outputFormat || ''}
                                    onChange={(e) => updateQuestion(qIndex, 'outputFormat', e.target.value)}
                                    placeholder="e.g., Standard output"
                                  />
                                </div>
                              </div>

                              {/* Constraints */}
                              <div className="space-y-2">
                                <Label>Constraints (Optional)</Label>
                                <Textarea
                                  value={question.constraints || ''}
                                  onChange={(e) => updateQuestion(qIndex, 'constraints', e.target.value)}
                                  placeholder="- 2 <= nums.length <= 10^4&#10;- -10^9 <= nums[i] <= 10^9"
                                  className="min-h-20 font-mono text-sm"
                                />
                              </div>

                              {/* Hidden Test Cases */}
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <Label>Hidden Test Cases</Label>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      const testCases = question.hiddenTestCases || []
                                      testCases.push({ input: '', output: '' })
                                      updateQuestion(qIndex, 'hiddenTestCases', testCases)
                                    }}
                                  >
                                    <Plus className="h-3 w-3 mr-1" />
                                    Add Test Case
                                  </Button>
                                </div>
                                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                                  {(question.hiddenTestCases || []).map((tc: any, tcIdx: number) => (
                                    <div
                                      key={tcIdx}
                                      className="border rounded-lg p-3 bg-slate-50 dark:bg-slate-900"
                                    >
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-medium">
                                          Test Case {tcIdx + 1}
                                        </span>
                                        <Button
                                          type="button"
                                          size="sm"
                                          variant="ghost"
                                          onClick={() => {
                                            const testCases = [...(question.hiddenTestCases || [])]
                                            testCases.splice(tcIdx, 1)
                                            updateQuestion(qIndex, 'hiddenTestCases', testCases)
                                          }}
                                        >
                                          <X className="h-3 w-3 text-red-500" />
                                        </Button>
                                      </div>
                                      <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                          <Label className="text-xs">Input</Label>
                                          <Textarea
                                            value={tc.input || ''}
                                            onChange={(e) => {
                                              const testCases = [...(question.hiddenTestCases || [])]
                                              testCases[tcIdx] = {
                                                ...testCases[tcIdx],
                                                input: e.target.value,
                                              }
                                              updateQuestion(qIndex, 'hiddenTestCases', testCases)
                                            }}
                                            placeholder="Test input..."
                                            className="min-h-16 font-mono text-xs"
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <Label className="text-xs">Expected Output</Label>
                                          <Textarea
                                            value={tc.output || tc.expectedOutput || ''}
                                            onChange={(e) => {
                                              const testCases = [...(question.hiddenTestCases || [])]
                                              testCases[tcIdx] = {
                                                ...testCases[tcIdx],
                                                output: e.target.value,
                                              }
                                              updateQuestion(qIndex, 'hiddenTestCases', testCases)
                                            }}
                                            placeholder="Expected output..."
                                            className="min-h-16 font-mono text-xs"
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                  {(!question.hiddenTestCases ||
                                    question.hiddenTestCases.length === 0) && (
                                    <p className="text-sm text-muted-foreground text-center py-4 border-2 border-dashed rounded">
                                      No hidden test cases added yet. Click "Add Test Case" to create one.
                                    </p>
                                  )}
                                </div>
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </ScrollArea>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={closeEditDialog}>
              Cancel
            </Button>
            <Button onClick={saveInterviewEdits} disabled={saving === editDialog.interview?.id}>
              {saving === editDialog.interview?.id ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ManageInterviewsTab
