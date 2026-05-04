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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
                  <p className="text-sm text-muted-foreground">Total Assigned</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">{stats.averageScore || 0}</p>
                  <p className="text-sm text-muted-foreground">Avg Score</p>
                </div>
              </div>

              {/* User Selection */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Select Users to Assign</h3>
                <div className="max-h-96 overflow-y-auto border rounded-lg p-4">
                  <div className="space-y-3">
                    {users.map(user => (
                      <div key={user.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded">
                        <Checkbox
                          id={`user-${user.id}`}
                          checked={!!selectedUsers[user.id]}
                          onCheckedChange={(checked: boolean) => handleUserSelection(user.id, checked)}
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
                          {assignments.find(a => a.userId === user.id)?.completed && (
                            <span className="ml-auto text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                              Completed
                            </span>
                          )}
                        </Label>
                      </div>
                    ))}
                  </div>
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
            <CardTitle>Currently Assigned Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {assignments.map(assignment => (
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
                      Assigned: {new Date(assignment.assignedAt).toLocaleDateString()}
                    </p>
                    {assignment.completed ? (
                      <p className="text-sm font-medium text-green-600">
                        Completed {assignment.score ? `(Score: ${assignment.score})` : ''}
                      </p>
                    ) : (
                      <p className="text-sm text-yellow-600">In Progress</p>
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
