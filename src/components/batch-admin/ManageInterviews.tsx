'use client'

import React, { useEffect, useState } from 'react'
import { useDebounce } from '@/hooks/use-debounce'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Trash2, FileText, Calendar, User, Eye, Pencil, Plus, X, Activity, ChevronUp, ChevronDown, Search, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import ConfirmationDialog from '@/components/ui/confirmation-dialog'
import { apiFetch, getCurrentUser } from '@/lib/api'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { DateTimePicker } from '@/components/ui/date-time-picker'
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
  is_attended?: boolean
  duration_minutes?: number
  time_limit_per_question?: number
  passing_criteria?: string
  start_date?: string
  allowed_attempts?: number
  is_public?: boolean
  public_token?: string
}

const getDifficultyBadge = (difficulty?: string) => {
  if (!difficulty) return null
  const d = difficulty.toLowerCase()
  if (d === 'easy') {
    return (
      <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/30">
        Easy
      </span>
    )
  }
  if (d === 'hard') {
    return (
      <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 rounded-full border border-rose-100 dark:border-rose-900/30">
        Hard
      </span>
    )
  }
  return (
    <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 rounded-full border border-amber-100 dark:border-amber-900/30">
      Medium
    </span>
  )
}

const getInterviewTypeBadge = (type?: string) => {
  if (!type) return null
  const t = type.toLowerCase()
  if (t.includes('coding')) {
    return (
      <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 rounded-full border border-blue-100 dark:border-blue-900/30">
        {type}
      </span>
    )
  }
  if (t.includes('aptitude')) {
    return (
      <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-900/30">
        {type}
      </span>
    )
  }
  return (
    <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:text-purple-400 rounded-full border border-purple-100 dark:border-purple-900/30">
      {type}
    </span>
  )
}

const ManageInterviewsTab = () => {
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearchQuery = useDebounce(searchQuery, 400)
  const pageSize = 5

  const filteredInterviews = interviews;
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
    startDate: string
    endDate: string
    durationMinutes: string
    allowedAttempts: string
    passingCriteria: string
    positiveMarks: string
    negativeMarks: string
    unansweredMarks: string
  }>({
    isOpen: false,
    interview: null,
    name: '',
    description: '',
    role: '',
    difficultyLevel: 'Medium',
    interviewType: 'Coding Round',
    questions: [],
    startDate: '',
    endDate: '',
    durationMinutes: '',
    allowedAttempts: '',
    passingCriteria: '',
    positiveMarks: '1',
    negativeMarks: '0',
    unansweredMarks: '0',
  })

  const [viewQuestionPage, setViewQuestionPage] = useState(0)
  const [viewStudentPage, setViewStudentPage] = useState(0)
  const [editQuestionPage, setEditQuestionPage] = useState(0)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearchQuery])

  useEffect(() => {
    fetchInterviews(page, debouncedSearchQuery)
  }, [page, debouncedSearchQuery])

  const fetchInterviews = async (pageNumber: number = 1, search: string = '') => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.set('page', String(pageNumber))
      params.set('page_size', String(pageSize))
      if (search.trim()) {
        params.set('search', search.trim())
      }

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

  const copyPublicLink = (interview: Interview) => {
    const token = interview.public_token || interview.id
    const url = `${window.location.origin}/assess/public/${token}`
    navigator.clipboard.writeText(url)
    toast.success('Public shareable link copied to clipboard!')
  }

  const handleViewInterview = async (interview: Interview) => {
    setViewQuestionPage(0)
    setViewStudentPage(0)
    setViewDialog({ isOpen: true, interview })
    try {
      const res = await apiFetch(`/admin/interviews/?interviewId=${interview.id}`)
      if (res.ok) {
        const detailData = await res.json()
        setViewDialog(current => {
          if (current.isOpen && current.interview?.id === interview.id) {
            return { isOpen: true, interview: detailData }
          }
          return current
        })
      }
    } catch (error) {
      console.error('Error fetching interview details:', error)
    }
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

  const formatLocalDatetime = (dateString?: string) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return '';
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const handleEditInterview = async (interview: Interview) => {
    setEditQuestionPage(0)
    const toastId = toast.loading('Loading interview details...');
    let detailedInterview = interview;
    
    try {
      const res = await apiFetch(`/admin/interviews/?interviewId=${interview.id}`);
      if (res.ok) {
        detailedInterview = await res.json();
      }
    } catch (error) {
      console.error('Error fetching interview details for edit:', error);
    } finally {
      toast.dismiss(toastId);
    }

    let formattedStartDate = formatLocalDatetime((detailedInterview as any).start_date || (detailedInterview as any).startDate);
    let formattedEndDate = formatLocalDatetime((detailedInterview as any).deadline || (detailedInterview as any).deadline_date || (detailedInterview as any).endDate || (detailedInterview as any).end_date);

    setEditDialog({
      isOpen: true,
      interview: detailedInterview,
      name: detailedInterview.title || detailedInterview.name || '',
      description: detailedInterview.description || '',
      role: detailedInterview.role || '',
      difficultyLevel: normalizeDifficulty(
        detailedInterview.difficulty || detailedInterview.difficulty_level
      ),
      interviewType: normalizeInterviewType(
        detailedInterview.interview_type
      ),
      questions: Array.isArray(detailedInterview.questions) ? JSON.parse(JSON.stringify(detailedInterview.questions)) : [],
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      durationMinutes: detailedInterview.duration_minutes ? String(detailedInterview.duration_minutes) : '',
      allowedAttempts: (detailedInterview as any).allowed_attempts ? String((detailedInterview as any).allowed_attempts) : '1',
      passingCriteria: (detailedInterview as any).passing_criteria ? String((detailedInterview as any).passing_criteria) : '',
      positiveMarks: (detailedInterview as any).positive_marks != null ? String((detailedInterview as any).positive_marks) : '1',
      negativeMarks: (detailedInterview as any).negative_marks != null ? String((detailedInterview as any).negative_marks) : '0',
      unansweredMarks: (detailedInterview as any).unanswered_marks != null ? String((detailedInterview as any).unanswered_marks) : '0',
    })
  }

  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    setEditDialog(current => {
      const newQuestions = [...current.questions]
      if (direction === 'up' && index > 0) {
        const temp = newQuestions[index]
        newQuestions[index] = newQuestions[index - 1]
        newQuestions[index - 1] = temp
      } else if (direction === 'down' && index < newQuestions.length - 1) {
        const temp = newQuestions[index]
        newQuestions[index] = newQuestions[index + 1]
        newQuestions[index + 1] = temp
      }
      return { ...current, questions: newQuestions }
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
      : editDialog.interviewType === 'Coding Round'
        ? {
          id: Date.now(),
          title: '',
          description: '',
          difficulty: editDialog.difficultyLevel,
          sampleTestCases: []
        }
        : {
          id: Date.now(),
          question: '',
          topic: '',
          difficulty: editDialog.difficultyLevel,
          followUpPrompt: ''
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
    if (!editDialog.endDate) {
      toast.error('End date/deadline is required')
      return
    }

    if (editDialog.startDate && editDialog.endDate) {
      if (new Date(editDialog.endDate) <= new Date(editDialog.startDate)) {
        toast.error('End date must be after start date')
        return
      }
    }

    // Input validations
    if (editDialog.durationMinutes && (isNaN(Number(editDialog.durationMinutes)) || Number(editDialog.durationMinutes) <= 0)) {
      toast.error('Duration must be a positive number of minutes')
      return
    }

    if (editDialog.allowedAttempts && (isNaN(Number(editDialog.allowedAttempts)) || Number(editDialog.allowedAttempts) <= 0)) {
      toast.error('Allowed attempts must be a positive number')
      return
    }

    if (editDialog.passingCriteria && (isNaN(Number(editDialog.passingCriteria)) || Number(editDialog.passingCriteria) < 0 || Number(editDialog.passingCriteria) > 100)) {
      toast.error('Passing criteria must be a percentage between 0 and 100')
      return
    }

    if (editDialog.interviewType === 'Aptitude Round') {
      const pos = Number(editDialog.positiveMarks)
      const neg = Number(editDialog.negativeMarks || '0')
      const unans = Number(editDialog.unansweredMarks || '0')
      if (!Number.isFinite(pos) || pos <= 0) {
        toast.error('Positive marks must be greater than 0')
        return
      }
      if (!Number.isFinite(neg) || neg < 0) {
        toast.error('Negative marks must be 0 or a positive deduction magnitude')
        return
      }
      if (!Number.isFinite(unans)) {
        toast.error('Unanswered marks must be a valid number')
        return
      }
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
      } else if (editDialog.interviewType === 'Coding Round') {
        if (!q.title?.trim()) {
          toast.error(`Question ${i + 1} is missing title`)
          return
        }
        if (!q.description?.trim()) {
          toast.error(`Question ${i + 1} is missing description`)
          return
        }
      } else {
        // Technical or Live Voice rounds
        if (!q.question?.trim()) {
          toast.error(`Question ${i + 1} is missing question text`)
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
          startDate: editDialog.startDate ? new Date(editDialog.startDate).toISOString() : null,
          endDate: new Date(editDialog.endDate).toISOString(),
          end_date: new Date(editDialog.endDate).toISOString(),
          durationMinutes: editDialog.durationMinutes ? parseInt(editDialog.durationMinutes) : null,
          allowedAttempts: editDialog.allowedAttempts ? parseInt(editDialog.allowedAttempts) : null,
          passingCriteria: editDialog.passingCriteria.trim(),
          ...(editDialog.interviewType === 'Aptitude Round'
            ? {
                positive_marks: Number(editDialog.positiveMarks),
                negative_marks: Math.abs(Number(editDialog.negativeMarks || '0')),
                unanswered_marks: Number(editDialog.unansweredMarks || '0'),
              }
            : {}),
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
              start_date: updatedInterview.start_date || updatedInterview.startDate || editDialog.startDate,
              deadline: updatedInterview.deadline || updatedInterview.end_date || editDialog.endDate,
              duration_minutes: updatedInterview.duration_minutes ?? (editDialog.durationMinutes ? parseInt(editDialog.durationMinutes) : null),
              allowed_attempts: updatedInterview.allowed_attempts ?? (editDialog.allowedAttempts ? parseInt(editDialog.allowedAttempts) : null),
              passing_criteria: updatedInterview.passing_criteria ?? editDialog.passingCriteria.trim(),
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
        startDate: '',
        endDate: '',
        durationMinutes: '',
        allowedAttempts: '',
        passingCriteria: '',
        positiveMarks: '1',
        negativeMarks: '0',
        unansweredMarks: '0',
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
      // Check assignments for this interview to ensure none are completed or in progress
      const checkRes = await apiFetch(`/admin/assignments/?interviewId=${confirmDialog.interviewId}`)
      if (!checkRes.ok) {
        throw new Error('Failed to fetch assignments for delete check')
      }
      const checkJson = await checkRes.json().catch(() => ({}))
      const assignmentsList: any[] = Array.isArray(checkJson) ? checkJson : (checkJson.assignments || [])
      const hasCompletedOrInProgress = assignmentsList.some(a => (a?.status === 'completed' || a?.status === 'in_progress' || a?.completed === true))
      if (hasCompletedOrInProgress) {
        toast.error('Cannot delete this interview because some students have already started or completed it.')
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
      startDate: '',
      endDate: '',
      durationMinutes: '',
      allowedAttempts: '',
      passingCriteria: '',
      positiveMarks: '1',
      negativeMarks: '0',
      unansweredMarks: '0',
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
    const [reqPage, setReqPage] = useState(1)
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [requestSearchQuery, setRequestSearchQuery] = useState<string>('')
    const debouncedRequestSearchQuery = useDebounce(requestSearchQuery, 400)
    const reqPageSize = 5

    const fetchReqs = async () => {
      try {
        setLoadingReqs(true)
        const res = await apiFetch('/admin/interview-requests/')
        if (res.ok) {
          const data = await res.json()
          setReqs(data)
          setReqPage(1)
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

    const filteredReqs = reqs.filter(req => {
      const matchesStatus = statusFilter === 'all' || req.status?.toLowerCase() === statusFilter.toLowerCase();
      if (!debouncedRequestSearchQuery.trim()) return matchesStatus;
      
      const query = debouncedRequestSearchQuery.toLowerCase();
      const matchesSearch =
        (req.interview_name || '').toLowerCase().includes(query) ||
        (req.company_name || '').toLowerCase().includes(query) ||
        (req.job_role_title || '').toLowerCase().includes(query);
      
      return matchesStatus && matchesSearch;
    })

    const reqTotalPages = Math.ceil(filteredReqs.length / reqPageSize) || 1
    const paginatedReqs = filteredReqs.slice((reqPage - 1) * reqPageSize, reqPage * reqPageSize)

    return (
      <div className="space-y-4">
        {/* Filter & Search Header Row */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-4">
          <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl w-full xl:w-auto">
            {[
              { id: 'all', label: 'All Requests', count: reqs.length },
              { id: 'pending', label: 'Pending', count: reqs.filter(r => r.status?.toLowerCase() === 'pending').length },
              { id: 'approved', label: 'Approved', count: reqs.filter(r => r.status?.toLowerCase() === 'approved').length },
              { id: 'rejected', label: 'Rejected', count: reqs.filter(r => r.status?.toLowerCase() === 'rejected').length }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id)
                  setReqPage(1)
                }}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer flex-1 xl:flex-none justify-center ${
                  statusFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                  statusFilter === tab.id
                    ? 'bg-purple-100 text-primary dark:bg-purple-950/45 dark:text-purple-300'
                    : 'bg-slate-200/60 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search bar for requests */}
          <div className="relative w-full xl:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
            <Input
              type="text"
              value={requestSearchQuery}
              onChange={(e) => {
                setRequestSearchQuery(e.target.value)
                setReqPage(1)
              }}
              placeholder="Search by interview, company, role..."
              className="pl-9 h-10 w-full bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 rounded-xl text-xs font-medium focus:ring-2 focus:ring-primary/15 focus:border-primary transition-all"
            />
          </div>
        </div>

        {filteredReqs.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center bg-slate-50/50 dark:bg-slate-900/10 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            No {statusFilter !== 'all' ? statusFilter : ''} interview requests found.
          </p>
        ) : (
          <>
            {/* Desktop Request Table */}
            <div className="hidden xl:block overflow-x-auto">
              <table className="w-full text-left border-collapse whitespace-nowrap">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 text-xs font-semibold uppercase">
                    <th className="py-3 px-4">Interview</th>
                    <th className="py-3 px-4">Company</th>
                    <th className="py-3 px-4">Job Role</th>
                    <th className="py-3 px-4">Applicant Type</th>
                    <th className="py-3 px-4">Created Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {paginatedReqs.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-200">{req.interview_name}</td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{req.company_name}</td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{req.job_role_title}</td>
                      <td className="py-3.5 px-4 capitalize">{req.applicant_type}</td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {new Date(req.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        {req.status === 'pending' ? (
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
                        ) : (
                          getStatusBadge(req.status)
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile/Tablet Request Card List */}
            <div className="xl:hidden flex flex-col divide-y divide-slate-100 dark:divide-slate-800/60">
              {paginatedReqs.map((req) => (
                <div key={req.id} className="py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{req.interview_name}</h4>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-medium">
                      <span>Company: {req.company_name}</span>
                      <span>â€¢</span>
                      <span>Role: {req.job_role_title}</span>
                      <span>â€¢</span>
                      <span className="capitalize">{req.applicant_type}</span>
                      <span>â€¢</span>
                      <span>{new Date(req.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  {req.status === 'pending' ? (
                    <div className="flex items-center gap-2 shrink-0 justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800/60">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleApprove(req.id)}
                        className="bg-green-50 text-green-700 hover:bg-green-100 border-green-200 rounded-lg text-xs h-8"
                      >
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openRejectDialog(req.id)}
                        className="bg-red-50 text-red-700 hover:bg-red-100 border-red-200 rounded-lg text-xs h-8"
                      >
                        Reject
                      </Button>
                    </div>
                  ) : (
                    <div className="flex shrink-0 justify-end pt-1 sm:pt-0">
                      {getStatusBadge(req.status)}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {reqTotalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="text-sm font-semibold text-slate-400 dark:text-slate-500">
                  Showing {(reqPage - 1) * reqPageSize + 1} to {Math.min(reqPage * reqPageSize, filteredReqs.length)} of {filteredReqs.length} total • Page <span className="font-semibold text-slate-900 dark:text-white">{reqPage}</span> of <span className="font-semibold text-slate-900 dark:text-white">{reqTotalPages}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setReqPage(reqPage - 1)}
                    disabled={reqPage <= 1}
                    className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40"
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setReqPage(reqPage + 1)}
                    disabled={reqPage >= reqTotalPages}
                    className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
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

  if (loading && interviews.length === 0) {
    return <div className="flex justify-center items-center h-64">Loading interviews...</div>
  }

  // Render setup with tab layouts for admin or normal user card
  return (
    <div className="w-full space-y-5">
      {/* â”€â”€ Page Header â”€â”€ */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">Manage Interviews</h2>
          <p className="text-slate-400 text-sm mt-0.5 font-medium">
            Create, review and manage interview assessments
          </p>
        </div>
        {totalCount > 0 && (
          <span className="inline-flex items-center gap-1.5 bg-[#F5F3FF] text-[#7C3AED] border border-[#DDD6FE]/70 text-sm font-black px-4 py-2 rounded-xl shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#7C3AED] inline-block animate-pulse" />
            {totalCount} total interview{totalCount !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {userRole === 'admin' ? (
        <Tabs defaultValue="manage" className="w-full">
          <TabsList className="grid w-[400px] grid-cols-2 mb-4 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <TabsTrigger value="manage" className="rounded-lg">Manage Interviews</TabsTrigger>
            <TabsTrigger value="requests" className="rounded-lg">Interview Requests</TabsTrigger>
          </TabsList>

          <TabsContent value="manage" className="space-y-6 mt-0">
            <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
              <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/80">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <span className="text-lg font-bold text-foreground tracking-tight">
                        Interviews List
                      </span>
                    </CardTitle>
                    {totalCount > 0 && (
                      <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-1">
                        {searchQuery ? (
                          `Showing ${filteredInterviews.length} filtered record${filteredInterviews.length !== 1 ? 's' : ''}`
                        ) : (
                          `Showing ${(page - 1) * pageSize + 1} to ${Math.min(page * pageSize, totalCount)} of ${totalCount} total • Page ${totalPages > 0 ? page : 0} of ${totalPages}`
                        )}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                      <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search interviews..."
                          className="pl-10 h-10 bg-white border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all dark:bg-slate-900 dark:border-slate-700"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {filteredInterviews.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center">
                    <p className="text-sm font-semibold text-foreground">
                      {interviews.length > 0 ? "No interviews matched your search." : "No interviews found."}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {interviews.length > 0 ? "Try adjusting your search query." : "Create an interview to get started."}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-5">
                    {filteredInterviews.map((interview, index) => {
                      const rowNumber = (page - 1) * pageSize + index + 1
                      const isAttended = interview.is_attended || false
                      return (
                        <div
                          key={interview.id}
                          className="rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/80 hover:border-primary/25 hover:shadow-lg hover:shadow-purple-500/8 transition-all duration-300 overflow-hidden"
                        >
                          {/* Card body */}
                          <div className="p-4 sm:p-5 flex items-start gap-3 sm:gap-4">
                            {/* Row number */}
                            <div className="w-9 h-9 bg-gradient-to-br from-violet-50 to-purple-50 dark:bg-purple-950/30 rounded-xl flex items-center justify-center flex-shrink-0 border border-purple-100/60">
                              <span className="text-xs font-black text-primary">{rowNumber}</span>
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm sm:text-[15px] tracking-tight leading-tight">
                                  {interview.name || interview.title}
                                </h3>
                                {isAttended && (
                                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/40">
                                    ✓ Attended
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-slate-400 dark:text-slate-500 mb-3 leading-relaxed line-clamp-2">
                                {interview.description || 'No description'}
                              </p>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-md px-2 py-0.5">
                                  <Calendar className="h-3 w-3 shrink-0" />
                                  {interview.createdAt || (interview as any).created_at
                                    ? new Date(interview.createdAt || (interview as any).created_at).toLocaleDateString()
                                    : 'N/A'}
                                </span>
                                {interview.interview_type && getInterviewTypeBadge(interview.interview_type)}
                                {interview.role && (
                                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-primary rounded-md border border-purple-100">
                                    {interview.role}
                                  </span>
                                )}
                                {(interview.difficulty || interview.difficulty_level) && getDifficultyBadge(interview.difficulty || interview.difficulty_level)}
                                {interview.questionsCount !== undefined && (
                                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 rounded-md border border-blue-100">
                                    {interview.questionsCount} Qs
                                  </span>
                                )}
                                {interview.is_public && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      copyPublicLink(interview);
                                    }}
                                    className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-primary bg-primary/5 dark:bg-primary/15 hover:bg-primary/10 border border-primary/20 rounded-md px-2 py-0.5 transition-all shadow-sm"
                                  >
                                    <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                                    Copy Link
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="p-3 sm:p-4 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/50 grid grid-cols-3 gap-2 sm:gap-3">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewInterview(interview)}
                              className="w-full h-8 text-xs font-semibold bg-white dark:bg-slate-800 hover:text-primary hover:border-primary/30 hover:bg-[#F5F3FF] dark:hover:bg-purple-900/20 transition-all shadow-sm"
                            >
                              <Eye className="w-3.5 h-3.5 sm:mr-1.5" />
                              <span className="hidden sm:inline">View</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditInterview(interview)}
                              className="w-full h-8 text-xs font-semibold bg-white dark:bg-slate-800 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all shadow-sm"
                            >
                              <Pencil className="w-3.5 h-3.5 sm:mr-1.5" />
                              <span className="hidden sm:inline">Edit</span>
                            </Button>
                            {isAttended ? (
                              <Button
                                variant="outline"
                                size="sm"
                                disabled
                                className="w-full h-8 text-xs font-semibold text-rose-300 dark:text-rose-800 border-slate-100 dark:border-slate-800 shadow-sm"
                              >
                                <Trash2 className="w-3.5 h-3.5 sm:mr-1.5" />
                                <span className="hidden sm:inline">Delete</span>
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteInterview(interview.id, interview.title || interview.name || '')}
                                disabled={deleting === interview.id}
                                className="w-full h-8 text-xs font-semibold bg-white dark:bg-slate-800 text-rose-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-300 dark:hover:bg-rose-900/20 border-rose-100 dark:border-rose-900/50 transition-all shadow-sm"
                              >
                                {deleting === interview.id ? (
                                  <span className="hidden sm:inline">Deleting...</span>
                                ) : (
                                  <>
                                    <Trash2 className="w-3.5 h-3.5 sm:mr-1.5" />
                                    <span className="hidden sm:inline">Delete</span>
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <div className="text-sm font-semibold text-slate-400 dark:text-slate-500">
                      Page <span className="font-semibold text-slate-900 dark:text-white">{page}</span> of <span className="font-semibold text-slate-900 dark:text-white">{totalPages}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(page - 1)}
                        disabled={page <= 1 || loading}
                        className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40"
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(page + 1)}
                        disabled={page >= totalPages || loading}
                        className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40"
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests">
            <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
              <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/80">
                <CardTitle className="text-lg font-bold text-foreground tracking-tight flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Interview Requests
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <InterviewRequestsSection />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      ) : (
        <div className="space-y-6">
          <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
            <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/80">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <span className="text-lg font-bold text-foreground tracking-tight">
                      Interviews List
                    </span>
                  </CardTitle>
                  {totalCount > 0 && (
                    <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-1">
                      {searchQuery ? (
                        `Showing ${filteredInterviews.length} filtered record${filteredInterviews.length !== 1 ? 's' : ''}`
                      ) : (
                        `Showing ${(page - 1) * pageSize + 1} to ${Math.min(page * pageSize, totalCount)} of ${totalCount} total • Page ${totalPages > 0 ? page : 0} of ${totalPages}`
                      )}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <div className="relative">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search interviews..."
                        className="pl-10 h-10 bg-white border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all dark:bg-slate-900 dark:border-slate-700"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
          <CardContent className="p-6">
            {filteredInterviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center">
                <p className="text-sm font-semibold text-foreground">
                  {interviews.length > 0 ? "No interviews matched your search." : "No interviews found."}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {interviews.length > 0 ? "Try adjusting your search query." : "Create an interview to get started."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredInterviews.map((interview, index) => {
                  const rowNumber = (page - 1) * pageSize + index + 1
                  const isAttended = interview.is_attended || false
                  return (
                    <div
                      key={interview.id}
                      className="flex flex-col lg:flex-row lg:items-center justify-between p-5 border border-slate-100 dark:border-slate-800/80
                      rounded-2xl bg-white dark:bg-slate-900/40 hover:border-primary/30 hover:shadow-md hover:shadow-purple-500/5 transition-all duration-300 gap-4"
                    >
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        {/* Row Number */}
                        <div className="w-10 h-10 bg-purple-50 dark:bg-purple-950/30 rounded-xl flex items-center justify-center flex-shrink-0 border border-purple-100/30">
                          <span className="text-xs font-black text-primary dark:text-purple-400">
                            {rowNumber}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base tracking-tight truncate">
                              {interview.name || interview.title}
                            </h3>
                            {isAttended && (
                              <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200/30">
                                Attended
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3 leading-relaxed max-w-2xl line-clamp-2">
                            {interview.description || 'No description'}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-3">
                            <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500 font-bold text-xs">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              <span>
                                {interview.createdAt || (interview as any).created_at
                                  ? new Date(interview.createdAt || (interview as any).created_at).toLocaleDateString()
                                  : 'N/A'}
                              </span>
                            </div>
                            {interview.interview_type && getInterviewTypeBadge(interview.interview_type)}
                            {interview.role && (
                              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-primary dark:bg-purple-950/20 dark:text-purple-400 rounded-full border border-purple-100 dark:border-purple-900/30">
                                {interview.role}
                              </span>
                            )}
                            {(interview.difficulty || interview.difficulty_level) && getDifficultyBadge(interview.difficulty || interview.difficulty_level)}
                            {interview.questionsCount !== undefined && (
                              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 rounded-full border border-blue-100 dark:border-blue-900/30">
                                {interview.questionsCount} Questions
                              </span>
                            )}
                            {interview.is_public && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  copyPublicLink(interview);
                                }}
                                className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-primary bg-primary/5 dark:bg-primary/15 hover:bg-primary/10 border border-primary/20 rounded-md px-2 py-0.5 transition-all shadow-sm"
                              >
                                <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                                Copy Link
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 w-full lg:w-auto justify-start lg:justify-end mt-2 lg:mt-0 flex-wrap sm:flex-nowrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewInterview(interview)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border-slate-200 dark:border-slate-800 hover:text-primary hover:bg-purple-50/50 hover:border-primary/30 transition-all duration-200"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-400" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditInterview(interview)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border-slate-200 dark:border-slate-800 hover:text-primary hover:bg-purple-50/50 hover:border-primary/30 transition-all duration-200"
                        >
                          <Pencil className="w-3.5 h-3.5 text-slate-400" />
                          Edit
                        </Button>
                        {isAttended ? (
                          <div className="group relative cursor-not-allowed">
                            <Button
                              variant="destructive"
                              size="sm"
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold opacity-40 pointer-events-none"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteInterview(interview.id, interview.title || interview.name || '')}
                            disabled={deleting === interview.id}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 border border-rose-200/30 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 dark:border-rose-900/30 dark:text-rose-400 transition-all duration-200 shadow-sm"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {deleting === interview.id ? 'Deleting...' : 'Delete'}
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="text-sm font-semibold text-slate-400 dark:text-slate-500">
                  Page <span className="font-semibold text-slate-900 dark:text-white">{page}</span> of <span className="font-semibold text-slate-900 dark:text-white">{totalPages}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page <= 1 || loading}
                    className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40"
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page >= totalPages || loading}
                    className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        </div>
      )}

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

      {/* View Dialog Fixed Flex/Scroll Layout */}
      <Dialog open={viewDialog.isOpen} onOpenChange={(open) => !open && setViewDialog({ isOpen: false, interview: null })}>
        <DialogContent className="max-w-3xl w-[95vw] max-h-[90vh] p-0 flex flex-col overflow-hidden bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl">
          {/* Header */}
          <div className="flex-shrink-0 px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                  {viewDialog.interview?.title || viewDialog.interview?.name || 'Interview Details'}
                </h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Complete interview information and analytics</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 mt-0.5">
                {viewDialog.interview?.interview_type && (
                  <span className="px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-primary dark:text-purple-300 text-[10px] font-black uppercase tracking-wider border border-purple-100/50 dark:border-purple-800/30">
                    {viewDialog.interview.interview_type}
                  </span>
                )}
                {(viewDialog.interview?.difficulty || viewDialog.interview?.difficulty_level) && (
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
                    (viewDialog.interview.difficulty || viewDialog.interview.difficulty_level) === 'Easy'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100/50 dark:bg-emerald-950/20 dark:text-emerald-400'
                      : (viewDialog.interview.difficulty || viewDialog.interview.difficulty_level) === 'Hard'
                        ? 'bg-rose-50 text-rose-700 border-rose-100/50 dark:bg-rose-950/20 dark:text-rose-400'
                        : 'bg-amber-50 text-amber-700 border-amber-100/50 dark:bg-amber-950/20 dark:text-amber-400'
                  }`}>
                    {viewDialog.interview.difficulty || viewDialog.interview.difficulty_level}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Total Questions', value: String(viewDialog.interview?.questionsCount ?? (viewDialog.interview?.questions && Array.isArray(viewDialog.interview.questions) ? viewDialog.interview.questions.length : 0)) },
                { label: 'Duration', value: viewDialog.interview?.duration_minutes ? `${viewDialog.interview.duration_minutes} mins` : 'No limit' },
                { label: 'Passing Criteria', value: (viewDialog.interview as any)?.passing_criteria ? `${(viewDialog.interview as any)?.passing_criteria}%` : 'Not set' },
                ...(String(viewDialog.interview?.interview_type || '').toLowerCase().includes('aptitude')
                  ? [
                      {
                        label: 'Marking Scheme',
                        value: `+${(viewDialog.interview as any)?.positive_marks ?? 1} / ${(viewDialog.interview as any)?.negative_marks ? `-${(viewDialog.interview as any)?.negative_marks}` : '0'} / ${(viewDialog.interview as any)?.unanswered_marks ?? 0}`,
                      },
                    ]
                  : []),
                { label: 'Deadline', value: (viewDialog.interview?.deadline || (viewDialog.interview as any)?.deadline_date || (viewDialog.interview as any)?.end_date) ? new Date(viewDialog.interview?.deadline || (viewDialog.interview as any)?.deadline_date || (viewDialog.interview as any)?.end_date).toLocaleDateString() : 'No deadline' },
                { label: 'Created', value: (viewDialog.interview?.createdAt || (viewDialog.interview as any)?.created_at) ? new Date(viewDialog.interview?.createdAt || (viewDialog.interview as any)?.created_at).toLocaleDateString() : 'N/A' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800 min-w-0">
                  <p className="text-[9px] uppercase font-black text-slate-400 dark:text-slate-500 tracking-wider mb-1">{label}</p>
                  <p className="text-sm font-extrabold text-slate-700 dark:text-slate-200 break-words leading-snug" title={value}>{value}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            {viewDialog.interview?.description && (
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 p-4">
                <p className="text-[9px] uppercase font-black text-slate-400 dark:text-slate-500 tracking-wider mb-2">Description</p>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                  {viewDialog.interview.description}
                </p>
              </div>
            )}

            {/* Assignment & Performance Analytics */}
            {viewDialog.interview && (viewDialog.interview as any).status !== undefined ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5 text-primary" />
                  <h3 className="text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-wider">Assignment &amp; Performance Analytics</h3>
                </div>

                {/* Stat cards row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl border border-purple-100/60 dark:border-purple-900/30 bg-purple-50/60 dark:bg-purple-950/15 p-3.5">
                    <p className="text-[9px] uppercase font-black tracking-wider text-purple-500 dark:text-purple-400 mb-2">Status</p>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      (viewDialog.interview as any).status === 'Completed'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                        : (viewDialog.interview as any).status === 'Active'
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}>
                      {(viewDialog.interview as any).status}
                    </span>
                  </div>
                  <div className="rounded-xl border border-blue-100/60 dark:border-blue-900/30 bg-blue-50/60 dark:bg-blue-950/15 p-3.5">
                    <p className="text-[9px] uppercase font-black tracking-wider text-blue-500 dark:text-blue-400 mb-1">Attempts</p>
                    <p className="text-2xl font-black text-slate-800 dark:text-slate-100 leading-none">{(viewDialog.interview as any).number_of_attempts ?? 0}</p>
                  </div>
                  <div className="rounded-xl border border-emerald-100/60 dark:border-emerald-900/30 bg-emerald-50/60 dark:bg-emerald-950/15 p-3.5">
                    <p className="text-[9px] uppercase font-black tracking-wider text-emerald-500 dark:text-emerald-400 mb-1">Avg Score</p>
                    <p className="text-2xl font-black text-slate-800 dark:text-slate-100 leading-none">
                      {(viewDialog.interview as any).average_score !== undefined ? `${(viewDialog.interview as any).average_score}%` : 'â€”'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-orange-100/60 dark:border-orange-900/30 bg-orange-50/60 dark:bg-orange-950/15 p-3.5">
                    <p className="text-[9px] uppercase font-black tracking-wider text-orange-500 dark:text-orange-400 mb-2">Pass Rate</p>
                    <p className="text-2xl font-black text-slate-800 dark:text-slate-100 leading-none">
                      {(() => {
                        const stats = (viewDialog.interview as any).completion_statistics;
                        const completed = stats?.completed ?? 0;
                        const total = stats?.total_assigned ?? 0;
                        const passing = (viewDialog.interview as any)?.passing_criteria;
                        if (!total) return '—';
                        if (passing == null) return `${completed}/${total}`;
                        return `${Math.round((completed / total) * 100)}%`;
                      })()}
                    </p>
                  </div>
                </div>

                {/* Completion stats bar */}
                <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden">
                  <div className="grid grid-cols-4 divide-x divide-slate-100 dark:divide-slate-800">
                    {[
                      { label: 'Total Assigned', value: (viewDialog.interview as any).completion_statistics?.total_assigned ?? 0, color: 'text-slate-700 dark:text-slate-200' },
                      { label: 'Completed', value: (viewDialog.interview as any).completion_statistics?.completed ?? 0, color: 'text-emerald-600 dark:text-emerald-400' },
                      { label: 'In Progress', value: (viewDialog.interview as any).completion_statistics?.in_progress ?? 0, color: 'text-blue-600 dark:text-blue-400' },
                      { label: 'Pending', value: (viewDialog.interview as any).completion_statistics?.pending ?? 0, color: 'text-slate-400 dark:text-slate-500' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="text-center py-3.5 px-2">
                        <p className={`text-xl font-black leading-none ${color}`}>{value}</p>
                        <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider mt-1.5">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Assigned Students list */}
                {((viewDialog.interview as any).assigned_students || []).length > 0 && (
                  <div className="rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
                    <div className="bg-slate-50 dark:bg-slate-900/80 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Assigned Students ({(viewDialog.interview as any).assigned_students.length})
                      </p>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {(() => {
                        const students = (viewDialog.interview as any).assigned_students;
                        const pageSize = 8;
                        const totalPages = Math.ceil(students.length / pageSize);
                        const startIndex = viewStudentPage * pageSize;
                        const pageStudents = students.slice(startIndex, startIndex + pageSize);

                        return (
                          <>
                            {pageStudents.map((student: any) => (
                              <div key={student.id} className="px-4 py-3 flex items-center gap-3 text-xs hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                                {/* Avatar */}
                                <div className="w-7 h-7 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                                  <span className="text-[10px] font-black text-purple-600 dark:text-purple-400">
                                    {(student.name || '?').charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                {/* Name + Email */}
                                <div className="flex-1 min-w-0">
                                  <p className="font-extrabold text-slate-800 dark:text-slate-200 truncate">{student.name}</p>
                                  <p className="text-[10px] text-slate-400 truncate mt-0.5">{student.email}</p>
                                </div>
                                {/* Status + Score */}
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider whitespace-nowrap ${
                                    student.status === 'completed'
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/30'
                                      : student.status === 'in_progress'
                                        ? 'bg-blue-50 text-blue-700 border border-blue-200/30'
                                        : 'bg-slate-100 text-slate-600 border border-slate-200/30 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                                  }`}>
                                    {student.status?.replace('_', ' ')}
                                  </span>
                                  {student.status === 'completed' && student.percentage !== null && (
                                    <span className="font-black text-slate-700 dark:text-slate-200 text-xs">
                                      {student.percentage}%
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                            {totalPages > 1 && (
                              <div className="px-4 py-3 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800">
                                <span className="text-xs font-semibold text-slate-500">
                                  Page {viewStudentPage + 1} of {totalPages}
                                </span>
                                <div className="flex gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setViewStudentPage(p => Math.max(0, p - 1))}
                                    disabled={viewStudentPage === 0}
                                    className="h-7 text-xs px-3"
                                  >
                                    Previous
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setViewStudentPage(p => Math.min(totalPages - 1, p + 1))}
                                    disabled={viewStudentPage === totalPages - 1}
                                    className="h-7 text-xs px-3"
                                  >
                                    Next
                                  </Button>
                                </div>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center py-8 gap-2.5 text-xs text-slate-400 font-semibold bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="w-4 h-4 border-2 border-t-transparent border-primary rounded-full animate-spin flex-shrink-0" />
                Loading assignment &amp; performance data...
              </div>
            )}

            {/* Questions */}
            <div className="rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-wider">Questions</p>
                <span className="text-[10px] font-black text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                  {viewDialog.interview?.questions?.length ?? 0}
                </span>
              </div>
              <div className="p-4 space-y-3">
                {viewDialog.interview?.questions && Array.isArray(viewDialog.interview.questions) && viewDialog.interview.questions.length > 0 ? (
                  <div className="space-y-4">
                    {(() => {
                      const qs = viewDialog.interview.questions!;
                      const qIndex = viewQuestionPage;
                      const question = qs[qIndex];
                      if (!question) return null;
                      const type = normalizeInterviewType(viewDialog.interview?.interview_type);
                      return (
                        <div key={qIndex} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/50 space-y-3">
                          <div className="flex items-start justify-between gap-4">
                            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                              {qIndex + 1}. {question.title || question.question}
                            </h4>
                            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full flex-shrink-0">
                              {question.difficulty || 'Medium'}
                            </span>
                          </div>

                          {question.description && question.description !== question.title && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {question.description}
                            </p>
                          )}

                          {/* Options if Aptitude */}
                          {type === 'Aptitude Round' && question.options && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                              {question.options.map((opt: string, i: number) => {
                                const isCorrect = (question.correctAnswer || '').trim().toUpperCase() === String.fromCharCode(65 + i);
                                return (
                                  <div
                                    key={i}
                                    className={`p-2 rounded-lg text-xs border flex items-center gap-2 ${
                                      isCorrect
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-900/20 dark:text-emerald-400 font-bold'
                                        : 'border-slate-100 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/30 dark:text-slate-400'
                                    }`}
                                  >
                                    <span className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 ${
                                      isCorrect ? 'bg-emerald-100 dark:bg-emerald-900/50' : 'bg-slate-200 dark:bg-slate-700'
                                    }`}>
                                      {String.fromCharCode(65 + i)}
                                    </span>
                                    <span className="truncate">{opt}</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Technical details if Coding */}
                          {type === 'Coding Round' && (
                            <div className="grid grid-cols-2 gap-3 mt-3">
                              {question.timeLimit && (
                                <div className="bg-slate-50 dark:bg-slate-800/30 p-2 rounded-lg">
                                  <p className="text-[10px] text-slate-400 uppercase font-bold">Time Limit</p>
                                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{question.timeLimit}s</p>
                                </div>
                              )}
                              {question.memoryLimit && (
                                <div className="bg-slate-50 dark:bg-slate-800/30 p-2 rounded-lg">
                                  <p className="text-[10px] text-slate-400 uppercase font-bold">Memory Limit</p>
                                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{question.memoryLimit}MB</p>
                                </div>
                              )}
                              {question.sampleTestCases && question.sampleTestCases.length > 0 && (
                                <div className="col-span-2 bg-slate-50 dark:bg-slate-800/30 p-2 rounded-lg">
                                  <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Sample Cases</p>
                                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{question.sampleTestCases.length} cases provided</p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                    <div className="flex justify-between items-center mt-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-xs font-semibold text-slate-500">
                        Question {viewQuestionPage + 1} of {viewDialog.interview.questions.length}
                      </span>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewQuestionPage(p => Math.max(0, p - 1))}
                          disabled={viewQuestionPage === 0}
                          className="h-7 text-xs px-3"
                        >
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewQuestionPage(p => Math.min(viewDialog.interview!.questions!.length - 1, p + 1))}
                          disabled={viewQuestionPage === (viewDialog.interview.questions.length - 1)}
                          className="h-7 text-xs px-3"
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 text-center py-5">No questions available.</p>
                )}
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="flex-shrink-0 px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex justify-between items-center gap-3">
            {/* Export PDF */}
            <button
              onClick={() => {
                if (!viewDialog.interview) return;
                const interview = viewDialog.interview as any;
                const students: any[] = interview.assigned_students || [];
                // Build PDF using jsPDF + autoTable
                import('jspdf').then(({ default: jsPDF }) => {
                  import('jspdf-autotable').then(({ default: autoTable }) => {
                    const doc = new jsPDF();
                    // Title
                    doc.setFontSize(16);
                    doc.setFont('helvetica', 'bold');
                    doc.text(interview.title || interview.name || 'Interview Report', 14, 16);
                    // Subtitle row
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'normal');
                    doc.setTextColor(100);
                    const subtitleParts = [
                      interview.interview_type && `Type: ${interview.interview_type}`,
                      interview.difficulty && `Difficulty: ${interview.difficulty}`,
                      interview.duration_minutes && `Duration: ${interview.duration_minutes} mins`,
                      interview.passing_criteria != null && `Pass Mark: ${interview.passing_criteria}%`,
                    ].filter(Boolean).join('   |   ');
                    if (subtitleParts) doc.text(subtitleParts, 14, 23);
                    doc.setTextColor(0);
                    // Stats summary
                    const stats = interview.completion_statistics || {};
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'bold');
                    const statsLine = [
                      `Total Assigned: ${stats.total_assigned ?? 0}`,
                      `Completed: ${stats.completed ?? 0}`,
                      `In Progress: ${stats.in_progress ?? 0}`,
                      `Pending: ${stats.pending ?? 0}`,
                      interview.average_score != null && `Avg Score: ${interview.average_score}%`,
                    ].filter(Boolean).join('   ');
                    doc.text(statsLine, 14, 30);
                    // Students table
                    autoTable(doc, {
                      startY: 36,
                      head: [['#', 'Student Name', 'Email', 'Status', 'Score']],
                      body: students.length > 0
                        ? students.map((s: any, i: number) => [
                            String(i + 1),
                            s.name || '—',
                            s.email || '—',
                            (s.status || '—').replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
                            s.percentage != null ? `${s.percentage}%` : '—',
                          ])
                        : [['—', 'No students assigned', '', '', '']],
                      theme: 'grid',
                      styles: { fontSize: 9 },
                      headStyles: { fillColor: [109, 40, 217] },
                      columnStyles: {
                        0: { cellWidth: 10 },
                        3: { cellWidth: 28 },
                        4: { cellWidth: 20 },
                      },
                    });
                    const fileName = `${(interview.title || interview.name || 'interview').replace(/[^a-z0-9]/gi, '_').toLowerCase()}_report_${new Date().toISOString().split('T')[0]}.pdf`;
                    doc.save(fileName);
                  });
                });
              }}
              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground transition-colors shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Export PDF
            </button>
            <Button
              variant="outline"
              onClick={() => setViewDialog({ isOpen: false, interview: null })}
              className="rounded-xl text-xs font-bold px-5 h-9 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog Fixed Flex/Scroll Layout */}
      <Dialog open={editDialog.isOpen} onOpenChange={(open) => !open && closeEditDialog()}>
        <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] p-0 flex flex-col overflow-hidden bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl">
          <DialogHeader className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
            <DialogTitle className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Edit Interview</DialogTitle>
            <DialogDescription className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-1">
              Update interview details and questions
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="details" className="w-full flex flex-col flex-1 h-full overflow-hidden">
            <div className="px-6 pt-4 flex-shrink-0">
              <TabsList className="grid w-full grid-cols-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                <TabsTrigger value="details" className="rounded-lg">Interview Details</TabsTrigger>
                <TabsTrigger value="questions" className="rounded-lg">Questions ({editDialog.questions.length})</TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              <TabsContent value="details" className="m-0 focus-visible:outline-none">
                <div className="space-y-4 pb-4">
                  <div className="space-y-2">
                    <Label htmlFor="interview-name" className="text-xs font-bold text-slate-500">Interview Name *</Label>
                    <Input
                      id="interview-name"
                      value={editDialog.name}
                      onChange={(e) => setEditDialog((current) => ({ ...current, name: e.target.value }))}
                      className="h-10 rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="interview-type" className="text-xs font-bold text-slate-500">Interview Type</Label>
                      <Select
                        value={editDialog.interviewType || ''}
                        onValueChange={(value) => setEditDialog((current) => ({ ...current, interviewType: value }))}
                      >
                        <SelectTrigger id="interview-type" className="h-10 rounded-xl">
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
                      <Label htmlFor="interview-difficulty" className="text-xs font-bold text-slate-500">Difficulty</Label>
                      <Select
                        value={editDialog.difficultyLevel || ''}
                        onValueChange={(value) => setEditDialog((current) => ({ ...current, difficultyLevel: value }))}
                      >
                        <SelectTrigger id="interview-difficulty" className="h-10 rounded-xl">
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="interview-start-date" className="text-xs font-bold text-slate-500">Start Date &amp; Time</Label>
                      <DateTimePicker
                        value={editDialog.startDate}
                        min={formatLocalDatetime(new Date().toISOString())}
                        onChange={(val) => setEditDialog((current) => ({ ...current, startDate: val }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="interview-end-date" className="text-xs font-bold text-slate-500">End Date &amp; Time *</Label>
                      <DateTimePicker
                        value={editDialog.endDate}
                        min={editDialog.startDate || formatLocalDatetime(new Date().toISOString())}
                        onChange={(val) => setEditDialog((current) => ({ ...current, endDate: val }))}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-1 gap-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="interview-role" className="text-xs font-bold text-slate-500">Job Role</Label>
                      <Input
                        id="interview-role"
                        value={editDialog.role}
                        placeholder="e.g. Software Engineer"
                        onChange={(e) => setEditDialog((current) => ({ ...current, role: e.target.value }))}
                        className="h-10 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="interview-passing-criteria" className="text-xs font-bold text-slate-500">Passing Criteria (%)</Label>
                      <Input
                        id="interview-passing-criteria"
                        value={editDialog.passingCriteria}
                        placeholder="e.g. 40"
                        onChange={(e) => setEditDialog((current) => ({ ...current, passingCriteria: e.target.value }))}
                        className="h-10 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="interview-duration" className="text-xs font-bold text-slate-500">Duration (Minutes)</Label>
                      <Input
                        id="interview-duration"
                        value={editDialog.durationMinutes}
                        placeholder="e.g. 60 (blank for no limit)"
                        onChange={(e) => setEditDialog((current) => ({ ...current, durationMinutes: e.target.value }))}
                        className="h-10 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="interview-allowed-attempts" className="text-xs font-bold text-slate-500">Allowed Attempts</Label>
                      <Input
                        id="interview-allowed-attempts"
                        value={editDialog.allowedAttempts}
                        placeholder="e.g. 1"
                        onChange={(e) => setEditDialog((current) => ({ ...current, allowedAttempts: e.target.value }))}
                        className="h-10 rounded-xl"
                      />
                    </div>
                  </div>

                  {editDialog.interviewType === 'Aptitude Round' && (
                    <div className="p-4 rounded-xl border border-purple-100 dark:border-purple-900/40 bg-purple-50/40 dark:bg-purple-950/15 space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <Label className="text-xs font-bold text-purple-700 dark:text-purple-300 uppercase tracking-wider">
                          Marking Scheme (NEET-Style)
                        </Label>
                        {editDialog.interview?.is_attended && (
                          <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                            Note: Existing completed submissions retain their original marks.
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="interview-positive-marks" className="text-xs font-bold text-slate-500">Positive Marks (+)</Label>
                          <Input
                            id="interview-positive-marks"
                            type="number"
                            min="0.25"
                            step="0.25"
                            value={editDialog.positiveMarks}
                            onChange={(e) => setEditDialog((current) => ({ ...current, positiveMarks: e.target.value }))}
                            className="h-10 rounded-xl bg-white dark:bg-slate-900"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="interview-negative-marks" className="text-xs font-bold text-slate-500">Negative Deduction (-)</Label>
                          <Input
                            id="interview-negative-marks"
                            type="number"
                            min="0"
                            step="0.25"
                            value={editDialog.negativeMarks}
                            onChange={(e) => {
                              const v = e.target.value
                              setEditDialog((current) => ({ ...current, negativeMarks: v === '' ? '' : String(Math.abs(Number(v))) }))
                            }}
                            className="h-10 rounded-xl bg-white dark:bg-slate-900"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="interview-unanswered-marks" className="text-xs font-bold text-slate-500">Unanswered Marks</Label>
                          <Input
                            id="interview-unanswered-marks"
                            type="number"
                            step="0.25"
                            value={editDialog.unansweredMarks}
                            onChange={(e) => setEditDialog((current) => ({ ...current, unansweredMarks: e.target.value }))}
                            className="h-10 rounded-xl bg-white dark:bg-slate-900"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="interview-description" className="text-xs font-bold text-slate-500">Description</Label>
                    <Textarea
                      id="interview-description"
                      value={editDialog.description}
                      onChange={(e) => setEditDialog((current) => ({ ...current, description: e.target.value }))}
                      className="min-h-[120px] rounded-xl"
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="questions" className="m-0 focus-visible:outline-none">
                <div className="space-y-4 pb-4">
                  <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      {editDialog.interviewType === 'Aptitude Round' ? 'Aptitude Questions' : 'Coding Challenges'}
                    </p>
                    <Button onClick={addQuestion} size="sm" variant="outline" className="rounded-lg text-xs font-bold gap-1 h-8">
                      <Plus className="h-4 w-4" />
                      Add Question
                    </Button>
                  </div>

                  {editDialog.questions.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 border-2 border-dashed rounded-xl border-slate-200 dark:border-slate-800">
                      No questions added yet. Click "Add Question" to create one.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {(() => {
                        const qIndex = editQuestionPage;
                        const question = editDialog.questions[qIndex];
                        if (!question) return null;
                        return (
                          <Card key={qIndex} className="border border-slate-200/85 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                            <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 dark:bg-slate-900/50 py-3 px-4 border-b border-slate-100 dark:border-slate-800">
                              <CardTitle className="text-sm font-black text-slate-800 dark:text-slate-200">
                                Question {qIndex + 1}
                              </CardTitle>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  type="button"
                                  disabled={qIndex === 0}
                                  onClick={() => moveQuestion(qIndex, 'up')}
                                  className="h-8 w-8 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                >
                                  <ChevronUp className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  type="button"
                                  disabled={qIndex === editDialog.questions.length - 1}
                                  onClick={() => moveQuestion(qIndex, 'down')}
                                  className="h-8 w-8 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                >
                                  <ChevronDown className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  type="button"
                                  onClick={() => removeQuestion(qIndex)}
                                  className="h-8 w-8 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </CardHeader>
  
                            <CardContent className="space-y-4 p-5">
                              {editDialog.interviewType === 'Aptitude Round' ? (
                                <>
                                  <div className="space-y-2">
                                    <Label className="text-xs font-bold text-slate-500">Question Text *</Label>
                                    <Textarea
                                      value={question.question || ''}
                                      onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                                      placeholder="Enter the question..."
                                      className="min-h-[100px] rounded-xl text-sm"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-xs font-bold text-slate-500">Options * (Click option letter to select correct answer)</Label>
                                    <div className="space-y-2.5">
                                      {(question.options || []).map((option: string, oIndex: number) => {
                                        const optionLetter = String.fromCharCode(65 + oIndex);
                                        const isCorrect = (question.correctAnswer || '').trim().toUpperCase() === optionLetter;
                                        return (
                                          <div key={oIndex} className="flex gap-2 items-center">
                                            <button
                                              type="button"
                                              onClick={() => updateQuestion(qIndex, 'correctAnswer', optionLetter)}
                                              className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-extrabold border transition-all duration-200 flex-shrink-0 ${isCorrect
                                                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/20'
                                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200/50 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400 dark:border-slate-700/50'
                                                }`}
                                              title="Mark as Correct Answer"
                                            >
                                              {optionLetter}
                                            </button>
                                            <Input
                                              value={option}
                                              onChange={(e) => updateQuestionOption(qIndex, oIndex, e.target.value)}
                                              placeholder={`Option ${optionLetter}`}
                                              className={`flex-1 h-9 rounded-lg text-sm transition-all duration-200 ${isCorrect
                                                  ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/5'
                                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850'
                                                }`}
                                            />
                                            {(question.options || []).length > 2 && (
                                              <Button
                                                variant="ghost"
                                                size="icon"
                                                type="button"
                                                onClick={() => {
                                                  if (isCorrect) {
                                                    updateQuestion(qIndex, 'correctAnswer', '');
                                                  } else if (question.correctAnswer && question.correctAnswer.charCodeAt(0) - 65 > oIndex) {
                                                    const newCorrectIdx = question.correctAnswer.charCodeAt(0) - 65 - 1;
                                                    updateQuestion(qIndex, 'correctAnswer', String.fromCharCode(65 + newCorrectIdx));
                                                  }
                                                  removeQuestionOption(qIndex, oIndex);
                                                }}
                                                className="h-9 w-9 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 flex-shrink-0"
                                              >
                                                <X className="h-4 w-4" />
                                              </Button>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      type="button"
                                      onClick={() => addQuestionOption(qIndex)}
                                      className="w-full mt-1.5 h-9 rounded-lg border-dashed border-slate-300 dark:border-slate-700 text-slate-650 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200"
                                    >
                                      <Plus className="h-4 w-4 mr-1" />
                                      Add Option
                                    </Button>
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-xs font-bold text-slate-500">Correct Answer *</Label>
                                    <Select
                                      value={(question.correctAnswer || '').trim().toUpperCase()}
                                      onValueChange={(value) => updateQuestion(qIndex, 'correctAnswer', value)}
                                    >
                                      <SelectTrigger className="h-9 rounded-lg text-sm bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-700">
                                        <SelectValue placeholder="Select correct option" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {(question.options || []).map((_: string, oIndex: number) => {
                                          const letter = String.fromCharCode(65 + oIndex);
                                          return (
                                            <SelectItem key={letter} value={letter}>
                                              Option {letter}
                                            </SelectItem>
                                          );
                                        })}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </>
                              ) : editDialog.interviewType === 'Coding Round' ? (
                                <>
                                  {/* Title */}
                                  <div className="space-y-2">
                                    <Label className="text-xs font-bold text-slate-500">Title *</Label>
                                    <Input
                                      value={question.title || ''}
                                      onChange={(e) => updateQuestion(qIndex, 'title', e.target.value)}
                                      placeholder="Enter problem title..."
                                      className="h-9 rounded-lg text-sm"
                                    />
                                  </div>
  
                                  {/* Difficulty */}
                                  <div className="space-y-2">
                                    <Label className="text-xs font-bold text-slate-500">Difficulty</Label>
                                    <Select
                                      value={question.difficulty || editDialog.difficultyLevel}
                                      onValueChange={(value) => updateQuestion(qIndex, 'difficulty', value)}
                                    >
                                      <SelectTrigger className="h-9 rounded-lg">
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
                                    <Label className="text-xs font-bold text-slate-500">Problem Description *</Label>
                                    <Textarea
                                      value={question.description || ''}
                                      onChange={(e) => updateQuestion(qIndex, 'description', e.target.value)}
                                      placeholder="Describe the coding problem in detail..."
                                      className="min-h-[120px] rounded-xl text-sm"
                                    />
                                  </div>
  
                                  {/* Sample Input/Output */}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                      <Label className="text-xs font-bold text-slate-500">Sample Input</Label>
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
                                        placeholder="e.g. [2, 7, 11, 15]"
                                        className="min-h-[90px] font-mono text-sm rounded-xl"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-xs font-bold text-slate-500">Sample Output</Label>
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
                                        placeholder="e.g. [0, 1]"
                                        className="min-h-[90px] font-mono text-sm rounded-xl"
                                      />
                                    </div>
                                  </div>

                                  {/* Input/Output Format */}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                      <Label className="text-xs font-bold text-slate-500">Input Format (Optional)</Label>
                                      <Input
                                        value={question.inputFormat || ''}
                                        onChange={(e) => updateQuestion(qIndex, 'inputFormat', e.target.value)}
                                        placeholder="e.g., Standard input"
                                        className="h-9 rounded-lg text-sm"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-xs font-bold text-slate-500">Output Format (Optional)</Label>
                                      <Input
                                        value={question.outputFormat || ''}
                                        onChange={(e) => updateQuestion(qIndex, 'outputFormat', e.target.value)}
                                        placeholder="e.g., Standard output"
                                        className="h-9 rounded-lg text-sm"
                                      />
                                    </div>
                                  </div>

                                {/* Constraints */}
                                <div className="space-y-2">
                                  <Label className="text-xs font-bold text-slate-500">Constraints (Optional)</Label>
                                  <Textarea
                                    value={question.constraints || ''}
                                    onChange={(e) => updateQuestion(qIndex, 'constraints', e.target.value)}
                                    placeholder="e.g. 2 <= nums.length <= 10^4"
                                    className="min-h-[80px] font-mono text-xs rounded-xl"
                                  />
                                </div>

                                {/* Hidden Test Cases */}
                                <div className="space-y-2.5">
                                  <div className="flex items-center justify-between">
                                    <Label className="text-xs font-bold text-slate-500">Hidden Test Cases</Label>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        const testCases = question.hiddenTestCases || []
                                        testCases.push({ input: '', output: '' })
                                        updateQuestion(qIndex, 'hiddenTestCases', testCases)
                                      }}
                                      className="h-8 rounded-lg text-xs font-bold"
                                    >
                                      <Plus className="h-3 w-3 mr-1" />
                                      Add Test Case
                                    </Button>
                                  </div>
                                  <div className="space-y-3">
                                    {(question.hiddenTestCases || []).map((tc: any, tcIdx: number) => (
                                      <div
                                        key={tcIdx}
                                        className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-slate-50/50 dark:bg-slate-900/40 space-y-3"
                                      >
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-black text-slate-500 uppercase tracking-wider">
                                            Test Case {tcIdx + 1}
                                          </span>
                                          <Button
                                            type="button"
                                            size="icon"
                                            variant="ghost"
                                            onClick={() => {
                                              const testCases = [...(question.hiddenTestCases || [])]
                                              testCases.splice(tcIdx, 1)
                                              updateQuestion(qIndex, 'hiddenTestCases', testCases)
                                            }}
                                            className="h-7 w-7 rounded-md text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                                          >
                                            <X className="h-3.5 w-3.5" />
                                          </Button>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                          <div className="space-y-1.5">
                                            <Label className="text-xs font-semibold text-slate-400">Input</Label>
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
                                              className="min-h-[80px] font-mono text-xs rounded-xl"
                                            />
                                          </div>
                                          <div className="space-y-1.5">
                                            <Label className="text-xs font-semibold text-slate-400">Expected Output</Label>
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
                                              className="min-h-[80px] font-mono text-xs rounded-xl"
                                            />
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                    {(!question.hiddenTestCases ||
                                      question.hiddenTestCases.length === 0) && (
                                        <p className="text-xs text-slate-400 italic text-center py-6 border border-dashed rounded-xl">
                                          No hidden test cases added yet. Click "Add Test Case" to create one.
                                        </p>
                                      )}
                                  </div>
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="space-y-2">
                                  <Label className="text-xs font-bold text-slate-500">Question Text *</Label>
                                  <Textarea
                                    value={question.question || ''}
                                    onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                                    placeholder="Describe the question to be asked..."
                                    className="min-h-[100px] rounded-xl text-sm"
                                  />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label className="text-xs font-bold text-slate-500">Topic / Category (Optional)</Label>
                                    <Input
                                      value={question.topic || question.category || ''}
                                      onChange={(e) => {
                                        updateQuestion(qIndex, 'topic', e.target.value);
                                        updateQuestion(qIndex, 'category', e.target.value);
                                      }}
                                      placeholder="e.g. React hooks, Database normalization"
                                      className="h-9 rounded-lg text-sm bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-700"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-xs font-bold text-slate-500">Difficulty</Label>
                                    <Select
                                      value={question.difficulty || editDialog.difficultyLevel}
                                      onValueChange={(value) => updateQuestion(qIndex, 'difficulty', value)}
                                    >
                                      <SelectTrigger className="h-9 rounded-lg bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-700">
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
                                  <Label className="text-xs font-bold text-slate-500">Follow-up Prompt (Optional)</Label>
                                  <Textarea
                                    value={question.followUpPrompt || question.follow_up || ''}
                                    onChange={(e) => {
                                      updateQuestion(qIndex, 'followUpPrompt', e.target.value);
                                      updateQuestion(qIndex, 'follow_up', e.target.value);
                                    }}
                                    placeholder="Coaching or follow-up question prompt..."
                                    className="min-h-[80px] rounded-xl text-sm"
                                  />
                                </div>
                              </>
                            )}
                          </CardContent>
                        </Card>
                      );
                      })()}
                      
                      <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-sm font-semibold text-slate-600">
                          Question {editQuestionPage + 1} of {editDialog.questions.length}
                        </span>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setEditQuestionPage(p => Math.max(0, p - 1))}
                            disabled={editQuestionPage === 0}
                          >
                            Previous
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setEditQuestionPage(p => Math.min(editDialog.questions.length - 1, p + 1))}
                            disabled={editQuestionPage === editDialog.questions.length - 1}
                          >
                            Next
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex-shrink-0 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-end gap-2">
            <Button variant="outline" onClick={closeEditDialog} className="rounded-xl text-xs font-bold px-4 py-2 border-slate-200 dark:border-slate-800">
              Cancel
            </Button>
            <Button onClick={saveInterviewEdits} disabled={saving === editDialog.interview?.id} className="rounded-xl text-xs font-bold px-4 py-2">
              {saving === editDialog.interview?.id ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ManageInterviewsTab