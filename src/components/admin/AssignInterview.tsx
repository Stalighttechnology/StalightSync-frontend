'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
}

interface Interview {
  id: string;
  name: string;
  type: string;
  role: string;
  createdAt: any;
  createdBy: string;
}

interface Assignment {
  id: string;
  interviewId: string;
  userId: string;
  assignedAt: Date;
  completed: boolean;
  score?: number;
  user?: User;
}

const AssignInterviewTab = () => {
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [selectedInterview, setSelectedInterview] = useState<string>('')
  const [selectedUsers, setSelectedUsers] = useState<Record<string, boolean>>({})
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const currentUserData = await getCurrentUser()
        if (!currentUserData?.id) {
          throw new Error('Current user not found')
        }

        const [interviewsRes, usersRes] = await Promise.all([
          apiFetch('/admin/interviews/'),
          apiFetch('/admin/users/')
        ])

        if (!interviewsRes.ok || !usersRes.ok) {
          throw new Error('Failed to fetch admin data')
        }

        const interviewsJson = await interviewsRes.json()
        const usersJson = await usersRes.json()

        const interviewsData = Array.isArray(interviewsJson) ? interviewsJson : interviewsJson.interviews || []
        const usersData = Array.isArray(usersJson) ? usersJson : usersJson.users || []

        setCurrentUser(currentUserData)

        // Filter interviews based on current user's role
        let filteredInterviews = interviewsData
        
        // Filter users based on current user's role
        let filteredUsers = usersData.filter((user: User) => user.role === 'student')

        // If current user is batch_admin, only show students from their batch
        if (currentUserData.role === 'batch_admin' && currentUserData.batchId) {
          filteredUsers = filteredUsers.filter((user: User) => user.batchId === currentUserData.batchId)
        }

        setInterviews(filteredInterviews)
        setUsers(filteredUsers)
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
          const res = await apiFetch(`/admin/assignments/?interviewId=${selectedInterview}`)
          if (!res.ok) throw new Error('Failed to fetch assignments')
          const json = await res.json()
          const assignmentsData: Assignment[] = json.assignments || []
          // Attach user info from users list
          const assignmentsWithUsers = assignmentsData.map(a => ({
            ...a,
            user: users.find(u => String(u.id) === String(a.userId)) || undefined
          }))
          setAssignments(assignmentsWithUsers)

          // Pre-select users who are already assigned
          const assignedUserIds = assignmentsData.map(a => a.userId)
          const newSelectedUsers: Record<string, boolean> = {}
          users.forEach(user => {
            newSelectedUsers[user.id] = assignedUserIds.includes(user.id)
          })
          setSelectedUsers(newSelectedUsers)
        } catch (error) {
          console.error('Error fetching assignments:', error)
        }
      } else {
        setAssignments([])
        setSelectedUsers({})
      }
    }

    fetchAssignments()
  }, [selectedInterview, users])

  const handleUserSelection = (userId: string, checked: boolean) => {
    setSelectedUsers(prev => ({
      ...prev,
      [userId]: checked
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
      const currentlyAssigned = assignments.map(a => a.userId)
      const selectedUserIds = Object.keys(selectedUsers).filter(id => selectedUsers[id])

      // Find users to add and remove
      const usersToAdd = selectedUserIds.filter(id => !currentlyAssigned.includes(id))
      const usersToRemove = currentlyAssigned.filter(id => !selectedUserIds.includes(id))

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

      // Refresh assignments
      const res = await apiFetch(`/admin/assignments/?interviewId=${selectedInterview}`)
      const json = await res.json()
      const updatedAssignments = (json.assignments || []).map((a: Assignment) => ({
        ...a,
        user: users.find(u => u.id === a.userId) || null
      }))
      setAssignments(updatedAssignments)
    } catch (error) {
      console.error('Error saving assignments:', error)
      toast.error('Failed to save assignments')
    } finally {
      setSaving(false)
    }
  }

  const getAssignmentStats = () => {
    const completed = assignments.filter(a => a.completed).length
    const total = assignments.length
    const averageScore = assignments
      .filter(a => a.completed && a.score)
      .reduce((sum, a) => sum + (a.score || 0), 0) /
      (assignments.filter(a => a.completed && a.score).length || 1)

    return { completed, total, averageScore: Math.round(averageScore) }
  }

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
      <Card className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/80">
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
        <CardContent className="space-y-6 p-6">
          {/* Interview Selection */}
          <div className="space-y-2">
            <Label htmlFor="interview-select" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Select Interview</Label>
            <Select value={selectedInterview} onValueChange={setSelectedInterview}>
              <SelectTrigger
                id="interview-select"
                className="w-full h-auto min-h-12 rounded-xl border-slate-200 bg-white px-4 py-3 text-left shadow-sm dark:border-slate-700 dark:bg-slate-900 focus:border-[#9333ea]"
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
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Scroll the interview list if you have many assignments available.
            </p>
          </div>

          {selectedInterview && (
            <>
              {/* Assignment Stats */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Total Assigned', value: stats.total, color: '#3b82f6', bg: 'rgba(59,130,246,0.10)' },
                  { label: 'Completed', value: stats.completed, color: '#22c55e', bg: 'rgba(34,197,94,0.10)' },
                  { label: 'Avg Score', value: stats.averageScore || 0, color: '#9333ea', bg: 'rgba(147,51,234,0.10)' },
                ].map(({ label, value, color, bg }) => (
                  <div key={label} className="rounded-xl border border-slate-100 dark:border-slate-700 p-4 text-center"
                    style={{ backgroundColor: bg }}>
                    <p className="text-2xl font-black" style={{ color }}>{value}</p>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* User Selection */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Select Users to Assign</h3>
                <div className="max-h-96 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl p-3 space-y-2">
                  {users.map(user => (
                    <div key={user.id} className="flex items-center space-x-3 p-2.5
                      hover:bg-[#9333ea]/5 dark:hover:bg-[#9333ea]/10 rounded-xl transition-colors cursor-pointer">
                      <Checkbox
                        id={`user-${user.id}`}
                        checked={!!selectedUsers[user.id]}
                        onCheckedChange={(checked: boolean) => handleUserSelection(user.id, checked)}
                        className="border-[#9333ea] data-[state=checked]:bg-[#9333ea] data-[state=checked]:border-[#9333ea]"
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
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#9333ea] to-[#7e22ce] flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-bold text-white">
                              {user.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">{user.name}</p>
                          <p className="text-xs text-slate-400 dark:text-slate-500">{user.email}</p>
                        </div>
                        {assignments.find(a => a.userId === user.id)?.completed && (
                          <span className="ml-auto text-[10px] font-bold bg-emerald-50 text-emerald-700
                            dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                            Completed
                          </span>
                        )}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end">
                <button
                  onClick={handleSaveAssignments}
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm text-white
                    transition-all duration-200 disabled:opacity-60 hover:-translate-y-0.5 hover:shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #9333ea, #7e22ce)', boxShadow: '0 2px 12px rgba(147,51,234,0.3)' }}
                >
                  {saving ? 'Saving…' : 'Save Assignments'}
                </button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Assigned Users List */}
      {assignments.length > 0 && (
        <Card className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/80">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold text-slate-800 dark:text-white">Currently Assigned Users</CardTitle>
              <span className="text-[10px] font-extrabold tracking-widest px-3 py-1.5
                bg-[#9333ea]/10 dark:bg-[#9333ea]/20 text-[#9333ea] rounded-full border border-[#9333ea]/20">
                {assignments.length} Assigned
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-2">
              {assignments.map(assignment => (
                <div key={assignment.id}
                  className="flex items-center justify-between p-3.5
                    border border-slate-100 dark:border-slate-700 rounded-xl
                    hover:border-[#9333ea]/30 transition-all duration-200 bg-white dark:bg-slate-800">
                  <div className="flex items-center space-x-3">
                    {assignment.user?.image ? (
                      <img
                        src={assignment.user.image}
                        alt={assignment.user.name}
                        className="w-10 h-10 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9333ea] to-[#7e22ce] flex items-center justify-center">
                        <span className="text-sm font-bold text-white">
                          {assignment.user?.name?.charAt(0).toUpperCase() || '?'}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-sm text-slate-800 dark:text-slate-100">
                        {assignment.user?.name || 'Unknown User'}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{assignment.user?.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">
                      {new Date(assignment.assignedAt).toLocaleDateString()}
                    </p>
                    {assignment.completed ? (
                      <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700
                        dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                        Completed {assignment.score ? `· ${assignment.score}pts` : ''}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold bg-amber-50 text-amber-700
                        dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded-full">
                        In Progress
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default AssignInterviewTab
