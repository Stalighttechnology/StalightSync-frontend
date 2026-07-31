// =============================================================================
// BatchAdminRecruitment.tsx - Batch Admin Recruitment Dashboard
// =============================================================================
// Shows all jobs available for the batch and student applications
// =============================================================================

import React, { useState, useEffect, useRef } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
  Loader2,
  ChevronLeft,
  ChevronRight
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
        color: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-455",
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

  // Pagination component
  const PaginationControls: React.FC<{
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    itemName: string;
  }> = ({ currentPage, totalPages, onPageChange, itemName }) => {
    return (
      <div className="flex items-center justify-between border-t border-[#E5E7EB] dark:border-gray-800 pt-4 mt-4">
        <p className="text-sm text-[#6B7280] dark:text-gray-400">
          Page {currentPage} of {Math.max(totalPages, 1)}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1 || totalPages === 0}
            className="h-8 border-[#E5E7EB] text-[#6B7280] hover:text-[#1F2937] hover:bg-[#F5F6FA] dark:border-gray-700 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800"
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Prev
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            className="h-8 border-[#E5E7EB] text-[#6B7280] hover:text-[#1F2937] hover:bg-[#F5F6FA] dark:border-gray-700 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800"
          >
            Next <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    );
  };

  if (loading && allJobs.length === 0 && allApplications.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F5F6FA] dark:bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#6C3EF4]" />
          <p className="text-sm font-medium text-[#6B7280]">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8 pb-16">

      {/* Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-6 md:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.03)] dark:shadow-none flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-l-4 border-l-purple-600">
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-purple-400/10 rounded-full blur-[80px] pointer-events-none z-0"></div>
        <div className="relative z-10 space-y-2">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">Batch Recruitment Dashboard</h1>
          <p className="text-purple-100/90 text-sm font-medium">
            {isViewingAllBatches
              ? `Monitor job opportunities and applications across ${batches.length} batch(es)`
              : `Recruitment for ${batch?.name}`}
          </p>
        </div>

        {/* Batch Selector */}
        <div className="relative z-10 w-full md:w-auto">
          <Select
            value={selectedBatchId?.toString() ?? 'all'}
            onValueChange={(value) => setSelectedBatchId(value === 'all' ? null : Number(value))}
          >
            <SelectTrigger className="w-full md:w-[240px] h-10 bg-white hover:bg-purple-50/50 text-slate-800 border-none rounded-xl text-sm font-bold shadow-md transition-all">
              <SelectValue placeholder="All batches" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-100">
              <SelectItem value="all">All Batches</SelectItem>
              {batches.map(batch => (
                <SelectItem key={batch.id} value={batch.id.toString()}>
                  {batch.name} - {batch.year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Total Students", value: displayedStats.total_students, icon: Users, theme: "blue" as const, subtext: "Enrolled candidates" },
          { title: "Available Jobs", value: displayedStats.total_jobs, icon: Briefcase, theme: "purple" as const, subtext: "Listed openings" },
          { title: "Applications", value: displayedStats.total_applications, icon: FileText, theme: "orange" as const, subtext: "Total submissions" },
          { title: "Placement Rate", value: `${displayedStats.total_students > 0 ? Math.round((displayedApplications.filter(a => a.status === 'selected').length / displayedStats.total_students) * 100) : 0}%`, icon: TrendingUp, theme: "emerald" as const, subtext: "Selected candidates" },
        ].map(({ title, value, icon: Icon, theme, subtext }) => {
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
            }
          };
          const cfg = themeClasses[theme] || themeClasses.blue;
          return (
            <div
              key={title}
              className={`relative rounded-2xl border ${cfg.bg} ${cfg.border} bg-white dark:bg-slate-900/60
                shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group backdrop-blur-md`}
            >
              <div className="p-5 pl-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      {title}
                    </p>
                    <div className={`text-3xl font-black ${cfg.text} tracking-tight leading-none`}>
                      {value}
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-3.5 font-medium">
                      {subtext}
                    </p>
                  </div>

                  <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${cfg.iconBg}`}>
                    <span className="flex items-center justify-center w-4 h-4" style={{ color: "currentColor" }}>
                      <Icon className={`w-4 h-4 ${cfg.iconColor}`} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls Bar */}
      <Card className="rounded-3xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-sm overflow-hidden flex flex-col">
        <div className="p-5 border-b border-slate-100 dark:border-slate-805 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-base font-black text-slate-800 dark:text-white tracking-tight">Jobs & Applications</h2>
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-0.5">Filter and manage recruitment data</p>
          </div>
          <Button 
            onClick={exportApplications} 
            variant="outline" 
            className="h-9 gap-2 border-slate-200 text-slate-700 hover:text-[#9333ea] hover:bg-purple-50/50 hover:border-[#9333ea]/30 rounded-xl text-xs font-bold w-full sm:w-auto justify-center transition-all duration-200"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
        <div className="p-5 flex flex-col xl:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search jobs or students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus-visible:ring-[#9333ea] shadow-sm text-sm"
            />
          </div>
          <Select value={selectedJobId?.toString() || 'all'} onValueChange={(val) => setSelectedJobId(val === 'all' ? null : Number(val))}>
            <SelectTrigger className="w-full xl:w-[220px] h-10 rounded-xl border-slate-200 dark:border-slate-800 text-sm bg-white dark:bg-slate-900">
              <SelectValue placeholder="All jobs" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-100">
              <SelectItem value="all">All jobs</SelectItem>
              {displayedJobs.map(job => (
                <SelectItem key={job.id} value={job.id.toString()}>
                  {job.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full xl:w-[180px] h-10 rounded-xl border-slate-200 dark:border-slate-800 text-sm bg-white dark:bg-slate-900">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-100">
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="applied">Applied</SelectItem>
              <SelectItem value="shortlisted">Shortlisted</SelectItem>
              <SelectItem value="selected">Selected</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Responsive View: Tabs on Tablet/Mobile, Side-by-side on Desktop */}
      <Tabs defaultValue="jobs" className="w-full">
        <div className="flex justify-center mb-6 lg:hidden">
          <TabsList className="grid w-full grid-cols-2 max-w-[400px] bg-slate-100 dark:bg-slate-800 p-1 rounded-xl h-11">
            <TabsTrigger value="jobs" className="rounded-lg font-bold">Available Jobs</TabsTrigger>
            <TabsTrigger value="applications" className="rounded-lg font-bold">Applications</TabsTrigger>
          </TabsList>
        </div>

        <div className="lg:grid lg:gap-6 lg:grid-cols-2 lg:items-stretch lg:min-h-[600px]">
          <TabsContent value="jobs" forceMount className="mt-0 focus-visible:outline-none focus-visible:ring-0 data-[state=inactive]:hidden lg:data-[state=inactive]:block lg:h-full">
          {/* Jobs Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col overflow-hidden min-h-[500px]">
          <div className="p-5 border-b border-slate-100 dark:border-slate-805 bg-slate-50/60 dark:bg-slate-800/40 flex justify-between items-center">
            <h3 className="font-extrabold text-slate-850 dark:text-white text-base tracking-tight">Available Jobs</h3>
            <Badge variant="outline" className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-550 font-bold text-xs rounded-full">
              {filteredJobs.length} total
            </Badge>
          </div>
          <div className="p-5 flex-1 bg-slate-50/30 dark:bg-slate-950/20 flex flex-col space-y-4">
            {paginatedJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center flex-1 text-center py-12">
                <Briefcase className="h-10 w-10 text-slate-300 mb-3" />
                <p className="text-sm font-semibold text-slate-800 dark:text-white">No jobs found</p>
                <p className="text-xs text-slate-400 mt-1">Adjust your filters to see more results.</p>
              </div>
            ) : (
              paginatedJobs.map(job => {
                const jobStats = getJobStats(job.id);
                return (
                  <div key={job.id} className="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs hover:border-[#9333ea]/30 hover:shadow-md hover:shadow-purple-500/5 transition-all duration-300">
                    <div className="flex gap-4">
                      {job.company_logo_url ? (
                        <img
                          src={job.company_logo_url}
                          alt={job.company_name}
                          className="w-12 h-12 rounded-xl border border-slate-200 object-contain flex-shrink-0 bg-white p-1"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-gray-800 border border-slate-100 dark:border-slate-750 flex items-center justify-center flex-shrink-0">
                          <Building2 className="h-5 w-5 text-slate-400" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-extrabold text-slate-850 dark:text-white text-base truncate tracking-tight">{job.title}</h4>
                        <p className="text-xs font-semibold text-slate-450 dark:text-gray-400 truncate mt-0.5">{job.company_name}</p>

                        <div className="flex flex-wrap gap-2 mt-3">
                          <Badge variant="outline" className="bg-transparent border-slate-200 dark:border-slate-700 text-slate-550 dark:text-gray-400 font-bold text-[10px] px-2 py-0.5 rounded-full">
                            <MapPin className="h-3 w-3 mr-1 text-slate-455" />
                            {job.location}
                          </Badge>
                          <Badge className="bg-purple-50 text-[#9333ea] hover:bg-purple-100 dark:bg-purple-950/20 dark:text-[#a855f7] border border-purple-100 dark:border-purple-900/30 font-bold text-[10px] px-2 py-0.5 rounded-full">
                            ₹{job.package} {String(job.package).includes('LPA') ? '' : 'LPA'}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Application Stats Inline Grid */}
                    <div className="grid grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                      <div className="text-center bg-slate-50 dark:bg-slate-800/40 p-2 rounded-xl border border-slate-100/50 dark:border-slate-800">
                        <p className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">Applied</p>
                        <p className="text-sm font-black text-slate-750 dark:text-gray-200 mt-0.5">{jobStats.applied}</p>
                      </div>
                      <div className="text-center bg-blue-50/40 dark:bg-blue-950/10 p-2 rounded-xl border border-blue-100/30 dark:border-blue-900/10">
                        <p className="text-[9px] uppercase tracking-wider font-extrabold text-blue-500/80">Shortlisted</p>
                        <p className="text-sm font-black text-blue-600 dark:text-blue-400 mt-0.5">{jobStats.shortlisted}</p>
                      </div>
                      <div className="text-center bg-emerald-50/40 dark:bg-emerald-950/10 p-2 rounded-xl border border-emerald-100/30 dark:border-emerald-900/10">
                        <p className="text-[9px] uppercase tracking-wider font-extrabold text-emerald-500/85">Selected</p>
                        <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{jobStats.selected}</p>
                      </div>
                      <div className="text-center bg-rose-50/40 dark:bg-rose-950/10 p-2 rounded-xl border border-rose-100/30 dark:border-rose-900/10">
                        <p className="text-[9px] uppercase tracking-wider font-extrabold text-rose-500/80">Rejected</p>
                        <p className="text-sm font-black text-rose-600 dark:text-rose-450 mt-0.5">{jobStats.rejected}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            <div className="mt-auto pt-2">
              <PaginationControls
                currentPage={jobsPage}
                totalPages={totalJobsPages}
                onPageChange={setJobsPage}
                itemName="jobs"
              />
            </div>
          </div>
        </div>
      </TabsContent>

        <TabsContent value="applications" forceMount className="mt-0 focus-visible:outline-none focus-visible:ring-0 data-[state=inactive]:hidden lg:data-[state=inactive]:block lg:h-full">
          {/* Applications Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col overflow-hidden min-h-[500px]">
          <div className="p-5 border-b border-slate-100 dark:border-slate-805 bg-slate-50/60 dark:bg-slate-800/40 flex justify-between items-center">
            <h3 className="font-extrabold text-slate-850 dark:text-white text-base tracking-tight">Applications</h3>
            <Badge variant="outline" className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-550 font-bold text-xs rounded-full">
              {filteredApplications.length} total
            </Badge>
          </div>
          <div className="p-5 flex-1 bg-slate-50/30 dark:bg-slate-950/20 flex flex-col space-y-4">
            {paginatedApplications.length === 0 ? (
              <div className="flex flex-col items-center justify-center flex-1 text-center py-12">
                <FileText className="h-10 w-10 text-slate-300 mb-3" />
                <p className="text-sm font-semibold text-slate-800 dark:text-white">No applications found</p>
                <p className="text-xs text-slate-400 mt-1">Adjust your filters to see more results.</p>
              </div>
            ) : (
              paginatedApplications.map(app => {
                const badgeInfo = getStatusBadge(app.status);
                return (
                  <div key={app.id} className="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs hover:border-[#9333ea]/30 hover:shadow-md hover:shadow-purple-500/5 transition-all duration-300">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-slate-850 dark:text-white text-[15px] truncate tracking-tight">{app.student.student_name}</h4>
                          <p className="text-xs font-semibold text-slate-450 dark:text-gray-400 mt-0.5">{app.student.roll_number} • {app.student.branch}</p>
                        </div>
                        <Badge
                          variant="outline"
                          className={`flex-shrink-0 border-transparent font-extrabold text-[9px] uppercase tracking-wider rounded-full px-2.5 py-0.5 ${badgeInfo.color}`}
                        >
                          {badgeInfo.icon}
                          {badgeInfo.label}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-3 bg-purple-50/30 dark:bg-purple-950/10 rounded-xl p-3 border border-purple-100/10 dark:border-purple-900/10 border-l-4 border-l-[#9333ea]">
                        {app.company_logo_url ? (
                          <img
                            src={app.company_logo_url}
                            alt={app.company_name}
                            className="w-10 h-10 rounded-lg border border-purple-100/20 object-contain flex-shrink-0 bg-white p-0.5"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100/20 flex items-center justify-center flex-shrink-0">
                            <Building2 className="h-4 w-4 text-[#9333ea]" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-black text-[#9333ea] dark:text-purple-400 truncate">{app.job_title}</p>
                          <p className="text-[10px] font-bold text-slate-450 dark:text-gray-400 truncate mt-0.5">{app.company_name}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span className="font-bold text-[10px] uppercase text-slate-600 dark:text-gray-300 bg-slate-50 dark:bg-gray-800 border border-slate-100 dark:border-slate-850 px-2 py-0.5 rounded-full">CGPA: {app.student.cgpa}</span>
                        <span className="font-semibold text-[10px]">{new Date(app.applied_at).toLocaleDateString()}</span>
                      </div>

                      {app.interview_scheduled && app.interview_date && (
                        <div className="mt-1 p-3 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-xl">
                          <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(app.interview_date).toLocaleString()}
                          </p>
                          {app.interview_location && (
                            <p className="text-xs font-semibold text-emerald-600/80 dark:text-emerald-500 mt-1 truncate pl-5">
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

            <div className="mt-auto pt-2">
              <PaginationControls
                currentPage={applicationsPage}
                totalPages={totalApplicationsPages}
                onPageChange={setApplicationsPage}
                itemName="applications"
              />
            </div>
          </div>
          </div>
        </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};

export default BatchAdminRecruitment;
