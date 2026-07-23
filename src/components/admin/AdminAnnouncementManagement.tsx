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

import { Loader2, Plus, Trash2 } from "lucide-react";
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
}

const AdminAnnouncementManagement = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewDialog, setViewDialog] = useState(false);
  const [viewMessage, setViewMessage] = useState({ title: "", message: "" });
  const [branches, setBranches] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"sent" | "received">("sent");
  const [sentCount, setSentCount] = useState(0);
  const [receivedCount, setReceivedCount] = useState(0);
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

  const ALL_ROLES = ["student", "hod", "faculty", "principal", "placement_officer", "org_admin", "dean", "coe"];

  const loadData = async () => {
    try {
      setLoading(true);
      const [annData, branchData] = await Promise.all([
        fetchAdminAnnouncements(currentPage, activeTab),
        fetchAdminBranches()
      ]);
      setAnnouncements(annData.results || annData);
      if (annData.count !== undefined) {
        setTotalPages(Math.ceil(annData.count / itemsPerPage));
      } else {
        setTotalPages(1); // fallback if not paginated
      }
      
      if (annData.sent_count !== undefined) setSentCount(annData.sent_count);
      if (annData.received_count !== undefined) setReceivedCount(annData.received_count);

      setBranches(branchData.branches || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentPage, activeTab]);

  const handleTabChange = (val: string) => {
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
      setFormData({ title: "", message: "", priority: "normal", expires_at: "", is_global: true, branch_name: "", target_roles: [] });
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

  const handleViewMessage = (title: string, message: string) => {
    setViewMessage({ title, message });
    setViewDialog(true);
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

  const selectAllRoles = () => {
    if (formData.target_roles.length === ALL_ROLES.length) {
      setFormData({ ...formData, target_roles: [] });
    } else {
      setFormData({ ...formData, target_roles: [...ALL_ROLES] });
    }
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Announcements</h1>
          <p className="text-muted-foreground text-sm">Create announcements that are instantly synced to Stalight Campus</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary/90 text-white">
              <Plus className="w-4 h-4" />
              New Announcement
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl w-[95vw] max-h-[90vh] overflow-y-auto p-4 sm:p-6 rounded-xl">
            <DialogHeader>
              <DialogTitle className="text-xl">Create Announcement</DialogTitle>
              <DialogDescription>
                Create a new announcement visible to selected roles
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label className="text-foreground font-semibold">Title <span className="text-red-500">*</span></Label>
                  <span className="text-xs text-muted-foreground">{formData.title.length}/150</span>
                </div>
                <Input
                  maxLength={150}
                  placeholder="Announcement title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="border-foreground/20 focus-visible:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label className="text-foreground font-semibold">Message <span className="text-red-500">*</span></Label>
                  <span className="text-xs text-muted-foreground">{formData.message.length}/1000</span>
                </div>
                <Textarea
                  maxLength={1000}
                  placeholder="Announcement message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="border-foreground/20 focus-visible:ring-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-foreground font-semibold">Priority</Label>
                  <Select 
                    value={formData.priority} 
                    onValueChange={(val) => setFormData({ ...formData, priority: val })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 flex flex-col">
                  <Label className="text-foreground font-semibold mt-1">Expires At <span className="text-red-500">*</span></Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal border-foreground/20",
                          !formData.expires_at && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.expires_at ? format(new Date(formData.expires_at), "PPP") : <span>Select date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.expires_at ? new Date(formData.expires_at) : undefined}
                        onSelect={(date) => {
                          if (date) {
                            // Adjust for local timezone to prevent selecting previous day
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
                <Label className="text-foreground font-semibold">Scope / Department</Label>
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
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="All Departments (Global)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="global">All Departments (Global)</SelectItem>
                    {branches.map(b => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-foreground font-semibold">Target Roles <span className="text-red-500">*</span></Label>
                  <button 
                    onClick={selectAllRoles} 
                    className="text-sm text-primary hover:underline font-medium bg-transparent border-none p-0 cursor-pointer"
                  >
                    Select All
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ALL_ROLES.map((role) => {
                    const checked = formData.target_roles.includes(role);
                    return (
                      <div
                        key={role}
                        onClick={() => {
                          if (checked) setFormData({ ...formData, target_roles: formData.target_roles.filter(r => r !== role) });
                          else setFormData({ ...formData, target_roles: [...formData.target_roles, role] });
                        }}
                        className={`flex items-center gap-3 p-3 border rounded-md cursor-pointer transition-colors ${checked ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                      >
                        <Checkbox checked={checked} className={checked ? "data-[state=checked]:bg-white data-[state=checked]:text-primary border-primary" : ""} />
                        <span className="capitalize text-sm font-medium">
                          {role === 'hod' ? 'Hod' : role.replace("_", " ")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            
            <div className="flex justify-center sm:justify-end gap-3 mt-4 pt-4 border-t">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)} className="w-24">Cancel</Button>
              <Button onClick={handleCreate} disabled={submitting} className="w-40 bg-primary hover:bg-primary/90 text-white">
                {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Send to Campus
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="sent" onValueChange={handleTabChange} className="w-full mt-4">
        <TabsList className="bg-muted/50 p-1 w-full max-w-md mx-auto grid grid-cols-2 rounded-xl mb-6">
          <TabsTrigger value="sent" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm py-2.5">
            My Announcements
            <Badge variant="secondary" className="ml-2 rounded-full px-2 py-0.5 bg-primary/10 text-primary hover:bg-primary/10">{sentCount}</Badge>
          </TabsTrigger>
          <TabsTrigger value="received" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm py-2.5">
            Received
            <Badge variant="secondary" className="ml-2 rounded-full px-2 py-0.5 bg-primary/10 text-primary hover:bg-primary/10">{receivedCount}</Badge>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="sent">
          <Card className="border shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <CardTitle className="text-lg">Sent Announcements</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {loading ? (
                <div className="py-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>
              ) : announcements.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground border border-dashed rounded-lg">No announcements sent yet.</div>
              ) : (
                <div className="space-y-4">
                  {announcements.map((a) => (
                    <div key={a.id} className="p-5 border rounded-lg flex flex-col sm:flex-row gap-4 justify-between bg-card hover:border-primary/30 transition-colors">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-foreground">{a.title}</h3>
                        <div className="flex items-center gap-3 mt-4 flex-wrap">
                          <Button variant="outline" size="sm" onClick={() => handleViewMessage(a.title, a.message)} className="h-8 text-xs font-medium">
                            View Message
                          </Button>
                          {a.target_roles.map((r) => (
                            <span key={r} className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full capitalize">
                              {r === 'hod' ? 'Hod' : r.replace("_", " ")}
                            </span>
                          ))}
                          <span className="text-xs text-muted-foreground ml-auto">
                            {new Date(a.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(a.id)} className="text-red-500/80 hover:text-red-600 hover:bg-red-50 self-start sm:self-center shrink-0 h-8 w-8">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  
                  {totalPages > 1 && (
                    <div className="flex justify-between items-center mt-6 pt-4 border-t">
                      <Button 
                        variant="outline" 
                        size="sm"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      >
                        Previous
                      </Button>
                      <span className="text-sm text-muted-foreground font-medium">
                        Page {currentPage} of {totalPages}
                      </span>
                      <Button 
                        variant="outline" 
                        size="sm"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="received">
          <Card className="border shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <CardTitle className="text-lg">Received Announcements</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {loading ? (
                <div className="py-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>
              ) : announcements.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground border border-dashed rounded-lg">No announcements received yet.</div>
              ) : (
                <div className="space-y-4">
                  {announcements.map((a) => (
                    <div key={a.id} className="p-5 border rounded-lg flex flex-col sm:flex-row gap-4 justify-between bg-card hover:border-primary/30 transition-colors relative overflow-hidden">
                      {!a.is_read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>}
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-foreground flex items-center gap-2">
                          {a.title}
                          {!a.is_read && <Badge variant="default" className="bg-primary px-1.5 py-0 text-[10px]">New</Badge>}
                        </h3>
                        <div className="flex items-center gap-3 mt-4 flex-wrap">
                          <Button variant="outline" size="sm" onClick={() => handleViewMessage(a.title, a.message)} className="h-8 text-xs font-medium">
                            View Message
                          </Button>
                          {!a.is_read && (
                            <Button variant="ghost" size="sm" onClick={() => handleMarkAsRead(a.id)} className="h-8 text-xs font-semibold text-primary hover:text-primary hover:bg-primary/10">
                              Mark as read
                            </Button>
                          )}
                          <span className="text-xs text-muted-foreground ml-auto">
                            {new Date(a.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {totalPages > 1 && (
                    <div className="flex justify-between items-center mt-6 pt-4 border-t">
                      <Button 
                        variant="outline" 
                        size="sm"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      >
                        Previous
                      </Button>
                      <span className="text-sm text-muted-foreground font-medium">
                        Page {currentPage} of {totalPages}
                      </span>
                      <Button 
                        variant="outline" 
                        size="sm"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      <Dialog open={viewDialog} onOpenChange={setViewDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl border-b pb-3">{viewMessage.title}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">{viewMessage.message}</p>
          </div>
          <div className="flex justify-end pt-2 border-t">
            <Button onClick={() => setViewDialog(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAnnouncementManagement;
