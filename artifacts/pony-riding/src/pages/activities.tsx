import { useState } from "react";
import { Shell } from "@/components/layout/shell";
import { safeVideoUrl } from "@/lib/utils";
import { VideoFeedbackDialog } from "@/components/video-feedback-dialog";
import { MediaUploader } from "@/components/media-uploader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  useListActivities,
  useCreateActivity,
  useUpdateActivity,
  useDeleteActivity,
  useListRiders,
  useListPonies,
} from "@workspace/api-client-react";
import type { ActivityDetail } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO } from "date-fns";
import { Plus, Activity, Leaf, Clock, StickyNote, MoreVertical, Pencil, Trash2, Video } from "lucide-react";

const ACTIVITY_TYPES = ["Hacking", "Schooling", "Lunging", "Groundwork", "Trail Ride", "Competition Prep"] as const;

const activityColors: Record<string, string> = {
  Hacking: "bg-green-100 text-green-800 border-green-200",
  Schooling: "bg-blue-100 text-blue-800 border-blue-200",
  Lunging: "bg-purple-100 text-purple-800 border-purple-200",
  Groundwork: "bg-orange-100 text-orange-800 border-orange-200",
  "Trail Ride": "bg-teal-100 text-teal-800 border-teal-200",
  "Competition Prep": "bg-rose-100 text-rose-800 border-rose-200",
};

export default function Activities() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    riderId: "",
    ponyId: "",
    date: new Date().toISOString().split("T")[0],
    activityType: "",
    durationMinutes: "",
    notes: "",
    videoUrl: "",
  });

  const [editing, setEditing] = useState<ActivityDetail | null>(null);
  const [editForm, setEditForm] = useState({
    date: "",
    activityType: "",
    durationMinutes: "",
    notes: "",
    videoUrl: "",
  });
  const [deleteTarget, setDeleteTarget] = useState<ActivityDetail | null>(null);

  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: activities, isLoading } = useListActivities({});
  const { data: riders } = useListRiders();
  const { data: ponies } = useListPonies({});
  const { mutateAsync: createActivity, isPending } = useCreateActivity();
  const { mutateAsync: updateActivity, isPending: isUpdating } = useUpdateActivity();
  const { mutateAsync: deleteActivity, isPending: isDeleting } = useDeleteActivity();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.riderId || !form.ponyId || !form.activityType) {
      toast({ title: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    try {
      await createActivity({
        data: {
          riderId: Number(form.riderId),
          ponyId: Number(form.ponyId),
          date: form.date,
          activityType: form.activityType as any,
          durationMinutes: form.durationMinutes ? Number(form.durationMinutes) : undefined,
          notes: form.notes || undefined,
          videoUrl: form.videoUrl || undefined,
        }
      });
      qc.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Activity logged!" });
      setOpen(false);
      setForm({ riderId: "", ponyId: "", date: new Date().toISOString().split("T")[0], activityType: "", durationMinutes: "", notes: "", videoUrl: "" });
    } catch {
      toast({ title: "Failed to log activity.", variant: "destructive" });
    }
  }

  function openEdit(activity: ActivityDetail) {
    setEditing(activity);
    setEditForm({
      date: activity.date,
      activityType: activity.activityType,
      durationMinutes: activity.durationMinutes != null ? String(activity.durationMinutes) : "",
      notes: activity.notes ?? "",
      videoUrl: activity.videoUrl ?? "",
    });
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (!editForm.activityType) {
      toast({ title: "Please select an activity type.", variant: "destructive" });
      return;
    }
    try {
      await updateActivity({
        id: editing.id,
        data: {
          date: editForm.date,
          activityType: editForm.activityType as any,
          durationMinutes: editForm.durationMinutes ? Number(editForm.durationMinutes) : undefined,
          notes: editForm.notes || undefined,
          videoUrl: editForm.videoUrl || undefined,
        },
      });
      qc.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Activity updated!" });
      setEditing(null);
    } catch {
      toast({ title: "Failed to update activity.", variant: "destructive" });
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteActivity({ id: deleteTarget.id });
      qc.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Activity deleted." });
      setDeleteTarget(null);
    } catch {
      toast({ title: "Failed to delete activity.", variant: "destructive" });
    }
  }

  return (
    <Shell>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">Activities</h1>
            <p className="text-muted-foreground mt-1">Log and review riding sessions.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm">
                <Plus className="mr-2 h-4 w-4" />
                Log Activity
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="font-serif">Log a Riding Session</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Rider *</Label>
                    <Select value={form.riderId} onValueChange={v => setForm(f => ({ ...f, riderId: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select rider" /></SelectTrigger>
                      <SelectContent>
                        {riders?.map(r => <SelectItem key={r.id} value={String(r.id)}>{r.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Pony *</Label>
                    <Select value={form.ponyId} onValueChange={v => setForm(f => ({ ...f, ponyId: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select pony" /></SelectTrigger>
                      <SelectContent>
                        {ponies?.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Date *</Label>
                    <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Activity Type *</Label>
                    <Select value={form.activityType} onValueChange={v => setForm(f => ({ ...f, activityType: v }))}>
                      <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                      <SelectContent>
                        {ACTIVITY_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Duration (minutes)</Label>
                  <Input type="number" placeholder="e.g. 60" value={form.durationMinutes} onChange={e => setForm(f => ({ ...f, durationMinutes: e.target.value }))} min={1} />
                </div>
                <div className="space-y-1.5">
                  <Label>Notes / Observations</Label>
                  <Textarea placeholder="How did it go? Any observations…" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3} />
                </div>
                <MediaUploader accept="video" label="Video (Pivo, YouTube…)" value={form.videoUrl} onChange={v => setForm(f => ({ ...f, videoUrl: v }))} />
                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" className="flex-1" disabled={isPending}>
                    {isPending ? "Saving…" : "Log Activity"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-lg" />)}
          </div>
        ) : activities?.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-12 flex flex-col items-center text-center">
              <Activity className="h-10 w-10 text-muted-foreground/30 mb-4" />
              <h3 className="font-serif font-semibold text-lg text-primary mb-1">No activities logged yet</h3>
              <p className="text-muted-foreground text-sm mb-4">Start tracking riding sessions for your ponies.</p>
              <Button onClick={() => setOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Log First Activity
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {activities?.map((activity) => (
              <Card key={activity.id} className="border-border bg-card hover:border-primary/20 transition-colors">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <div className="h-11 w-11 rounded-full bg-primary/8 flex items-center justify-center text-primary border border-primary/15 shrink-0">
                        <span className="font-serif font-bold text-base">{activity.rider?.name?.charAt(0) ?? "?"}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-foreground">{activity.rider?.name}</p>
                          <span className="text-muted-foreground text-sm">riding</span>
                          <p className="font-semibold text-foreground flex items-center gap-1">
                            <Leaf className="h-3.5 w-3.5 text-primary/60" />
                            {activity.pony?.name}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground flex-wrap">
                          <span>{format(parseISO(activity.date), 'EEE d MMM yyyy')}</span>
                          {activity.durationMinutes && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-border" />
                              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{activity.durationMinutes} min</span>
                            </>
                          )}
                        </div>
                        {activity.notes && (
                          <p className="mt-2 text-sm text-muted-foreground flex items-start gap-1.5">
                            <StickyNote className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground/50" />
                            <span className="italic">{activity.notes}</span>
                          </p>
                        )}
                        {safeVideoUrl(activity.videoUrl) && (
                          <div className="mt-2 flex items-center gap-4">
                            <a href={safeVideoUrl(activity.videoUrl)!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
                              <Video className="h-3.5 w-3.5" />
                              Watch video
                            </a>
                            <VideoFeedbackDialog entityType="activity" entityId={activity.id} />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 self-start sm:self-center">
                      <Badge variant="outline" className={`font-medium ${activityColors[activity.activityType] ?? ""}`}>
                        {activity.activityType}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground">
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">Activity actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => openEdit(activity)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => setDeleteTarget(activity)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Dialog open={editing !== null} onOpenChange={(o) => { if (!o) setEditing(null); }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif">Edit Activity</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEditSubmit} className="space-y-4 mt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Date *</Label>
                  <Input type="date" value={editForm.date} onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Activity Type *</Label>
                  <Select value={editForm.activityType} onValueChange={v => setEditForm(f => ({ ...f, activityType: v }))}>
                    <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                    <SelectContent>
                      {ACTIVITY_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Duration (minutes)</Label>
                <Input type="number" placeholder="e.g. 60" value={editForm.durationMinutes} onChange={e => setEditForm(f => ({ ...f, durationMinutes: e.target.value }))} min={1} />
              </div>
              <div className="space-y-1.5">
                <Label>Notes / Observations</Label>
                <Textarea placeholder="How did it go? Any observations…" value={editForm.notes} onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))} rows={3} />
              </div>
              <MediaUploader accept="video" label="Video (Pivo, YouTube…)" value={editForm.videoUrl} onChange={v => setEditForm(f => ({ ...f, videoUrl: v }))} />
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" className="flex-1" disabled={isUpdating}>
                  {isUpdating ? "Saving…" : "Save Changes"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteTarget !== null} onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this activity?</AlertDialogTitle>
              <AlertDialogDescription>
                {deleteTarget && (
                  <>
                    This will permanently remove the {deleteTarget.activityType} session
                    {deleteTarget.rider?.name ? ` for ${deleteTarget.rider.name}` : ""} on{" "}
                    {format(parseISO(deleteTarget.date), 'd MMM yyyy')}. This cannot be undone.
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={(e) => { e.preventDefault(); handleDelete(); }}
                disabled={isDeleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isDeleting ? "Deleting…" : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Shell>
  );
}
