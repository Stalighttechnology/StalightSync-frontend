// =============================================================================
// OnboardingRequests.tsx - Admin Onboarding Requests Management Page
// =============================================================================
// ✅ FIXED: Logo preview and MOU view/download functionality
// =============================================================================

import React, { useState, useEffect } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle, 
  XCircle, 
  Building2, 
  Mail, 
  Phone, 
  Globe, 
  MapPin, 
  User,
  FileText,
  Download,
  Eye,
  Image as ImageIcon,
  Loader2,
  Search,
  Filter,
  Calendar,
  Eye as ViewIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { API } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Main page component
const OnboardingRequests: React.FC = () => {
  const [requests, setRequests] = useState<OnboardingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<OnboardingRequest | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [counts, setCounts] = useState({ all: 0, pending: 0, approved: 0, rejected: 0, paused: 0 });

  useEffect(() => {
    fetchRequests();
  }, [page, statusFilter, debouncedSearch]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(debouncedSearch && { search: debouncedSearch }),
      });

      const response = await API.get(`/admin/onboarding-requests/?${params}`);
      setRequests(response.data.requests || []);
      setTotalPages(response.data.total_pages || 1);
      setCounts(response.data.counts || { all: 0, pending: 0, approved: 0, rejected: 0, paused: 0 });
    } catch (error: any) {
      toast.error('Failed to load onboarding requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = () => {
    fetchRequests();
    setIsDialogOpen(false);
    setSelectedRequest(null);
  };

  const handleReject = () => {
    fetchRequests();
    setIsDialogOpen(false);
    setSelectedRequest(null);
  };

  const openApprovalDialog = (request: OnboardingRequest) => {
    setSelectedRequest(request);
    setIsDialogOpen(true);
  };

  const isBackendPaginated = requests.length <= pageSize && totalPages > 1;
  const computedTotalPages = isBackendPaginated ? totalPages : (Math.ceil(requests.length / pageSize) || 1);
  const displayRequests = isBackendPaginated ? requests : requests.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Onboarding Requests</h2>
        <p className="text-gray-600 dark:text-gray-300">Review and manage company onboarding requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: "All Requests", value: counts.all, theme: "blue" as const, subtext: "Total registrations" },
          { label: "Pending", value: counts.pending, theme: "orange" as const, subtext: "Awaiting review" },
          { label: "Approved", value: counts.approved, theme: "emerald" as const, subtext: "Active companies" },
          { label: "Paused", value: counts.paused, theme: "purple" as const, subtext: "Temporarily disabled" },
          { label: "Rejected", value: counts.rejected, theme: "rose" as const, subtext: "Declined requests" },
        ].map(({ label, value, theme, subtext }) => {
          const themeClasses = {
            blue: {
              bg: "bg-blue-50/40 dark:bg-blue-950/10",
              border: "border-blue-100 dark:border-blue-900/30",
              text: "text-blue-600 dark:text-blue-400",
              iconBg: "bg-blue-100/60 dark:bg-blue-900/30",
              iconColor: "text-blue-600 dark:text-blue-400"
            },
            orange: {
              bg: "bg-orange-50/40 dark:bg-orange-950/10",
              border: "border-orange-100 dark:border-orange-900/30",
              text: "text-orange-600 dark:text-orange-400",
              iconBg: "bg-orange-100/60 dark:bg-orange-900/30",
              iconColor: "text-orange-600 dark:text-orange-400"
            },
            emerald: {
              bg: "bg-emerald-50/40 dark:bg-emerald-950/10",
              border: "border-emerald-100 dark:border-emerald-900/30",
              text: "text-emerald-600 dark:text-emerald-400",
              iconBg: "bg-emerald-100/60 dark:bg-emerald-900/30",
              iconColor: "text-emerald-600 dark:text-emerald-400"
            },
            purple: {
              bg: "bg-purple-50/40 dark:bg-purple-950/10",
              border: "border-purple-100 dark:border-purple-900/30",
              text: "text-purple-600 dark:text-purple-400",
              iconBg: "bg-purple-100/60 dark:bg-purple-900/30",
              iconColor: "text-purple-600 dark:text-purple-400"
            },
            rose: {
              bg: "bg-rose-50/40 dark:bg-rose-950/10",
              border: "border-rose-100 dark:border-rose-900/30",
              text: "text-rose-600 dark:text-rose-400",
              iconBg: "bg-rose-100/60 dark:bg-rose-900/30",
              iconColor: "text-rose-600 dark:text-rose-400"
            }
          };
          const cfg = themeClasses[theme] || themeClasses.blue;
          return (
            <div
              key={label}
              className={`relative rounded-2xl border ${cfg.bg} ${cfg.border}
                shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group backdrop-blur-md`}
            >
              <div className="p-5 pl-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      {label}
                    </p>
                    <div className={`text-3xl font-black ${cfg.text} tracking-tight leading-none`}>
                      {loading ? "–" : value}
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-3.5 font-medium">
                      {subtext}
                    </p>
                  </div>

                  <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${cfg.iconBg}`}>
                    <span className="flex items-center justify-center w-4 h-4" style={{ color: "currentColor" }}>
                      <Building2 className={`w-4 h-4 ${cfg.iconColor}`} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 w-full">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by company name or email..."
                  className="pl-9 w-full"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Requests List */}
      <Card>
        <CardHeader>
          <CardTitle>Requests ({counts.all})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Building2 className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="font-medium">No onboarding requests found</p>
              <p className="text-sm">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayRequests.map((request) => {
                const requestLogoUrl = toAbsoluteAssetUrl(request.logo_url || request.logo);
                return (
                  <div
                    key={request.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-5 hover:shadow-md transition-all duration-200 bg-white dark:bg-slate-900"
                  >
                    <div className="flex flex-col sm:flex-row items-start gap-4 justify-between">
                      <div className="flex flex-col sm:flex-row items-start gap-4 flex-1">
                        {/* Company Logo / Placeholder */}
                        <div className="w-14 h-14 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
                          {requestLogoUrl ? (
                            <img
                              src={requestLogoUrl}
                              alt={`${request.company_name} logo`}
                              className="w-full h-full object-contain p-1"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const parent = e.currentTarget.parentElement;
                                if (parent) {
                                  // Avoid duplicate fallback creation
                                  if (!parent.querySelector('.logo-fallback')) {
                                    const fallback = document.createElement('div');
                                    fallback.className = "logo-fallback text-md font-bold text-gray-500 dark:text-gray-400";
                                    fallback.innerText = (request.company_name || "CO").substring(0, 2).toUpperCase();
                                    parent.appendChild(fallback);
                                  }
                                }
                              }}
                            />
                          ) : (
                            <div className="text-md font-bold text-gray-500 dark:text-gray-400">
                              {(request.company_name || "CO").substring(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>

                        {/* Request Details */}
                        <div className="flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-lg text-gray-900 dark:text-white leading-tight">
                              {request.company_name}
                            </h3>
                            <Badge
                              variant={
                                request.status === 'pending' ? 'secondary' :
                                request.status === 'approved' ? 'default' :
                                'destructive'
                              }
                              className={request.status === 'paused' || (request.status === 'approved' && request.access_enabled === false) ? "!bg-orange-500 hover:!bg-orange-600 !text-white" : ""}
                            >
                              {request.status === 'paused' ? "Paused" : (request.status === 'approved' && request.access_enabled === false ? "Paused" : request.status_display)}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-gray-600 dark:text-gray-300">
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-gray-400" />
                              <span className="truncate">{request.email}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-gray-400" />
                              <span>{request.phone}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-400" />
                              <span>{request.contact_person_name}</span>
                            </div>
                            {request.source !== 'company_organization' && request.created_at && (
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span>{new Date(request.created_at).toLocaleDateString()}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex sm:self-center gap-2 mt-4 sm:mt-0 w-full sm:w-auto">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openApprovalDialog(request)}
                          className="gap-2 w-full sm:w-auto justify-center hover:bg-gray-100 dark:hover:bg-slate-800"
                        >
                          <ViewIcon className="w-4 h-4" />
                          Review Request
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {computedTotalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page <= 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-3">
                Page {page} of {computedTotalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage(Math.min(computedTotalPages, page + 1))}
                disabled={page >= computedTotalPages}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approval Dialog */}
      {selectedRequest && (
        <AdminOnboardingApproval
          request={selectedRequest}
          isOpen={isDialogOpen}
          onClose={() => {
            setIsDialogOpen(false);
            setSelectedRequest(null);
          }}
          onApproved={handleApprove}
          onRejected={handleReject}
        />
      )}
    </div>
  );
};

export default OnboardingRequests;
interface OnboardingRequest {
  id: number;
  mapping_id?: number;
  source?: 'onboarding' | 'company_organization';
  access_enabled?: boolean;
  company_name: string;
  email: string;
  phone: string;
  website?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  logo?: string;
  logo_url?: string;  // ✅ Absolute URL from backend
  mou?: string;
  mou_url?: string;   // ✅ Absolute URL from backend
  contact_person_name: string;
  contact_person_email: string;
  contact_person_phone: string;
  contact_person_designation: string;
  status: 'pending' | 'approved' | 'rejected' | 'paused';
  status_display: string;
  remarks?: string;
  created_at: string;
  updated_at: string;
  pause_reason?: string;
  paused_at?: string;
}

const toAbsoluteAssetUrl = (url?: string) => {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;

  const apiBase = (import.meta as any)?.env?.VITE_API_URL || '/api';
  const origin = apiBase.replace(/\/api\/?$/, '');
  return `${origin}${url.startsWith('/') ? url : `/${url}`}`;
};

interface AdminOnboardingApprovalProps {
  request: OnboardingRequest;
  isOpen: boolean;
  onClose: () => void;
  onApproved: () => void;
  onRejected: () => void;
}

const AdminOnboardingApproval: React.FC<AdminOnboardingApprovalProps> = ({
  request,
  isOpen,
  onClose,
  onApproved,
  onRejected
}) => {
  const [isPauseConfirmOpen, setIsPauseConfirmOpen] = useState(false);
  const [isPausing, setIsPausing] = useState(false);
  const [isResuming, setIsResuming] = useState(false);
  const [pauseReason, setPauseReason] = useState('');
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [remarks, setRemarks] = useState('');
  const logoUrl = toAbsoluteAssetUrl(request.logo_url);
  const mouUrl = toAbsoluteAssetUrl(request.mou_url);

  // ✅ Handle logo view in full size
  const handleViewLogo = () => {
    if (logoUrl) {
      window.open(logoUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // ✅ Handle MOU view in new tab
  const handleViewMOU = () => {
    if (mouUrl) {
      window.open(mouUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // ✅ Handle MOU download
  const handleDownloadMOU = async () => {
    if (mouUrl) {
      try {
        const response = await fetch(mouUrl);
        if (!response.ok) throw new Error('Network response was not ok');
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `MOU_${request.company_name}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
        toast.success('MOU download started');
      } catch (err) {
        console.error('Failed to download MOU:', err);
        // Fallback to direct navigation if fetch is blocked (CORS)
        const link = document.createElement('a');
        link.href = mouUrl;
        link.target = '_blank';
        link.download = `MOU_${request.company_name}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Attempting download in new tab');
      }
    }
  };

  // Handle approval
  const handleApprove = async () => {
    setIsApproving(true);
    try {
      const approveUrl = request.source === 'company_organization'
        ? `/admin/company-organizations/${request.mapping_id || request.id}/approve/`
        : `/admin/onboarding-requests/${request.id}/approve/`;
      await API.post(approveUrl);
      toast.success('Company onboarding approved successfully!');
      onApproved();
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to approve onboarding');
    } finally {
      setIsApproving(false);
    }
  };

  // Handle rejection
  const handleReject = async () => {
    if (!remarks.trim()) {
      toast.error('Please provide remarks for rejection');
      return;
    }

    setIsRejecting(true);
    try {
      const rejectUrl = request.source === 'company_organization'
        ? `/admin/company-organizations/${request.mapping_id || request.id}/reject/`
        : `/admin/onboarding-requests/${request.id}/reject/`;
      await API.post(rejectUrl, {
        remarks
      });
      toast.success('Company onboarding rejected');
      onRejected();
      onClose();
      setShowRejectDialog(false);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to reject onboarding');
    } finally {
      setIsRejecting(false);
    }
  };

  // Handle pause
  const handlePauseRequest = async () => {
    if (!request?.mapping_id) {
      toast.error('Only organization access requests can be paused');
      return;
    }
    if (!pauseReason.trim()) {
      toast.error('Please provide a reason for pausing access');
      return;
    }
    
    setIsPausing(true);
    try {
      await API.post(`/admin/company-organizations/${request.mapping_id}/pause/`, {
        reason: pauseReason
      });
      toast.success('Organization access paused successfully');
      try { onApproved(); } catch (e) {}
      setIsPauseConfirmOpen(false);
    } catch (error: any) {
      toast.error(error?.response?.data?.error || 'Failed to pause access');
    } finally {
      setIsPausing(false);
    }
  };

  // Handle resume
  const handleResumeRequest = async () => {
    if (!request?.mapping_id) {
      toast.error('Only organization access requests can be resumed');
      return;
    }
    
    setIsResuming(true);
    try {
      await API.post(`/admin/company-organizations/${request.mapping_id}/resume/`);
      toast.success('Organization access resumed successfully');
      try { onApproved(); } catch (e) {}
    } catch (error: any) {
      toast.error(error?.response?.data?.error || 'Failed to resume access');
    } finally {
      setIsResuming(false);
    }
  };

  return (
    <>
      {/* Main Approval Dialog */}
      <Dialog open={isOpen && !showRejectDialog} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 px-6 pt-6">
              <Building2 className="h-5 w-5" />
              Review Onboarding Request
            </DialogTitle>
          </DialogHeader>

          <div className="max-h-[calc(90vh-72px)] overflow-y-auto px-6 pb-6">
          <div className="space-y-6">
            {/* Status Badge */}
            <div className="flex items-center justify-between">
              <Badge 
                variant={
                  request.status === 'pending' ? 'secondary' :
                  request.status === 'approved' ? 'default' :
                  'destructive'
                }
                className={request.status === 'approved' && request.access_enabled === false ? "!bg-orange-500 hover:!bg-orange-600 !text-white" : ""}
              >
                {request.status === 'approved' && request.access_enabled === false ? "Paused" : request.status_display}
              </Badge>
              {request.source !== 'company_organization' && request.created_at && (
                <span className="text-sm text-muted-foreground">
                  Submitted: {new Date(request.created_at).toLocaleDateString()}
                </span>
              )}
            </div>

            {/* ✅ LOGO PREVIEW SECTION */}
            {request.source !== 'company_organization' && (
              <div className="border rounded-lg p-4 bg-slate-50 dark:bg-slate-900">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Company Logo
                </h3>
                {logoUrl ? (
                  <div className="space-y-3">
                    {/* Logo Preview */}
                    <div className="flex items-center gap-4">
                      <div className="w-32 h-32 border-2 border-dashed rounded-lg overflow-hidden bg-white dark:bg-slate-800 flex items-center justify-center">
                        <img
                          src={logoUrl}
                          alt={`${request.company_name} logo`}
                          className="max-w-full max-h-full object-contain"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground mb-2">
                          Logo uploaded successfully
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleViewLogo}
                          className="gap-2"
                        >
                          <Eye className="h-4 w-4" />
                          View Full Size
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No logo uploaded</p>
                )}
              </div>
            )}

            {/* ✅ MOU SECTION */}
            {request.source !== 'company_organization' && (
              <div className="border rounded-lg p-4 bg-slate-50 dark:bg-slate-900">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Memorandum of Understanding (MOU)
                </h3>
                {mouUrl ? (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      MOU document uploaded
                    </p>
                    <div className="flex gap-2">
                      {/* View Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleViewMOU}
                        className="gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        View MOU
                      </Button>
                      {/* Download Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownloadMOU}
                        className="gap-2"
                      >
                        <Download className="h-4 w-4" />
                        Download MOU
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No MOU uploaded</p>
                )}
              </div>
            )}

            {/* Company Details */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold mb-3">Company Information</h3>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <Building2 className="h-4 w-4 mt-1 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{request.company_name}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Mail className="h-4 w-4 mt-1 text-muted-foreground" />
                    <div>
                      <p className="text-sm">{request.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone className="h-4 w-4 mt-1 text-muted-foreground" />
                    <div>
                      <p className="text-sm">{request.phone}</p>
                    </div>
                  </div>
                  {request.website && (
                    <div className="flex items-start gap-2">
                      <Globe className="h-4 w-4 mt-1 text-muted-foreground" />
                      <div>
                        <a 
                          href={request.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline"
                        >
                          {request.website}
                        </a>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 mt-1 text-muted-foreground" />
                    <div>
                      <p className="text-sm">
                        {request.address}, {request.city}, {request.state} - {request.pincode}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Contact Person</h3>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <User className="h-4 w-4 mt-1 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{request.contact_person_name}</p>
                      <p className="text-xs text-muted-foreground">{request.contact_person_designation}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Mail className="h-4 w-4 mt-1 text-muted-foreground" />
                    <div>
                      <p className="text-sm">{request.contact_person_email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone className="h-4 w-4 mt-1 text-muted-foreground" />
                    <div>
                      <p className="text-sm">{request.contact_person_phone}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {request.status === 'pending' && (
              <div className="sticky bottom-0 flex flex-col gap-3 border-t bg-background/95 pt-4 pb-1 backdrop-blur sm:flex-row">

                <Button
                  type="button"
                  onClick={handleApprove}
                  disabled={isApproving}
                  className="flex-1 !border !border-green-700 !bg-green-600 !text-white hover:!bg-green-700"
                >
                  {isApproving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Approving...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Approve Onboarding
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowRejectDialog(true)}
                  variant="destructive"
                  className="flex-1 !bg-red-600 !text-white hover:!bg-red-700"
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  Reject
                </Button>
              </div>
            )}

            {/* Remarks (if rejected) */}
            {request.status === 'rejected' && request.remarks && (
              <div className="border rounded-lg p-4 bg-red-50 dark:bg-red-950">
                <h3 className="font-semibold mb-2 text-red-900 dark:text-red-100">
                  Rejection Remarks
                </h3>
                <p className="text-sm text-red-800 dark:text-red-200">
                  {request.remarks}
                </p>
              </div>
            )}
            {/* Dialog Footer Buttons: Cancel + Pause/Resume Request */}
            <DialogFooter className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>

              {(request?.status === 'approved' || request?.status === 'paused') && request.source === 'company_organization' && request.mapping_id && (
                request.access_enabled ? (
                  <Button
                    variant="destructive"
                    onClick={() => setIsPauseConfirmOpen(true)}
                  >
                    Pause Access
                  </Button>
                ) : (
                  <Button
                    variant="default"
                    onClick={handleResumeRequest}
                    disabled={isResuming}
                    className="!bg-emerald-600 hover:!bg-emerald-700 !text-white"
                  >
                    {isResuming ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Resuming...
                      </>
                    ) : (
                      'Resume Access'
                    )}
                  </Button>
                )
              )}
            </DialogFooter>
          </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rejection Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Onboarding Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Reason for Rejection *
              </label>
              <Textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Provide detailed remarks for rejection..."
                rows={4}
                className="resize-none"
              />
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                onClick={() => setShowRejectDialog(false)}
                variant="outline"
                className="flex-1 !border-slate-300 !bg-white !text-slate-900 hover:!bg-slate-100 dark:!border-slate-600 dark:!bg-slate-900 dark:!text-slate-100 dark:hover:!bg-slate-800"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleReject}
                disabled={isRejecting || !remarks.trim()}
                variant="destructive"
                className="flex-1 !bg-red-600 !text-white hover:!bg-red-700"
              >
                {isRejecting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  'Confirm Rejection'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pause Confirmation Dialog */}
      <Dialog open={isPauseConfirmOpen} onOpenChange={setIsPauseConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pause Organization Access</DialogTitle>
            <DialogDescription>
              This will temporarily stop the company from creating new jobs or assigning interviews for this organization. Existing data and ongoing processes will remain accessible.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Reason for Pausing *
              </label>
              <Textarea
                value={pauseReason}
                onChange={(e) => setPauseReason(e.target.value)}
                placeholder="e.g. Placement season closed, payment pending, etc."
                rows={3}
                className="resize-none"
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsPauseConfirmOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={handlePauseRequest} disabled={isPausing || !pauseReason.trim()}>
                {isPausing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Pausing...
                  </>
                ) : (
                  'Pause Access'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
