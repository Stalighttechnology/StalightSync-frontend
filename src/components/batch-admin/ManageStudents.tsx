"use client";

import React, { useState, useEffect, useRef } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useDebounce } from '@/hooks/use-debounce'
import { Search, UserPlus, Mail, Calendar, Loader2, Eye, Trash2, Briefcase, GraduationCap, Award, User } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import ConfirmationDialog from '@/components/ui/confirmation-dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Student {
  id: string
  name: string | null
  first_name?: string
  last_name?: string
  username?: string
  email: string
  createdAt: Date
  created_at?: string
  lastActive?: Date
  interviewCount: number
  averageScore?: number
  image?: string | null
  summary?: string
  work_experience?: any[]
  projects?: any[]
  skills?: string[]
  education?: any[]
  certifications?: any[]
  batch?: {
    id: string
    name: string
  } | string | number | null
  batch_name?: string | null
}

interface ManagedBatch {
  id: string
  name: string
  year?: number | null
  department?: string | null
}

const ManageStudentsTab = () => {
  const [students, setStudents] = useState<Student[]>([])
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedSearchTerm = useDebounce(searchTerm, 400)
  const [loading, setLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isAssignExistingModalOpen, setIsAssignExistingModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [viewLoading, setViewLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [managedBatches, setManagedBatches] = useState<ManagedBatch[]>([])
  const [selectedBatchId, setSelectedBatchId] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('batch_id') || '';
    }
    return '';
  })
  const pageSize = 10
  const [newStudent, setNewStudent] = useState({
    firstName: '',
    lastName: '',
    email: '',
    batchId: '',
  })
  const [existingStudentAssignment, setExistingStudentAssignment] = useState({
    email: '',
    batchId: '',
  })
  const [viewDialog, setViewDialog] = useState<{
    isOpen: boolean
    student: Student | null
  }>({
    isOpen: false,
    student: null,
  })
  const lastFetchedRef = useRef<{ page: number; batchId: string; search: string } | null>(null)

  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean
    studentId: string | null
    studentName: string
  }>({
    isOpen: false,
    studentId: null,
    studentName: '',
  })

  const [errorDialog, setErrorDialog] = useState<{
    isOpen: boolean
    title: string
    message: string
  }>({
    isOpen: false,
    title: '',
    message: '',
  })

  const normalizeStudentRecord = (student: Student): Student => {
    const normalizedBatch =
      student.batch && typeof student.batch === 'object'
        ? {
            id: String(student.batch.id),
            name: student.batch.name,
          }
        : student.batch != null
        ? {
            id: String(student.batch),
            name: student.batch_name || 'Assigned Batch',
          }
        : undefined

    return {
      ...student,
      createdAt: student.createdAt ?? (student.created_at as unknown as Date),
      batch: normalizedBatch,
    }
  }

  // Sync selectedBatchId with URL param changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const bId = params.get('batch_id');
      if (bId) {
        setSelectedBatchId(bId);
      }
    }
  }, [window.location.search]);

  // Reset to page 1 when debounced search term changes
  useEffect(() => {
    setPage(1)
  }, [debouncedSearchTerm])

  useEffect(() => {
    if (!selectedBatchId && managedBatches.length > 0) {
      setSelectedBatchId(String(managedBatches[0].id))
      setNewStudent((prev) => ({
        ...prev,
        batchId: String(managedBatches[0].id),
      }))
      setExistingStudentAssignment((prev) => ({
        ...prev,
        batchId: String(managedBatches[0].id),
      }))
    }
  }, [managedBatches, selectedBatchId])

  // Reset to page 1 when debounced search term or batch changes
  useEffect(() => {
    setPage(1)
  }, [debouncedSearchTerm, selectedBatchId])

  useEffect(() => {
    fetchStudents(page, selectedBatchId)
  }, [page, selectedBatchId, debouncedSearchTerm])

  const fetchStudents = async (pageNumber: number = 1, batchIdOverride?: string) => {
    try {
      const effectiveBatchId = batchIdOverride || selectedBatchId
      const search = debouncedSearchTerm.trim()

      if (
        lastFetchedRef.current &&
        lastFetchedRef.current.page === pageNumber &&
        lastFetchedRef.current.batchId === effectiveBatchId &&
        lastFetchedRef.current.search === search
      ) {
        return
      }

      lastFetchedRef.current = { page: pageNumber, batchId: effectiveBatchId, search }
      setLoading(true)

      const params = new URLSearchParams()
      if (search) params.set('search', search)
      params.set('page', String(pageNumber))
      params.set('page_size', String(pageSize))
      if (effectiveBatchId) params.set('batch_id', effectiveBatchId)

      const response = await apiFetch(`/batch-admin/students/?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setStudents((data.students || []).map(normalizeStudentRecord))
        setPage(data.page || pageNumber)
        setTotalPages(data.total_pages || 1)
        setTotalCount(data.total_count || 0)
        setManagedBatches(data.batches || [])
        if (data.selected_batch_id) {
          const normalizedBatchId = String(data.selected_batch_id)
          if (lastFetchedRef.current) {
            lastFetchedRef.current.batchId = normalizedBatchId
          }
          setSelectedBatchId((prev) => prev || normalizedBatchId)
          setNewStudent((prev) => ({
            ...prev,
            batchId: prev.batchId || normalizedBatchId,
          }))
          setExistingStudentAssignment((prev) => ({
            ...prev,
            batchId: prev.batchId || normalizedBatchId,
          }))
        }
      } else {
        toast.error('Failed to load students')
      }
    } catch (error) {
      console.error('Error fetching students:', error)
      toast.error('Failed to load students')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Fetch full profile from /admin/users/{id}/ so all sections (education,
   * skills, projects, etc.) are populated. Falls back to the list data if the
   * detailed endpoint fails.
   */
  const handleViewStudent = async (student: Student) => {
    // Open the dialog immediately with what we already have so it feels snappy
    setViewDialog({ isOpen: true, student })
    setViewLoading(true)

    try {
      const res = await apiFetch(`/admin/users/${student.id}/`)
      if (res.ok) {
        const fullProfile = await res.json()
        // Merge so we keep interviewCount / averageScore from the list if the
        // detailed endpoint doesn't return them
        setViewDialog({
          isOpen: true,
          student: {
            ...normalizeStudentRecord({
              ...student,
              ...fullProfile,
            } as Student),
            interviewCount: fullProfile.interviewCount ?? student.interviewCount,
            averageScore: fullProfile.averageScore ?? student.averageScore,
          },
        })
      }
      // If the request fails we just keep the already-set base data
    } catch (error) {
      console.error('Error fetching full student profile:', error)
    } finally {
      setViewLoading(false)
    }
  }

  const handleDeleteStudent = (studentId: string, studentName: string) => {
    setConfirmDialog({ isOpen: true, studentId, studentName })
  }

  const confirmDeleteStudent = async () => {
    if (!confirmDialog.studentId) return

    try {
      setDeleting(confirmDialog.studentId)
      const res = await apiFetch(`/admin/users/${confirmDialog.studentId}/`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}))
        throw new Error(errorBody.error || 'Failed to delete student')
      }

      toast.success('Student deleted successfully')
      setStudents((prev) => prev.filter((s) => s.id !== confirmDialog.studentId))
      setConfirmDialog({ isOpen: false, studentId: null, studentName: '' })
    } catch (error) {
      console.error('Error deleting student:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to delete student')
    } finally {
      setDeleting(null)
    }
  }

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newStudent.email) {
      toast.error('Email is required')
      return
    }

    if (!newStudent.batchId) {
      toast.error('Please select a batch')
      return
    }

    try {
      setSubmitting(true)
      const response = await apiFetch('/batch-admin/add-student/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent),
      })

      const payload = await response.json().catch(() => ({}))
      if (response.ok) {
        toast.success('Student added. Login credentials sent via email.')
        setIsAddModalOpen(false)
        setNewStudent({
          firstName: '',
          lastName: '',
          email: '',
          batchId: selectedBatchId,
        })
        fetchStudents(1, selectedBatchId) // Reset to page 1 after adding
      } else {
        const errMsg = (payload?.error || '').toString()
        if (errMsg.toLowerCase().includes('already')) {
          if (errMsg === 'Email already exists') {
            toast.error('Email already exists')
          } else if (payload?.batch_name) {
            toast.error(`Student is already assigned to ${payload.batch_name}. Please remove them first.`)
          } else {
            toast.error('Student is already assigned to another batch')
          }
          return
        }

        toast.error(payload.error || 'Failed to add student')
      }
    } catch (error) {
      console.error('Error adding student:', error)
      toast.error('An error occurred while adding student')
    } finally {
      setSubmitting(false)
    }
  }

  const handleAssignExistingStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!existingStudentAssignment.email) {
      toast.error('Email is required')
      return
    }

    if (!existingStudentAssignment.batchId) {
      toast.error('Please select a batch')
      return
    }

    // Prevent assigning if the student (by email) already exists and is assigned to a batch
    try {
      const lookupEmail = existingStudentAssignment.email.toLowerCase()
      const found = students.find(s => (s.email || '').toLowerCase() === lookupEmail)
      if (found) {
        const hasBatch = !!(found.batch || found.batch_name)
        if (hasBatch) {
          const batchName = found.batch && typeof found.batch === 'object'
            ? found.batch.name
            : (found.batch_name || (typeof found.batch === 'string' ? String(found.batch) : ''))
          toast.error(`Student is already assigned to ${batchName}. Please remove them from that batch before reassigning.`)
          return
        }
      }
    } catch (err) {
      // If lookup fails for any reason, fall back to normal flow
    }

    try {
      setSubmitting(true)

      // Check if student exists in entire database (all batches)
      try {
        // Search for student across the entire database, not just current batch
        const searchResponse = await apiFetch(
          `/admin/users/?search=${encodeURIComponent(existingStudentAssignment.email)}&search_all=true`
        )
        if (searchResponse.ok) {
          const searchData = await searchResponse.json()
          const foundStudent = searchData.results?.[0] || searchData.users?.[0]

          // If student exists and is already assigned to a batch, prevent assignment
          if (foundStudent && foundStudent.batch) {
            const existingBatchName =
              foundStudent.batch && typeof foundStudent.batch === 'object'
                ? foundStudent.batch.name
                : foundStudent.batch_name || `Batch ${foundStudent.batch}`

            setErrorDialog({
              isOpen: true,
              title: 'Cannot Assign Student',
              message: `This student (${foundStudent.email}) is already assigned to "${existingBatchName}".\n\nA student can only belong to one batch at a time. Each student must have a unique batch assignment to maintain proper interview scheduling and progress tracking.\n\n[Searched across entire database]`,
            })
            setSubmitting(false)
            return
          }
        }
      } catch (searchError) {
        console.error('Error checking student batch in database:', searchError)
        // Continue with assignment even if search fails
      }

      // Proceed with assignment only if student is not in any batch
      const response = await apiFetch('/batch-admin/add-student/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(existingStudentAssignment),
      })

      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        const errMsg = (payload?.error || '').toString()
        if (errMsg.toLowerCase().includes('already')) {
          if (errMsg === 'Email already exists') {
            toast.error('Email already exists')
          } else if (payload?.batch_name) {
            toast.error(`Student is already assigned to ${payload.batch_name}`)
          } else {
            toast.error('Student is already assigned to another batch')
          }
          return
        }

        toast.error(payload.error || 'Failed to assign student to batch')
        return
      }

      toast.success('Student assigned to batch successfully')
      setIsAssignExistingModalOpen(false)
      setExistingStudentAssignment({
        email: '',
        batchId: selectedBatchId,
      })
      fetchStudents(1, selectedBatchId)
    } catch (error) {
      console.error('Error assigning existing student:', error)
      toast.error('An error occurred while assigning student')
    } finally {
      setSubmitting(false)
    }
  }

  const getDisplayName = (student: Student) =>
    student.name ||
    `${student.first_name || ''} ${student.last_name || ''}`.trim() ||
    student.username ||
    'Anonymous Student'

  const getBatchName = (student: Student) =>
    student.batch && typeof student.batch === 'object'
      ? student.batch.name
      : student.batch_name || null

  /* ── Render ──────────────────────────────────────────────────────── */

  if (loading && page === 1 && !searchTerm) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Students</h2>
          <p className="text-gray-600 dark:text-gray-300">View and manage students in your batch</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {managedBatches.length > 0 && (
            <Select
              value={selectedBatchId}
              onValueChange={(value) => {
                setSelectedBatchId(value)
                setNewStudent((prev) => ({ ...prev, batchId: value }))
                setExistingStudentAssignment((prev) => ({ ...prev, batchId: value }))
              }}
            >
              <SelectTrigger className="w-full sm:w-[220px]">
                <SelectValue placeholder="Select batch" />
              </SelectTrigger>
              <SelectContent>
                {managedBatches.map((batch) => (
                  <SelectItem key={batch.id} value={String(batch.id)}>
                    {batch.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button variant="outline" className="flex items-center gap-2 flex-1 sm:flex-initial justify-center" onClick={() => setIsAssignExistingModalOpen(true)}>
            <User className="w-4 h-4" />
            Assign Existing Student
          </Button>
          <Button className="flex items-center gap-2 flex-1 sm:flex-initial justify-center" onClick={() => setIsAddModalOpen(true)}>
            <UserPlus className="w-4 h-4" />
            Add Student
          </Button>
        </div>
      </div>

      {/* ── Add Student Dialog ──────────────────────────────────────── */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
            <DialogDescription>
            Create a new student account. A secure password will be auto-generated and sent to their email.
          </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddStudent}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={newStudent.firstName}
                    onChange={(e) => setNewStudent({ ...newStudent, firstName: e.target.value.replace(/[0-9]/g, '') })}
                    placeholder="John"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={newStudent.lastName}
                    onChange={(e) => setNewStudent({ ...newStudent, lastName: e.target.value.replace(/[0-9]/g, '') })}
                    placeholder="Doe"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  value={newStudent.email}
                  onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                  placeholder="john.doe@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="batchId">Batch</Label>
                <Select
                  value={newStudent.batchId}
                  onValueChange={(value) => setNewStudent({ ...newStudent, batchId: value })}
                >
                  <SelectTrigger id="batchId">
                    <SelectValue placeholder="Select batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {managedBatches.map((batch) => (
                      <SelectItem key={batch.id} value={String(batch.id)}>
                        {batch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-muted-foreground pt-1">
                A temporary password will be auto-generated and emailed to the student.
              </p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding…
                  </>
                ) : (
                  'Add Student'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isAssignExistingModalOpen} onOpenChange={setIsAssignExistingModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Assign Existing Student</DialogTitle>
            <DialogDescription>Attach an already created student account to one of your batches using their email.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAssignExistingStudent}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="existing-email">Student Email</Label>
                <Input
                  id="existing-email"
                  type="email"
                  value={existingStudentAssignment.email}
                  onChange={(e) => setExistingStudentAssignment({ ...existingStudentAssignment, email: e.target.value })}
                  placeholder="student@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="existing-batch">Batch</Label>
                <Select
                  value={existingStudentAssignment.batchId}
                  onValueChange={(value) => setExistingStudentAssignment({ ...existingStudentAssignment, batchId: value })}
                >
                  <SelectTrigger id="existing-batch">
                    <SelectValue placeholder="Select batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {managedBatches.map((batch) => (
                      <SelectItem key={batch.id} value={String(batch.id)}>
                        {batch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAssignExistingModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Assigning...' : 'Assign To Batch'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search students by name, email, or username…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Students List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Students ({totalCount})</CardTitle>
              {totalCount > 0 && (
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, totalCount)} of {totalCount} total • Page {totalPages > 0 ? page : 0} of {totalPages}
                </p>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              {debouncedSearchTerm ? 'No students found matching your search.' : 'No students in this batch yet.'}
            </div>
          ) : (
            <div className="space-y-4">
              {students.map((student, index) => {
                const displayName = getDisplayName(student)
                const rowNumber = (page - 1) * pageSize + index + 1
                return (
                  <div
                    key={student.id}
                    className="flex flex-col lg:flex-row lg:items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-300 transition-colors gap-4"
                  >
                    {/* Top Row / Left: Student Info */}
                    <div className="flex items-center gap-4 flex-1 w-full min-w-0">
                      {/* Row Number */}
                      <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          {rowNumber}
                        </span>
                      </div>

                      {student.image ? (
                        <img
                          src={student.image}
                          alt={displayName}
                          className="w-12 h-12 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-lg font-medium text-white">
                            {displayName.charAt(0)?.toUpperCase() || '?'}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-white truncate">{displayName}</h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-400 mt-1">
                          <span className="flex items-center gap-1 min-w-0 truncate">
                            <Mail className="w-4 h-4 shrink-0" />
                            <span className="truncate">{student.email}</span>
                          </span>
                          <span className="flex items-center gap-1 whitespace-nowrap">
                            <Calendar className="w-4 h-4 shrink-0" />
                            Joined {new Date(student.createdAt).toLocaleDateString()}
                          </span>
                          {student.batch && (
                            <Badge variant="outline" className="text-xs py-0.5">
                              {getBatchName(student)}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Row / Right: Stats & Actions */}
                    <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 w-full lg:w-auto pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800/60">
                      <div className="flex items-center gap-4">
                        <div className="text-left">
                          <div className="text-xs text-gray-500 dark:text-gray-400">Interviews</div>
                          <div className="font-bold text-gray-900 dark:text-white">
                            {student.interviewCount}
                          </div>
                        </div>
                        {student.averageScore !== undefined && (
                          <div className="text-left border-l border-gray-150 dark:border-gray-800/80 pl-4">
                            <div className="text-xs text-gray-500 dark:text-gray-400">Avg Score</div>
                            <div className="font-bold text-gray-900 dark:text-white">
                              {Math.round(student.averageScore)}%
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleViewStudent(student)} className="h-8">
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteStudent(student.id, displayName)}
                          disabled={deleting === student.id}
                          className="h-8"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          {deleting === student.id ? 'Deleting…' : 'Delete'}
                        </Button>
                      </div>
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

      {/* ── Delete Confirmation Dialog ──────────────────────────────── */}
      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, studentId: null, studentName: '' })}
        onConfirm={confirmDeleteStudent}
        title="Delete Student"
        description={`Are you sure you want to delete "${confirmDialog.studentName}"? This will remove all their data including interviews and submissions. This action cannot be undone.`}
        confirmText="Delete Student"
        isLoading={deleting === confirmDialog.studentId}
      />

      {/* ── View Profile Dialog ─────────────────────────────────────── */}
      <Dialog
        open={viewDialog.isOpen}
        onOpenChange={(open) => setViewDialog((prev) => ({ ...prev, isOpen: open }))}
      >
        <DialogContent className="sm:max-w-3xl h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {viewDialog.student?.image ? (
                <img
                  src={viewDialog.student.image}
                  alt={getDisplayName(viewDialog.student!)}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-lg">
                    {(
                      viewDialog.student?.name ||
                      viewDialog.student?.username ||
                      'S'
                    )
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  {viewDialog.student ? getDisplayName(viewDialog.student) : 'Student Profile'}
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                    Student
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground font-normal">
                  {viewDialog.student?.email}
                </p>
              </div>
            </DialogTitle>
            <DialogDescription>Complete student profile and academic information</DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto pr-4">
            {viewLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="space-y-6">
                {/* Performance Stats */}
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Award className="h-4 w-4" />
                    Performance Overview
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                      <p className="text-xs text-muted-foreground">Total Interviews</p>
                      <p className="text-2xl font-bold">{viewDialog.student?.interviewCount ?? 0}</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                      <p className="text-xs text-muted-foreground">Average Score</p>
                      <p className="text-2xl font-bold">
                        {viewDialog.student?.averageScore != null
                          ? `${Math.round(viewDialog.student.averageScore)}%`
                          : 'N/A'}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                      <p className="text-xs text-muted-foreground">Member Since</p>
                      <p className="font-medium">
                        {viewDialog.student?.createdAt
                          ? new Date(viewDialog.student.createdAt).toLocaleDateString()
                          : 'N/A'}
                      </p>
                    </div>
                    {viewDialog.student?.batch && (
                      <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                        <p className="text-xs text-muted-foreground">Batch</p>
                        <p className="font-medium">{getBatchName(viewDialog.student)}</p>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Summary */}
                {viewDialog.student?.summary && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <User className="h-4 w-4" />
                        About
                      </h3>
                      <div className="rounded-lg border p-4">
                        <p className="text-sm whitespace-pre-wrap">{viewDialog.student.summary}</p>
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Education */}
                {Array.isArray(viewDialog.student?.education) && viewDialog.student.education.length > 0 && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <GraduationCap className="h-4 w-4" />
                        Education
                      </h3>
                      <div className="space-y-3">
                        {viewDialog.student.education.map((edu: any, index: number) => (
                          <div key={index} className="rounded-lg border p-4">
                            <p className="font-medium">{edu.degree}</p>
                            <p className="text-sm text-muted-foreground">{edu.institution}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {edu.start_date} – {edu.end_date || 'Present'}
                            </p>
                            {edu.gpa && <p className="text-sm mt-1">GPA: {edu.gpa}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Work Experience */}
                {Array.isArray(viewDialog.student?.work_experience) && viewDialog.student.work_experience.length > 0 && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        Work Experience
                      </h3>
                      <div className="space-y-3">
                        {viewDialog.student.work_experience.map((exp: any, index: number) => (
                          <div key={index} className="rounded-lg border p-4">
                            <p className="font-medium">{exp.position || exp.title}</p>
                            <p className="text-sm text-muted-foreground">{exp.company}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {exp.start_date} – {exp.end_date || 'Present'}
                            </p>
                            {exp.description && (
                              <p className="text-sm mt-2 whitespace-pre-wrap">{exp.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Skills */}
                {Array.isArray(viewDialog.student?.skills) && viewDialog.student.skills.length > 0 && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold">Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {viewDialog.student.skills.map((skill: string, index: number) => (
                          <Badge key={index} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Projects */}
                {Array.isArray(viewDialog.student?.projects) && viewDialog.student.projects.length > 0 && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold">Projects</h3>
                      <div className="space-y-3">
                        {viewDialog.student.projects.map((project: any, index: number) => (
                          <div key={index} className="rounded-lg border p-4">
                            <p className="font-medium">{project.title || project.name}</p>
                            {project.description && (
                              <p className="text-sm mt-2 whitespace-pre-wrap">{project.description}</p>
                            )}
                            {project.technologies && (
                              <div className="flex flex-wrap gap-2 mt-2">
                                {project.technologies.map((tech: string, techIndex: number) => (
                                  <Badge key={techIndex} variant="outline" className="text-xs">
                                    {tech}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Certifications */}
                {Array.isArray(viewDialog.student?.certifications) && viewDialog.student.certifications.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      Certifications
                    </h3>
                    <div className="space-y-2">
                      {viewDialog.student.certifications.map((cert: any, index: number) => (
                        <div key={index} className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                          <p className="font-medium text-sm">{cert.name || cert.title}</p>
                          {cert.issuer && (
                            <p className="text-xs text-muted-foreground">{cert.issuer}</p>
                          )}
                          {cert.date && (
                            <p className="text-xs text-muted-foreground mt-1">{cert.date}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty State — only when profile genuinely has nothing beyond the basics */}
                {!viewDialog.student?.summary &&
  (!Array.isArray(viewDialog.student?.education) || viewDialog.student.education.length === 0) &&
  (!Array.isArray(viewDialog.student?.work_experience) || viewDialog.student.work_experience.length === 0) &&
  (!Array.isArray(viewDialog.student?.skills) || viewDialog.student.skills.length === 0) &&
  (!Array.isArray(viewDialog.student?.projects) || viewDialog.student.projects.length === 0) &&
  (!Array.isArray(viewDialog.student?.certifications) || viewDialog.student.certifications.length === 0) && (
    <div className="text-center py-8 text-muted-foreground">
      <User className="h-12 w-12 mx-auto mb-3 opacity-20" />
      <p>This student hasn't completed their profile yet.</p>
    </div>
)}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialog({ isOpen: false, student: null })}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Error Dialog ────────────────────────────────────────────── */}
      <Dialog open={errorDialog.isOpen} onOpenChange={(open) => setErrorDialog((prev) => ({ ...prev, isOpen: open }))}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <div className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <span className="text-red-600 dark:text-red-400 font-bold">!</span>
              </div>
              {errorDialog.title}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
              {errorDialog.message}
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setErrorDialog({ isOpen: false, title: '', message: '' })}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ManageStudentsTab
