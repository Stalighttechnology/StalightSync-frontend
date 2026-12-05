import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

import { Loader2, Plus, Trash2, Megaphone, Clock, UserCheck, Inbox, AlertCircle, Eye, Check } from "lucide-react";
import { fetchAdminAnnouncements, createAdminAnnouncement, deleteAdminAnnouncement, markAdminAnnouncementsRead, fetchAdminBranches } from "@/lib/api";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

interface Announcement {
  id: number;
  title: string;
  message: string;
  target_roles: string[];
  created_at: string;
  is_read?: boolean;
  priority?: string;
}

const AnnouncementSkeleton = () => (
  <div className="space-y-5 w-full">
    {[1, 2, 3].map((i) => (
      <div key={i} className="p-4 sm:p-5 border border-border/85 bg-white rounded-2xl flex gap-4 animate-pulse">
        <div className="w-10 h-10 rounded-xl bg-slate-200 shrink-0 self-start"></div>
        <div className="flex-1 space-y-3 min-w-0">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
            <div className="h-5 bg-slate-200 rounded-md w-3/4 sm:w-1/2"></div>
            <div className="h-6 bg-slate-100 rounded-lg w-28 shrink-0"></div>
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-slate-100 rounded-md w-full"></div>
            <div className="h-4 bg-slate-100 rounded-md w-5/6"></div>
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-border/10">
            <div className="h-5 bg-slate-100 rounded-full w-16"></div>
            <div className="h-5 bg-slate-100 rounded-full w-24"></div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

const GridAnnouncementSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
    {[1, 2, 3].map((i) => (
      <div key={i} className="p-5 border border-border/80 bg-white rounded-2xl flex flex-col justify-between h-full min-h-[220px] animate-pulse">
        <div>
          <div className="flex items-start justify-between gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-slate-200 shrink-0"></div>
            <div className="h-5 bg-slate-100 rounded-md w-24"></div>
          </div>
          <div className="space-y-2 mb-4">
            <div className="h-5 bg-slate-200 rounded-md w-3/4"></div>
            <div className="h-4 bg-slate-100 rounded-md w-full"></div>
            <div className="h-4 bg-slate-100 rounded-md w-5/6"></div>
          </div>
        </div>
        <div className="flex items-center gap-2 pt-3 border-t border-border/10 mt-auto">
          <div className="h-8 bg-slate-100 rounded-lg flex-1"></div>
          <div className="h-8 bg-slate-100 rounded-lg flex-1"></div>
        </div>
      </div>
    ))}
  </div>
);

const AdminAnnouncementManagement = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [branches, setBranches] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"sent" | "received">("sent");
  const [sentCount, setSentCount] = useState(0);
  const [receivedCount, setReceivedCount] = useState(0);
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const itemsPerPage = 5;

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    priority: "normal",
    expires_at: "",
    is_global: true,
    branch_name: "",
    target_roles: [] as string[]
  });

  const [currentUser, setCurrentUser] = useState<any>(null);
  
  useEffect(() => {
    const raw = localStorage.getItem('user_data');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setCurrentUser(parsed);
        if (parsed.role === 'batch_admin') {
          setFormData(prev => ({ ...prev, is_global: false }));
        }
      } catch (e) {}
    }
  }, []);

  const userRole = currentUser?.role;
  const ALL_ROLES = userRole === 'batch_admin' 
    ? ["student"] 
    : ["student", "batch_admin", "hod", "faculty", "principal", "placement_officer", "org_admin", "dean", "coe", "parents"];

  // Load branches only once on mount
  useEffect(() => {
    const loadBranches = async () => {
      try {
        const branchData = await fetchAdminBranches();
        const fetchedBranches = branchData.branches || [];
        setBranches(fetchedBranches);
        
        const rawUser = localStorage.getItem('user_data');
        if (rawUser) {
          try {
            const parsed = JSON.parse(rawUser);
            if (parsed.role === 'batch_admin' && fetchedBranches.length > 0) {
              setFormData(prev => ({
                ...prev,
                is_global: false,
                branch_name: prev.branch_name || fetchedBranches[0]
              }));
            }
          } catch (e) {}
        }
      } catch (e) {
        console.error("Failed to load branches:", e);
      }
    };
    loadBranches();
  }, []);

  // Load announcements when pagination or tab selection changes
  useEffect(() => {
    let active = true;
    const loadAnnouncements = async () => {
      try {
        setLoading(true);
        const annData = await fetchAdminAnnouncements(currentPage, activeTab);
        if (!active) return;
        setAnnouncements(annData.results || annData);
        if (annData.count !== undefined) {
          setTotalPages(Math.ceil(annData.count / itemsPerPage));
        } else {
          setTotalPages(1);
        }
        
        if (annData.sent_count !== undefined) setSentCount(annData.sent_count);
        if (annData.received_count !== undefined) setReceivedCount(annData.received_count);
      } catch (e) {
        console.error("Failed to load announcements:", e);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    loadAnnouncements();
    
    window.addEventListener('announcement_refresh', loadAnnouncements);
    return () => {
      active = false;
      window.removeEventListener('announcement_refresh', loadAnnouncements);
    };
  }, [currentPage, activeTab]);

  const handleTabChange = (val: string) => {
    setAnnouncements([]);
    setLoading(true);
    setActiveTab(val as "sent" | "received");
    setCurrentPage(1);
  };

  const handleCreate = async () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      MySwal.fire("Validation Error", "Please fill all required fields (Title, Message)", "warning");
      return;
    }
    if (!formData.expires_at) {
      MySwal.fire("Validation Error", "Please select an Expiration Date", "warning");
      return;
    }
    if (formData.target_roles.length === 0) {
      MySwal.fire("Validation Error", "Please select at least one target role", "warning");
      return;
    }

    try {
      setSubmitting(true);
      const res = await createAdminAnnouncement(formData);
      setAnnouncements([res, ...announcements]);
      MySwal.fire("Success", "Announcement created & pushed to Campus!", "success");
      setShowCreateDialog(false);
      setFormData({ title: "", message: "", priority: "normal", expires_at: "", is_global: userRole !== 'batch_admin' ? true : false, branch_name: userRole === 'batch_admin' && branches.length > 0 ? branches[0] : "", target_roles: [] });
    } catch (e: any) {
      MySwal.fire("Error", e.message || "Failed to create announcement", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    const result = await MySwal.fire({
      title: "Delete Announcement",
      text: "Delete this announcement? Note: It might still be visible on Campus.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#ef4444"
    });

    if (result.isConfirmed) {
      try {
        await deleteAdminAnnouncement(id);
        setAnnouncements(announcements.filter((a) => a.id !== id));
        MySwal.fire("Deleted", "Announcement deleted.", "success");
      } catch (e: any) {
        MySwal.fire("Error", e.message || "Failed to delete", "error");
      }
    }
  };


  const handleMarkAsRead = async (id: number) => {
    try {
      await markAdminAnnouncementsRead(id);
      setAnnouncements(prev => prev.map(a => a.id === id ? { ...a, is_read: true } : a));
      window.dispatchEvent(new Event('announcements_read'));
    } catch (e) {
      console.error(e);
    }
  };

  const openAnnouncementDetails = async (a: Announcement) => {
    setSelectedAnnouncement(a);
    if (activeTab === 'received' && !a.is_read) {
      await handleMarkAsRead(a.id);
      setSelectedAnnouncement(prev => prev && prev.id === a.id ? { ...prev, is_read: true } : prev);
    }
  };

  const selectAllRoles = () => {
    if (formData.target_roles.length === ALL_ROLES.length) {
      setFormData({ ...formData, target_roles: [] });
    } else {
      setFormData({ ...formData, target_roles: [...ALL_ROLES] });
    }
  };

  const toggleExpand = (id: number) => {
    setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">Announcement Management</h2>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Create and manage system announcements
          </p>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white shadow-sm rounded-lg px-4 py-2 h-10 font-medium transition-all duration-200 w-full sm:w-auto justify-center">
              <Plus className="w-4 h-4" />
              New Announcement
            </Button>
          </DialogTrigger>
          <DialogContent 
            className="sm:max-w-2xl w-[95vw] max-h-[90vh] overflow-y-auto p-0 rounded-2xl border shadow-lg"
            onPointerDownOutside={(e) => e.preventDefault()}
            onInteractOutside={(e) => e.preventDefault()}
          >
            <div className="p-6 border-b bg-muted/20">
              <DialogTitle className="text-xl font-bold text-foreground">Create Announcement</DialogTitle>
              <DialogDescription className="text-muted-foreground text-sm mt-1">
                Compose a new announcement and target specific student, faculty, or leadership roles.
              </DialogDescription>
            </div>
            
            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-foreground font-semibold text-sm">Title <span className="text-destructive">*</span></Label>
                  <span className="text-xs text-muted-foreground">{formData.title.length}/150</span>
                </div>
                <Input
                  maxLength={150}
                  placeholder="e.g., Upcoming Placement Drive - Google India"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="border-input focus-visible:ring-primary h-11"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-foreground font-semibold text-sm">Message <span className="text-destructive">*</span></Label>
                  <span className="text-xs text-muted-foreground">{formData.message.length}/1000</span>
                </div>
                <Textarea
                  maxLength={1000}
                  placeholder="Write the content of your announcement here..."
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="border-input focus-visible:ring-primary resize-none p-3"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-foreground font-semibold text-sm">Priority Level</Label>
                  <Select 
                    value={formData.priority} 
                    onValueChange={(val) => setFormData({ ...formData, priority: val })}
                  >
                    <SelectTrigger className="w-full h-11">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">🟢 Normal</SelectItem>
                      <SelectItem value="high">🟡 High</SelectItem>
                      <SelectItem value="urgent">🔴 Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 flex flex-col">
                  <Label className="text-foreground font-semibold text-sm mb-1.5">Expiration Date <span className="text-destructive">*</span></Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal border-input h-11",
                          !formData.expires_at && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                        {formData.expires_at ? format(new Date(formData.expires_at), "PPP") : <span>Pick expiration date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.expires_at ? new Date(formData.expires_at) : undefined}
                        onSelect={(date) => {
                          if (date) {
                            const offset = date.getTimezoneOffset();
                            const localDate = new Date(date.getTime() - (offset * 60 * 1000));
                            setFormData({ ...formData, expires_at: localDate.toISOString().split('T')[0] });
                          } else {
                            setFormData({ ...formData, expires_at: "" });
                          }
                        }}
                        disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-foreground font-semibold text-sm">Scope / Department</Label>
                <Select 
                  value={formData.is_global ? "global" : formData.branch_name} 
                  onValueChange={(val) => {
                    if (val === "global") {
                      setFormData({ ...formData, is_global: true, branch_name: "" });
                    } else {
                      setFormData({ ...formData, is_global: false, branch_name: val });
                    }
                  }}
                >
                  <SelectTrigger className="w-full h-11">
                    <SelectValue placeholder="All Departments (Global)" />
                  </SelectTrigger>
                  <SelectContent>
                    {userRole !== 'batch_admin' && (
                      <SelectItem value="global">🌍 All Departments (Global)</SelectItem>
                    )}
                    {branches.map(b => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center">
                  <Label className="text-foreground font-semibold text-sm">Target Roles <span className="text-destructive">*</span></Label>
                  <button 
                    onClick={selectAllRoles} 
                    className="text-xs text-primary hover:underline font-semibold bg-transparent border-none p-0 cursor-pointer"
                  >
                    {formData.target_roles.length === ALL_ROLES.length ? "Deselect All" : "Select All"}
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {ALL_ROLES.map((role) => {
                    const checked = formData.target_roles.includes(role);
                    return (
                      <div
                        key={role}
                        onClick={() => {
                          if (checked) setFormData({ ...formData, target_roles: formData.target_roles.filter(r => r !== role) });
                          else setFormData({ ...formData, target_roles: [...formData.target_roles, role] });
                        }}
                        className={cn(
                          "flex items-center gap-2.5 p-2.5 border rounded-xl cursor-pointer transition-all duration-200 select-none",
                          checked 
                            ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                            : 'border-border hover:border-muted-foreground/30 hover:bg-muted/30'
                        )}
                      >
                        <Checkbox 
                          checked={checked} 
                          className={cn(
                            "rounded-md border-muted-foreground/40",
                            checked && "data-[state=checked]:bg-primary data-[state=checked]:text-white border-primary"
                          )} 
                        />
                        <span className="capitalize text-xs font-semibold text-foreground/90 truncate">
                          {role === 'hod' ? 'HOD' : (role === 'coe' ? 'COE' : (role === 'batch_admin' ? 'Batch Admin' : role.replace("_", " ")))}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 p-6 border-t bg-muted/10">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)} className="px-5">Cancel</Button>
              <Button onClick={handleCreate} disabled={submitting} className="px-6 bg-primary hover:bg-primary/90 text-white font-medium shadow-sm">
                {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Send to Campus
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="sent" onValueChange={handleTabChange} className="w-full space-y-6">
        {/* Tabs Bar & Archive button */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-transparent">
          <TabsList className="bg-[#f3f4f6] p-1 flex rounded-xl w-full sm:w-[280px]">
            <TabsTrigger 
              value="sent" 
              className="flex-1 rounded-lg data-[state=active]:bg-white data-[state=active]:text-foreground data-[state=active]:shadow-sm py-1.5 px-3 text-xs font-semibold transition-all text-muted-foreground bg-transparent border-none"
            >
              My Announcements
            </TabsTrigger>
            <TabsTrigger 
              value="received" 
              className="flex-1 rounded-lg data-[state=active]:bg-white data-[state=active]:text-foreground data-[state=active]:shadow-sm py-1.5 px-3 text-xs font-semibold transition-all text-muted-foreground bg-transparent border-none"
            >
              Received
            </TabsTrigger>
          </TabsList>
          
          <Button 
            variant="outline" 
            className="text-muted-foreground border-border hover:bg-muted/50 rounded-lg text-xs px-3.5 py-1.5 font-medium h-9 w-full sm:w-auto"
            onClick={() => {
              MySwal.fire({
                title: "Archives",
                text: "Showing announcements older than 2 days is currently disabled on this node.",
                icon: "info",
                confirmButtonColor: "#8b5cf6"
              });
            }}
          >
            Show Archive
          </Button>
        </div>
        
        {/* Sent Announcements Content */}
        <TabsContent value="sent" className="focus-visible:outline-none space-y-4">
          {loading ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs">
              <AnnouncementSkeleton />
            </div>
          ) : announcements.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl py-16 text-center flex flex-col items-center justify-center gap-4 shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-950/20 flex items-center justify-center text-purple-600">
                <Megaphone className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-800 dark:text-white text-base">No announcements created</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 max-w-xs">
                  You haven't created any announcements yet. Click the button above to create your first announcement!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {announcements.map((a) => {
                const isExpanded = !!expandedIds[a.id];
                const shouldTruncate = a.message.length > 220;
                const displayMessage = isExpanded ? a.message : (shouldTruncate ? `${a.message.slice(0, 220)}...` : a.message);
                
                // Priority color setup
                const priority = (a.priority || 'normal').toLowerCase();
                const priorityStyles = priority === 'urgent'
                  ? 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/20 dark:text-rose-450 dark:border-rose-900/30'
                  : priority === 'high'
                  ? 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-450 dark:border-amber-900/30'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-450 dark:border-emerald-900/30';

                return (
                  <div 
                    key={a.id} 
                    className="p-5 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl flex gap-4 bg-white dark:bg-slate-900/60 shadow-xs hover:shadow-md hover:border-purple-250 transition-all duration-300 relative group"
                  >
                    {/* Megaphone indicator badge */}
                    <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/20 border border-purple-100/30 flex items-center justify-center text-purple-600 shrink-0 self-start">
                      <Megaphone className="w-4.5 h-4.5" />
                    </div>
                    
                    <div className="flex-1 space-y-3 min-w-0">
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-base text-slate-800 dark:text-white tracking-tight">{a.title}</h3>
                            <span className={`px-2 py-0.5 border text-[10px] font-bold rounded-md uppercase tracking-wider ${priorityStyles}`}>
                              {priority}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 sm:self-center">
                          <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500 text-xs font-semibold bg-slate-50 dark:bg-slate-800/50 px-2.5 py-1 rounded-lg border border-slate-100 dark:border-slate-800/40">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{new Date(a.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDelete(a.id)} 
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/25 rounded-xl h-8 w-8 transition-colors shrink-0"
                            title="Delete Announcement"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {/* Announcement Message Content */}
                      <div className="space-y-2">
                        <p className="text-slate-650 dark:text-slate-350 text-sm leading-relaxed whitespace-pre-wrap break-words pr-2">
                          {displayMessage}
                        </p>
                        {shouldTruncate && (
                          <button 
                            onClick={() => toggleExpand(a.id)}
                            className="text-xs text-purple-600 hover:text-purple-700 hover:underline font-bold bg-transparent border-none p-0 cursor-pointer flex items-center gap-1"
                          >
                            {isExpanded ? "Show Less" : "Read Full Announcement"}
                          </button>
                        )}
                      </div>
                      
                      {/* Target Audience Badges */}
                      <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100/50 dark:border-slate-800/30">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                          <UserCheck className="w-3 h-3 text-slate-450" /> Audience:
                        </span>
                        {a.target_roles.map((r) => (
                          <span key={r} className="px-2.5 py-0.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-800/50 text-slate-600 dark:text-slate-300 text-[11px] font-semibold rounded-full capitalize">
                            {r === 'hod' ? 'HOD' : (r === 'coe' ? 'COE' : (r === 'batch_admin' ? 'Batch Admin' : r.replace("_", " ")))}
                          </span>
                        ))}
                      </div>
                      
                      {/* Sent Tab Action Row */}
                      <div className="flex items-center justify-start gap-2 pt-2 border-t border-slate-100/50 dark:border-slate-800/30">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => openAnnouncementDetails(a)} 
                          className="h-8 px-3 text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg flex items-center justify-center gap-1 border border-slate-200/60 transition-colors w-full sm:w-auto"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Details & Scope
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-6 pt-5 border-t border-slate-200/60 dark:border-slate-850">
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setAnnouncements([]);
                      setLoading(true);
                      setCurrentPage(p => Math.max(1, p - 1));
                    }}
                    className="font-medium rounded-xl h-9"
                  >
                    Previous
                  </Button>
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setAnnouncements([]);
                      setLoading(true);
                      setCurrentPage(p => Math.min(totalPages, p + 1));
                    }}
                    className="font-medium rounded-xl h-9"
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}
        </TabsContent>
        
        {/* Received Announcements Content */}
        <TabsContent value="received" className="focus-visible:outline-none space-y-4">
          {loading ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs">
              <AnnouncementSkeleton />
            </div>
          ) : announcements.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl py-16 text-center flex flex-col items-center justify-center gap-4 shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-[#f3efff] flex items-center justify-center text-[#8b5cf6]">
                <Megaphone className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-800 dark:text-white text-base">No announcements received</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 max-w-xs">
                  There are no system or campus announcements directed to your account at this time.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {announcements.map((a) => {
                const isExpanded = !!expandedIds[a.id];
                const shouldTruncate = a.message.length > 220;
                const displayMessage = isExpanded ? a.message : (shouldTruncate ? `${a.message.slice(0, 220)}...` : a.message);
                
                // Priority color setup
                const priority = (a.priority || 'normal').toLowerCase();
                const priorityStyles = priority === 'urgent'
                  ? 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/20 dark:text-rose-450 dark:border-rose-900/30'
                  : priority === 'high'
                  ? 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-450 dark:border-amber-900/30'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-450 dark:border-emerald-900/30';

                return (
                  <div 
                    key={a.id} 
                    className={cn(
                      "p-5 border rounded-2xl flex gap-4 transition-all duration-300 relative overflow-hidden bg-white dark:bg-slate-900/60 shadow-xs hover:shadow-md",
                      a.is_read 
                        ? 'border-slate-200/60 dark:border-slate-800/80 hover:border-purple-255' 
                        : 'border-purple-300 bg-purple-50/10 dark:bg-purple-950/10 shadow-xs hover:border-purple-400'
                    )}
                  >
                    {/* Unread Indicator Bar */}
                    {!a.is_read && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#8b5cf6]"></div>}
                    
                    {/* Megaphone indicator badge */}
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 self-start border border-purple-100/30",
                      a.is_read ? "bg-slate-50 text-slate-400" : "bg-purple-50 text-purple-600"
                    )}>
                      <Megaphone className="w-4.5 h-4.5" />
                    </div>
                    
                    <div className="flex-1 space-y-3 min-w-0">
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-base text-slate-800 dark:text-white tracking-tight flex items-center gap-1.5">
                              {a.title}
                              {!a.is_read && (
                                <Badge className="bg-[#8b5cf6] hover:bg-[#7c3aed] px-1.5 py-0 text-[9px] font-extrabold rounded-full text-white tracking-wide shrink-0">
                                  NEW
                                </Badge>
                              )}
                            </h3>
                            <span className={`px-2 py-0.5 border text-[10px] font-bold rounded-md uppercase tracking-wider ${priorityStyles}`}>
                              {priority}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 sm:self-center">
                          <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500 text-xs font-semibold bg-slate-50 dark:bg-slate-800/50 px-2.5 py-1 rounded-lg border border-slate-100 dark:border-slate-800/40">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{new Date(a.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Announcement Message Content */}
                      <div className="space-y-2">
                        <p className="text-slate-650 dark:text-slate-350 text-sm leading-relaxed whitespace-pre-wrap break-words pr-2">
                          {displayMessage}
                        </p>
                        {shouldTruncate && (
                          <button 
                            onClick={() => toggleExpand(a.id)}
                            className="text-xs text-purple-600 hover:text-purple-700 hover:underline font-bold bg-transparent border-none p-0 cursor-pointer flex items-center gap-1"
                          >
                            {isExpanded ? "Show Less" : "Read Full Announcement"}
                          </button>
                        )}
                      </div>
                      
                      {/* Action Row */}
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100/50 dark:border-slate-800/30">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => openAnnouncementDetails(a)} 
                          className="h-8 px-3 text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg flex items-center justify-center gap-1 border border-slate-200/60 transition-colors w-full sm:w-auto"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Details
                        </Button>
                        
                        {!a.is_read && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleMarkAsRead(a.id)} 
                            className="h-8 px-3 text-xs font-bold text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg flex items-center justify-center gap-1 border border-purple-200/60 transition-colors w-full sm:w-auto"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Mark as read
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-6 pt-5 border-t border-slate-200/60 dark:border-slate-850">
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setAnnouncements([]);
                      setLoading(true);
                      setCurrentPage(p => Math.max(1, p - 1));
                    }}
                    className="font-medium rounded-xl h-9"
                  >
                    Previous
                  </Button>
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setAnnouncements([]);
                      setLoading(true);
                      setCurrentPage(p => Math.min(totalPages, p + 1));
                    }}
                    className="font-medium rounded-xl h-9"
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
      
      {/* View Announcement Details Dialog */}
      <Dialog open={!!selectedAnnouncement} onOpenChange={(open) => !open && setSelectedAnnouncement(null)}>
        <DialogContent className="sm:max-w-xl w-[95vw] p-0 rounded-2xl border shadow-lg overflow-hidden">
          {selectedAnnouncement && (
            <>
              <div className="p-6 border-b bg-muted/20">
                <DialogTitle className="text-xl font-bold text-foreground break-words">{selectedAnnouncement.title}</DialogTitle>
                <div className="flex items-center gap-2 mt-2 text-muted-foreground text-xs font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{new Date(selectedAnnouncement.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </div>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Announcement Message</h4>
                  <div className="bg-muted/30 p-4 rounded-xl border border-border/40 max-h-[300px] overflow-y-auto">
                    <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap break-words">
                      {selectedAnnouncement.message}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Target Audience</h4>
                  <div className="flex items-center gap-2 flex-wrap">
                    {selectedAnnouncement.target_roles.map((r) => (
                      <span key={r} className="px-2.5 py-0.5 bg-[#f3efff] border border-[#d8b4fe]/30 text-primary text-[11px] font-semibold rounded-full capitalize">
                        {r === 'hod' ? 'HOD' : (r === 'coe' ? 'COE' : (r === 'batch_admin' ? 'Batch Admin' : r.replace("_", " ")))}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end p-6 border-t bg-muted/10">
                <Button onClick={() => setSelectedAnnouncement(null)} className="px-6 bg-primary hover:bg-primary/90 text-white font-medium shadow-sm rounded-lg">
                  Close
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAnnouncementManagement;
