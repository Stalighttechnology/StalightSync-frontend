'use client'

import React, { useEffect, useState, useMemo, useRef } from 'react'
import { useDebounce } from '@/hooks/use-debounce'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { apiFetch, getCurrentUser } from '@/lib/api'
import { Search, Loader2, Users, Briefcase, Calendar, CheckCircle2, ChevronDown } from 'lucide-react'

// --- Interfaces ---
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
  // --- State ---
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)

  const [selectedInterview, setSelectedInterview] = useState<string>('')
  const [selectedUsers, setSelectedUsers] = useState<Record<string, boolean>>({})
  const [rawAssignments, setRawAssignments] = useState<Assignment[]>([])
  const assignments = useMemo(() => {
    return rawAssignments.map(a => ({
      ...a,
      user: users.find(u => String(u.id) === String(a.userId)) || undefined
    }))
  }, [rawAssignments, users])
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearchQuery = useDebounce(searchQuery, 400)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [isInterviewDropdownOpen, setIsInterviewDropdownOpen] = useState(false)
  const [interviewSearchQuery, setInterviewSearchQuery] = useState('')
  const debouncedInterviewSearchQuery = useDebounce(interviewSearchQuery, 400)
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
    iv.name.toLowerCase().includes(debouncedInterviewSearchQuery.toLowerCase())
  )

  // --- Initial Data Fetch ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const currentUserData = await getCurrentUser()
        if (!currentUserData?.id) throw new Error('Current user not found')

        const [interviewsRes, usersRes] = await Promise.all([
          apiFetch('/admin/interviews/'),
          apiFetch('/admin/users/')
        ])

        if (!interviewsRes.ok || !usersRes.ok) throw new Error('Failed to fetch admin data')

        const interviewsJson = await interviewsRes.json()
        const usersJson = await usersRes.json()

        const interviewsData = Array.isArray(interviewsJson) ? interviewsJson : interviewsJson.interviews || []
        const usersData = Array.isArray(usersJson) ? usersJson : usersJson.users || []

        setCurrentUser(currentUserData)

        let filteredInterviews = interviewsData
        let filteredUsers = usersData.filter((user: User) => user.role === 'student')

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

  // --- Fetch Assignments on Interview Change ---
  useEffect(() => {
    const fetchAssignments = async () => {
      if (!selectedInterview) {
        setRawAssignments([])
        setSelectedUsers({})
        return
      }

      try {
        const res = await apiFetch(`/admin/assignments/?interviewId=${selectedInterview}`)
        if (!res.ok) throw new Error('Failed to fetch assignments')

        const json = await res.json()
        const assignmentsData: Assignment[] = json.assignments || []

        setRawAssignments(assignmentsData)

        // Pre-select assigned users
        const assignedUserIds = assignmentsData.map(a => a.userId)
        const newSelectedUsers: Record<string, boolean> = {}
        users.forEach(user => {
          newSelectedUsers[user.id] = assignedUserIds.includes(user.id)
        })
        setSelectedUsers(newSelectedUsers)
      } catch (error) {
        console.error('Error fetching assignments:', error)
        toast.error('Failed to fetch current assignments')
      }
    }

    fetchAssignments()
  }, [selectedInterview])

  // --- Filtered Users based on Search ---
  const filteredUsers = useMemo(() => {
    if (!debouncedSearchQuery.trim()) return users;
    const query = debouncedSearchQuery.toLowerCase();
    return users.filter(
      user =>
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)
    );
  }, [users, debouncedSearchQuery]);

  // --- Handlers ---
  const handleUserSelection = (userId: string, checked: boolean) => {
    setSelectedUsers(prev => ({ ...prev, [userId]: checked }))
  }

  const handleSelectAllFiltered = (checked: boolean) => {
    const updatedSelections = { ...selectedUsers };
    filteredUsers.forEach(user => {
      updatedSelections[user.id] = checked;
    });
    setSelectedUsers(updatedSelections);
  }

  const handleSaveAssignments = async () => {
    if (!selectedInterview) {
      toast.error('Please select an interview first')
      return
    }

    setSaving(true)
    try {
      const currentlyAssigned = assignments.map(a => a.userId)
      const selectedUserIds = Object.keys(selectedUsers).filter(id => selectedUsers[id])

      const usersToAdd = selectedUserIds.filter(id => !currentlyAssigned.includes(id))
      const usersToRemove = currentlyAssigned.filter(id => !selectedUserIds.includes(id))

      const removePromises = usersToRemove.map(async (userId) => {
        const assignment = assignments.find(a => a.userId === userId)
        if (!assignment) return
        await apiFetch('/admin/assignments/', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ assignmentId: assignment.id })
        })
      })

      const addPromises = usersToAdd.map(userId =>
        apiFetch('/admin/assignments/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ interviewId: selectedInterview, userId })
        })
      )

      await Promise.all([...removePromises, ...addPromises])
      toast.success('Assignments updated successfully!')

      // Refresh to get updated assignment IDs/dates
      const res = await apiFetch(`/admin/assignments/?interviewId=${selectedInterview}`)
      const json = await res.json()
      const updatedAssignments = json.assignments || []
      setRawAssignments(updatedAssignments)
    } catch (error) {
      console.error('Error saving assignments:', error)
      toast.error('Failed to save assignments')
    } finally {
      setSaving(false)
    }
  }

  // --- Derived Stats ---
  const stats = useMemo(() => {
    const completed = assignments.filter(a => a.completed).length
    const total = assignments.length
    const avg = assignments.filter(a => a.completed && a.score).reduce((sum, a) => sum + (a.score || 0), 0) / (completed || 1)
    return { completed, total, averageScore: Math.round(avg) }
  }, [assignments])

  // --- Render Loading ---
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm font-medium animate-pulse">Loading dashboard...</p>
      </div>
    )
  }

  // --- Main Render ---
  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">

      {/* --- Main Configuration Card --- */}
      <Card className="shadow-sm border-slate-200 dark:border-slate-800">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Briefcase className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Interview Assignments</CardTitle>
              <CardDescription>Select an interview and allocate students.</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6 min-h-[450px]">

          {/* Interview Dropdown */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Select Interview Module</Label>
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsInterviewDropdownOpen(!isInterviewDropdownOpen)}
                className="flex items-center justify-between w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 text-sm font-medium text-slate-700 dark:text-slate-300 shadow-xs hover:border-primary/45 focus:outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary transition-all text-left"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
                    <Briefcase className="w-3.5 h-3.5" />
                  </div>
                  <span className={selectedInterviewObj ? "font-semibold text-slate-800 dark:text-slate-100 truncate" : "text-slate-400 dark:text-slate-500 truncate"}>
                    {selectedInterviewObj ? selectedInterviewObj.name : "Choose an interview to assign…"}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              </button>

              {isInterviewDropdownOpen && (
                <div className="absolute z-50 w-full mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[300px]">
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
                        return (
                          <button
                            key={interview.id}
                            type="button"
                            onClick={() => {
                              setSelectedInterview(interview.id)
                              setIsInterviewDropdownOpen(false)
                              setInterviewSearchQuery('')
                            }}
                            className={`flex flex-col w-full text-left px-3 py-2.5 text-sm rounded-xl my-0.5 transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-primary/5 dark:bg-primary/10 text-primary font-bold"
                                : "text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className="font-semibold truncate mr-2">{interview.name}</span>
                              {isSelected && <CheckCircle2 className="w-4 h-4 text-primary shrink-0 ml-1" />}
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                              <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-semibold">{interview.type}</span>
                              {interview.role && <span>• {interview.role}</span>}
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
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">

              {/* Stats Overview */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Assigned', value: stats.total, icon: Users, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/50' },
                  { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50' },
                  { label: 'Avg Score', value: `${stats.averageScore}%`, icon: Briefcase, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-950/50' },
                ].map((stat, i) => (
                  <div key={i} className={`rounded-xl border border-slate-100 dark:border-slate-800 p-4 flex items-center gap-4 ${stat.bg}`}>
                    <div className={`p-2 rounded-lg bg-white dark:bg-slate-900 shadow-sm ${stat.color}`}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Student Selection Area */}
              <div className="space-y-4 border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50/30 dark:bg-slate-900/30">

                {/* Search & Bulk Select Header */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-4">
                  <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      placeholder="Search students by name or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 bg-white dark:bg-slate-950"
                    />
                  </div>
                </div>

                {/* Users Table */}
                <div className="max-h-[400px] overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-950">
                  <table className="w-full text-sm text-left">
                    <thead className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                      <tr>
                        <th className="px-4 py-3 w-12 text-center">
                          <Checkbox
                            id="select-all"
                            checked={filteredUsers.length > 0 && filteredUsers.every(u => selectedUsers[u.id])}
                            onCheckedChange={(checked: boolean) => handleSelectAllFiltered(checked)}
                            className="w-4 h-4 cursor-pointer"
                          />
                        </th>
                        <th className="px-4 py-3 tracking-wider">Student Name</th>
                        <th className="px-4 py-3 tracking-wider">Email</th>
                        <th className="px-4 py-3 tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="text-center py-10 text-sm text-slate-500">
                            No students found matching your criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map(user => {
                          const isSelected = !!selectedUsers[user.id];
                          const isAssigned = assignments.some(a => a.userId === user.id);
                          const isCompleted = assignments.find(a => a.userId === user.id)?.completed;

                          return (
                            <tr
                              key={user.id}
                              onClick={() => handleUserSelection(user.id, !isSelected)}
                              className={`cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/50 ${isSelected ? 'bg-primary/5 dark:bg-primary/10' : ''}`}
                            >
                              <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                                <Checkbox
                                  id={`user-${user.id}`}
                                  checked={isSelected}
                                  onCheckedChange={(checked: boolean) => handleUserSelection(user.id, checked)}
                                  className="w-4 h-4 cursor-pointer"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  {user.image ? (
                                    <img src={user.image} alt={user.name} className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
                                  ) : (
                                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center font-bold text-xs border border-slate-200 dark:border-slate-700">
                                      {user.name.charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                  <span className="font-semibold text-slate-900 dark:text-slate-100">{user.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                                {user.email}
                              </td>
                              <td className="px-4 py-3">
                                {isCompleted ? (
                                  <span className="text-[11px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-2.5 py-1 rounded-md flex items-center w-fit gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Completed
                                  </span>
                                ) : isAssigned ? (
                                  <span className="text-[11px] font-semibold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-2.5 py-1 rounded-md w-fit">
                                    Assigned
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                                    --
                                  </span>
                                )}
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end pt-2">
                <button
                  onClick={handleSaveAssignments}
                  disabled={saving || !selectedInterview}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium text-sm text-white bg-primary hover:bg-primary/90 transition-all disabled:opacity-50 shadow-sm"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving ? 'Saving Changes...' : 'Save Assignments'}
                </button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default AssignInterviewTab