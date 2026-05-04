// =============================================================================
// BatchAdminRecruitment.tsx - Batch Admin Recruitment Dashboard
// =============================================================================
// Shows all jobs available for the batch and student applications
// =============================================================================

import React, { useState, useEffect } from 'react';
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
  status_display: string;
  applied_at: string;
  interview_scheduled: boolean;
  interview_date?: string;
  interview_location?: string;
}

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
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Pagination states
  const [jobsPage, setJobsPage] = useState(1);
  const [applicationsPage, setApplicationsPage] = useState(1);
  const JOBS_PER_PAGE = 4; // Adjusted to make pages more manageable visually
  const APPLICATIONS_PER_PAGE = 5;

  // Fetch batches and all data for batch admin on load
  useEffect(() => {
    fetchAllBatchesData();
  }, []);

  // Fetch data when batch is selected (for focused view)
  useEffect(() => {
    if (selectedBatchId) {
      fetchSingleBatchData();
    }
  }, [selectedBatchId]);

  // Reset pagination when filters change
  useEffect(() => {
    setJobsPage(1);
    setApplicationsPage(1);
  }, [searchQuery, selectedJobId, statusFilter, selectedBatchId]);

  const fetchAllBatchesData = async () => {
    setLoading(true);
    try {
      // Fetch all batches managed by this batch admin
      const batchesResponse = await API.get('/batches/');
      setBatches(batchesResponse.data);
      
      // If only one batch, auto-select it
      if (batchesResponse.data.length === 1) {
        setSelectedBatchId(batchesResponse.data[0].id);
      }
      
      // Fetch all jobs and applications across all batches
      let allJobsData: Job[] = [];
      let allAppsData: Application[] = [];
      let aggregatedStats = { total_jobs: 0, total_applications: 0, total_students: 0 };

      for (const b of batchesResponse.data) {
        try {
          const batchDataResponse = await API.get(`/batches/${b.id}/jobs/`);
          if (batchDataResponse.data.jobs) {
            allJobsData = [...allJobsData, ...batchDataResponse.data.jobs];
          }
          if (batchDataResponse.data.applications) {
            allAppsData = [...allAppsData, ...batchDataResponse.data.applications];
          }
          if (batchDataResponse.data.stats) {
            aggregatedStats.total_jobs += batchDataResponse.data.stats.total_jobs || 0;
            aggregatedStats.total_applications += batchDataResponse.data.stats.total_applications || 0;
            aggregatedStats.total_students += batchDataResponse.data.stats.total_students || 0;
          }
        } catch (error) {
          console.error(`Failed to load data for batch ${b.id}:`, error);
        }
      }

      setAllJobs(allJobsData);
      setJobs(allJobsData);
      setAllApplications(allAppsData);
      setApplications(allAppsData);
      setStats(aggregatedStats);
    } catch (error) {
      toast.error('Failed to load batch data');
    } finally {
      setLoading(false);
    }
  };

  const fetchSingleBatchData = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/batches/${selectedBatchId}/jobs/`);
      setBatch(response.data.batch);
      setJobs(response.data.jobs);
      setApplications(response.data.applications);
      setStats(response.data.stats);
    } catch (error) {
      toast.error('Failed to load batch data');
    } finally {
      setLoading(false);
    }
  };

  // Determine if viewing all batches or single batch
  const isViewingAllBatches = !selectedBatchId;
  const displayedStats = stats;
  const displayedJobs = jobs;
  const displayedApplications = applications;

  // Filter jobs
  const filteredJobs = displayedJobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.company_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // Filter applications
  const filteredApplications = displayedApplications.filter(app => {
    const matchesJob = selectedJobId ? app.job === selectedJobId : true;
    const matchesStatus = statusFilter === 'all' ? true : app.status === statusFilter;
    const matchesSearch = app.student.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         app.student.roll_number.toLowerCase().includes(searchQuery.toLowerCase());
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
        app.status_display,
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
    <div className="min-h-screen bg-[#F5F6FA] dark:bg-gray-950 font-sans antialiased pb-16">
      <div className="container mx-auto max-w-7xl py-8 px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[#1F2937] dark:text-white tracking-tight">Batch Recruitment Dashboard</h1>
            <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-1">
              {isViewingAllBatches 
                ? `Monitor job opportunities and applications across ${batches.length} batch(es)` 
                : `Recruitment for ${batch?.name}`}
            </p>
          </div>

          {/* Batch Selector */}
          <Select
            value={selectedBatchId?.toString() ?? 'all'}
            onValueChange={(value) => setSelectedBatchId(value === 'all' ? null : Number(value))}
          >
            <SelectTrigger className="w-full md:w-[260px] h-10 bg-[#FFFFFF] dark:bg-gray-900 border-[#E5E7EB] dark:border-gray-800 shadow-sm text-sm font-medium">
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
        </div>

        {/* Stats Cards */}
        <div className="grid gap-5 grid-cols-2 lg:grid-cols-4">
          {[
              { title: "Total Students", value: displayedStats.total_students, subtitle: isViewingAllBatches ? 'Across all batches' : 'In batch', image: 'total students.png', icon: Users },
              { title: "Available Jobs", value: displayedStats.total_jobs, subtitle: 'Active opportunities', image: 'avljob.png', icon: Briefcase },
              { title: "Applications", value: displayedStats.total_applications, subtitle: 'Total submitted', image: 'application.png', icon: FileText },
              { title: "Placement Rate", value: `${displayedStats.total_students > 0 ? Math.round((displayedApplications.filter(a => a.status === 'selected').length / displayedStats.total_students) * 100) : 0}%`, subtitle: 'Students placed', image: 'placementrate.png', icon: TrendingUp },
            ].map((stat, idx) => (
              <Card key={idx} className="bg-[#FFFFFF] dark:bg-gray-900 border-[#E5E7EB] dark:border-gray-800 rounded-xl shadow-sm">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-[#6C3EF4]/10 dark:bg-[#6C3EF4]/20 flex-shrink-0 min-w-[80px] min-h-[80px] flex items-center justify-center">
                        {stat.image ? (
                          <img src={`/images/${encodeURIComponent(stat.image)}`} alt={stat.title} className="h-16 w-16 object-contain rounded-md shadow-md" />
                        ) : (
                          <stat.icon className="h-8 w-8 text-[#6C3EF4] dark:text-[#8D6BFF]" strokeWidth={2} />
                        )}
                      </div>
                  <div>
                    <p className="text-[11px] font-medium text-[#6B7280] dark:text-gray-400 uppercase tracking-wider">{stat.title}</p>
                    <p className="text-2xl font-semibold text-[#1F2937] dark:text-white mt-0.5">{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>

        {/* Controls Bar */}
        <div className="bg-[#FFFFFF] dark:bg-gray-900 border border-[#E5E7EB] dark:border-gray-800 rounded-xl shadow-sm flex flex-col">
          <div className="p-5 border-b border-[#E5E7EB] dark:border-gray-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#1F2937] dark:text-white">Jobs & Applications</h2>
              <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">Filter and manage recruitment data</p>
            </div>
            <Button onClick={exportApplications} variant="outline" className="h-9 gap-2 border-[#E5E7EB] text-[#1F2937] dark:border-gray-700 dark:text-white hover:bg-[#F5F6FA] dark:hover:bg-gray-800">
              <Download className="h-4 w-4 text-[#6B7280]" />
              Export CSV
            </Button>
          </div>
          <div className="p-5 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]" />
              <Input
                placeholder="Search jobs or students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 rounded-lg border-[#E5E7EB] dark:border-gray-800 bg-[#FFFFFF] dark:bg-gray-900 focus-visible:ring-[#6C3EF4] shadow-sm text-sm"
              />
            </div>
            <Select value={selectedJobId?.toString() || 'all'} onValueChange={(val) => setSelectedJobId(val === 'all' ? null : Number(val))}>
              <SelectTrigger className="w-full md:w-[220px] h-10 rounded-lg border-[#E5E7EB] dark:border-gray-800 text-sm">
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
              <SelectTrigger className="w-full md:w-[180px] h-10 rounded-lg border-[#E5E7EB] dark:border-gray-800 text-sm">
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
        </div>

        {/* Split Grid - Changed items-start to items-stretch so both panels have equal height */}
        <div className="grid gap-6 lg:grid-cols-2 items-stretch min-h-[600px]">
          
          {/* Jobs Panel */}
          {/* Added h-full to the wrapper so it stretches fully */}
          <div className="bg-[#FFFFFF] dark:bg-gray-900 border border-[#E5E7EB] dark:border-gray-800 rounded-xl shadow-sm flex flex-col overflow-hidden h-full">
            <div className="p-5 border-b border-[#E5E7EB] dark:border-gray-800 bg-[#F9FAFB] dark:bg-gray-800/50 flex justify-between items-center">
              <h3 className="font-semibold text-[#1F2937] dark:text-white">Available Jobs</h3>
              <Badge variant="outline" className="bg-[#FFFFFF] dark:bg-gray-900 border-[#E5E7EB] dark:border-gray-700 text-[#6B7280] font-medium">
                {filteredJobs.length} total
              </Badge>
            </div>
            {/* Added flex-1 to the inner container */}
            <div className="p-5 flex-1 bg-[#F5F6FA]/50 dark:bg-gray-950/50 flex flex-col space-y-4">
              {paginatedJobs.length === 0 ? (
                <div className="flex flex-col items-center justify-center flex-1 text-center py-12">
                  <Briefcase className="h-10 w-10 text-[#6B7280]/40 mb-3" />
                  <p className="text-sm font-medium text-[#1F2937] dark:text-white">No jobs found</p>
                  <p className="text-xs text-[#6B7280] mt-1">Adjust your filters to see more results.</p>
                </div>
              ) : (
                paginatedJobs.map(job => {
                  const jobStats = getJobStats(job.id);
                  return (
                    <div key={job.id} className="bg-[#FFFFFF] dark:bg-gray-900 border border-[#E5E7EB] dark:border-gray-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex gap-4">
                        {job.company_logo_url ? (
                          <img
                            src={job.company_logo_url}
                            alt={job.company_name}
                            className="w-12 h-12 rounded-lg border border-[#E5E7EB] dark:border-gray-800 object-contain flex-shrink-0 bg-white"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-[#F5F6FA] dark:bg-gray-800 border border-[#E5E7EB] dark:border-gray-700 flex items-center justify-center flex-shrink-0">
                            <Building2 className="h-5 w-5 text-[#6B7280]" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-[#1F2937] dark:text-white text-base truncate">{job.title}</h4>
                          <p className="text-sm text-[#6B7280] dark:text-gray-400 truncate mt-0.5">{job.company_name}</p>
                          
                          <div className="flex flex-wrap gap-2 mt-3">
                            <Badge variant="outline" className="bg-transparent border-[#E5E7EB] dark:border-gray-700 text-[#6B7280] dark:text-gray-400 font-medium text-[11px] px-2 py-0.5">
                              <MapPin className="h-3 w-3 mr-1 text-[#6B7280]" />
                              {job.location}
                            </Badge>
                            <Badge className="bg-[#6C3EF4]/10 hover:bg-[#6C3EF4]/20 text-[#6C3EF4] dark:bg-[#6C3EF4]/20 dark:text-[#8D6BFF] border-transparent font-medium text-[11px] px-2 py-0.5">
                              ₹{job.package} {String(job.package).includes('LPA') ? '' : 'LPA'}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {/* Application Stats Inline Grid */}
                      <div className="grid grid-cols-4 gap-2 mt-5 pt-4 border-t border-[#E5E7EB] dark:border-gray-800">
                        <div className="text-center">
                          <p className="text-[10px] uppercase tracking-wider font-medium text-[#6B7280]">Applied</p>
                          <p className="text-sm font-semibold text-[#1F2937] dark:text-gray-200 mt-0.5">{jobStats.applied}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] uppercase tracking-wider font-medium text-[#6B7280]">Shortlisted</p>
                          <p className="text-sm font-semibold text-[#3B82F6] mt-0.5">{jobStats.shortlisted}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] uppercase tracking-wider font-medium text-[#6B7280]">Selected</p>
                          <p className="text-sm font-semibold text-[#10B981] mt-0.5">{jobStats.selected}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] uppercase tracking-wider font-medium text-[#6B7280]">Rejected</p>
                          <p className="text-sm font-semibold text-[#F43F5E] mt-0.5">{jobStats.rejected}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              
              {/* Added mt-auto to anchor the pagination to the very bottom */}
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

          {/* Applications Panel */}
          {/* Added h-full to the wrapper so it stretches fully */}
          <div className="bg-[#FFFFFF] dark:bg-gray-900 border border-[#E5E7EB] dark:border-gray-800 rounded-xl shadow-sm flex flex-col overflow-hidden h-full">
            <div className="p-5 border-b border-[#E5E7EB] dark:border-gray-800 bg-[#F9FAFB] dark:bg-gray-800/50 flex justify-between items-center">
              <h3 className="font-semibold text-[#1F2937] dark:text-white">Applications</h3>
              <Badge variant="outline" className="bg-[#FFFFFF] dark:bg-gray-900 border-[#E5E7EB] dark:border-gray-700 text-[#6B7280] font-medium">
                {filteredApplications.length} total
              </Badge>
            </div>
            {/* Added flex-1 to the inner container */}
            <div className="p-5 flex-1 bg-[#F5F6FA]/50 dark:bg-gray-950/50 flex flex-col space-y-4">
              {paginatedApplications.length === 0 ? (
                <div className="flex flex-col items-center justify-center flex-1 text-center py-12">
                  <FileText className="h-10 w-10 text-[#6B7280]/40 mb-3" />
                  <p className="text-sm font-medium text-[#1F2937] dark:text-white">No applications found</p>
                  <p className="text-xs text-[#6B7280] mt-1">Adjust your filters to see more results.</p>
                </div>
              ) : (
                paginatedApplications.map(app => (
                  <div key={app.id} className="bg-[#FFFFFF] dark:bg-gray-900 border border-[#E5E7EB] dark:border-gray-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="font-semibold text-[#1F2937] dark:text-white text-[15px] truncate">{app.student.student_name}</h4>
                          <p className="text-sm text-[#6B7280] dark:text-gray-400 mt-0.5">{app.student.roll_number} • {app.student.branch}</p>
                        </div>
                        <Badge
                          variant="outline"
                          className={`flex-shrink-0 border-transparent font-medium px-2.5 py-0.5 text-[11px] ${
                            app.status === 'applied' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' :
                            app.status === 'shortlisted' ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                            app.status === 'selected' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                            'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                          }`}
                        >
                          {app.status === 'applied' && <Clock className="h-3 w-3 mr-1.5 opacity-70" />}
                          {app.status === 'shortlisted' && <Target className="h-3 w-3 mr-1.5 opacity-70" />}
                          {app.status === 'selected' && <CheckCircle className="h-3 w-3 mr-1.5 opacity-70" />}
                          {app.status === 'rejected' && <XCircle className="h-3 w-3 mr-1.5 opacity-70" />}
                          {app.status_display}
                        </Badge>
                      </div>
                      
                      <div className="bg-[#F9FAFB] dark:bg-gray-800/50 rounded-lg p-3 border border-[#E5E7EB] dark:border-gray-800">
                        <p className="text-[13px] font-medium text-[#1F2937] dark:text-gray-200 truncate">{app.job_title}</p>
                        <p className="text-xs text-[#6B7280] dark:text-gray-400 truncate mt-0.5">{app.company_name}</p>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-gray-400">
                        <span className="font-medium text-[#1F2937] dark:text-gray-300 bg-[#F5F6FA] dark:bg-gray-800 px-2 py-1 rounded-md">CGPA: {app.student.cgpa}</span>
                        <span>{new Date(app.applied_at).toLocaleDateString()}</span>
                      </div>

                      {app.interview_scheduled && app.interview_date && (
                        <div className="mt-1 p-3 bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-lg">
                          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(app.interview_date).toLocaleString()}
                          </p>
                          {app.interview_location && (
                            <p className="text-xs text-emerald-600/80 dark:text-emerald-500 mt-1 truncate pl-5">
                              {app.interview_location}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
              
              {/* Added mt-auto to anchor the pagination to the very bottom */}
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

        </div>
      </div>
    </div>
  );
};

export default BatchAdminRecruitment;
