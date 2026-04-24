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
import {API} from '@/lib/api';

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
  const JOBS_PER_PAGE = 10;
  const APPLICATIONS_PER_PAGE = 10;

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
      <div className="flex items-center justify-between border-t pt-4 mt-4">
        <p className="text-sm text-muted-foreground">
          Page {currentPage} of {Math.max(totalPages, 1)}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1 || totalPages === 0}
            className="gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            className="gap-1"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  if (loading && allJobs.length === 0 && allApplications.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Batch Recruitment Dashboard</h1>
          <p className="text-muted-foreground mt-1">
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
          <SelectTrigger className="w-[250px]">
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
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayedStats.total_students}</div>
            <p className="text-xs text-muted-foreground">
              {isViewingAllBatches ? 'Across all batches' : 'In batch'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayedStats.total_jobs}</div>
            <p className="text-xs text-muted-foreground">
              Active opportunities
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Applications</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayedStats.total_applications}</div>
            <p className="text-xs text-muted-foreground">
              Total submitted
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Placement Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {displayedStats.total_students > 0 
                ? Math.round((displayedApplications.filter(a => a.status === 'selected').length / displayedStats.total_students) * 100)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Students placed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Jobs & Applications</CardTitle>
              <CardDescription>
                View and track recruitment progress
              </CardDescription>
            </div>
            <Button onClick={exportApplications} variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search jobs or students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={selectedJobId?.toString() || 'all'} onValueChange={(val) => setSelectedJobId(val === 'all' ? null : Number(val))}>
              <SelectTrigger className="w-[200px]">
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
              <SelectTrigger className="w-[180px]">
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

      {/* Jobs and Applications Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Jobs Panel */}
        <Card className="flex flex-col">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Available Jobs</h2>
              <Badge variant="secondary" className="text-sm">
                {filteredJobs.length} total
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <div className="space-y-4 flex-1">
              {paginatedJobs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Briefcase className="h-12 w-12 text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">No jobs found</p>
                </div>
              ) : (
                paginatedJobs.map(job => {
                  const jobStats = getJobStats(job.id);
                  return (
                    <Card key={job.id} className="hover:shadow-md transition-shadow min-h-[220px]">
                      <CardContent className="pt-6 h-full">
                        <div className="flex gap-4 h-full">
                          {job.company_logo_url ? (
                            <img
                              src={job.company_logo_url}
                              alt={job.company_name}
                              className="w-12 h-12 rounded object-contain flex-shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                              <Building2 className="h-6 w-6 text-white" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0 flex flex-col">
                            <h3 className="font-semibold text-lg truncate">{job.title}</h3>
                            <p className="text-sm text-muted-foreground truncate">{job.company_name}</p>
                            
                            <div className="flex flex-wrap gap-2 mt-2">
                              <Badge variant="outline" className="gap-1">
                                <MapPin className="h-3 w-3" />
                                {job.location}
                              </Badge>
                              <Badge className="text-green-700 border-green-200 bg-green-50 font-medium px-2.5">
  ₹{job.package} {String(job.package).includes('LPA') ? '' : 'LPA'}
</Badge>
                              <Badge variant="outline" className="gap-1 text-red-700 border-red-200">
                                <Calendar className="h-3 w-3" />
                                {new Date(job.application_deadline).toLocaleDateString()}
                              </Badge>
                            </div>

                            {/* Application Stats */}
                            <div className="grid grid-cols-4 gap-2 mt-auto pt-3 border-t">
                              <div className="text-center">
                                <p className="text-xs text-muted-foreground">Applied</p>
                                <p className="text-sm font-semibold text-amber-600">{jobStats.applied}</p>
                              </div>
                              <div className="text-center">
                                <p className="text-xs text-muted-foreground">Shortlisted</p>
                                <p className="text-sm font-semibold text-blue-600">{jobStats.shortlisted}</p>
                              </div>
                              <div className="text-center">
                                <p className="text-xs text-muted-foreground">Selected</p>
                                <p className="text-sm font-semibold text-green-600">{jobStats.selected}</p>
                              </div>
                              <div className="text-center">
                                <p className="text-xs text-muted-foreground">Rejected</p>
                                <p className="text-sm font-semibold text-red-600">{jobStats.rejected}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>

            {/* Jobs Pagination */}
            <PaginationControls
              currentPage={jobsPage}
              totalPages={totalJobsPages}
              onPageChange={setJobsPage}
              itemName="jobs"
            />
          </CardContent>
        </Card>

        {/* Applications Panel */}
        <Card className="flex flex-col">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Applications</h2>
              <Badge variant="secondary" className="text-sm">
                {filteredApplications.length} total
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <div className="space-y-3 flex-1">
              {paginatedApplications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">No applications found</p>
                </div>
              ) : (
                paginatedApplications.map(app => (
                  <Card key={app.id} className="hover:shadow-md transition-shadow min-h-[160px]">
                    <CardContent className="pt-4 h-full">
                      <div className="flex items-start justify-between gap-4 h-full">
                        <div className="flex-1 min-w-0 flex flex-col">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="font-semibold truncate">{app.student.student_name}</h4>
                            <Badge
                              variant={
                                app.status === 'applied' ? 'secondary' :
                                app.status === 'shortlisted' ? 'default' :
                                app.status === 'selected' ? 'default' :
                                'destructive'
                              }
                              className={
                                app.status === 'applied' ? 'bg-amber-100 text-amber-700' :
                                app.status === 'shortlisted' ? 'bg-blue-100 text-blue-700' :
                                app.status === 'selected' ? 'bg-green-100 text-green-700' :
                                ''
                              }
                            >
                              {app.status === 'applied' && <Clock className="h-3 w-3 mr-1" />}
                              {app.status === 'shortlisted' && <Target className="h-3 w-3 mr-1" />}
                              {app.status === 'selected' && <CheckCircle className="h-3 w-3 mr-1" />}
                              {app.status === 'rejected' && <XCircle className="h-3 w-3 mr-1" />}
                              {app.status_display}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-muted-foreground truncate">{app.student.roll_number} • {app.student.branch}</p>
                          <p className="text-sm font-medium text-blue-600 mt-1 truncate">{app.job_title}</p>
                          <p className="text-xs text-muted-foreground truncate">{app.company_name}</p>
                          
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground flex-wrap">
                            <span>CGPA: {app.student.cgpa}</span>
                            <span>Applied: {new Date(app.applied_at).toLocaleDateString()}</span>
                          </div>

                          {app.interview_scheduled && app.interview_date && (
                            <div className="mt-2 p-2 bg-green-50 dark:bg-green-950 rounded text-xs">
                              <p className="font-medium text-green-700 dark:text-green-300">
                                Interview: {new Date(app.interview_date).toLocaleString()}
                              </p>
                              {app.interview_location && (
                                <p className="text-green-600 dark:text-green-400 truncate">
                                  Location: {app.interview_location}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Applications Pagination */}
            <PaginationControls
              currentPage={applicationsPage}
              totalPages={totalApplicationsPages}
              onPageChange={setApplicationsPage}
              itemName="applications"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BatchAdminRecruitment;