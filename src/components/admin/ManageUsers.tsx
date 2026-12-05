'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useDebounce } from '@/hooks/use-debounce'
import { Trash2, User, Shield, Eye, Briefcase, GraduationCap, Award, Loader2, Search, Pencil } from 'lucide-react'
import { AdminPagination } from '@/components/common/AdminPagination'
import { TablePageSkeleton, TableRowsSkeleton } from '@/components/common/PageSkeletons'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import ConfirmationDialog from '@/components/ui/confirmation-dialog'
import { apiFetch } from '@/lib/api'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

interface CompanyProfile {
  company_name?: string
  website?: string
  industry?: string
  sector?: string
  company_size?: string
  business_type?: string
  logo_url?: string | null
  description?: string
  address?: string
  city?: string
  state?: string
  pincode?: string
  headquarters?: string
  branches?: string[] | null
  phone?: string
  contact_person_name?: string
  contact_person_designation?: string
  contact_person?: string
  contact_email?: string
  contact_phone?: string
  is_verified?: boolean
  created_at?: string
}

interface User {
  id: string
  name: string | null
  first_name?: string
  last_name?: string
  username?: string
  email: string
  role: string
  createdAt?: Date | string
  created_at?: string
  date_joined?: string
  image: string | null
  summary?: string
  work_experience?: any[]
  projects?: any[]
  skills?: string[]
  education?: any[]
  certifications?: any[]
  batch_name?: string | null
  batch?: number | string | {
    id: string
    name: string
    description?: string
    start_date?: string
    end_date?: string
    instructor?: string
    batch_size?: number
  } | null
  company_profile?: CompanyProfile
}

const ManageUsersTab = () => {
  const renderField = (data: any) => {
    if (!data) return null;

    if (Array.isArray(data)) {
      return data.map((item: any, i: number) => (
        <div key={i} className="rounded-lg border p-4">
          <pre className="text-sm whitespace-pre-wrap">
            {JSON.stringify(item, null, 2)}
          </pre>
        </div>
      ));
    }

    return (
      <div className="rounded-lg border p-4">
        <p className="text-sm whitespace-pre-wrap">{data}</p>
      </div>
    );
  };

  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [viewLoading, setViewLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalUsers, setTotalUsers] = useState<number | null>(null)
  const [selectedRole, setSelectedRole] = useState('all')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 400)
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean
    userId: string | null
    userName: string
  }>({
    isOpen: false,
    userId: null,
    userName: '',
  })
  const [viewDialog, setViewDialog] = useState<{
    isOpen: boolean
    user: User | null
  }>({
    isOpen: false,
    user: null,
  })
  
  const [editDialog, setEditDialog] = useState<{
    isOpen: boolean;
    user: User | null;
  }>({
    isOpen: false,
    user: null,
  });

  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
  });
  const [isEditing, setIsEditing] = useState(false);

  const { user: currentUser, refreshAuth } = useAuth();
  
  const [isSyncing, setIsSyncing] = useState(false)

  const getRoleDisplay = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return { label: 'Admin', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' }
      case 'batch_admin':
        return { label: 'Batch Admin', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' }
      case 'student':
        return { label: 'Student', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' }
      case 'company':
        return { label: 'Company', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' }
      default:
        return { label: role, color: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200' }
    }
  }

  // Initial load
  useEffect(() => {
    fetchUsers(1, selectedRole, '', true)
  }, [])

  // Watch for debounced search and role changes, refetch from page 1
  useEffect(() => {
    if (debouncedSearch !== '' || page === 1) {
      setPage(1)
      fetchUsers(1, selectedRole, debouncedSearch, false)
    }
  }, [debouncedSearch, selectedRole])

  const fetchUsers = async (pageNumber: number = 1, role: string = 'all', searchQuery: string = '', isInitialLoad: boolean = false) => {
    try {
      if (isInitialLoad) {
        setLoading(true)
      } else {
        setSearching(true)
      }

      const roleParam = role !== 'all' ? `&role=${role}` : ''
      const searchParam = searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ''
      const res = await apiFetch(`/admin/users/?page=${pageNumber}&page_size=10${roleParam}${searchParam}`)
      if (!res.ok) throw new Error('Failed to fetch users')
      const data = await res.json()
      const users = Array.isArray(data) ? data : data.users || []
      setUsers(users)
      
      // Update pagination metadata if response has it
      if (!Array.isArray(data)) {
        setPage(data.page || pageNumber)
        setTotalPages(data.total_pages || 1)
        setTotalUsers(typeof data.total_users === 'number' ? data.total_users : null)
      }

      setLoading(false)
      setSearching(false)
    } catch (error) {
      console.error('Error fetching users:', error)
      toast.error('Failed to load users')
      setLoading(false)
      setSearching(false)
    }
  }

  const handleRoleChange = (newRole: string) => {
    setSelectedRole(newRole)
  }

  const handleSyncCampusData = async () => {
    try {
      setIsSyncing(true)
      const res = await apiFetch('/admin/provision-campus-data/', {
        method: 'POST',
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to sync campus data')
      }
      toast.success(data.message || 'Successfully synced campus data')
      // Refresh the list if we are currently viewing students or all
      if (selectedRole === 'student' || selectedRole === 'all') {
        fetchUsers(1, selectedRole, debouncedSearch, false)
      }
    } catch (error) {
      console.error('Error syncing campus data:', error)
      toast.error(error instanceof Error ? error.message : 'Error syncing campus data')
    } finally {
      setIsSyncing(false)
    }
  }

  /**
   * Open the dialog immediately with the list data, then fetch the full profile
   * in the background so extra sections (skills, education, projects…) populate.
   */
  const handleViewUser = async (user: User) => {
    setViewDialog({ isOpen: true, user })
    setViewLoading(true)

    try {
      const res = await apiFetch(`/admin/users/${user.id}/`)
      if (res.ok) {
        const fullProfile = await res.json()
        let batchData = fullProfile.batch || user.batch
        
        // If batch not in profile, fetch it separately
        if (!batchData) {
          try {
            const batchRes = await apiFetch(`/admin/users/${user.id}/batch/`)
            if (batchRes.ok) {
              batchData = await batchRes.json()
            }
          } catch (error) {
            console.error('Error fetching batch:', error)
          }
        }
        
        setViewDialog({ isOpen: true, user: { ...user, ...fullProfile, batch: batchData } })
      }
    } catch (error) {
      console.error('Error fetching full user profile:', error)
      // Keep the base data already shown
    } finally {
      setViewLoading(false)
    }
  }

  const handleDeleteUser = (userId: string, userName: string) => {
    setConfirmDialog({ isOpen: true, userId, userName })
  }

  const confirmDeleteUser = async () => {
    if (!confirmDialog.userId) return

    try {
      setDeleting(confirmDialog.userId)
      const res = await apiFetch(`/admin/users/${confirmDialog.userId}/`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}))
        throw new Error(errorBody.error || 'Failed to delete user')
      }

      toast.success('User deleted successfully')
      // Refresh current page to reflect deletion (keeps pagination consistent)
      fetchUsers(page, selectedRole, debouncedSearch, false)
      setConfirmDialog({ isOpen: false, userId: null, userName: '' })
    } catch (error) {
      console.error('Error deleting user:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to delete user')
    } finally {
      setDeleting(null)
    }
  }

  const getDisplayName = (user: User | null) =>
    user?.name ||
    `${user?.first_name || ''} ${user?.last_name || ''}`.trim() ||
    user?.username ||
    'Unnamed User'

  const hasStudentProfileData = (user: User | null) =>
    Boolean(user?.summary) ||
    Boolean(user?.work_experience?.length) ||
    Boolean(user?.education?.length) ||
    Boolean(user?.skills?.length) ||
    Boolean(user?.projects?.length) ||
    Boolean(user?.certifications?.length)

  const companyProfile = viewDialog.user?.company_profile
  const hasCompanyProfileData =
    Boolean(companyProfile?.company_name) ||
    Boolean(companyProfile?.contact_person_name) ||
    Boolean(companyProfile?.contact_email) ||
    Boolean(companyProfile?.phone) ||
    Boolean(companyProfile?.address) ||
    Boolean(companyProfile?.description)

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    fetchUsers(newPage, selectedRole, debouncedSearch, false)
  }

  const handleEditUser = (user: User) => {
    setEditDialog({ isOpen: true, user });
    setEditForm({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      email: user.email || '',
    });
  };

  const submitEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDialog.user) return;
    
    if (!editForm.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsEditing(true);
    try {
      const res = await apiFetch(`/users/${editDialog.user.id}/`, {
        method: 'PATCH',
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.email) {
          throw new Error(data.email[0] || 'Invalid email');
        }
        throw new Error(data.detail || data.error || 'Failed to update user');
      }
      
      toast.success('User updated successfully');
      setEditDialog({ isOpen: false, user: null });
      
      // If the user edited their own account, refresh the auth context
      if (currentUser?.id === editDialog.user.id) {
        refreshAuth();
      }
      
      // Refresh the list
      fetchUsers(page, selectedRole, debouncedSearch, false);
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error(error instanceof Error ? error.message : 'Error updating user');
    } finally {
      setIsEditing(false);
    }
  };

  /* ── Render ──────────────────────────────────────────────────────── */

  if (loading) {
    return <TablePageSkeleton rows={8} withHeader={false} />
  }

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
        <CardHeader className="px-4 sm:px-6 py-4 border-b border-border bg-muted/30">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight">
                Manage Users
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {totalUsers ?? users.length} users total
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300
                  hover:border-primary hover:text-primary transition-colors"
                onClick={handleSyncCampusData}
                disabled={isSyncing}
              >
                {isSyncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
                Sync from Campus DB
              </Button>
              <Select value={selectedRole} onValueChange={handleRoleChange}>
                <SelectTrigger className="w-40 border-slate-200 dark:border-slate-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="batch_admin">Batch Admin</SelectItem>
                  <SelectItem value="student">Student</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="relative">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${searching ? 'text-primary animate-pulse' : 'text-slate-400'}`} />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by username, first name, or last name…"
              className="pl-9 border-slate-200 dark:border-slate-700 focus:border-primary focus:ring-primary/20"
              disabled={loading}
            />
            {searching && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 rounded-lg border-2 border-dashed border-border bg-muted/20">
              <div className="p-4 rounded-full mb-3 bg-primary/10">
                <Search className="w-8 h-8 text-primary/60" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-1">No Users Found</h3>
              <p className="text-sm text-muted-foreground text-center max-w-sm">
                {search ? 'No users found matching your search.' : 'No users found.'}
              </p>
            </div>
          ) : (
            <div className="relative overflow-x-auto">
              {searching && (
                <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                    <span>Searching...</span>
                  </div>
                </div>
              )}
              <table className={`w-full text-left border-collapse ${searching ? 'opacity-50' : ''}`}>
                <thead className="border-b border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="py-3 px-4">Full Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Batch</th>
                    <th className="py-3 px-4">Joined</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const roleInfo = getRoleDisplay(user.role)
                    const displayName = getDisplayName(user)
                    const joined = user.createdAt || user.created_at || user.date_joined

                    return (
                      <tr
                        key={user.id}
                        className="border-b border-border hover:bg-accent/50 transition-colors"
                      >
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            {user.image ? (
                              <img
                                src={user.image}
                                alt={displayName}
                                className="w-9 h-9 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm shrink-0">
                                {displayName.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <span className="font-medium text-sm text-foreground">{displayName}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm text-muted-foreground">
                          {user.email}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge className={roleInfo.color}>
                            <Shield className="h-3 w-3 mr-1" />
                            {roleInfo.label}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {(() => {
                            const batchName =
                              (typeof user.batch === 'object' && user.batch !== null ? user.batch.name : null) ||
                              user.batch_name ||
                              null
                            return batchName ? (
                              <Badge variant="secondary" className="text-xs">
                                {batchName}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-sm">—</span>
                            )
                          })()}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-sm text-muted-foreground">
                          {joined ? new Date(joined as string | Date).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button variant="ghost" size="icon" onClick={() => handleViewUser(user)} title="View Profile">
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleEditUser(user)} title="Edit User">
                              <Pencil className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            {user.role !== 'admin' && user.role !== 'principal' && user.role !== 'org_admin' && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteUser(user.id, displayName)}
                                disabled={deleting === user.id}
                                title="Delete User"
                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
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
        {!loading && users.length > 0 && (
          <CardFooter className="p-0">
            <AdminPagination
              pagination={{
                page,
                pageSize: 10,
                totalPages,
                totalItems: totalUsers || users.length,
              }}
              onPageChange={handlePageChange}
            />
          </CardFooter>
        )}
      </Card>

      {/* ── Delete Confirmation Dialog ──────────────────────────────── */}
      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, userId: null, userName: '' })}
        onConfirm={confirmDeleteUser}
        title="Delete User"
        description={`Are you sure you want to delete "${confirmDialog.userName}"? This action cannot be undone and will permanently remove the user and all their data.`}
        confirmText="Delete User"
        isLoading={deleting === confirmDialog.userId}
      />

      {/* ── View Profile Dialog ─────────────────────────────────────── */}
      <Dialog
        open={viewDialog.isOpen}
        onOpenChange={(open) => setViewDialog((prev) => ({ ...prev, isOpen: open }))}
      >
        <DialogContent className="w-[95vw] sm:max-w-3xl max-h-[90dvh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="px-6 py-4 border-b border-border bg-muted/30 flex-shrink-0 pr-12">
            <div className="flex items-center gap-3">
              {viewDialog.user?.image ? (
                <img
                  src={viewDialog.user.image}
                  alt={getDisplayName(viewDialog.user)}
                  className="w-10 h-10 rounded-full object-cover border border-border"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm border border-primary/20 shrink-0">
                  {(viewDialog.user?.name || viewDialog.user?.username || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-lg font-bold text-foreground tracking-tight">
                    {getDisplayName(viewDialog.user)}
                  </DialogTitle>
                  {viewDialog.user && (
                    <Badge className={getRoleDisplay(viewDialog.user.role).color}>
                      {getRoleDisplay(viewDialog.user.role).label}
                    </Badge>
                  )}
                </div>
                <DialogDescription className="text-sm text-muted-foreground mt-0.5">
                  {viewDialog.user?.email}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {viewLoading ? (
              <TableRowsSkeleton rows={4} />
            ) : (
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-muted/20 border border-border p-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Username</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{viewDialog.user?.username || 'N/A'}</p>
                    </div>
                    <div className="rounded-xl bg-muted/20 border border-border p-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Member Since</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">
                        {(viewDialog.user?.createdAt || viewDialog.user?.created_at || viewDialog.user?.date_joined)
                          ? new Date((viewDialog.user?.createdAt || viewDialog.user?.created_at || viewDialog.user?.date_joined) as string | Date).toLocaleDateString()
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Batch Information */}
                {viewDialog.user?.batch && typeof viewDialog.user.batch === 'object' && (
                  <>
                    <div className="space-y-4">
                      <h3 className="font-semibold flex items-center gap-2">
                        <GraduationCap className="h-4 w-4" />
                        Batch Information
                      </h3>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900 col-span-2">
                          <p className="text-xs text-muted-foreground">Batch Name</p>
                          <p className="font-medium">{viewDialog.user.batch.name}</p>
                        </div>
                        {viewDialog.user.batch.start_date && (
                          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                            <p className="text-xs text-muted-foreground">Start Date</p>
                            <p className="font-medium">
                              {new Date(viewDialog.user.batch.start_date).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                        {viewDialog.user.batch.end_date && (
                          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                            <p className="text-xs text-muted-foreground">End Date</p>
                            <p className="font-medium">
                              {new Date(viewDialog.user.batch.end_date).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                        {viewDialog.user.batch.instructor && (
                          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                            <p className="text-xs text-muted-foreground">Instructor</p>
                            <p className="font-medium">{viewDialog.user.batch.instructor}</p>
                          </div>
                        )}
                        {viewDialog.user.batch.batch_size && (
                          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                            <p className="text-xs text-muted-foreground">Batch Size</p>
                            <p className="font-medium">{viewDialog.user.batch.batch_size} students</p>
                          </div>
                        )}
                      </div>

                      {viewDialog.user.batch.description && (
                        <div className="rounded-lg border p-4">
                          <p className="text-sm font-semibold mb-2">Description</p>
                          <p className="text-sm whitespace-pre-wrap">{viewDialog.user.batch.description}</p>
                        </div>
                      )}
                    </div>
                    <Separator />
                  </>
                )}

                {/* Company Profile */}
                {viewDialog.user?.role === 'company' && companyProfile && (
                  <>
                    <div className="space-y-4">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        Company Details
                      </h3>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                          <p className="text-xs text-muted-foreground">Company Name</p>
                          <p className="font-medium">{companyProfile.company_name || getDisplayName(viewDialog.user)}</p>
                        </div>
                        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                          <p className="text-xs text-muted-foreground">Verification Status</p>
                          <p className="font-medium">{companyProfile.is_verified ? 'Verified' : 'Not verified'}</p>
                        </div>
                        {companyProfile.website && (
                          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                            <p className="text-xs text-muted-foreground">Website</p>
                            <a
                              href={companyProfile.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-blue-600 hover:underline break-all"
                            >
                              {companyProfile.website}
                            </a>
                          </div>
                        )}
                        {companyProfile.phone && (
                          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                            <p className="text-xs text-muted-foreground">Phone</p>
                            <p className="font-medium">{companyProfile.phone}</p>
                          </div>
                        )}
                        {companyProfile.industry && (
                          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                            <p className="text-xs text-muted-foreground">Industry</p>
                            <p className="font-medium">{companyProfile.industry}</p>
                          </div>
                        )}
                        {companyProfile.company_size && (
                          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                            <p className="text-xs text-muted-foreground">Company Size</p>
                            <p className="font-medium">{companyProfile.company_size}</p>
                          </div>
                        )}
                      </div>

                      {(companyProfile.contact_person_name || companyProfile.contact_email || companyProfile.contact_phone) && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-semibold text-muted-foreground">Recruiter Contact</h4>
                          <div className="grid grid-cols-2 gap-4">
                            {(companyProfile.contact_person_name || companyProfile.contact_person) && (
                              <div className="rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">Contact Person</p>
                                <p className="font-medium">{companyProfile.contact_person_name || companyProfile.contact_person}</p>
                                {companyProfile.contact_person_designation && (
                                  <p className="text-sm text-muted-foreground">{companyProfile.contact_person_designation}</p>
                                )}
                              </div>
                            )}
                            {companyProfile.contact_email && (
                              <div className="rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">Contact Email</p>
                                <p className="font-medium break-all">{companyProfile.contact_email}</p>
                              </div>
                            )}
                            {companyProfile.contact_phone && (
                              <div className="rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">Contact Phone</p>
                                <p className="font-medium">{companyProfile.contact_phone}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {(companyProfile.address || companyProfile.city || companyProfile.state || companyProfile.pincode || companyProfile.headquarters) && (
                        <div className="rounded-lg border p-4">
                          <p className="text-sm font-semibold mb-2">Location</p>
                          <p className="text-sm whitespace-pre-wrap">
                            {[
                              companyProfile.address,
                              companyProfile.city,
                              companyProfile.state,
                              companyProfile.pincode,
                            ].filter(Boolean).join(', ') || companyProfile.headquarters}
                          </p>
                        </div>
                      )}

                      {companyProfile.description && (
                        <div className="rounded-lg border p-4">
                          <p className="text-sm font-semibold mb-2">Company Description</p>
                          <p className="text-sm whitespace-pre-wrap">{companyProfile.description}</p>
                        </div>
                      )}
                    </div>
                    <Separator />
                  </>
                )}

                {/* Summary */}
                {viewDialog.user?.summary && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        Professional Summary
                      </h3>
                      <div className="rounded-lg border p-4">
                        <p className="text-sm whitespace-pre-wrap">{viewDialog.user.summary}</p>
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Work Experience */}
                {viewDialog.user?.work_experience && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        Work Experience
                      </h3>
                      {renderField(viewDialog.user.work_experience)}
                    </div>
                    <Separator />
                  </>
                )}

                {/* Education */}
                {viewDialog.user?.education && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <GraduationCap className="h-4 w-4" />
                        Education
                      </h3>
                      {renderField(viewDialog.user.education)}
                    </div>
                    <Separator />
                  </>
                )}

                {/* Skills */}
                {viewDialog.user?.skills && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Award className="h-4 w-4" />
                        Skills
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {Array.isArray(viewDialog.user.skills)
                          ? viewDialog.user.skills.map((skill: string, i: number) => (
                              <Badge key={i}>{skill}</Badge>
                            ))
                          : (
                              <Badge>{viewDialog.user.skills}</Badge>
                            )}
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Projects */}
                {viewDialog.user?.projects && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold">Projects</h3>
                      {renderField(viewDialog.user.projects)}
                    </div>
                    <Separator />
                  </>
                )}

                {/* Certifications */}
                {viewDialog.user?.certifications && (
                  <div className="space-y-3">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      Certifications
                    </h3>
                    {renderField(viewDialog.user.certifications)}
                  </div>
                )}

                {/* Empty state */}
                {!hasStudentProfileData(viewDialog.user) &&
                  !(viewDialog.user?.role === 'company' && hasCompanyProfileData) && (
                    <div className="flex flex-col items-center justify-center py-10 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center text-muted-foreground">
                      <User className="h-10 w-10 mb-3 opacity-40" />
                      <p className="text-sm font-medium">This user hasn&apos;t completed their profile yet.</p>
                    </div>
                  )}
              </div>
            )}
          </div>

          <DialogFooter className="px-6 py-4 border-t border-border bg-muted/20 flex-shrink-0">
            <Button variant="outline" className="rounded-xl" onClick={() => setViewDialog({ isOpen: false, user: null })}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit User Dialog ─────────────────────────────────────── */}
      <Dialog
        open={editDialog.isOpen}
        onOpenChange={(open) => {
          if (!open) {
            setEditDialog({ isOpen: false, user: null });
            setEditForm({ first_name: '', last_name: '', email: '' });
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={submitEditUser}>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>
                Update the user's basic information. Their email will also be used to log in.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">First Name</label>
                <Input
                  value={editForm.first_name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, first_name: e.target.value }))}
                  placeholder="First Name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Last Name</label>
                <Input
                  value={editForm.last_name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, last_name: e.target.value }))}
                  placeholder="Last Name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Email Address</label>
                <Input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Email Address"
                />
                <p className="text-xs text-muted-foreground">
                  This will immediately become their new login username.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditDialog({ isOpen: false, user: null })} disabled={isEditing}>
                Cancel
              </Button>
              <Button type="submit" disabled={isEditing} className="bg-primary hover:bg-primary/90 text-white">
                {isEditing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ManageUsersTab
