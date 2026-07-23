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
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { fetchAdminAnnouncements, createAdminAnnouncement, deleteAdminAnnouncement, markAdminAnnouncementsRead } from "@/lib/api";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

interface Announcement {
  id: number;
  title: string;
  message: string;
  target_roles: string[];
  created_at: string;
}

const AdminAnnouncementManagement = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    target_roles: [] as string[]
  });

  const ALL_ROLES = ["student", "hod", "faculty", "principal", "placement_officer", "org_admin", "dean", "coe"];

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      const data = await fetchAdminAnnouncements();
      setAnnouncements(data.results || data);
      if (data.unread_count && data.unread_count > 0) {
        await markAdminAnnouncementsRead();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleCreate = async () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      MySwal.fire("Validation Error", "Please fill all required fields", "warning");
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
      setFormData({ title: "", message: "", target_roles: [] });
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

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Announcements</h1>
          <p className="text-muted-foreground text-sm">Create announcements that are instantly synced to Stalight Campus</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Announcement
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create Announcement</DialogTitle>
              <DialogDescription>
                This will be broadcasted to users on Stalight Campus.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  placeholder="e.g. Placement Drive"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea
                  placeholder="Message content..."
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Target Roles</Label>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_ROLES.map((role) => {
                    const checked = formData.target_roles.includes(role);
                    return (
                      <div
                        key={role}
                        className={`flex items-center gap-2 p-2 border rounded cursor-pointer ${checked ? 'bg-primary/10 border-primary' : ''}`}
                        onClick={() => {
                          if (checked) setFormData({ ...formData, target_roles: formData.target_roles.filter(r => r !== role) });
                          else setFormData({ ...formData, target_roles: [...formData.target_roles, role] });
                        }}
                      >
                        <Checkbox checked={checked} />
                        <span className="capitalize text-sm">{role.replace("_", " ")}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={submitting}>
                {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Send to Campus
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sent Announcements</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>
          ) : announcements.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">No announcements sent yet.</div>
          ) : (
            <div className="space-y-4">
              {announcements.map((a) => (
                <div key={a.id} className="p-4 border rounded-lg flex flex-col sm:flex-row gap-4 justify-between bg-card hover:shadow-sm transition-shadow">
                  <div>
                    <h3 className="font-semibold text-lg">{a.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">{a.message}</p>
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      {a.target_roles.map((r) => (
                        <span key={r} className="px-2 py-1 bg-secondary text-secondary-foreground text-xs rounded-full capitalize">
                          {r.replace("_", " ")}
                        </span>
                      ))}
                      <span className="text-xs text-muted-foreground ml-auto">
                        {new Date(a.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(a.id)} className="text-red-500 self-start sm:self-center shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAnnouncementManagement;