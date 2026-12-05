// =============================================================================
// BatchAdminRecruitment.tsx - Batch Admin Recruitment Dashboard
// =============================================================================
// Shows all jobs available for the batch and student applications
// =============================================================================

import React, { useState, useEffect, useRef } from 'react';
import { DashboardSkeleton } from '@/components/common/PageSkeletons';
import { useDebounce } from '@/hooks/use-debounce';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import DashboardCard from '@/components/common/DashboardCard';
import { AdminPagination } from '@/components/common/AdminPagination';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  Briefcase,
  Users,
  FileText,
  TrendingUp,
  MapPin,
  DollarSign,
  Calendar,
  Search,
  Filter,
  Download,
  Eye,
  Building2,
  CheckCircle,
  XCircle,
  Clock,
  Target,
} from 'lucide-react';
import { toast } from 'sonner';
import { API } from '@/lib/api';

interface Batch {
  id: number;
  name: string;
  year: number;
  department: string;
  section?: string;
}

interface Job {
  id: number;
  title: string;
  company_name: string;
  company_logo_url?: string;
  location: string;
  package: number;
  job_type: string;
  job_type_display: string;
  work_mode: string;
  work_mode_display: string;
  required_skills: string;
  application_deadline: string;
  status: string;
  applicant_count: number;
  shortlisted_count: number;
  selected_count: number;
  rejected_count: number;
}

interface Application {
  id: number;
  job: number;
  job_title: string;
  company_name: string;
  company_logo_url?: string;
  student: {
    id: number;
    student_name: string;
    email: string;
    roll_number: string;
    branch: string;
    cgpa: number;
    skills: string;
  };
  status: string;
  applied_at: string;
  interview_scheduled: boolean;
  interview_date?: string;
  interview_location?: string;
}

const statusMapping: Record<string, string> = {
  applied: "Applied",
  shortlisted: "Shortlisted",
  selected: "Selected",
  rejected: "Rejected",
  offer_released: "Offer Released",
  offer_accepted: "Offer Accepted",
  offer_declined: "Offer Declined"
};

const getStatusBadge = (status: string) => {
  const normalized = status?.toLowerCase() || '';
  switch (normalized) {
    case 'applied':
      return {
        label: "Applied",
        color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-gray-300",
        icon: <Clock className="h-3 w-3 mr-1.5 opacity-70" />
      };
    case 'shortlisted':
      return {
        label: "Shortlisted",
        color: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        icon: <Target className="h-3 w-3 mr-1.5 opacity-70" />
      };
    case 'selected':
    case 'offer_accepted':
      return {
        label: normalized === 'offer_accepted' ? "Offer Accepted" : "Selected",
        color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
        icon: <CheckCircle className="h-3 w-3 mr-1.5 opacity-70" />
      };
    case 'rejected':
      return {
        label: "Rejected",
        color: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
        icon: <XCircle className="h-3 w-3 mr-1.5 opacity-70" />
      };
    case 'offer_released':
      return {
        label: "Offer Released",
        color: "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
        icon: <TrendingUp className="h-3 w-3 mr-1.5 opacity-70" />
      };
    case 'offer_declined':
      return {
        label: "Offer Declined",
        color: "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400",
        icon: <XCircle className="h-3 w-3 mr-1.5 opacity-70" />
      };
    default:
      return {
        label: statusMapping[normalized] || status,
        color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-gray-300",
        icon: null
      };
  }
};

interface Stats {
  total_jobs: number;
  total_applications: number;
  total_students: number;
}

const BatchAdminRecruitment: React.FC = () => {
  const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [batch, setBatch] = useState<Batch | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [allApplications, setAllApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<Stats>({ total_jobs: 0, total_applications: 0, total_students: 0 });
  const [loading, setLoading] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 400);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Pagination states
  const [jobsPage, setJobsPage] = useState(1);
  const [applicationsPage, setApplicationsPage] = useState(1);
  const JOBS_PER_PAGE = 4; // Adjusted to make pages more manageable visually
  const APPLICATIONS_PER_PAGE = 5;

  const lastFetchedBatchIdRef = useRef<string | number | null>('initial');

  const fetchRecruitmentData = async (batchId: number | null) => {
    setLoading(true);
    try {
      const bId = batchId === null ? 'all' : batchId;
      const response = await API.get(`/batch-admin/recruitment/?batch_id=${bId}`);
      
      if (response.data.batches) {
        setBatches(response.data.batches);
      }
      setBatch(response.data.batch);
      setJobs(response.data.jobs);
      setAllJobs(response.data.jobs);
      setApplications(response.data.applications);
      setAllApplications(response.data.applications);
      setStats(response.data.stats);

      // Avoid double fetch if there is only 1 batch on initial load
      if (batchId === null && response.data.batches && response.data.batches.length === 1) {
        const onlyBatchId = response.data.batches[0].id;
        lastFetchedBatchIdRef.current = onlyBatchId;
        setSelectedBatchId(onlyBatchId);
      }
    } catch (error) {
      toast.error('Failed to load recruitment data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const currentId = selectedBatchId === null ? 'all' : selectedBatchId;
    if (lastFetchedBatchIdRef.current === currentId) {
      return;
    }
    lastFetchedBatchIdRef.current = currentId;
    fetchRecruitmentData(selectedBatchId);
  }, [selectedBatchId]);

  // Reset pagination when filters change
  useEffect(() => {
    setJobsPage(1);
    setApplicationsPage(1);
  }, [debouncedSearchQuery, selectedJobId, statusFilter, selectedBatchId]);

  // Determine if viewing all batches or single batch
  const isViewingAllBatches = !selectedBatchId;
  const displayedStats = stats;
  const displayedJobs = jobs;
  const displayedApplications = applications;

  // Filter jobs
  const filteredJobs = displayedJobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
      job.company_name.toLowerCase().includes(debouncedSearchQuery.toLowerCase());
    return matchesSearch;
  });

  // Filter applications
  const filteredApplications = displayedApplications.filter(app => {
    const matchesJob = selectedJobId ? app.job === selectedJobId : true;
    const matchesStatus = statusFilter === 'all' ? true : app.status === statusFilter;
    const matchesSearch = app.student.student_name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
      app.student.roll_number.toLowerCase().includes(debouncedSearchQuery.toLowerCase());
    return matchesJob && matchesStatus && matchesSearch;
  });

  // Pagination calculations
  const totalJobsPages = Math.ceil(filteredJobs.length / JOBS_PER_PAGE);
  const totalApplicationsPages = Math.ceil(filteredApplications.length / APPLICATIONS_PER_PAGE);

  // Paginated data
  const paginatedJobs = filteredJobs.slice(
    (jobsPage - 1) * JOBS_PER_PAGE,
    jobsPage * JOBS_PER_PAGE
  );

  const paginatedApplications = filteredApplications.slice(
    (applicationsPage - 1) * APPLICATIONS_PER_PAGE,
    applicationsPage * APPLICATIONS_PER_PAGE
  );

  // Calculate job-specific stats
  const getJobStats = (jobId: number) => {
    const jobApps = displayedApplications.filter(app => app.job === jobId);
    return {
      total: jobApps.length,
      applied: jobApps.filter(app => app.status === 'applied').length,
      shortlisted: jobApps.filter(app => app.status === 'shortlisted').length,
      selected: jobApps.filter(app => app.status === 'selected').length,
      rejected: jobApps.filter(app => app.status === 'rejected').length,
    };
  };

  // Export applications to CSV
  const exportApplications = () => {
    const csv = [
      ['Roll Number', 'Name', 'Email', 'Branch', 'CGPA', 'Job', 'Company', 'Status', 'Applied Date'].join(','),
      ...filteredApplications.map(app => [
        app.student.roll_number,
        app.student.student_name,
        app.student.email,
        app.student.branch,
        app.student.cgpa,
        app.job_title,
        app.company_name,
        statusMapping[app.status] || app.status,
        new Date(app.applied_at).toLocaleDateString()
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const batchName = isViewingAllBatches ? 'all_batches' : batch?.name || 'recruitment';
    a.download = `${batchName}_applications_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('Applications exported successfully');
  };

  if (loading && allJobs.length === 0 && allApplications.length === 0) {
    return <DashboardSkeleton statCards={4} />;
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">Recruitment</h2>
          <p className="text-gray-600 dark:text-gray-300">
            {isViewingAllBatches
              ? `Monitor job opportunities and applications across ${batches.length} batch(es)`
              : `Recruitment for ${batch?.name}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <Select
            value={selectedBatchId?.toString() ?? 'all'}
            onValueChange={(value) => setSelectedBatchId(value === 'all' ? null : Number(value))}
          >
            <SelectTrigger className="w-full sm:w-[220px]">
              <SelectValue placeholder="All batches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Batches</SelectItem>
              {batches.map(batch => (
                <SelectItem key={batch.id} value={batch.id.toString()}>
                  {batch.name} - {batch.year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={exportApplications}
            variant="outline"
            className="flex items-center gap-2 flex-1 sm:flex-initial justify-center"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Total Students", value: displayedStats.total_students, icon: Users, subtext: "Enrolled candidates" },
          { title: "Available Jobs", value: displayedStats.total_jobs, icon: Briefcase, subtext: "Listed openings" },
          { title: "Applications", value: displayedStats.total_applications, icon: FileText, subtext: "Total submissions" },
          { title: "Placement Rate", value: `${displayedStats.total_students > 0 ? Math.round((displayedApplications.filter(a => a.status === 'selected').length / displayedStats.total_students) * 100) : 0}%`, icon: TrendingUp, subtext: "Selected candidates" },
        ].map(({ title, value, icon: Icon, subtext }) => (
          <DashboardCard
            key={title}
            title={title}
            value={value}
            description={subtext}
            icon={<Icon className="w-4 h-4" />}
          />
        ))}
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search jobs or students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedJobId?.toString() || 'all'} onValueChange={(val) => setSelectedJobId(val === 'all' ? null : Number(val))}>
              <SelectTrigger className="w-full lg:w-[220px]">
                <SelectValue placeholder="All jobs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All jobs</SelectItem>
                {displayedJobs.map(job => (
                  <SelectItem key={job.id} value={job.id.toString()}>
                    {job.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-[180px]">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="applied">Applied</SelectItem>
                <SelectItem value="shortlisted">Shortlisted</SelectItem>
                <SelectItem value="selected">Selected</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Responsive View: Tabs on Tablet/Mobile, Side-by-side on Desktop */}
      <Tabs defaultValue="jobs" className="w-full">
        <div className="flex justify-center mb-4 lg:hidden">
          <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
            <TabsTrigger value="jobs">Available Jobs</TabsTrigger>
            <TabsTrigger value="applications">Applications</TabsTrigger>
          </TabsList>
        </div>

        <div className="lg:grid lg:gap-6 lg:grid-cols-2 lg:items-stretch">
          <TabsContent value="jobs" forceMount className="mt-0 focus-visible:outline-none focus-visible:ring-0 data-[state=inactive]:hidden lg:data-[state=inactive]:block lg:h-full">
            {/* Jobs Panel */}
            <Card className="flex flex-col overflow-hidden h-full">
              <CardHeader className="border-b border-border flex flex-row items-center justify-between py-4 space-y-0">
                <CardTitle className="text-base font-bold">Available Jobs</CardTitle>
                <Badge variant="outline" className="text-xs font-semibold rounded-full">
                  {filteredJobs.length} total
                </Badge>
              </CardHeader>
              <CardContent className="p-4 flex-1 flex flex-col space-y-3">
                {paginatedJobs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center flex-1 text-center py-12 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20">
                    <Briefcase className="h-10 w-10 text-muted-foreground/50 mb-3" />
                    <p className="text-sm font-semibold text-foreground">No jobs found</p>
                    <p className="text-xs text-muted-foreground mt-1">Adjust your filters to see more results.</p>
                  </div>
                ) : (
                  paginatedJobs.map(job => {
                    const jobStats = getJobStats(job.id);
                    return (
                      <div key={job.id} className="bg-card border border-border rounded-xl p-4 hover:border-primary/40 hover:shadow-sm transition-all duration-200">
                        <div className="flex gap-3.5">
                          {job.company_logo_url ? (
                            <img
                              src={job.company_logo_url}
                              alt={job.company_name}
                              className="w-11 h-11 rounded-xl border border-border object-contain flex-shrink-0 bg-white p-1"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-muted/50 border border-border flex items-center justify-center flex-shrink-0">
                              <Building2 className="h-5 w-5 text-muted-foreground" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-foreground text-sm sm:text-base truncate">{job.title}</h4>
                            <p className="text-xs font-medium text-muted-foreground truncate mt-0.5">{job.company_name}</p>

                            <div className="flex flex-wrap gap-2 mt-2.5">
                              <Badge variant="outline" className="text-muted-foreground font-semibold text-[11px] px-2.5 py-0.5 rounded-full">
                                <MapPin className="h-3 w-3 mr-1" />
                                {job.location}
                              </Badge>
                              <Badge className="bg-purple-50 text-primary hover:bg-purple-100 dark:bg-purple-950/20 dark:text-purple-300 border border-purple-100 dark:border-purple-900/30 font-semibold text-[11px] px-2.5 py-0.5 rounded-full">
                                ₹{job.package} {String(job.package).includes('LPA') ? '' : 'LPA'}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        {/* Application Stats Inline Grid */}
                        <div className="grid grid-cols-4 gap-2 mt-4 pt-3 border-t border-border">
                          <div className="text-center bg-muted/40 p-2 rounded-lg border border-border/60">
                            <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Applied</p>
                            <p className="text-sm font-bold text-foreground mt-0.5">{jobStats.applied}</p>
                          </div>
                          <div className="text-center bg-blue-50/40 dark:bg-blue-950/10 p-2 rounded-lg border border-blue-100/40 dark:border-blue-900/20">
                            <p className="text-[10px] uppercase tracking-wider font-bold text-blue-500">Shortlisted</p>
                            <p className="text-sm font-bold text-blue-600 dark:text-blue-400 mt-0.5">{jobStats.shortlisted}</p>
                          </div>
                          <div className="text-center bg-emerald-50/40 dark:bg-emerald-950/10 p-2 rounded-lg border border-emerald-100/40 dark:border-emerald-900/20">
                            <p className="text-[10px] uppercase tracking-wider font-bold text-emerald-500">Selected</p>
                            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{jobStats.selected}</p>
                          </div>
                          <div className="text-center bg-rose-50/40 dark:bg-rose-950/10 p-2 rounded-lg border border-rose-100/40 dark:border-rose-900/20">
                            <p className="text-[10px] uppercase tracking-wider font-bold text-rose-500">Rejected</p>
                            <p className="text-sm font-bold text-rose-600 dark:text-rose-400 mt-0.5">{jobStats.rejected}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
              {filteredJobs.length > 0 && (
                <CardFooter className="p-0">
                  <AdminPagination
                    pagination={{
                      page: jobsPage,
                      pageSize: JOBS_PER_PAGE,
                      totalPages: Math.max(totalJobsPages, 1),
                      totalItems: filteredJobs.length,
                    }}
                    onPageChange={setJobsPage}
                  />
                </CardFooter>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="applications" forceMount className="mt-0 focus-visible:outline-none focus-visible:ring-0 data-[state=inactive]:hidden lg:data-[state=inactive]:block lg:h-full">
            {/* Applications Panel */}
            <Card className="flex flex-col overflow-hidden h-full">
              <CardHeader className="border-b border-border flex flex-row items-center justify-between py-4 space-y-0">
                <CardTitle className="text-base font-bold">Applications</CardTitle>
                <Badge variant="outline" className="text-xs font-semibold rounded-full">
                  {filteredApplications.length} total
                </Badge>
              </CardHeader>
              <CardContent className="p-4 flex-1 flex flex-col space-y-3">
                {paginatedApplications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center flex-1 text-center py-12 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20">
                    <FileText className="h-10 w-10 text-muted-foreground/50 mb-3" />
                    <p className="text-sm font-semibold text-foreground">No applications found</p>
                    <p className="text-xs text-muted-foreground mt-1">Adjust your filters to see more results.</p>
                  </div>
                ) : (
                  paginatedApplications.map(app => {
                    const badgeInfo = getStatusBadge(app.status);
                    return (
                      <div key={app.id} className="bg-card border border-border rounded-xl p-4 hover:border-primary/40 hover:shadow-sm transition-all duration-200">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h4 className="font-bold text-foreground text-sm sm:text-[15px] truncate">{app.student.student_name}</h4>
                              <p className="text-xs font-medium text-muted-foreground mt-0.5">{app.student.roll_number} • {app.student.branch}</p>
                            </div>
                            <Badge
                              variant="outline"
                              className={`flex-shrink-0 border-transparent font-bold text-[10px] uppercase tracking-wider rounded-full px-2.5 py-0.5 ${badgeInfo.color}`}
                            >
                              {badgeInfo.icon}
                              {badgeInfo.label}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-3 bg-muted/40 dark:bg-muted/20 rounded-xl p-3 border border-border/60">
                            {app.company_logo_url ? (
                              <img
                                src={app.company_logo_url}
                                alt={app.company_name}
                                className="w-10 h-10 rounded-lg border border-border object-contain flex-shrink-0 bg-white p-0.5"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-muted border border-border flex items-center justify-center flex-shrink-0">
                                <Building2 className="h-4 w-4 text-muted-foreground" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-foreground truncate">{app.job_title}</p>
                              <p className="text-[11px] font-medium text-muted-foreground truncate mt-0.5">{app.company_name}</p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            {app.student.cgpa != null && String(app.student.cgpa) !== '' ? (
                              <span className="font-semibold text-[11px] bg-muted px-2.5 py-0.5 rounded-full">CGPA: {app.student.cgpa}</span>
                            ) : (
                              <span className="font-semibold text-[11px] bg-muted px-2.5 py-0.5 rounded-full">CGPA: N/A</span>
                            )}
                            <span className="text-[11px] ml-auto">{new Date(app.applied_at).toLocaleDateString()}</span>
                          </div>

                          {app.interview_scheduled && app.interview_date && (
                            <div className="mt-1 p-3 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-xl">
                              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5" />
                                {new Date(app.interview_date).toLocaleString()}
                              </p>
                              {app.interview_location && (
                                <p className="text-xs font-medium text-emerald-600/80 dark:text-emerald-500 mt-1 truncate pl-5">
                                  {app.interview_location}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
              {filteredApplications.length > 0 && (
                <CardFooter className="p-0">
                  <AdminPagination
                    pagination={{
                      page: applicationsPage,
                      pageSize: APPLICATIONS_PER_PAGE,
                      totalPages: Math.max(totalApplicationsPages, 1),
                      totalItems: filteredApplications.length,
                    }}
                    onPageChange={setApplicationsPage}
                  />
                </CardFooter>
              )}
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};

export default BatchAdminRecruitment;
