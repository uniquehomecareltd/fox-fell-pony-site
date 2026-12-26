import { useState } from "react";
import { Shell } from "@/components/layout/shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  getListActivitiesQueryKey,
  useCreateActivity,
  useUpdateActivity,
  useDeleteActivity,
  useListYardEvents,
  getListYardEventsQueryKey,
  useCreateYardEvent,
  useDeleteYardEvent,
  useListPonies,
  useListRiders,
} from "@workspace/api-client-react";
import type { ActivityDetail } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameMonth, isSameDay, isToday, addMonths, subMonths, getDay,
} from "date-fns";
import { ChevronLeft, ChevronRight, X, MoreVertical, Pencil, Trash2, Video, Home, CalendarPlus } from "lucide-react";

const ACTIVITY_TYPES = ["Hacking", "Schooling", "Lunging", "Groundwork", "Trail Ride", "Competition Prep"] as const;

const activityColors: Record<string, string> = {
  Hacking: "bg-green-500",
  Schooling: "bg-blue-500",
  Lunging: "bg-purple-500",
  Groundwork: "bg-orange-500",
  "Trail Ride": "bg-teal-500",
  "Competition Prep": "bg-rose-500",
};

export default function Diary() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const [editing, setEditing] = useState<ActivityDetail | null>(null);
  const [editForm, setEditForm] = useState({ date: "", activityType: "", durationMinutes: "", notes: "", videoUrl: "" });
  const [deleteTarget, setDeleteTarget] = useState<ActivityDetail | null>(null);

  const [addingCover, setAddingCover] = useState(false);
  const [coverForm, setCoverForm] = useState({ date: "", coveredBy: "", notes: "" });
  const [deleteCoverTarget, setDeleteCoverTarget] = useState<number | null>(null);

  const [planningSession, setPlanningSession] = useState(false);
  const [planForm, setPlanForm] = useState({ date: "", riderId: "", ponyId: "", activityType: "", durationMinutes: "", notes: "" });

  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: activities, isLoading: loadingActivities } = useListActivities({}, { query: { queryKey: getListActivitiesQueryKey({}), refetchInterval: 30_000 } });
  const { data: yardEvents, isLoading: loadingYardEvents } = useListYardEvents({ query: { queryKey: getListYardEventsQueryKey(), refetchInterval: 30_000 } });
  const { data: ponies } = useListPonies();
  const { data: riders } = useListRiders({});
  const { mutateAsync: createActivity, isPending: isCreatingSession } = useCreateActivity();
  const { mutateAsync: updateActivity, isPending: isUpdating } = useUpdateActivity();
  const { mutateAsync: deleteActivity, isPending: isDeleting } = useDeleteActivity();
  const { mutateAsync: createYardEvent, isPending: isCreatingCover } = useCreateYardEvent();
  const { mutateAsync: deleteYardEvent } = useDeleteYardEvent();

  function openPlanSession(date?: Date) {
    setPlanForm({ date: format(date ?? new Date(), "yyyy-MM-dd"), riderId: "", ponyId: "", activityType: "", durationMinutes: "", notes: "" });
    setPlanningSession(true);
  }

  async function handlePlanSession(e: React.FormEvent) {
    e.preventDefault();
    if (!planForm.riderId || !planForm.ponyId || !planForm.activityType) {
      toast({ title: "Rider, pony and activity type are required.", variant: "destructive" });
      return;
    }
    try {
      await createActivity({ data: { riderId: Number(planForm.riderId), ponyId: Number(planForm.ponyId), date: planForm.date, activityType: planForm.activityType as any, durationMinutes: planForm.durationMinutes ? Number(planForm.durationMinutes) : undefined, notes: planForm.notes || undefined } });
      qc.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Session planned!" });
      setPlanningSession(false);
    } catch { toast({ title: "Failed to plan session.", variant: "destructive" }); }
  }

  const isLoading = loadingActivities || loadingYardEvents;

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
    if (!editForm.activityType) { toast({ title: "Please select an activity type.", variant: "destructive" }); return; }
    try {
      await updateActivity({ id: editing.id, data: { date: editForm.date, activityType: editForm.activityType as any, durationMinutes: editForm.durationMinutes ? Number(editForm.durationMinutes) : undefined, notes: editForm.notes || undefined, videoUrl: editForm.videoUrl || undefined } });
      qc.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Activity updated!" });
      setEditing(null);
    } catch { toast({ title: "Failed to update activity.", variant: "destructive" }); }
  }

  async function handleDeleteActivity() {
    if (!deleteTarget) return;
    try {
      await deleteActivity({ id: deleteTarget.id });
      qc.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Activity deleted." });
      setDeleteTarget(null);
    } catch { toast({ title: "Failed to delete activity.", variant: "destructive" }); }
  }

  async function handleAddCover(e: React.FormEvent) {
    e.preventDefault();
    if (!coverForm.date || !coverForm.coveredBy.trim()) { toast({ title: "Date and name are required.", variant: "destructive" }); return; }
    try {
      await createYardEvent({ data: { date: coverForm.date, coveredBy: coverForm.coveredBy.trim(), notes: coverForm.notes || undefined } });
      qc.invalidateQueries({ queryKey: ["/api/yard-events"] });
      toast({ title: "Cover added to diary!" });
      setAddingCover(false);
      setCoverForm({ date: "", coveredBy: "", notes: "" });
    } catch { toast({ title: "Failed to add cover.", variant: "destructive" }); }
  }

  async function handleDeleteCover() {
    if (!deleteCoverTarget) return;
    try {
      await deleteYardEvent({ id: deleteCoverTarget });
      qc.invalidateQueries({ queryKey: ["/api/yard-events"] });
      toast({ title: "Cover removed." });
      setDeleteCoverTarget(null);
    } catch { toast({ title: "Failed to remove cover.", variant: "destructive" }); }
  }

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = getDay(monthStart);

  function activitiesOnDay(day: Date) { return (activities ?? []).filter(a => isSameDay(parseISO(a.date), day)); }
  function coverOnDay(day: Date) { return (yardEvents ?? []).filter(e => isSameDay(parseISO(e.date), day)); }

  const selectedActivities = selectedDay ? activitiesOnDay(selectedDay) : [];
  const selectedCover = selectedDay ? coverOnDay(selectedDay) : [];
  const hasSelected = selectedActivities.length > 0 || selectedCover.length > 0;

  return (
    <Shell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">Diary</h1>
            <p className="text-muted-foreground mt-1">Monthly view of yard activities and cover.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => { setCoverForm({ date: format(new Date(), "yyyy-MM-dd"), coveredBy: "", notes: "" }); setAddingCover(true); }}>
              <Home className="mr-2 h-4 w-4" />
              Add Cover
            </Button>
            <Button size="sm" onClick={() => openPlanSession()}>
              <CalendarPlus className="mr-2 h-4 w-4" />
              Plan Session
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="border-border shadow-sm overflow-hidden">
              <CardHeader className="px-4 py-3 border-b border-border bg-card/50">
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="sm" onClick={() => setCurrentMonth(m => subMonths(m, 1))}><ChevronLeft className="h-4 w-4" /></Button>
                  <h2 className="font-serif font-bold text-lg text-primary">{format(currentMonth, 'MMMM yyyy')}</h2>
                  <Button variant="ghost" size="sm" onClick={() => setCurrentMonth(m => addMonths(m, 1))}><ChevronRight className="h-4 w-4" /></Button>
                </div>
              </CardHeader>
              <CardContent className="p-3">
                <div className="grid grid-cols-7 mb-1">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">{d}</div>
                  ))}
                </div>

                {isLoading ? (
                  <div className="grid grid-cols-7 gap-1">{Array(35).fill(0).map((_, i) => <Skeleton key={i} className="h-16 rounded" />)}</div>
                ) : (
                  <div className="grid grid-cols-7 gap-1">
                    {Array(startPad).fill(null).map((_, i) => <div key={`pad-${i}`} className="h-16" />)}
                    {days.map(day => {
                      const dayActivities = activitiesOnDay(day);
                      const dayCover = coverOnDay(day);
                      const hasEvents = dayActivities.length > 0 || dayCover.length > 0;
                      const isSelected = selectedDay && isSameDay(day, selectedDay);
                      const today = isToday(day);
                      return (
                        <button key={day.toISOString()} onClick={() => setSelectedDay(isSelected ? null : day)}
                          className={`h-16 rounded-md p-1.5 text-left flex flex-col transition-colors relative
                            ${isSelected ? 'bg-primary/10 border border-primary/30 ring-1 ring-primary/20' : 'hover:bg-muted/50 border border-transparent'}
                            ${!isSameMonth(day, currentMonth) ? 'opacity-30' : ''}`}
                        >
                          <span className={`text-xs font-semibold leading-none mb-1 w-5 h-5 flex items-center justify-center rounded-full ${today ? 'bg-primary text-primary-foreground' : 'text-foreground'}`}>
                            {format(day, 'd')}
                          </span>
                          {hasEvents && (
                            <div className="flex flex-wrap gap-0.5">
                              {dayCover.slice(0, 1).map((_, i) => <span key={`c${i}`} className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Livery Cover" />)}
                              {dayActivities.slice(0, 3).map((a, i) => <span key={i} className={`w-1.5 h-1.5 rounded-full ${activityColors[a.activityType] ?? 'bg-gray-400'}`} title={a.activityType} />)}
                              {(dayCover.length + dayActivities.length) > 4 && <span className="text-[9px] text-muted-foreground leading-none mt-0.5">+{dayCover.length + dayActivities.length - 4}</span>}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border/50 flex-wrap">
                  <span className="text-xs text-muted-foreground font-medium">Key:</span>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="w-2 h-2 rounded-full bg-amber-400" /> Livery Cover</span>
                  {Object.entries(activityColors).map(([type, color]) => (
                    <span key={type} className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className={`w-2 h-2 rounded-full ${color}`} /> {type}</span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="border-border shadow-sm sticky top-4">
              <CardHeader className="px-4 py-3 border-b border-border bg-card/50">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-foreground">
                    {selectedDay ? format(selectedDay, 'EEEE d MMMM') : 'Select a day'}
                  </CardTitle>
                  {selectedDay && <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setSelectedDay(null)}><X className="h-3.5 w-3.5" /></Button>}
                </div>
              </CardHeader>
              <CardContent className="p-4">
                {!selectedDay ? (
                  <p className="text-sm text-muted-foreground text-center py-6">Click a day on the calendar to see what's on.</p>
                ) : !hasSelected ? (
                  <div className="py-6 flex flex-col items-center gap-3 text-center">
                    <p className="text-sm text-muted-foreground">Nothing on this day.</p>
                    <div className="flex gap-2 flex-wrap justify-center">
                      <Button size="sm" onClick={() => openPlanSession(selectedDay)}>
                        <CalendarPlus className="mr-1.5 h-3.5 w-3.5" /> Plan Session
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => { setCoverForm({ date: format(selectedDay, "yyyy-MM-dd"), coveredBy: "", notes: "" }); setAddingCover(true); }}>
                        <Home className="mr-1.5 h-3.5 w-3.5" /> Add Cover
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {selectedCover.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Livery Cover</p>
                        <div className="space-y-2">
                          {selectedCover.map(e => (
                            <div key={e.id} className="flex items-start gap-2 p-2.5 rounded-md bg-amber-50 border border-amber-200">
                              <span className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground">{e.coveredBy}</p>
                                {e.notes && <p className="text-xs text-muted-foreground italic">{e.notes}</p>}
                              </div>
                              <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive shrink-0" onClick={() => setDeleteCoverTarget(e.id)}>
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedActivities.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Activities</p>
                        <div className="space-y-2">
                          {selectedActivities.map(a => (
                            <div key={a.id} className="flex items-start gap-2 p-2.5 rounded-md bg-muted/40 border border-border">
                              <span className={`w-2 h-2 rounded-full ${activityColors[a.activityType] ?? 'bg-gray-400'} mt-1.5 shrink-0`} />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="text-sm font-medium text-foreground">{a.activityType}</p>
                                  <Badge variant="outline" className="text-xs px-1.5 py-0">{a.rider?.name}</Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">{a.pony?.name}{a.durationMinutes ? ` · ${a.durationMinutes} min` : ''}</p>
                                {a.notes && <p className="text-xs text-muted-foreground/70 italic mt-0.5 truncate">{a.notes}</p>}
                              </div>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground shrink-0 -mt-0.5 -mr-1">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onSelect={() => openEdit(a)}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                                  <DropdownMenuItem onSelect={() => setDeleteTarget(a)} className="text-destructive focus:text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="pt-2 flex gap-2 flex-wrap">
                      <Button size="sm" className="text-xs" onClick={() => openPlanSession(selectedDay)}>
                        <CalendarPlus className="mr-1.5 h-3 w-3" /> Plan Session
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs" onClick={() => { setCoverForm({ date: format(selectedDay, "yyyy-MM-dd"), coveredBy: "", notes: "" }); setAddingCover(true); }}>
                        <Home className="mr-1.5 h-3 w-3" /> Add Cover
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Plan Session Dialog */}
        <Dialog open={planningSession} onOpenChange={(o) => { if (!o) setPlanningSession(false); }}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle className="font-serif flex items-center gap-2"><CalendarPlus className="h-5 w-5" /> Plan a Session</DialogTitle></DialogHeader>
            <form onSubmit={handlePlanSession} className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label>Date *</Label>
                <Input type="date" value={planForm.date} onChange={e => setPlanForm(f => ({ ...f, date: e.target.value }))} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Rider *</Label>
                  <Select value={planForm.riderId} onValueChange={v => setPlanForm(f => ({ ...f, riderId: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select rider" /></SelectTrigger>
                    <SelectContent>{(riders ?? []).map(r => <SelectItem key={r.id} value={String(r.id)}>{r.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Pony *</Label>
                  <Select value={planForm.ponyId} onValueChange={v => setPlanForm(f => ({ ...f, ponyId: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select pony" /></SelectTrigger>
                    <SelectContent>{(ponies ?? []).map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Activity Type *</Label>
                <Select value={planForm.activityType} onValueChange={v => setPlanForm(f => ({ ...f, activityType: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>{ACTIVITY_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Duration (minutes, optional)</Label>
                <Input type="number" placeholder="e.g. 60" value={planForm.durationMinutes} onChange={e => setPlanForm(f => ({ ...f, durationMinutes: e.target.value }))} min={1} />
              </div>
              <div className="space-y-1.5">
                <Label>Notes (optional)</Label>
                <Textarea placeholder="Anything the group should know…" value={planForm.notes} onChange={e => setPlanForm(f => ({ ...f, notes: e.target.value }))} rows={2} />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setPlanningSession(false)}>Cancel</Button>
                <Button type="submit" className="flex-1" disabled={isCreatingSession}>{isCreatingSession ? "Saving…" : "Add to Diary"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Add Cover Dialog */}
        <Dialog open={addingCover} onOpenChange={(o) => { if (!o) setAddingCover(false); }}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle className="font-serif flex items-center gap-2"><Home className="h-5 w-5" /> Add Livery Cover</DialogTitle></DialogHeader>
            <form onSubmit={handleAddCover} className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label>Date *</Label>
                <Input type="date" value={coverForm.date} onChange={e => setCoverForm(f => ({ ...f, date: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label>Covered by *</Label>
                <Input placeholder="e.g. Sarah, Mum, Dave…" value={coverForm.coveredBy} onChange={e => setCoverForm(f => ({ ...f, coveredBy: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label>Notes (optional)</Label>
                <Textarea placeholder="Any special instructions for that day…" value={coverForm.notes} onChange={e => setCoverForm(f => ({ ...f, notes: e.target.value }))} rows={3} />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setAddingCover(false)}>Cancel</Button>
                <Button type="submit" className="flex-1" disabled={isCreatingCover}>{isCreatingCover ? "Saving…" : "Add to Diary"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit Activity Dialog */}
        <Dialog open={editing !== null} onOpenChange={(o) => { if (!o) setEditing(null); }}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle className="font-serif">Edit Activity</DialogTitle></DialogHeader>
            <form onSubmit={handleEditSubmit} className="space-y-4 mt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label>Date *</Label><Input type="date" value={editForm.date} onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))} /></div>
                <div className="space-y-1.5">
                  <Label>Activity Type *</Label>
                  <Select value={editForm.activityType} onValueChange={v => setEditForm(f => ({ ...f, activityType: v }))}>
                    <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                    <SelectContent>{ACTIVITY_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5"><Label>Duration (minutes)</Label><Input type="number" placeholder="e.g. 60" value={editForm.durationMinutes} onChange={e => setEditForm(f => ({ ...f, durationMinutes: e.target.value }))} min={1} /></div>
              <div className="space-y-1.5"><Label>Notes</Label><Textarea placeholder="How did it go?" value={editForm.notes} onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))} rows={3} /></div>
              <div className="space-y-1.5"><Label className="flex items-center gap-1.5"><Video className="h-3.5 w-3.5" /> Video Link</Label><Input type="url" placeholder="https://…" value={editForm.videoUrl} onChange={e => setEditForm(f => ({ ...f, videoUrl: e.target.value }))} /></div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" className="flex-1" disabled={isUpdating}>{isUpdating ? "Saving…" : "Save Changes"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteTarget !== null} onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this activity?</AlertDialogTitle>
              <AlertDialogDescription>{deleteTarget && <>This will permanently remove the {deleteTarget.activityType} session{deleteTarget.rider?.name ? ` for ${deleteTarget.rider.name}` : ""} on {format(parseISO(deleteTarget.date), 'd MMM yyyy')}.</>}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={(e) => { e.preventDefault(); handleDeleteActivity(); }} disabled={isDeleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{isDeleting ? "Deleting…" : "Delete"}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={deleteCoverTarget !== null} onOpenChange={(o) => { if (!o) setDeleteCoverTarget(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove this cover entry?</AlertDialogTitle>
              <AlertDialogDescription>This will remove the livery cover entry from the diary.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={(e) => { e.preventDefault(); handleDeleteCover(); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Remove</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Shell>
  );
}
