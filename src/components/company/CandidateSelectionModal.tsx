'use client'

import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Search, Loader2, ChevronLeft, ChevronRight, CheckSquare, Square, XCircle } from 'lucide-react'
import { useDebounce } from '@/hooks/use-debounce'
import { apiFetch } from '@/lib/api'

interface CandidateSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  jobId: number | null
  orgId: number | null
  selectedCandidateIds: number[]
  onSelectionChange: (ids: number[]) => void
}

interface Application {
  id: number
  status: string
  student: {
    id: number
    student_name: string
    email: string
    roll_number: string
    branch: string
    semester: string
  }
}

export default function CandidateSelectionModal({
  isOpen,
  onClose,
  jobId,
  orgId,
  selectedCandidateIds,
  onSelectionChange,
}: CandidateSelectionModalProps) {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearch = useDebounce(searchQuery, 300)
  
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  // Local state for selections while modal is open, syncs when saved
  const [localSelection, setLocalSelection] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (isOpen) {
      setLocalSelection(new Set(selectedCandidateIds))
      fetchCandidates(1, '')
    } else {
      setSearchQuery('')
      setCurrentPage(1)
    }
  }, [isOpen, selectedCandidateIds])

  useEffect(() => {
    if (isOpen && jobId && orgId) {
      fetchCandidates(1, debouncedSearch)
    }
  }, [debouncedSearch])

  const fetchCandidates = async (page: number, search: string) => {
    if (!jobId || !orgId) return
    
    setLoading(true)
    try {
      const res = await apiFetch(`/company/job-applications/${jobId}/?org_id=${orgId}&page=${page}&page_size=8&search=${encodeURIComponent(search)}`)
      if (res.ok) {
        const data = await res.json()
        setApplications(data.applications || [])
        setTotalPages(data.total_pages || 1)
        setTotalItems(data.total || 0)
        setCurrentPage(page)
      }
    } catch (error) {
      console.error('Failed to fetch candidates:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleSelection = (userId: number) => {
    setLocalSelection(prev => {
      const next = new Set(prev)
      if (next.has(userId)) {
        next.delete(userId)
      } else {
        next.add(userId)
      }
      return next
    })
  }

  const toggleAllOnPage = () => {
    const pageUserIds = applications.map(a => a.student?.id).filter(Boolean) as number[]
    const allSelected = pageUserIds.length > 0 && pageUserIds.every(id => localSelection.has(id))
    
    setLocalSelection(prev => {
      const next = new Set(prev)
      if (allSelected) {
        pageUserIds.forEach(id => next.delete(id))
      } else {
        pageUserIds.forEach(id => next.add(id))
      }
      return next
    })
  }

  const handleSave = () => {
    onSelectionChange(Array.from(localSelection))
    onClose()
  }

  const pageUserIds = applications.map(a => a.student?.id).filter(Boolean) as number[]
  const allPageSelected = pageUserIds.length > 0 && pageUserIds.every(id => localSelection.has(id))
  const somePageSelected = pageUserIds.length > 0 && pageUserIds.some(id => localSelection.has(id)) && !allPageSelected

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent aria-describedby={undefined} className="max-w-4xl w-[90vw] h-[80vh] p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl rounded-2xl">
        
        {/* Header */}
        <DialogHeader className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">
                Select Candidates
              </DialogTitle>
              <p className="text-sm text-slate-500 mt-1">
                Choose specific candidates for this interview assignment.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm font-semibold bg-purple-50 text-purple-700 px-3 py-1.5 rounded-full">
                {localSelection.size} Selected
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Search */}
        <div className="px-6 py-3 border-b border-slate-100 bg-slate-50/50 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, or USN..."
              className="w-full h-10 pl-9 pr-4 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-slate-50/30">
          <div className="w-full min-w-[700px]">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead className="sticky top-0 z-10 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                <tr>
                  <th className="py-3 px-6 w-[60px]">
                    <button
                      onClick={toggleAllOnPage}
                      className="text-slate-400 hover:text-purple-600 transition-colors"
                    >
                      {allPageSelected ? (
                        <CheckSquare className="w-5 h-5 text-purple-600" />
                      ) : somePageSelected ? (
                        <div className="relative">
                          <Square className="w-5 h-5" />
                          <div className="absolute inset-0 m-auto w-2.5 h-2.5 bg-purple-600 rounded-[2px]" />
                        </div>
                      ) : (
                        <Square className="w-5 h-5" />
                      )}
                    </button>
                  </th>
                  <th className="py-3 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Candidate</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Academic Info</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center">
                      <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-2" />
                      <p className="text-sm text-slate-500">Loading candidates...</p>
                    </td>
                  </tr>
                ) : applications.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-500 text-sm">
                      {searchQuery ? 'No candidates found matching your search.' : 'No candidates available.'}
                    </td>
                  </tr>
                ) : (
                  applications.map((app) => {
                    const student = app.student
                    if (!student) return null;
                    const isSelected = localSelection.has(student.id)
                    
                    return (
                      <tr 
                        key={app.id} 
                        className={`hover:bg-slate-50 transition-colors cursor-pointer ${isSelected ? 'bg-purple-50/30' : ''}`}
                        onClick={() => toggleSelection(student.id)}
                      >
                        <td className="py-4 px-6 align-middle">
                          <button className="text-slate-400 hover:text-purple-600 transition-colors focus:outline-none cursor-pointer">
                            {isSelected ? (
                              <CheckSquare className="w-5 h-5 text-purple-600" />
                            ) : (
                              <Square className="w-5 h-5" />
                            )}
                          </button>
                        </td>
                        <td className="py-4 px-6 align-middle">
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-slate-800">
                              {student.student_name}
                            </span>
                            <span className="text-xs text-slate-500">{student.email}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 align-middle">
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-slate-700">USN: {student.roll_number || 'N/A'}</span>
                            <span className="text-[11px] text-slate-500">{student.branch || 'Unknown'} - Sem {student.semester || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 align-middle">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold capitalize
                            ${app.status === 'applied' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                              app.status === 'shortlisted' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                              app.status === 'rejected' ? 'bg-red-50 text-red-700 border border-red-100' :
                              'bg-slate-100 text-slate-700 border border-slate-200'}`}
                          >
                            {app.status}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination Row */}
        <div className="px-6 py-2 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
          <span className="text-sm font-medium text-slate-600">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              disabled={currentPage === 1 || loading}
              onClick={() => fetchCandidates(currentPage - 1, debouncedSearch)}
              className="text-sm font-medium bg-purple-600 hover:bg-purple-700 text-white"
            >
              Previous
            </Button>
            <Button
              size="sm"
              disabled={currentPage === totalPages || loading || totalPages === 0}
              onClick={() => fetchCandidates(currentPage + 1, debouncedSearch)}
              className="text-sm font-medium bg-purple-600 hover:bg-purple-700 text-white"
            >
              Next
            </Button>
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-white flex items-center justify-end shrink-0 gap-3">
          <Button variant="outline" onClick={onClose} className="h-9">
            Cancel
          </Button>
          <Button onClick={handleSave} className="h-9 bg-purple-600 hover:bg-purple-700 text-white">
            Confirm Selection ({localSelection.size})
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
