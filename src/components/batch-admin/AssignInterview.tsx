'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { apiFetch, getCurrentUser } from '@/lib/api'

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
  type: string;
  role: string;
  createdAt: any;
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
    }
  }

  return {
    label: 'Assigned',
    className: 'text-amber-600',
    badgeClassName: 'ml-auto text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-full',
  }
}

const AssignInterviewTab = () => {
  const ITEMS_PER_PAGE = 10
  
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [selectedInterview, setSelectedInterview] = useState<string>('')
  const [selectedUsers, setSelectedUsers] = useState<Record<string, boolean>>({})
  const [assignments, setAssignments] = useState<Assignment[]>([])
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
    let filteredUsers = normalizedUsers.filter((user: User) => user.role === 'student')

    return filteredUsers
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
    if (loggedInUser.role !== 'batch_admin') {
      return interviewsData
    }

    const currentUserId = String(loggedInUser.id)

    return interviewsData.filter((interview: Interview) => {
      const creatorId =
        interview?.createdBy && typeof interview.createdBy === 'object'
          ? interview.createdBy.id
          : interview?.createdBy

      // Batch-admin API responses are already scoped server-side.
      // If creator metadata is omitted from a trimmed payload, keep the item visible.
      if (creatorId == null) {
        return true
      }

      return String(creatorId) === currentUserId
    })
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const currentUserData = await getCurrentUser()
        if (!currentUserData?.id) {
          throw new Error('Current user not found')
        }

        // Fetch interviews first, then users
        const interviewsRes = await apiFetch('/admin/interviews/')
        if (!interviewsRes.ok) {
          throw new Error('Failed to fetch interviews')
        }

          const usersRes = await apiFetch('/admin/users-for-assignment/?page=1&page_size=10')
        if (!usersRes.ok) {
          throw new Error('Failed to fetch users')
        }

        const interviewsJson = await interviewsRes.json()
        const usersJson = await usersRes.json()

        const interviewsData = Array.isArray(interviewsJson) ? interviewsJson : interviewsJson.interviews || []
        const usersData = Array.isArray(usersJson) ? usersJson : usersJson.users || []
        // Build unique list of batches with names from the users payload
        const batchMap = new Map<string, string>()
        usersData.forEach((u: any) => {
          if (u.batchId) {
            const name = u.batch_name ?? (u.batch ? String(u.batch) : String(u.batchId))
            batchMap.set(String(u.batchId), name)
          }
        })
        const batches = Array.from(batchMap.entries()).map(([id, name]) => ({ id, name }))
        setAvailableBatches(batches)
        const usersPaginationData = usersJson.total_users || 0
        const usersTotalPagesData = usersJson.total_pages || 0

        setCurrentUser(currentUserData)

        setInterviews(normalizeVisibleInterviews(interviewsData, currentUserData))
        setUsers(normalizeAssignableUsers(usersData, currentUserData))
        setTotalUsers(usersPaginationData)
        setUsersTotalPages(usersTotalPagesData)
      } catch (error) {
        console.error('Error fetching data:', error)
        toast.error('Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  useEffect(() => {
    const fetchAssignments = async () => {
      if (selectedInterview) {
        try {
          setLoadingAssignments(true)
            const res = await apiFetch(`/admin/assignments/?interviewId=${selectedInterview}&page=${assignmentPageIndex + 1}&page_size=10`)
          if (!res.ok) throw new Error('Failed to fetch assignments')
          const json = await res.json()
          const assignmentsData: Assignment[] = (json.assignments || []).map(normalizeAssignmentRecord)
          const totalAssignmentsData = json.total_assignments || 0
          const assignmentsTotalPagesData = json.total_pages || 0
          
          // Attach user info from users list
          const assignmentsWithUsers = assignmentsData.map(a => ({
            ...a,
            user: users.find(u => String(u.id) === String(a.userId)) || undefined
          }))
          setAssignments(assignmentsWithUsers)
          setTotalAssignments(totalAssignmentsData)
          setAssignmentsTotalPages(assignmentsTotalPagesData)

          // Pre-select users who are already assigned (only for first page)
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
        setAssignments([])
        setSelectedUsers({})
        setTotalAssignments(0)
        setAssignmentsTotalPages(0)
      }
    }

    fetchAssignments()
  }, [selectedInterview, assignmentPageIndex, users])

  const handleUserSelection = (userId: string, checked: boolean) => {
    // Prevent changing selection for users who have completed assignments
    const assignment = assignments.find(a => String(a.userId) === String(userId))
    if (assignment && assignment.status === 'completed') {
      return
    }

    setSelectedUsers(prev => ({
      ...prev,
      [userId]: checked
    }))
  }
  // filteredUsers must be defined outside JSX
  const filteredUsers: User[] =
    batchFilter === 'all'
      ? users
      : users.filter((user: User) => user.batchId === batchFilter)

  const handleSelectAll = (checked: boolean) => {
    const updated: Record<string, boolean> = {}

    filteredUsers.forEach((user: User) => {
      const assignment = assignments.find(a => String(a.userId) === String(user.id))
      if (assignment?.status !== 'completed') {
        updated[user.id] = checked
      }
    })

    setSelectedUsers(prev => ({
      ...prev,
      ...updated
    }))
  }
  const handleSaveAssignments = async () => {
    if (!selectedInterview) {
      toast.error('Please select an interview first')
      return
    }

    setSaving(true)
    try {
      // Get currently assigned users
      const currentlyAssigned = assignments.map(a => a.userId).filter(Boolean) as string[]
      const selectedUserIds = Object.keys(selectedUsers).filter(id => selectedUsers[id])

      // Find users to add and remove. Do not remove users whose assignment is completed.
      const usersToAdd = selectedUserIds.filter(id => !currentlyAssigned.includes(id))
      const usersToRemove = currentlyAssigned.filter(id => {
        const assignment = assignments.find(a => String(a.userId) === String(id))
        // Skip removing completed assignments
        if (assignment?.status === 'completed') return false
        return !selectedUserIds.includes(id)
      })

      // Remove assignments (call DELETE for each assignment)
      const removePromises = usersToRemove.map(async (userId) => {
        const assignment = assignments.find(a => a.userId === userId)
        if (!assignment) return
        await apiFetch('/admin/assignments/', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ assignmentId: assignment.id })
        })
      })

      // Add assignments
      const addPromises = usersToAdd.map(userId =>
        apiFetch('/admin/assignments/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ interviewId: selectedInterview, userId })
        })
      )

      await Promise.all([...removePromises, ...addPromises])

      toast.success('Assignments updated successfully!')

      // Refresh assignments with pagination
      setAssignmentPageIndex(0)
      const res = await apiFetch(`/admin/assignments/?interviewId=${selectedInterview}&page=1&page_size=10`)
      if (res.ok) {
        const json = await res.json()
        const updatedAssignments = (json.assignments || []).map((rawAssignment: Assignment) => {
          const a = normalizeAssignmentRecord(rawAssignment)
          return {
          ...a,
          user: users.find(u => String(u.id) === String(a.userId)) || null
        }})
        setAssignments(updatedAssignments)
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

  // Pagination utilities
  const getPaginatedItems = (items: any[], pageIndex: number) => {
    const start = pageIndex * ITEMS_PER_PAGE
    const end = start + ITEMS_PER_PAGE
    return items.slice(start, end)
  }

  const handleUserPageChange = async (direction: 'prev' | 'next') => {
    let newPage = userPageIndex
    if (direction === 'prev' && userPageIndex > 0) {
      newPage = userPageIndex - 1
    } else if (direction === 'next' && userPageIndex < usersTotalPages - 1) {
      newPage = userPageIndex + 1
    }
    
    if (newPage !== userPageIndex) {
      setUserPageIndex(newPage)
      setLoadingUsers(true)
      try {
          const res = await apiFetch(`/admin/users-for-assignment/?page=${newPage + 1}&page_size=10`)
        if (!res.ok) throw new Error('Failed to fetch users')
        const json = await res.json()
        const usersData = json.users || []
        setUsers(normalizeAssignableUsers(usersData, currentUser))
        setTotalUsers(json.total_users || 0)
        setUsersTotalPages(json.total_pages || 0)
      } catch (error) {
        console.error('Error fetching users:', error)
        toast.error('Failed to load users')
      } finally {
        setLoadingUsers(false)
      }
    }
  }

  const handleAssignmentPageChange = (direction: 'prev' | 'next') => {
    let newPage = assignmentPageIndex
    if (direction === 'prev' && assignmentPageIndex > 0) {
      newPage = assignmentPageIndex - 1
    } else if (direction === 'next' && assignmentPageIndex < assignmentsTotalPages - 1) {
      newPage = assignmentPageIndex + 1
    }
    
    if (newPage !== assignmentPageIndex) {
      setAssignmentPageIndex(newPage)
    }
  }

  // Reset pagination when interview changes
  useEffect(() => {
    setUserPageIndex(0)
    setAssignmentPageIndex(0)
  }, [selectedInterview])

  // Fetch initial users on mount
  useEffect(() => {
    const fetchInitialUsers = async () => {
      try {
        setLoadingUsers(true)
          const res = await apiFetch('/admin/users-for-assignment/?page=1&page_size=10')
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

    fetchInitialUsers()
  }, [currentUser])

  const stats = getAssignmentStats()

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading assignments...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Assign Interview to Users</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Interview Selection */}
          <div className="space-y-2">
            <Label htmlFor="interview-select">Select Interview</Label>
            <Select value={selectedInterview} onValueChange={setSelectedInterview}>
              <SelectTrigger
                id="interview-select"
                className="w-full h-auto min-h-12 rounded-xl border-slate-200 bg-white px-4 py-3 text-left shadow-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <SelectValue placeholder="Choose an interview to assign" />
              </SelectTrigger>
              <SelectContent className="max-h-80 w-[var(--radix-select-trigger-width)] rounded-xl border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                {interviews.length === 0 ? (
                  <div className="px-3 py-4 text-sm text-muted-foreground">
                    No interviews available to assign.
                  </div>
                ) : (
                  interviews.map(interview => (
                    <SelectItem key={interview.id} value={interview.id} className="items-start rounded-lg px-3 py-3">
                      <span className="flex flex-col items-start gap-1">
                        <span className="font-medium text-foreground">{interview.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {interview.role} • {interview.type}
                        </span>
                      </span>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Scroll the interview list if you have many assignments available.
            </p>
          </div>

          {selectedInterview && (
            <>
              {/* Assignment Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
                  <p className="text-sm text-muted-foreground">Total Assigned</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-amber-600">{stats.assigned}</p>
                  <p className="text-sm text-muted-foreground">Assigned</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-cyan-600">{stats.inProgress}</p>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">{stats.averageScore || 0}%</p>
                  <p className="text-sm text-muted-foreground">Avg Score</p>
                </div>
              </div>

              {/* User Selection */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Select Users to Assign</h3>
                                  <div className="flex items-center gap-3">
                                    <Label>Batch:</Label>
                                    <Select value={batchFilter} onValueChange={setBatchFilter}>
                                      <SelectTrigger
                                        className="w-[180px] h-auto min-h-10 rounded-xl border-slate-200 bg-white px-3 py-2 text-left shadow-sm dark:border-slate-700 dark:bg-slate-900"
                                      >
                                        <SelectValue placeholder="Filter batch" />
                                      </SelectTrigger>
                                      <SelectContent className="max-h-60 w-[var(--radix-select-trigger-width)] rounded-xl border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                                        <SelectItem value="all" className="items-start rounded-lg px-3 py-3">All</SelectItem>
                                        {availableBatches.map((batch) => (
                                          <SelectItem key={batch.id} value={batch.id} className="items-start rounded-lg px-3 py-3">
                                            <span className="flex items-center gap-2 text-foreground">
                                              <span className="font-medium">{batch.name}</span>
                                            </span>
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                  <p className="text-sm text-muted-foreground">
                    {totalUsers > 0 ? `${userPageIndex * ITEMS_PER_PAGE + 1}-${Math.min((userPageIndex + 1) * ITEMS_PER_PAGE, totalUsers)} of ${totalUsers}` : 'No users'}
                  </p>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="space-y-3 min-h-[300px]">
                    {users.length === 0 ? (
                      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                        {loadingUsers ? 'Loading users...' : 'No users available'}
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center space-x-3 border-b pb-2 mb-2">
                          <Checkbox
                            id="select-all"
                            onCheckedChange={(checked: boolean) => handleSelectAll(checked)}
                          />
                          <Label htmlFor="select-all" className="cursor-pointer font-medium">
                            Select All
                          </Label>
                        </div>

                        {filteredUsers.map((user: User) => {
                          const assignment = assignments.find(a => String(a.userId) === String(user.id))
                          const isCompleted = assignment?.status === 'completed'
                          const isChecked = !!selectedUsers[user.id] || !!assignment

                          return (
                            <div key={user.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded">
                              <Checkbox
                                id={`user-${user.id}`}
                                checked={isChecked}
                                disabled={isCompleted}
                                onCheckedChange={(checked: boolean) => {
                                  // Ignore changes for completed assignments
                                  if (isCompleted) return
                                  handleUserSelection(user.id, checked)
                                }}
                              />
                              <Label
                                htmlFor={`user-${user.id}`}
                                className="flex items-center space-x-3 cursor-pointer flex-1"
                              >
                                {user.image ? (
                                  <img
                                    src={user.image}
                                    alt={user.name}
                                    className="w-8 h-8 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                    <span className="text-sm font-medium">
                                      {user.name.charAt(0).toUpperCase()}
                                    </span>
                                  </div>
                                )}
                                <div>
                                  <p className="font-medium">{user.name}</p>
                                  <p className="text-sm text-muted-foreground">{user.email}</p>
                                </div>
                                {(() => {
                                  if (!assignment) return null
                                  const statusMeta = getAssignmentStatusMeta(assignment)
                                  return (
                                    <span className={statusMeta.badgeClassName}>
                                      {statusMeta.label}
                                    </span>
                                  )
                                })()}
                              </Label>
                            </div>
                          )
                        })}
                      </>
                    )}
                  </div>
                  {/* User Pagination Controls */}
                  {usersTotalPages > 1 && (
                    <div className="flex items-center justify-between mt-4 pt-4 border-t">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUserPageChange('prev')}
                        disabled={userPageIndex === 0 || loadingUsers}
                      >
                        {loadingUsers ? 'Loading...' : 'Previous'}
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        Page {userPageIndex + 1} of {usersTotalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUserPageChange('next')}
                        disabled={userPageIndex >= usersTotalPages - 1 || loadingUsers}
                      >
                        {loadingUsers ? 'Loading...' : 'Next'}
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end">
                <Button
                  onClick={handleSaveAssignments}
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {saving ? 'Saving...' : 'Save Assignments'}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Assigned Users List */}
      {assignments.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Currently Assigned Users</CardTitle>
              <p className="text-sm text-muted-foreground font-normal">
                {totalAssignments > 0 ? `${assignmentPageIndex * ITEMS_PER_PAGE + 1}-${Math.min((assignmentPageIndex + 1) * ITEMS_PER_PAGE, totalAssignments)} of ${totalAssignments}` : 'No assignments'}
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {assignments.length === 0 && !loadingAssignments ? (
                <div className="flex items-center justify-center h-[200px] text-muted-foreground">
                  No assignments yet
                </div>
              ) : (
                assignments.map(assignment => {
                  const statusMeta = getAssignmentStatusMeta(assignment)
                  return (
                    <div key={assignment.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center space-x-3">
                        {assignment.user?.image ? (
                          <img
                            src={assignment.user.image}
                            alt={assignment.user.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                            <span className="text-sm font-medium">
                              {assignment.user?.name?.charAt(0).toUpperCase() || '?'}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="font-medium">{assignment.user?.name || 'Unknown User'}</p>
                          <p className="text-sm text-muted-foreground">{assignment.user?.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">
                          Assigned: {assignment.assignedAt ? new Date(assignment.assignedAt).toLocaleDateString() : 'N/A'}
                        </p>
                        <p className={`text-sm font-medium ${statusMeta.className}`}>
                          {statusMeta.label}
                        </p>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
            {/* Assignment Pagination Controls */}
            {assignmentsTotalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAssignmentPageChange('prev')}
                  disabled={assignmentPageIndex === 0 || loadingAssignments}
                >
                  {loadingAssignments ? 'Loading...' : 'Previous'}
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {assignmentPageIndex + 1} of {assignmentsTotalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAssignmentPageChange('next')}
                  disabled={assignmentPageIndex >= assignmentsTotalPages - 1 || loadingAssignments}
                >
                  {loadingAssignments ? 'Loading...' : 'Next'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default AssignInterviewTab
