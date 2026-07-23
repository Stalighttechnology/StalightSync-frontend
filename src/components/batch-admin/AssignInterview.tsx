'use client'

import React, { useEffect, useState, useRef, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { apiFetch, getCurrentUser, API } from '@/lib/api'
import { Search, ChevronDown, CheckCircle2, Loader2, Calendar } from 'lucide-react'

interface User {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  batchId?: string;
  batch?: string | number | null;
  first_name?: string;
  last_name?: string;
  username?: string;
}

interface Interview {
  id: string;
  name: string;
  type?: string;
  interview_type?: string;
  difficulty_level?: string;
  role?: string;
  createdAt?: any;
  created_at?: any;
  createdBy?: string | number | { id?: string | number; name?: string } | null;
}

interface Assignment {
  id: string;
  interviewId?: string;
  interview?: string | number;
  userId?: string;
  user?: User;
  user_email?: string;
  user_name?: string;
  assignedAt?: Date | string;
  assigned_at?: string;
  status?: 'assigned' | 'in_progress' | 'completed';
  completed: boolean;
  score?: number;
  raw_score?: number | null;
  max_score?: number | null;
  percentage?: number | null;
}

const getAssignmentStatusMeta = (assignment: Assignment) => {
  const status = assignment.status ?? (assignment.completed ? 'completed' : 'assigned')

  if (status === 'completed') {
    return {
      label: assignment.score != null ? `Completed (${Math.round(assignment.score)}%)` : 'Completed',
      className: 'text-green-600',
      badgeClassName: 'ml-auto text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full',
    }
  }

  if (status === 'in_progress') {
    return {
      label: 'In Progress',
      className: 'text-blue-600',
      badgeClassName: 'ml-auto text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full',
      icon: null
    }
  }

  return {
    label: 'Assigned',
    className: 'text-amber-700',
    badgeClassName: 'ml-auto text-[11px] font-bold bg-[#fef3c7] text-[#b45309] px-2.5 py-0.5 rounded-full border border-[#fde68a]',
    icon: null
  }
}

const AssignInterviewTab = () => {
  const ITEMS_PER_PAGE = 10

  const [interviews, setInterviews] = useState<Interview[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [selectedInterview, setSelectedInterview] = useState<string>('')
  const [selectedUsers, setSelectedUsers] = useState<Record<string, boolean>>({})
  const [rawAssignments, setRawAssignments] = useState<Assignment[]>([])
  const assignments = useMemo(() => {
    return rawAssignments.map((a: any) => ({
      ...a,
      user: users.find(u => String(u.id) === String(a.userId)) ||
        (typeof a.user === 'object' && a.user !== null ? a.user : undefined) ||
        (a.user_name ? { id: a.userId, name: a.user_name, email: a.user_email } : undefined)
    }))
  }, [rawAssignments, users])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [userPageIndex, setUserPageIndex] = useState(0)
  const [assignmentPageIndex, setAssignmentPageIndex] = useState(0)
  const [totalUsers, setTotalUsers] = useState(0)
  const [totalAssignments, setTotalAssignments] = useState(0)
  const [usersTotalPages, setUsersTotalPages] = useState(0)
  const [assignmentsTotalPages, setAssignmentsTotalPages] = useState(0)
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [loadingAssignments, setLoadingAssignments] = useState(false)
  const [batchFilter, setBatchFilter] = useState<string>('all')
  const [availableBatches, setAvailableBatches] = useState<{ id: string; name: string }[]>([])

  const [isInterviewDropdownOpen, setIsInterviewDropdownOpen] = useState(false)
  const [interviewSearchQuery, setInterviewSearchQuery] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsInterviewDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const selectedInterviewObj = interviews.find(iv => String(iv.id) === String(selectedInterview))
  const filteredInterviews = interviews.filter(iv =>
    iv.name.toLowerCase().includes(interviewSearchQuery.toLowerCase())
  )

  const normalizeUserRecord = (user: User) => {
    const resolvedBatchId =
      user.batchId ??
      (user.batch != null ? String(user.batch) : undefined)

    const resolvedName =
      user.name ||
      [user.first_name, user.last_name].filter(Boolean).join(' ').trim() ||
      user.username ||
      user.email

    return {
      ...user,
      name: resolvedName,
      batchId: resolvedBatchId,
      image: user.image ?? null,
    }
  }

  const normalizeAssignableUsers = (usersData: User[], loggedInUser: User | null) => {
    const normalizedUsers = usersData.map(normalizeUserRecord)
    return normalizedUsers.filter((user: User) => user.role === 'student')
  }

  const normalizeAssignmentRecord = (assignment: Assignment): Assignment => {
    const normalizedUserId =
      assignment.userId ??
      (assignment.user != null && typeof assignment.user === 'object' ? assignment.user.id : undefined) ??
      (assignment as Assignment & { user?: string | number }).user?.toString?.() ??
      ((assignment as Assignment & { user?: string | number }).user != null
        ? String((assignment as Assignment & { user?: string | number }).user)
        : undefined)

    const normalizedInterviewId =
      assignment.interviewId ??
      (assignment.interview != null ? String(assignment.interview) : undefined)

    return {
      ...assignment,
      userId: normalizedUserId,
      interviewId: normalizedInterviewId,
      assignedAt: assignment.assignedAt ?? assignment.assigned_at,
      status: assignment.status ?? (assignment.completed ? 'completed' : 'assigned'),
      completed: (assignment.status ?? (assignment.completed ? 'completed' : 'assigned')) === 'completed',
      score: assignment.score ?? assignment.percentage ?? undefined,
    }
  }

  const normalizeVisibleInterviews = (interviewsData: Interview[], loggedInUser: User) => {
    if (loggedInUser.role !== 'batch_admin') return interviewsData

    const currentUserId = String(loggedInUser.id)
    return interviewsData.filter((interview: Interview) => {
      const creatorId =
        interview?.createdBy && typeof interview.createdBy === 'object'
          ? interview.createdBy.id
          : interview?.createdBy
      if (creatorId == null) return true
      return String(creatorId) === currentUserId
    })
  }

  const [fetchingInterviews, setFetchingInterviews] = useState(false)
  const [interviewsLoaded, setInterviewsLoaded] = useState(false)
  const [batchesLoaded, setBatchesLoaded] = useState(false)

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        setLoading(true)
        const currentUserData = await getCurrentUser()
        if (!currentUserData?.id) throw new Error('Current user not found')
        setCurrentUser(currentUserData)
      } catch (error) {
        console.error('Error fetching current user:', error)
        toast.error('Failed to load current user')
      } finally {
        setLoading(false)
      }
    }
    fetchCurrentUser()
  }, [])

  const handleFetchInterviews = async () => {
    if (interviewsLoaded || fetchingInterviews || !currentUser) return
    try {
      setFetchingInterviews(true)
      const interviewsRes = await apiFetch('/admin/interviews/')
      if (!interviewsRes.ok) throw new Error('Failed to fetch interviews')
      const interviewsJson = await interviewsRes.json()
      const interviewsData = Array.isArray(interviewsJson) ? interviewsJson : interviewsJson.interviews || []
      setInterviews(normalizeVisibleInterviews(interviewsData, currentUser))
      setInterviewsLoaded(true)
    } catch (error) {
      console.error('Error fetching interviews:', error)
      toast.error('Failed to load interviews')
    } finally {
      setFetchingInterviews(false)
    }
  }

  useEffect(() => {
    const fetchBatches = async () => {
      if (!selectedInterview) {
        setAvailableBatches([])
        setBatchesLoaded(false)
        return
      }
      if (batchesLoaded) return
      try {
        const batchesRes = await apiFetch('/batches/')
        let batches: { id: string; name: string }[] = []
        if (batchesRes.ok) {
          const batchesJson = await batchesRes.json()
          const batchesData = Array.isArray(batchesJson) ? batchesJson : batchesJson.batches || batchesJson.results || []
          batches = batchesData.map((b: any) => ({ id: String(b.id), name: b.name }))
        }
        setAvailableBatches(batches)
        setBatchesLoaded(true)
      } catch (error) {
        console.error('Error fetching batches:', error)
      }
    }
    fetchBatches()
  }, [selectedInterview, batchesLoaded])

  useEffect(() => {
    const fetchAssignments = async () => {
      if (selectedInterview) {
        try {
          setLoadingAssignments(true)
          const res = await apiFetch(`/admin/assignments/?interviewId=${selectedInterview}&page=${assignmentPageIndex + 1}&page_size=10`)
          if (!res.ok) throw new Error('Failed to fetch assignments')
          const json = await res.json()
          const assignmentsData: Assignment[] = (json.assignments || []).map(normalizeAssignmentRecord)

          setRawAssignments(assignmentsData)
          setTotalAssignments(json.total_assignments || 0)
          setAssignmentsTotalPages(json.total_pages || 0)

          if (assignmentPageIndex === 0) {
            const assignedUserIds = assignmentsData.map(a => a.userId).filter(Boolean) as string[]
            const newSelectedUsers: Record<string, boolean> = {}
            users.forEach(user => {
              newSelectedUsers[user.id] = assignedUserIds.includes(user.id)
            })
            setSelectedUsers(newSelectedUsers)
          }
        } catch (error) {
          console.error('Error fetching assignments:', error)
        } finally {
          setLoadingAssignments(false)
        }
      } else {
        setRawAssignments([])
        setSelectedUsers({})
        setTotalAssignments(0)
        setAssignmentsTotalPages(0)
      }
    }
    fetchAssignments()
  }, [selectedInterview, assignmentPageIndex])

  const filteredUsers: User[] = users

  const handleUserSelection = (userId: string, checked: boolean) => {
    const assignment = assignments.find(a => String(a.userId) === String(userId))
    if (assignment && assignment.status === 'completed') return
    setSelectedUsers(prev => ({ ...prev, [userId]: checked }))
  }

  const handleSelectAll = (checked: boolean) => {
    const updated: Record<string, boolean> = {}
    filteredUsers.forEach((user: User) => {
      const assignment = assignments.find(a => String(a.userId) === String(user.id))
      if (assignment?.status !== 'completed') updated[user.id] = checked
    })
    setSelectedUsers(prev => ({ ...prev, ...updated }))
  }

  const handleSaveAssignments = async () => {
    if (!selectedInterview) {
      toast.error('Please select an interview first')
      return
    }
    setSaving(true)
    try {
      const currentlyAssigned = assignments.map(a => a.userId).filter(Boolean) as string[]
      const selectedUserIds = Object.keys(selectedUsers).filter(id => selectedUsers[id])

      const usersToAdd = selectedUserIds.filter(id => !currentlyAssigned.includes(id))
      const usersToRemove = currentlyAssigned.filter(id => {
        const assignment = assignments.find(a => String(a.userId) === String(id))
        if (assignment?.status === 'completed') return false
        return !selectedUserIds.includes(id)
      })

      const removePromises = usersToRemove.map(async (userId) => {
        const assignment = assignments.find(a => a.userId === userId)
        if (!assignment) return
        return API.delete('/admin/assignments/', { assignmentId: assignment.id })
      })

      const addPromises = usersToAdd.map(userId =>
        API.post('/admin/assignments/', { interviewId: selectedInterview, userId })
      )

      await Promise.all([...removePromises, ...addPromises])
      toast.success('Assignments updated successfully!')

      setAssignmentPageIndex(0)
      const res = await apiFetch(`/admin/assignments/?interviewId=${selectedInterview}&page=1&page_size=10`)
      if (res.ok) {
        const json = await res.json()
        const updatedAssignments = (json.assignments || []).map(normalizeAssignmentRecord)
        setRawAssignments(updatedAssignments)
        setTotalAssignments(json.total_assignments || 0)
        setAssignmentsTotalPages(json.total_pages || 0)
      }
    } catch (error) {
      console.error('Error saving assignments:', error)
      toast.error('Failed to save assignments')
    } finally {
      setSaving(false)
    }
  }

  const getAssignmentStats = () => {
    const assigned = assignments.filter(a => (a.status ?? 'assigned') === 'assigned').length
    const inProgress = assignments.filter(a => (a.status ?? 'assigned') === 'in_progress').length
    const completed = assignments.filter(a => (a.status ?? 'assigned') === 'completed').length
    const total = assignments.length
    const averageScore = assignments
      .filter(a => (a.status ?? 'assigned') === 'completed' && typeof a.score === 'number')
      .reduce((sum, a) => sum + (a.score || 0), 0) /
      (assignments.filter(a => (a.status ?? 'assigned') === 'completed' && typeof a.score === 'number').length || 1)

    return { assigned, inProgress, completed, total, averageScore: Math.round(averageScore) }
  }

  const handleUserPageChange = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && userPageIndex > 0) setUserPageIndex(userPageIndex - 1)
    else if (direction === 'next' && userPageIndex < usersTotalPages - 1) setUserPageIndex(userPageIndex + 1)
  }

  const handleAssignmentPageChange = (direction: 'prev' | 'next') => {
    let newPage = assignmentPageIndex
    if (direction === 'prev' && assignmentPageIndex > 0) newPage = assignmentPageIndex - 1
    else if (direction === 'next' && assignmentPageIndex < assignmentsTotalPages - 1) newPage = assignmentPageIndex + 1
    if (newPage !== assignmentPageIndex) setAssignmentPageIndex(newPage)
  }

  useEffect(() => {
    setUserPageIndex(0)
    setAssignmentPageIndex(0)
  }, [selectedInterview])

  useEffect(() => {
    const fetchFilteredUsers = async () => {
      if (!currentUser || !selectedInterview) {
        setUsers([])
        setTotalUsers(0)
        setUsersTotalPages(0)
        return
      }
      try {
        setLoadingUsers(true)
        const excludeParam = selectedInterview ? `&exclude_interview_id=${selectedInterview}` : ''
        const res = await apiFetch(`/admin/users-for-assignment/?page=${userPageIndex + 1}&page_size=10&batch=${batchFilter}${excludeParam}`)
        if (!res.ok) throw new Error('Failed to fetch users')
        const json = await res.json()
        setUsers(normalizeAssignableUsers(json.users || [], currentUser))
        setTotalUsers(json.total_users || 0)
        setUsersTotalPages(json.total_pages || 0)
      } catch (error) {
        console.error('Error fetching users:', error)
      } finally {
        setLoadingUsers(false)
      }
    }
    fetchFilteredUsers()
  }, [currentUser, userPageIndex, batchFilter, selectedInterview])

  const stats = getAssignmentStats()

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-[#9333ea] border-t-transparent animate-spin" />
        <p className="text-sm font-semibold text-slate-400 animate-pulse">Loading assignments…</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm relative">
        <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/80 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#9333ea]/10 dark:bg-[#9333ea]/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-[#9333ea]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-black text-slate-900 dark:text-white tracking-tight">Assign Interview</h1>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Assign interviews to students</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8 p-6 min-h-[400px]">

          {/* Interview Selection */}
          <div className="space-y-1.5">
            <Label htmlFor="interview-select" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Select Interview
            </Label>
            <div className="relative" ref={dropdownRef}>
              <button
                id="interview-select"
                type="button"
                onClick={() => {
                  const nextOpen = !isInterviewDropdownOpen;
                  setIsInterviewDropdownOpen(nextOpen);
                  if (nextOpen) {
                    handleFetchInterviews();
                  }
                }}
                className="flex items-center justify-between w-full h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-medium text-slate-700 dark:text-slate-300 shadow-xs hover:border-[#9333ea]/45 focus:outline-none focus:ring-2 focus:ring-[#9333ea]/15 focus:border-[#9333ea] transition-all text-left"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <div className="w-6 h-6 rounded-lg bg-purple-50 dark:bg-purple-950/30 text-[#9333ea] dark:text-purple-300 flex items-center justify-center shrink-0 border border-purple-100 dark:border-purple-900/40">
                    <Calendar className="w-3.5 h-3.5" />
                  </div>
                  <span className={selectedInterviewObj ? "font-semibold text-slate-800 dark:text-slate-100 truncate" : "text-slate-400 dark:text-slate-500 truncate"}>
                    {selectedInterviewObj ? selectedInterviewObj.name : "Choose an interview to assign…"}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              </button>

              {isInterviewDropdownOpen && (
                <div className="absolute z-50 w-full mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[300px]">
                  {/* Search input container */}
                  <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 bg-slate-50/50 dark:bg-slate-900/50">
                    <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    <input
                      type="text"
                      value={interviewSearchQuery}
                      onChange={(e) => setInterviewSearchQuery(e.target.value)}
                      placeholder="Search interviews..."
                      className="w-full bg-transparent border-0 p-0 text-sm text-slate-800 dark:text-slate-200 focus:ring-0 focus:outline-none placeholder-slate-400 dark:placeholder-slate-500"
                      autoFocus
                    />
                  </div>

                  {/* List of interviews */}
                  <div className="overflow-y-auto p-1.5 max-h-[240px]">
                    {filteredInterviews.length === 0 ? (
                      <div className="py-6 text-xs text-slate-400 dark:text-slate-500 text-center">
                        No interviews found.
                      </div>
                    ) : (
                      filteredInterviews.map(interview => {
                        const isSelected = selectedInterview === interview.id
                        const typeName = interview.interview_type || interview.type || ''
                        const diff = interview.difficulty_level || ''
                        const diffColor = diff.toLowerCase() === 'easy'
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900'
                          : diff.toLowerCase() === 'hard'
                            ? 'bg-red-50 text-red-500 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900'
                            : 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900'

                        return (
                          <button
                            key={interview.id}
                            type="button"
                            onClick={() => {
                              setSelectedInterview(interview.id)
                              setIsInterviewDropdownOpen(false)
                              setInterviewSearchQuery('')
                            }}
                            className={`flex items-center justify-between w-full text-left px-3 py-2 text-sm rounded-xl my-0.5 transition-colors cursor-pointer ${isSelected
                                ? "bg-purple-50 dark:bg-purple-950/30 text-[#9333ea] dark:text-purple-300 font-bold"
                                : "text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                              }`}
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0 mr-2">
                              <span className="truncate">{interview.name}</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {typeName && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-violet-50 text-violet-600 border border-violet-100 dark:bg-violet-900/20 dark:text-violet-400 dark:border-violet-850 whitespace-nowrap">
                                  {typeName}
                                </span>
                              )}
                              {diff && (
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border whitespace-nowrap ${diffColor}`}>
                                  {diff}
                                </span>
                              )}
                              {isSelected && <CheckCircle2 className="w-4 h-4 text-[#9333ea] dark:text-purple-400 ml-1 shrink-0" />}
                            </div>
                          </button>
                        )
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>


          {selectedInterview && (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Assigned', value: stats.total, color: '#3b82f6', bg: 'rgba(59,130,246,0.10)' },
                  { label: 'Assigned', value: stats.assigned, color: '#f59e0b', bg: 'rgba(245,158,11,0.10)' },
                  { label: 'In Progress', value: stats.inProgress, color: '#06b6d4', bg: 'rgba(6,182,212,0.10)' },
                  { label: 'Completed', value: stats.completed, color: '#22c55e', bg: 'rgba(34,197,94,0.10)' },
                  { label: 'Avg Score', value: `${stats.averageScore || 0}%`, color: '#9333ea', bg: 'rgba(147,51,234,0.10)' },
                ].map(({ label, value, color, bg }) => (
                  <div key={label} className="rounded-xl border border-slate-100 dark:border-slate-700 p-4 text-center hover:-translate-y-0.5 transition-transform"
                    style={{ backgroundColor: bg }}>
                    <p className="text-2xl font-black" style={{ color }}>{value}</p>
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400 mt-1 uppercase tracking-wider">{label}</p>
                  </div>
                ))}
              </div>
              {/* Stacked Panel Layout */}
              <div className="flex flex-col gap-4">

                {/* TOP: Select Users */}
                <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between px-5 py-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#9333ea]" />
                      <h3 className="text-xs font-extrabold text-slate-700 dark:text-slate-200 uppercase tracking-widest">Select Users</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                      <Select value={batchFilter} onValueChange={(val) => { setBatchFilter(val); setUserPageIndex(0); }}>
                        <SelectTrigger className="h-8 w-[140px] rounded-lg border-slate-200 bg-white px-3 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 focus:border-[#9333ea]">
                          <SelectValue placeholder="All Batches" />
                        </SelectTrigger>
                        <SelectContent className="max-h-60 rounded-xl border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                          <SelectItem value="all" className="text-xs rounded-lg px-3 py-2">All Batches</SelectItem>
                          {availableBatches.map((batch) => (
                            <SelectItem key={batch.id} value={batch.id} className="text-xs rounded-lg px-3 py-2">{batch.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span className="text-[10px] font-extrabold text-[#9333ea] bg-[#9333ea]/10 px-2.5 py-1 rounded-full border border-[#9333ea]/20 whitespace-nowrap">
                        {totalUsers > 0 ? `${userPageIndex * ITEMS_PER_PAGE + 1}–${Math.min((userPageIndex + 1) * ITEMS_PER_PAGE, totalUsers)} / ${totalUsers}` : '0 users'}
                      </span>
                    </div>
                  </div>

                  {/* User Table */}
                  {users.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-400 bg-white dark:bg-slate-950">
                      <svg className="w-10 h-10 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <p className="text-sm font-semibold">{loadingUsers ? 'Loading users…' : 'No users available'}</p>
                    </div>
                  ) : (
                    <div className="bg-white dark:bg-slate-950 overflow-x-auto w-full">
                      <table className="w-full text-sm text-left whitespace-nowrap">
                        <thead className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="px-4 py-3 w-10 text-center">
                              <Checkbox
                                id="select-all"
                                onCheckedChange={(checked: boolean) => handleSelectAll(checked)}
                                className="w-4 h-4 cursor-pointer"
                              />
                            </th>
                            <th className="px-4 py-3 tracking-wider w-1/4">Student Name</th>
                            <th className="px-4 py-3 tracking-wider w-2/5">Email</th>
                            <th className="px-4 py-3 tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                          {filteredUsers.map((user: User) => {
                            const assignment = assignments.find(a => String(a.userId) === String(user.id))
                            const isCompleted = assignment?.status === 'completed'
                            const isChecked = !!selectedUsers[user.id] || !!assignment
                            return (
                              <tr
                                key={user.id}
                                onClick={() => { if (isCompleted) return; handleUserSelection(user.id, !isChecked) }}
                                className={`cursor-pointer transition-colors hover:bg-purple-50/40 dark:hover:bg-slate-900/50 ${isChecked ? 'bg-purple-50/60 dark:bg-purple-900/10' : ''}`}
                              >
                                <td className="px-4 py-2.5 text-center" onClick={(e) => e.stopPropagation()}>
                                  <Checkbox
                                    id={`user-${user.id}`}
                                    checked={isChecked}
                                    disabled={isCompleted}
                                    onCheckedChange={(checked: boolean) => { if (isCompleted) return; handleUserSelection(user.id, checked) }}
                                    className="w-4 h-4 cursor-pointer"
                                  />
                                </td>
                                <td className="px-4 py-2.5">
                                  <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{user.name}</span>
                                </td>
                                <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 text-sm">{user.email}</td>
                                <td className="px-4 py-2.5">
                                  {(() => {
                                    if (!assignment) return <span className="text-[11px] font-medium text-slate-400">—</span>
                                    const statusMeta = getAssignmentStatusMeta(assignment)
                                    return <span className={statusMeta.badgeClassName}>{statusMeta.label}</span>
                                  })()}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Footer: Pagination + Save */}
                  <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="flex items-center justify-between sm:justify-start gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleUserPageChange('prev')} disabled={userPageIndex === 0 || loadingUsers} className="h-8 px-3 text-xs rounded-lg font-semibold hover:text-[#9333ea] hover:border-[#9333ea]/50">
                        {loadingUsers ? '…' : '← Prev'}
                      </Button>
                      <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
                        {usersTotalPages > 0 ? `Page ${userPageIndex + 1} of ${usersTotalPages}` : '—'}
                      </span>
                      <Button variant="outline" size="sm" onClick={() => handleUserPageChange('next')} disabled={userPageIndex >= usersTotalPages - 1 || loadingUsers} className="h-8 px-3 text-xs rounded-lg font-semibold hover:text-[#9333ea] hover:border-[#9333ea]/50">
                        {loadingUsers ? '…' : 'Next →'}
                      </Button>
                    </div>
                    <button
                      onClick={handleSaveAssignments}
                      disabled={saving}
                      className="h-9 px-6 rounded-xl font-bold text-xs text-white flex items-center justify-center gap-2 transition-all disabled:opacity-60 hover:-translate-y-0.5 hover:shadow-lg w-full sm:w-auto"
                      style={{ background: 'linear-gradient(135deg, #9333ea, #7e22ce)', boxShadow: '0 2px 10px rgba(147,51,234,0.3)' }}
                    >
                      {saving ? (<><div className="w-3 h-3 rounded-full border-2 border-white/30 border-t-white animate-spin" />Saving…</>) : '✓ Save Assignments'}
                    </button>
                  </div>
                </div>

                {/* BOTTOM: Assigned Users */}
                <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between px-5 py-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <h3 className="text-xs font-extrabold text-slate-700 dark:text-slate-200 uppercase tracking-widest">Assigned Users</h3>
                    </div>
                    <span className="text-[10px] font-extrabold px-2.5 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-full border border-emerald-200 dark:border-emerald-800 whitespace-nowrap">
                      {totalAssignments > 0
                        ? `${assignmentPageIndex * ITEMS_PER_PAGE + 1}–${Math.min((assignmentPageIndex + 1) * ITEMS_PER_PAGE, totalAssignments)} / ${totalAssignments} Total`
                        : '0 Total'}
                    </span>
                  </div>

                  {/* Assignment Table */}
                  {assignments.length === 0 && !loadingAssignments ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-400 bg-white dark:bg-slate-950">
                      <svg className="w-10 h-10 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                      </svg>
                      <p className="text-sm font-semibold">No assignments yet</p>
                      <p className="text-xs text-slate-400">Select users above and click Save Assignments.</p>
                    </div>
                  ) : (
                    <div className="bg-white dark:bg-slate-950 overflow-x-auto w-full">
                      <table className="w-full text-sm text-left whitespace-nowrap">
                        <thead className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="px-4 py-3 tracking-wider w-1/4">Student Name</th>
                            <th className="px-4 py-3 tracking-wider w-2/5">Email</th>
                            <th className="px-4 py-3 tracking-wider w-32">Assigned Date</th>
                            <th className="px-4 py-3 tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                          {assignments.map(assignment => {
                            const statusMeta = getAssignmentStatusMeta(assignment)
                            return (
                              <tr key={assignment.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                                <td className="px-4 py-2.5">
                                  <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{assignment.user?.name || '—'}</span>
                                </td>
                                <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 text-sm">{assignment.user?.email || '—'}</td>
                                <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 text-sm">
                                  {assignment.assignedAt ? new Date(assignment.assignedAt).toLocaleDateString() : 'N/A'}
                                </td>
                                <td className="px-4 py-2.5">
                                  <span className={statusMeta.badgeClassName}>{statusMeta.label}</span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Footer: Pagination */}
                  <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
                      <Button variant="outline" size="sm" onClick={() => handleAssignmentPageChange('prev')} disabled={assignmentPageIndex === 0 || loadingAssignments} className="h-8 px-3 text-xs rounded-lg font-semibold hover:text-[#9333ea] hover:border-[#9333ea]/50">
                        {loadingAssignments ? '…' : '← Prev'}
                      </Button>
                      <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
                        {assignmentsTotalPages > 0 ? `Page ${assignmentPageIndex + 1} of ${assignmentsTotalPages}` : '—'}
                      </span>
                      <Button variant="outline" size="sm" onClick={() => handleAssignmentPageChange('next')} disabled={assignmentPageIndex >= assignmentsTotalPages - 1 || loadingAssignments} className="h-8 px-3 text-xs rounded-lg font-semibold hover:text-[#9333ea] hover:border-[#9333ea]/50">
                        {loadingAssignments ? '…' : 'Next →'}
                      </Button>
                    </div>
                  </div>
                </div>

              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default AssignInterviewTab
