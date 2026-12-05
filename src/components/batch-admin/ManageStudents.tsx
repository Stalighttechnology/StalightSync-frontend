"use client";

import React, { useState, useEffect, useRef } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useDebounce } from '@/hooks/use-debounce'
import { Search, UserPlus, Loader2, Eye, Trash2, Briefcase, GraduationCap, Award, User } from 'lucide-react'
import { AdminPagination } from '@/components/common/AdminPagination'
import { TablePageSkeleton, TableRowsSkeleton } from '@/components/common/PageSkeletons'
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

  const selectBatch = (batchId: string) => {
    setSelectedBatchId(batchId)
    setNewStudent((prev) => ({ ...prev, batchId }))
    setExistingStudentAssignment((prev) => ({ ...prev, batchId }))
  }

  // Sync selectedBatchId with URL param changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const bId = params.get('batch_id');
      if (bId) {
        selectBatch(bId);
      }
    }
  }, [window.location.search]);

  // Reset to page 1 when debounced search term changes
  useEffect(() => {
    setPage(1)
  }, [debouncedSearchTerm])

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
        setManagedBatches(data.batches || [])
        if (effectiveBatchId) {
          setStudents((data.students || []).map(normalizeStudentRecord))
          setPage(data.page || pageNumber)
          setTotalPages(data.total_pages || 1)
          setTotalCount(data.total_count || 0)
        } else {
          setStudents([])
          setTotalPages(1)
          setTotalCount(0)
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
    return <TablePageSkeleton rows={6} />
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">Manage Students</h2>
          <p className="text-gray-600 dark:text-gray-300">View and manage students in your batch</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {managedBatches.length > 0 && (
            <Select
              value={selectedBatchId}
              onValueChange={selectBatch}
            >
              <SelectTrigger className="w-full sm:w-[220px]">
                <SelectValue placeholder="Choose a batch" />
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

      {!selectedBatchId ? (
        <Card>
          <CardContent className="py-14 px-6 flex flex-col items-center justify-center text-center">
            <div className="p-4 rounded-2xl mb-4 bg-primary/10">
              <GraduationCap className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-1">Choose a Batch</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Select a batch from the dropdown above to view and manage its students.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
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
            <TableRowsSkeleton rows={6} />
          ) : students.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 rounded-lg border-2 border-dashed border-border bg-muted/20">
              <div className="p-4 rounded-full mb-3 bg-primary/10">
                <Search className="w-8 h-8 text-primary/60" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-1">No Students Found</h3>
              <p className="text-sm text-muted-foreground text-center max-w-sm">
                {debouncedSearchTerm ? 'No students found matching your search.' : 'No students in this batch yet.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="border-b border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="py-3 px-4 w-12">#</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Batch</th>
                    <th className="py-3 px-4">Interviews</th>
                    <th className="py-3 px-4">Avg Score</th>
                    <th className="py-3 px-4">Joined</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, index) => {
                    const displayName = getDisplayName(student)
                    const rowNumber = (page - 1) * pageSize + index + 1
                    return (
                      <tr
                        key={student.id}
                        className="border-b border-border hover:bg-accent/50 transition-colors"
                      >
                        <td className="py-3 px-4 text-sm font-medium text-muted-foreground whitespace-nowrap">
                          {rowNumber}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            {student.image ? (
                              <img
                                src={student.image}
                                alt={displayName}
                                className="w-9 h-9 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm shrink-0">
                                {displayName.charAt(0)?.toUpperCase() || '?'}
                              </div>
                            )}
                            <span className="font-medium text-sm text-foreground">{displayName}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm text-muted-foreground">
                          {student.email}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {student.batch ? (
                            <Badge variant="outline" className="text-xs">
                              {getBatchName(student)}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm font-semibold text-foreground">
                          {student.interviewCount}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm font-semibold text-foreground">
                          {student.averageScore !== undefined ? `${Math.round(student.averageScore)}%` : '—'}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm text-muted-foreground">
                          {new Date(student.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button variant="ghost" size="icon" onClick={() => handleViewStudent(student)} title="View Profile">
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteStudent(student.id, displayName)}
                              disabled={deleting === student.id}
                              title="Delete Student"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

        </CardContent>
        {totalCount > 0 && (
          <CardFooter className="p-0">
            <AdminPagination
              pagination={{
                page,
                pageSize,
                totalPages,
                totalItems: totalCount,
              }}
              onPageChange={(p) => setPage(p)}
            />
          </CardFooter>
        )}
      </Card>
        </>
      )}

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
        <DialogContent className="max-w-3xl w-[95vw] max-h-[90vh] p-0 flex flex-col overflow-hidden bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl">
          <DialogHeader className="flex-shrink-0 pl-6 pr-14 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800 text-left space-y-0">
            <div className="flex items-center gap-3.5">
              {viewDialog.student?.image ? (
                <img
                  src={viewDialog.student.image}
                  alt={getDisplayName(viewDialog.student!)}
                  className="w-11 h-11 rounded-full object-cover flex-shrink-0 border border-slate-200 dark:border-slate-700"
                />
              ) : (
                <div className="w-11 h-11 bg-gradient-to-br from-primary to-purple-500 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                  <span className="text-white font-bold text-base">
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
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <DialogTitle className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                    {viewDialog.student ? getDisplayName(viewDialog.student) : 'Student Profile'}
                  </DialogTitle>
                  <span className="px-2.5 py-0.5 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-primary dark:text-purple-300 text-[10px] font-black uppercase tracking-wider border border-purple-100/50 dark:border-purple-800/30">
                    Student
                  </span>
                </div>
                {viewDialog.student?.email && (
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {viewDialog.student.email}
                  </p>
                )}
                <DialogDescription className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  Complete student profile and academic information
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {viewLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-7 w-7 animate-spin text-primary" />
              </div>
            ) : (
              <div className="space-y-5">
                {/* Performance Stats */}
                <div className="space-y-2.5">
                  <h3 className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-primary" />
                    Performance Overview
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Total Interviews</p>
                      <p className="text-lg font-extrabold text-slate-800 dark:text-slate-100 mt-1">{viewDialog.student?.interviewCount ?? 0}</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Average Score</p>
                      <p className="text-lg font-extrabold text-slate-800 dark:text-slate-100 mt-1">
                        {viewDialog.student?.averageScore != null
                          ? `${Math.round(viewDialog.student.averageScore)}%`
                          : 'N/A'}
                      </p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Member Since</p>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1.5">
                        {viewDialog.student?.createdAt
                          ? new Date(viewDialog.student.createdAt).toLocaleDateString()
                          : 'N/A'}
                      </p>
                    </div>
                    {viewDialog.student?.batch && (
                      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Batch</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1.5 truncate">{getBatchName(viewDialog.student)}</p>
                      </div>
                    )}
                  </div>
                </div>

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
    <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 text-center py-8 px-4 text-slate-400 dark:text-slate-500">
      <User className="h-9 w-9 mx-auto mb-2 opacity-40" />
      <p className="text-xs font-medium">This student hasn't completed their profile yet.</p>
    </div>
)}
              </div>
            )}
          </div>

          <DialogFooter className="flex-shrink-0 px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
            <Button
              onClick={() => setViewDialog({ isOpen: false, student: null })}
              className="rounded-xl text-xs font-bold px-5 h-9 shadow-sm"
            >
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
