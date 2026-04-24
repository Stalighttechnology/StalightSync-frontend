"use client";

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Plus, Users, Calendar, UserCheck, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { apiFetch } from '@/lib/api'

interface Batch {
  id: string
  name: string
  year: number
  // Backend snake_case fields (raw from API)
  batch_admin?: string | null
  batch_admin_name?: string | null
  student_count?: number
  // Normalised camelCase fields (populated after fetch)
  batchAdminId?: string
  batchAdminName?: string
  studentCount: number
  createdAt?: Date
}

interface AdminUser {
  id: string
  name: string
  email: string
  role: string
}

const BatchManagementTab = () => {
  const [batches, setBatches] = useState<Batch[]>([])
  const [admins, setAdmins] = useState<AdminUser[]>([])
  const [filteredAdmins, setFilteredAdmins] = useState<AdminUser[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [adminSearchQuery, setAdminSearchQuery] = useState('')
  const [adminPage, setAdminPage] = useState(1)
  const [adminTotalPages, setAdminTotalPages] = useState(1)
  const [totalStudentsServer, setTotalStudentsServer] = useState<number | null>(null)
  const [totalBatchesServer, setTotalBatchesServer] = useState<number | null>(null)
  const [batchesWithAdminServer, setBatchesWithAdminServer] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [assignDialogOpen, setAssignDialogOpen] = useState(false)
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null)
  const [selectedAdminId, setSelectedAdminId] = useState('')
  const [assigning, setAssigning] = useState(false)
  const [creating, setCreating] = useState(false)
  const [creatingAdmin, setCreatingAdmin] = useState(false)
  const adminsPerPage = 10

  // Form states
  const [batchName, setBatchName] = useState('')
  const [batchYear, setBatchYear] = useState(new Date().getFullYear().toString())
  const [createAdminDialogOpen, setCreateAdminDialogOpen] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [adminName, setAdminName] = useState('')
  const [adminRole, setAdminRole] = useState('batch_admin')

  useEffect(() => {
    fetchBatches(1)
  }, [])

  // Filter admins when search query changes
  useEffect(() => {
    let filtered = admins
    if (adminSearchQuery.trim()) {
      const query = adminSearchQuery.toLowerCase()
      filtered = admins.filter(
        (admin) =>
          admin.name.toLowerCase().includes(query) ||
          admin.email.toLowerCase().includes(query)
      )
    }
    const totalPages = Math.ceil(filtered.length / adminsPerPage)
    setAdminTotalPages(totalPages || 1)
    setAdminPage(1)
    setFilteredAdmins(filtered)
  }, [adminSearchQuery, admins])

/**
 * Normalise a raw batch object from the API into the shape the UI expects.
 */
const normaliseBatch = (raw: any): Batch => {
  const adminId =
    raw.batchAdminId ??
    (raw.batch_admin != null ? String(raw.batch_admin) : undefined)

  const adminName =
    raw.batchAdminName ??
    raw.batch_admin_name ??
    undefined

  const studentCount =
    raw.studentCount ??
    raw.student_count ??
    0

  return {
    ...raw,
    batchAdminId: adminId,
    batchAdminName: adminName,
    studentCount,
  }
}

const fetchBatches = async (pageNumber: number = 1) => {
  try {
    setLoading(true)
    const params = new URLSearchParams()
    params.append('page', pageNumber.toString())
    if (searchQuery.trim()) {
      params.append('search', searchQuery)
    }
    const res = await apiFetch(`/batches/list_with_admins/?${params}`)

    if (!res.ok) {
      toast.error('Failed to load batches')
      setLoading(false)
      return
    }

    const data = await res.json()

    const rawBatches = Array.isArray(data) ? data : data.batches ?? []
    setBatches(rawBatches.map(normaliseBatch))

    // Populate admins from the combined endpoint
    const adminsFromResp = data.available_admins ?? []
    if (Array.isArray(adminsFromResp)) {
      setAdmins(
        adminsFromResp.map((u: any) => ({
          id: String(u.id),
          name: u.first_name && u.last_name ? `${u.first_name} ${u.last_name}` : u.username || u.email,
          email: u.email,
          role: 'batch_admin',
        }))
      )
    }

    // Extract pagination info
    if (data.pagination) {
      setTotalPages(data.pagination.total_pages || 1)
      setPage(data.pagination.current_page || pageNumber)
    }
    setTotalStudentsServer(data.total_students ?? null)
    setTotalBatchesServer(data.total_batches ?? null)
    setBatchesWithAdminServer(data.batches_with_admin ?? null)

  } catch (error) {
    console.error('Error fetching batches:', error)
    toast.error('Failed to load batches')
  } finally {
    setLoading(false)
  }
}



  const createBatch = async () => {
    if (!batchName.trim()) {
      toast.error('Batch name is required')
      return
    }

    try {
      setCreating(true)
      const response = await apiFetch('/batches/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: batchName.trim(), year: parseInt(batchYear) }),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success('Batch created successfully')
        setBatchName('')
        setBatchYear(new Date().getFullYear().toString())
        setCreateDialogOpen(false)

        if (data.batch || data.id) {
          const rawBatch = data.batch ?? data
          setBatches((prev) => [...prev, normaliseBatch({ studentCount: 0, ...rawBatch })])
        } else {
          fetchBatches()
        }
      } else {
        const error = await response.json().catch(() => ({}))
        toast.error(error.error || 'Failed to create batch')
      }
    } catch (error) {
      console.error('Error creating batch:', error)
      toast.error('Failed to create batch')
    } finally {
      setCreating(false)
    }
  }

  const assignAdminToBatch = async () => {
    if (!selectedBatch || !selectedAdminId) {
      toast.error('Please select a batch and admin')
      return
    }

    try {
      setAssigning(true)

      // Use the BatchViewSet PATCH endpoint: PATCH /admin/batches/<id>/
      const response = await apiFetch(`/batches/${selectedBatch.id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ batch_admin: Number(selectedAdminId) }),
      })

      if (response.ok) {
        toast.success('Admin assigned to batch successfully')

        const assignedAdmin = admins.find((a) => a.id === selectedAdminId)

        // Optimistic update — immediately reflect the change in the list
        setBatches((prev) =>
          prev.map((b) =>
            b.id === selectedBatch.id
              ? {
                  ...b,
                  batchAdminId: selectedAdminId,
                  batchAdminName: assignedAdmin?.name || assignedAdmin?.email || selectedAdminId,
                  // Also update snake_case fields so normaliseBatch stays consistent
                  batch_admin: selectedAdminId,
                  batch_admin_name: assignedAdmin?.name || assignedAdmin?.email || selectedAdminId,
                }
              : b
          )
        )

        setSelectedAdminId('')
        setAssignDialogOpen(false)
        setSelectedBatch(null)

        // Re-fetch to sync canonical server state
        fetchBatches()
      } else {
        const error = await response.json().catch(() => ({}))
        toast.error(error.error || 'Failed to assign admin')
      }
    } catch (error) {
      console.error('Error assigning admin:', error)
      toast.error('Failed to assign admin')
    } finally {
      setAssigning(false)
    }
  }

  const createAdmin = async () => {
    if (!adminEmail.trim() || !adminPassword.trim() || !adminName.trim()) {
      toast.error('All fields are required')
      return
    }

    try {
      setCreatingAdmin(true)
      const response = await apiFetch('/admin/create-admin/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: adminEmail.trim(),
          password: adminPassword,
          name: adminName.trim(),
          role: adminRole,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success('Admin created successfully')
        setAdminEmail('')
        setAdminPassword('')
        setAdminName('')
        setAdminRole('batch_admin')
        setCreateAdminDialogOpen(false)

        // If a batch_admin was created, add them to local admins list immediately
        if (adminRole === 'batch_admin' && data.user) {
          const newAdmin: AdminUser = {
            id: String(data.user.id),
            name: data.user.first_name || adminName.trim(),
            email: data.user.email || adminEmail.trim(),
            role: 'batch_admin',
          }
          setAdmins((prev) => [...prev, newAdmin])
        }

        fetchBatches()
      } else {
        const error = await response.json().catch(() => ({}))
        toast.error(error.error || 'Failed to create admin')
      }
    } catch (error) {
      console.error('Error creating admin:', error)
      toast.error('Failed to create admin')
    } finally {
      setCreatingAdmin(false)
    }
  }

  /* ── Derived stats ───────────────────────────────────────────────── */
  // Prefer totals from server if provided (more accurate and efficient)
  const totalStudents = totalStudentsServer ?? batches.reduce((sum, b) => sum + (b.studentCount ?? 0), 0)
  const assignedBatchCount = batchesWithAdminServer ?? batches.filter((b) => !!b.batchAdminId).length

  /* ── Render ──────────────────────────────────────────────────────── */

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Batch Management</h2>
          <p className="text-gray-600 dark:text-gray-300">
            Create and manage student batches with assigned administrators
          </p>
        </div>
        <div className="flex gap-3">
          {/* Create Batch */}
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Create Batch
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Batch</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="batchName">Batch Name</Label>
                  <Input
                    id="batchName"
                    value={batchName}
                    onChange={(e) => setBatchName(e.target.value)}
                    placeholder="e.g., Computer Science 2024"
                  />
                </div>
                <div>
                  <Label htmlFor="batchYear">Batch Year</Label>
                  <Input
                    id="batchYear"
                    type="number"
                    value={batchYear}
                    onChange={(e) => setBatchYear(e.target.value)}
                    placeholder="2024"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={createBatch} disabled={creating}>
                    {creating ? 'Creating…' : 'Create Batch'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {/* Create Admin */}
          <Dialog open={createAdminDialogOpen} onOpenChange={setCreateAdminDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                Create Admin
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Admin</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="adminName">Full Name</Label>
                  <Input
                    id="adminName"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Enter full name"
                  />
                </div>
                <div>
                  <Label htmlFor="adminEmail">Email</Label>
                  <Input
                    id="adminEmail"
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="Enter email address"
                  />
                </div>
                <div>
                  <Label htmlFor="adminPassword">Password</Label>
                  <Input
                    id="adminPassword"
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter password"
                  />
                </div>
                <div>
                  <Label htmlFor="adminRole">Role</Label>
                  <Select value={adminRole} onValueChange={setAdminRole}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="batch_admin">Batch Admin</SelectItem>
                      <SelectItem value="admin">Super Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setCreateAdminDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={createAdmin} disabled={creatingAdmin}>
                    {creatingAdmin ? 'Creating…' : 'Create Admin'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Batches</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{batches.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Students</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalStudents}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <UserCheck className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Batches with Admin</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{assignedBatchCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Batches List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Batches</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search batches..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setPage(1)
                }}
                onBlur={() => fetchBatches(1)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {batches.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              {searchQuery ? 'No batches found matching your search.' : 'No batches created yet. Create your first batch to get started.'}
            </div>
          ) : (
            <>
            <div className="space-y-4">
              {batches.map((batch) => (
                <div
                  key={batch.id}
                  className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-300 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{batch.name}</h3>
                      <Badge variant="secondary">{batch.year}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {batch.studentCount ?? 0} students
                      </span>
                      {batch.batchAdminId && batch.batchAdminName ? (
                        <span className="flex items-center gap-1">
                          <UserCheck className="w-4 h-4 text-green-500" />
                          Admin: {batch.batchAdminName}
                        </span>
                      ) : (
                        <Badge variant="outline" className="text-orange-600 border-orange-600">
                          No Admin Assigned
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedBatch(batch)
                        setSelectedAdminId(batch.batchAdminId || '')
                        setAdminPage(1)
                        setAdminSearchQuery('')
                        setAssignDialogOpen(true)
                      }}
                    >
                      {batch.batchAdminId ? 'Change Admin' : 'Assign Admin'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="mt-6 flex items-center justify-between border-t pt-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Page <span className="font-semibold">{page}</span> of <span className="font-semibold">{totalPages}</span>
                {totalBatchesServer && <span className="ml-4">Total: <span className="font-semibold">{totalBatchesServer}</span> batches</span>}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchBatches(page - 1)}
                  disabled={page <= 1}
                  className="flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>
                
                {/* Page numbers */}
                <div className="flex gap-1 items-center">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum
                    if (totalPages <= 5) {
                      pageNum = i + 1
                    } else if (page <= 3) {
                      pageNum = i + 1
                    } else if (page >= totalPages - 2) {
                      pageNum = totalPages - 4 + i
                    } else {
                      pageNum = page - 2 + i
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={pageNum === page ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => fetchBatches(pageNum)}
                        className="w-8 h-8 p-0"
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchBatches(page + 1)}
                  disabled={page >= totalPages}
                  className="flex items-center gap-1"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* ── Assign Admin Dialog ─────────────────────────────────────── */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Assign Admin to {selectedBatch?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {filteredAdmins.length === 0 && admins.length === 0 && (
              <p className="text-sm text-orange-600 dark:text-orange-400">
                No batch admins found. Create a batch admin first using the "Create Admin" button.
              </p>
            )}

            {admins.length > 0 && (
              <>
                {/* Search Box for Admins */}
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search admins by name or email..."
                    value={adminSearchQuery}
                    onChange={(e) => setAdminSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Admin List with Pagination */}
                {filteredAdmins.length > 0 ? (
                  <>
                    <div>
                      <Label htmlFor="adminSelect">Select Admin ({filteredAdmins.length} found)</Label>
                      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden mt-2">
                        <div className="max-h-80 overflow-y-auto">
                          {(() => {
                            const startIdx = (adminPage - 1) * adminsPerPage
                            const endIdx = startIdx + adminsPerPage
                            const paginatedAdmins = filteredAdmins.slice(startIdx, endIdx)

                            return paginatedAdmins.map((admin) => (
                              <div
                                key={admin.id}
                                className={`p-3 border-b border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900 transition-colors ${
                                  selectedAdminId === admin.id ? 'bg-blue-100 dark:bg-blue-800' : ''
                                }`}
                                onClick={() => setSelectedAdminId(admin.id)}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <p className="font-medium text-gray-900 dark:text-white">{admin.name}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">{admin.email}</p>
                                  </div>
                                  <input
                                    type="radio"
                                    checked={selectedAdminId === admin.id}
                                    onChange={() => setSelectedAdminId(admin.id)}
                                    className="ml-2"
                                  />
                                </div>
                              </div>
                            ))
                          })()}
                        </div>
                      </div>
                    </div>

                    {/* Pagination Controls for Admins with Indexing */}
                    {adminTotalPages > 1 && (
                      <div className="flex items-center justify-between border-t pt-3">
                        <div className="text-xs text-gray-600 dark:text-gray-400">
                          Page <span className="font-semibold">{adminPage}</span> of <span className="font-semibold">{adminTotalPages}</span>
                        </div>
                        <div className="flex gap-2 items-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setAdminPage(adminPage - 1)}
                            disabled={adminPage <= 1}
                            className="flex items-center gap-1 h-8"
                          >
                            <ChevronLeft className="w-3 h-3" />
                            Prev
                          </Button>
                          
                          {/* Page number buttons */}
                          <div className="flex gap-1">
                            {Array.from({ length: Math.min(adminTotalPages, 5) }, (_, i) => {
                              let pageNum
                              if (adminTotalPages <= 5) {
                                pageNum = i + 1
                              } else if (adminPage <= 3) {
                                pageNum = i + 1
                              } else if (adminPage >= adminTotalPages - 2) {
                                pageNum = adminTotalPages - 4 + i
                              } else {
                                pageNum = adminPage - 2 + i
                              }
                              
                              return (
                                <Button
                                  key={pageNum}
                                  variant={pageNum === adminPage ? 'default' : 'outline'}
                                  size="sm"
                                  onClick={() => setAdminPage(pageNum)}
                                  className="w-7 h-7 p-0 text-xs"
                                >
                                  {pageNum}
                                </Button>
                              )
                            })}
                          </div>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setAdminPage(adminPage + 1)}
                            disabled={adminPage >= adminTotalPages}
                            className="flex items-center gap-1 h-8"
                          >
                            Next
                            <ChevronRight className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                    No admins match your search.
                  </p>
                )}
              </>
            )}

            <div className="flex justify-end gap-2 border-t pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setAssignDialogOpen(false)
                  setSelectedAdminId('')
                  setSelectedBatch(null)
                  setAdminSearchQuery('')
                }}
              >
                Cancel
              </Button>
              <Button onClick={assignAdminToBatch} disabled={assigning || !selectedAdminId}>
                {assigning ? 'Assigning…' : 'Assign Admin'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default BatchManagementTab
