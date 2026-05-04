'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Trash2, FileText, Calendar, User, Pencil } from 'lucide-react'
import { toast } from 'sonner'
import ConfirmationDialog from '@/components/ui/confirmation-dialog'
import { apiFetch } from '@/lib/api'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'

interface Interview {
  id: string
  name?: string
  title: string
  description: string
  role?: string
  difficulty_level?: string
  interview_type?: string
  questions?: any[]
  // createdBy may be a raw ID, a name, or an email — we resolve it below
  createdBy: string
  createdByName?: string
  createdByEmail?: string
  createdAt: string
  difficulty?: string
  questionsCount?: number
  submissionsCount?: number
  assignedCount?: number
}

// Thin in-memory cache so we only fetch each creator once per page load
const creatorCache: Record<string, { name: string | null; email: string }> = {}

const ManageInterviewsTab = () => {
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalInterviews, setTotalInterviews] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [saving, setSaving] = useState<string | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean
    interviewId: string | null
    interviewTitle: string
  }>({
    isOpen: false,
    interviewId: null,
    interviewTitle: '',
  })
  const [editDialog, setEditDialog] = useState<{
    isOpen: boolean
    interview: Interview | null
    name: string
    description: string
    role: string
    difficultyLevel: string
  }>({
    isOpen: false,
    interview: null,
    name: '',
    description: '',
    role: '',
    difficultyLevel: 'Medium',
  })

  useEffect(() => {
    fetchInterviews(1)
  }, [])

  /**
   * Resolve a createdBy value to a human-readable label.
   * If it looks like a UUID / numeric ID we hit /admin/users/{id}/ to get the
   * name & email. Plain names / emails are returned as-is immediately.
   */
  const resolveCreator = async (
    createdBy: string
  ): Promise<{ name: string | null; email: string }> => {
    if (!createdBy) return { name: null, email: '' }

    // Already a display-friendly value — skip lookup
    if (createdBy.includes('@') || (createdBy.includes(' ') && createdBy.length < 60)) {
      return { name: createdBy, email: '' }
    }

    if (creatorCache[createdBy]) return creatorCache[createdBy]

    try {
      const res = await apiFetch(`/admin/users/${createdBy}/`)
      if (res.ok) {
        const user = await res.json()
        const resolved = {
          name:
            user.name ||
            `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
            null,
          email: user.email || '',
        }
        creatorCache[createdBy] = resolved
        return resolved
      }
    } catch {
      // silently fall through
    }

    // Could not resolve — surface the raw value so something is always shown
    creatorCache[createdBy] = { name: null, email: createdBy }
    return creatorCache[createdBy]
  }

  const fetchInterviews = async (pageNumber: number = 1) => {
    try {
      setLoading(true)
      const res = await apiFetch(`/admin/interviews/?page=${pageNumber}&page_size=10`)
      if (!res.ok) throw new Error('Failed to fetch interviews')
      const data = await res.json()
      const items: Interview[] = Array.isArray(data) ? data : data.interviews || []
      // pagination metadata
      if (!Array.isArray(data)) {
        setPage(data.page || pageNumber)
        setTotalPages(data.total_pages || data.total_pages === 0 ? data.total_pages : Math.max(1, Math.ceil((data.total_interviews || items.length) / 10)))
        setTotalInterviews(typeof data.total_interviews === 'number' ? data.total_interviews : null)
      }

      const mapped = items.map((interview) => ({
        ...interview,
        questionsCount: Array.isArray(interview.questions)
          ? interview.questions.length
          : interview.questionsCount,
      }))

      setInterviews(mapped)

      // Resolve creator names in the background and patch state incrementally
      mapped.forEach(async (interview) => {
        if (!interview.createdBy) return
        const creator = await resolveCreator(interview.createdBy)
        setInterviews((prev) =>
          prev.map((i) =>
            i.id === interview.id
              ? {
                  ...i,
                  createdByName: creator.name ?? creator.email ?? i.createdBy,
                  createdByEmail: creator.email,
                }
              : i
          )
        )
      })
    } catch (error) {
      console.error('Error fetching interviews:', error)
      toast.error('Failed to load interviews')
    } finally {
      setLoading(false)
    }
  }

  /** Best human-readable label for the creator */
  const creatorLabel = (interview: Interview) =>
    interview.createdByName ||
    interview.createdByEmail ||
    interview.createdBy ||
    'Unknown'

  const handleDeleteInterview = (interviewId: string, interviewTitle: string) => {
    setConfirmDialog({ isOpen: true, interviewId, interviewTitle })
  }

  const handleEditInterview = (interview: Interview) => {
    setEditDialog({
      isOpen: true,
      interview,
      name: interview.title || interview.name || '',
      description: interview.description || '',
      role: interview.role || '',
      difficultyLevel: interview.difficulty || interview.difficulty_level || 'Medium',
    })
  }

  const saveInterviewEdits = async () => {
    if (!editDialog.interview) return
    if (!editDialog.name.trim()) {
      toast.error('Interview name is required')
      return
    }

    try {
      setSaving(editDialog.interview.id)
      const res = await apiFetch('/admin/interviews/', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interviewId: editDialog.interview.id,
          name: editDialog.name.trim(),
          description: editDialog.description,
          role: editDialog.role,
          difficultyLevel: editDialog.difficultyLevel,
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to update interview')

      const updatedInterview = data.interview || {}
      setInterviews((current) =>
        current.map((interview) =>
          interview.id === editDialog.interview?.id
            ? {
                ...interview,
                ...updatedInterview,
                title: updatedInterview.title || updatedInterview.name || editDialog.name.trim(),
                description: updatedInterview.description ?? editDialog.description,
                role: updatedInterview.role ?? editDialog.role,
                difficulty:
                  updatedInterview.difficulty ||
                  updatedInterview.difficulty_level ||
                  editDialog.difficultyLevel,
                difficulty_level: updatedInterview.difficulty_level || editDialog.difficultyLevel,
              }
            : interview
        )
      )

      toast.success('Interview updated successfully')
      closeEditDialog()
    } catch (error) {
      console.error('Error updating interview:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to update interview')
    } finally {
      setSaving(null)
    }
  }

  const confirmDeleteInterview = async () => {
    if (!confirmDialog.interviewId) return

    try {
      setDeleting(confirmDialog.interviewId)
      const res = await apiFetch('/admin/interviews/', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interviewId: confirmDialog.interviewId }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to delete interview')
      }

      toast.success('Interview deleted successfully')
      // Refresh current page to reflect removal (keeps pagination consistent)
      fetchInterviews(page)
      setConfirmDialog({ isOpen: false, interviewId: null, interviewTitle: '' })
    } catch (error) {
      console.error('Error deleting interview:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to delete interview')
    } finally {
      setDeleting(null)
    }
  }

  const closeConfirmDialog = () =>
    setConfirmDialog({ isOpen: false, interviewId: null, interviewTitle: '' })

  const closeEditDialog = () =>
    setEditDialog({
      isOpen: false,
      interview: null,
      name: '',
      description: '',
      role: '',
      difficultyLevel: 'Medium',
    })

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading interviews...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Manage Interviews ({interviews.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {interviews.length === 0 ? (
            <p className="text-muted-foreground">No interviews found.</p>
          ) : (
            <div className="space-y-4">
              {interviews.map((interview) => (
                <div
                  key={interview.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:border-blue-300 transition-colors"
                >
                  <div className="flex-1">
                    <h3 className="font-medium">{interview.title || interview.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {interview.description || 'No description'}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {creatorLabel(interview)}
                      </div>
                      <div className="flex items-center gap-1">
  <Calendar className="h-3 w-3" />
  {interview.createdAt || (interview as any).created_at
    ? new Date(interview.createdAt || (interview as any).created_at).toLocaleDateString()
    : 'N/A'}
</div>
                      {interview.interview_type && (
                        <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 rounded">
                          {interview.interview_type}
                        </span>
                      )}
                      {interview.role && (
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900 rounded">
                          {interview.role}
                        </span>
                      )}
                      {(interview.difficulty || interview.difficulty_level) && (
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">
                          {interview.difficulty || interview.difficulty_level}
                        </span>
                      )}
                      {interview.questionsCount !== undefined && (
                        <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 rounded">
                          {interview.questionsCount} Questions
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() =>
                        handleDeleteInterview(
                          interview.id,
                          interview.title || interview.name || ''
                        )
                      }
                      disabled={deleting === interview.id}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      {deleting === interview.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

        {/* Pagination controls */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Page {page} of {totalPages}{totalInterviews ? ` — ${totalInterviews} interviews` : ''}</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => { if (page > 1) { fetchInterviews(page - 1) } }} disabled={page <= 1}>
              Previous
            </Button>
            <Button onClick={() => { if (page < totalPages) { fetchInterviews(page + 1) } }} disabled={page >= totalPages}>
              Next
            </Button>
          </div>
        </div>

      {/* ── Delete confirmation ───────────────────────────────────────── */}
      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={closeConfirmDialog}
        onConfirm={confirmDeleteInterview}
        title="Delete Interview"
        description={`Are you sure you want to delete "${confirmDialog.interviewTitle}"? This will also remove all assignments for this interview. This action cannot be undone.`}
        confirmText="Delete Interview"
        isLoading={deleting === confirmDialog.interviewId}
      />

      {/* ── Edit dialog ───────────────────────────────────────────────── */}
      <Dialog open={editDialog.isOpen} onOpenChange={(open) => !open && closeEditDialog()}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Interview</DialogTitle>
            <DialogDescription>
              Update the interview metadata. Existing questions stay unchanged.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="interview-name">Interview Name</Label>
              <Input
                id="interview-name"
                value={editDialog.name}
                onChange={(e) => setEditDialog((current) => ({ ...current, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interview-role">Role</Label>
              <Input
                id="interview-role"
                value={editDialog.role}
                onChange={(e) => setEditDialog((current) => ({ ...current, role: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interview-difficulty">Difficulty</Label>
              <Select
                value={editDialog.difficultyLevel}
                onValueChange={(value) =>
                  setEditDialog((current) => ({ ...current, difficultyLevel: value }))
                }
              >
                <SelectTrigger id="interview-difficulty">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Easy">Easy</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="interview-description">Description</Label>
              <Textarea
                id="interview-description"
                value={editDialog.description}
                onChange={(e) =>
                  setEditDialog((current) => ({ ...current, description: e.target.value }))
                }
                className="min-h-28"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeEditDialog}>
              Cancel
            </Button>
            <Button
              onClick={saveInterviewEdits}
              disabled={saving === editDialog.interview?.id}
            >
              {saving === editDialog.interview?.id ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ManageInterviewsTab
