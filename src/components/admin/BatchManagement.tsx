"use client";

import React, { useState, useEffect } from 'react'
import { useDebounce } from '@/hooks/use-debounce'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Plus, Users, Calendar, UserCheck, ChevronLeft, ChevronRight, Search, Power, CheckCircle, Ban } from 'lucide-react'
import { AdminPagination } from '@/components/common/AdminPagination'
import DashboardCard from '@/components/common/DashboardCard'
import { apiFetch } from '@/lib/api'
import Swal from 'sweetalert2'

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
  is_active?: boolean
  isActive?: boolean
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
  const debouncedSearchQuery = useDebounce(searchQuery, 400)
  const [adminSearchQuery, setAdminSearchQuery] = useState('')
  const debouncedAdminSearchQuery = useDebounce(adminSearchQuery, 400)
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
  const [adminName, setAdminName] = useState('')
  const [adminRole, setAdminRole] = useState('batch_admin')

  // Fetch batches when debounced search query changes
  useEffect(() => {
    fetchBatches(1)
  }, [debouncedSearchQuery])

  // Filter admins when search query changes
  useEffect(() => {
    let filtered = admins
    if (debouncedAdminSearchQuery.trim()) {
      const query = debouncedAdminSearchQuery.toLowerCase()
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
  }, [debouncedAdminSearchQuery, admins])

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

  const isActive = raw.isActive ?? raw.is_active ?? true

  return {
    ...raw,
    batchAdminId: adminId,
    batchAdminName: adminName,
    studentCount,
    isActive,
  }
}

const fetchBatches = async (pageNumber: number = 1) => {
  try {
    setLoading(true)
    const params = new URLSearchParams()
    params.append('page', pageNumber.toString())
    if (debouncedSearchQuery.trim()) {
      params.append('search', debouncedSearchQuery)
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
    setInitialLoad(false)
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
    if (!adminEmail.trim() || !adminName.trim()) {
      toast.error('Name and email are required')
      return
    }

    try {
      setCreatingAdmin(true)
      const response = await apiFetch('/admin/create-admin/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: adminEmail.trim(),
          name: adminName.trim(),
          role: adminRole,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success('Admin created. Login credentials sent via email.')
        setAdminEmail('')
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

  const handleToggleStatus = async (batch: Batch) => {
    try {
      if (batch.isActive) {
        // Fetch impact summary
        const summaryRes = await apiFetch(`/batches/${batch.id}/impact_summary/`)
        let summaryText = ''
        if (summaryRes.ok) {
          const summary = await summaryRes.json()
          summaryText = `
            <div class="text-left mt-4 text-sm text-gray-600">
              <p class="font-bold mb-2 text-gray-800">Impact Summary:</p>
              <ul class="list-disc pl-5 mb-4 space-y-1">
                <li>Students: <strong>${summary.students}</strong></li>
                <li>Applications: <strong>${summary.applications}</strong></li>
                <li>Assessments: <strong>${summary.assessments}</strong></li>
                <li>Interviews: <strong>${summary.interviews}</strong></li>
              </ul>
              <p class="font-bold mb-2 text-red-600">After disabling:</p>
              <ul class="list-disc pl-5 space-y-1 mb-4 text-xs">
                <li>Students cannot login.</li>
                <li>Students cannot apply for jobs.</li>
                <li>Students cannot attend assessments.</li>
                <li>Students cannot attend interviews.</li>
                <li>Students will not appear in assignment workflows.</li>
                <li>Existing applications will remain preserved.</li>
                <li>Existing assessment results will remain preserved.</li>
                <li>Existing interview results will remain preserved.</li>
              </ul>
              <p class="text-xs italic text-gray-500">No data will be deleted. You can re-enable this batch at any time.</p>
            </div>
          `
        }

        const result = await Swal.fire({
          title: 'Disable Batch?',
          html: `<div class="text-left">Are you sure you want to disable <strong>${batch.name}</strong>?</div>${summaryText}`,
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#ef4444',
          cancelButtonColor: '#6b7280',
          confirmButtonText: 'Yes, disable it',
          cancelButtonText: 'Cancel'
        })

        if (result.isConfirmed) {
          const res = await apiFetch(`/batches/${batch.id}/disable/`, { method: 'POST' })
          if (res.ok) {
            toast.success('Batch disabled successfully')
            fetchBatches(page)
          } else {
            const err = await res.json().catch(() => ({}))
            toast.error(err.error || 'Failed to disable batch')
          }
        }
      } else {
        const result = await Swal.fire({
          title: 'Enable Batch?',
          text: `Are you sure you want to enable ${batch.name}? Students will be able to login and apply for jobs again.`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: '#10b981',
          cancelButtonColor: '#6b7280',
          confirmButtonText: 'Yes, enable it',
          cancelButtonText: 'Cancel'
        })

        if (result.isConfirmed) {
          const res = await apiFetch(`/batches/${batch.id}/enable/`, { method: 'POST' })
          if (res.ok) {
            toast.success('Batch enabled successfully')
            fetchBatches(page)
          } else {
            const err = await res.json().catch(() => ({}))
            toast.error(err.error || 'Failed to enable batch')
          }
        }
      }
    } catch (error) {
      console.error('Error toggling status:', error)
      toast.error('An error occurred')
    }
  }

  const [initialLoad, setInitialLoad] = useState(true)

  /* ── Derived stats ───────────────────────────────────────────────── */
  // Prefer totals from server if provided (more accurate and efficient)
  const totalStudents = totalStudentsServer ?? batches.reduce((sum, b) => sum + (b.studentCount ?? 0), 0)
  const assignedBatchCount = batchesWithAdminServer ?? batches.filter((b) => !!b.batchAdminId).length

  /* ── Render ──────────────────────────────────────────────────────── */

  if (initialLoad && loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        <p className="text-sm font-semibold text-slate-400 animate-pulse">Loading batches…</p>
      </div>
    )
  }

  return (
    <div className="w-full space-y-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Batch Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Create and manage student batches with assigned administrators
          </p>
        </div>
        <div className="flex gap-3">
          {/* Create Batch */}
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="flex items-center gap-2 text-white font-bold rounded-xl shadow-sm
                  transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.8))' }}
              >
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
                <p className="text-xs text-muted-foreground">
                  A secure password will be auto-generated and sent to this email address.
                </p>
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

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Total Batches', value: totalBatchesServer ?? batches.length, icon: Calendar, subtext: "Assigned batches" },
          { label: 'Total Students', value: totalStudents, icon: Users, subtext: "Enrolled candidates" },
          { label: 'Batches with Admin', value: assignedBatchCount, icon: UserCheck, subtext: "Active administrators" },
        ].map(({ label, value, icon: Icon, subtext }) => (
          <DashboardCard
            key={label}
            title={label}
            value={value}
            description={subtext}
            icon={<Icon className="w-4 h-4" />}
          />
        ))}
      </div>

      {/* ── Batches List ── */}
      <Card className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
        <CardHeader className="px-4 sm:px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-lg font-bold text-foreground tracking-tight">All Batches</CardTitle>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search batches..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setPage(1)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      fetchBatches(1)
                    }
                  }}
                  onBlur={() => fetchBatches(1)}
                  className="pl-9 w-full sm:w-64 border-border focus:border-primary"
                />
              </div>
              <span className="text-[10px] font-extrabold tracking-widest px-3 py-1.5
                bg-primary/10 dark:bg-primary/20 text-primary rounded-full border border-primary/20">
                {totalBatchesServer ?? batches.length} Active
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {batches.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 rounded-lg border-2 border-dashed border-border bg-muted/20">
              <div className="p-4 rounded-full mb-3 bg-primary/10">
                <Calendar className="w-8 h-8 text-primary/60" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-1">No Batches Found</h3>
              <p className="text-sm text-muted-foreground text-center max-w-sm">
                {searchQuery ? 'No batches found matching your search.' : 'No batches created yet. Create your first batch to get started.'}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="border-b border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="py-3 px-4">Batch Name</th>
                      <th className="py-3 px-4">Year</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Students</th>
                      <th className="py-3 px-4">Assigned Admin</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {batches.map((batch) => (
                      <tr
                        key={batch.id}
                        className="border-b border-border hover:bg-accent/50 transition-colors"
                      >
                        <td className="py-3 px-4 font-medium text-foreground whitespace-nowrap">
                          {batch.name}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {batch.year ? (
                            <Badge variant="secondary">{batch.year}</Badge>
                          ) : (
                            <span className="text-sm font-medium text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge
                            variant="outline"
                            className={
                              batch.isActive
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60"
                                : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60"
                            }
                          >
                            {batch.isActive ? "Active" : "Disabled"}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="w-4 h-4" />
                            {batch.studentCount ?? 0}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm">
                          {batch.batchAdminName ? (
                            <span className="inline-flex items-center gap-1.5 text-foreground">
                              <UserCheck className="w-4 h-4 text-emerald-500" />
                              {batch.batchAdminName}
                            </span>
                          ) : (
                            <Badge variant="outline" className="bg-amber-50/70 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/60">
                              No Admin Assigned
                            </Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className={
                                batch.isActive
                                  ? "text-rose-600 border-rose-200 bg-rose-50/50 hover:bg-rose-100/70 hover:text-rose-700 hover:border-rose-300 dark:border-rose-800/60 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-950/60"
                                  : "text-emerald-600 border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/70 hover:text-emerald-700 hover:border-emerald-300 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-400 dark:hover:bg-emerald-950/60"
                              }
                              onClick={() => handleToggleStatus(batch)}
                            >
                              {batch.isActive ? <Ban className="w-3.5 h-3.5 mr-1.5" /> : <CheckCircle className="w-3.5 h-3.5 mr-1.5" />}
                              {batch.isActive ? 'Disable' : 'Enable'}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-foreground border-border hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                              onClick={() => {
                                setSelectedBatch(batch)
                                setSelectedAdminId(batch.batchAdminId || '')
                                setAdminPage(1)
                                setAdminSearchQuery('')
                                setAssignDialogOpen(true)
                              }}
                            >
                              {batch.batchAdminName ? 'Change Admin' : 'Assign Admin'}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
        {batches.length > 0 && (
          <CardFooter className="p-0">
            <AdminPagination
              pagination={{
                page,
                pageSize: 10,
                totalPages,
                totalItems: totalBatchesServer ?? batches.length,
              }}
              onPageChange={(p) => fetchBatches(p)}
            />
          </CardFooter>
        )}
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
