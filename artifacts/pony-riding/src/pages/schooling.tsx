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
import { Checkbox } from "@/components/ui/checkbox";
import {
  useListSchoolingPlans,
  useCreateSchoolingPlan,
  useUpdateSchoolingPlan,
  useDeleteSchoolingPlan,
  useAddSchoolingPlanItem,
  useUpdateSchoolingPlanItem,
  useDeleteSchoolingPlanItem,
  useListRiders,
  useListPonies,
} from "@workspace/api-client-react";
import type { SchoolingPlanDetail } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO } from "date-fns";
import { Plus, BookOpen, Leaf, Trash2, ChevronDown, ChevronUp, Pencil, X, Check, Video, Lightbulb, ArrowRight } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { schoolingIdeas } from "@/lib/schooling-ideas";

export default function Schooling() {
  const [newPlanOpen, setNewPlanOpen] = useState(false);
  const [expandedPlans, setExpandedPlans] = useState<Set<number>>(new Set());
  const [newItemTexts, setNewItemTexts] = useState<Record<number, string>>({});
  const [planForm, setPlanForm] = useState({ riderId: "", ponyId: "", title: "", goals: "", videoUrl: "" });
  const [editingPlanId, setEditingPlanId] = useState<number | null>(null);
  const [editPlanForm, setEditPlanForm] = useState({ title: "", goals: "", videoUrl: "" });
  const [deleteTarget, setDeleteTarget] = useState<SchoolingPlanDetail | null>(null);
  const [deleteItemTarget, setDeleteItemTarget] = useState<{ planId: number; itemId: number; description: string } | null>(null);
  const [pendingItems, setPendingItems] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("plans");

  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: plans, isLoading } = useListSchoolingPlans({});
  const { data: riders } = useListRiders();
  const { data: ponies } = useListPonies({});
  const { mutateAsync: createPlan, isPending: creatingPlan } = useCreateSchoolingPlan();
  const { mutateAsync: updatePlan, isPending: updatingPlan } = useUpdateSchoolingPlan();
  const { mutateAsync: deletePlan, isPending: deletingPlan } = useDeleteSchoolingPlan();
  const { mutateAsync: addItem } = useAddSchoolingPlanItem();
  const { mutateAsync: updateItem } = useUpdateSchoolingPlanItem();
  const { mutateAsync: deleteItem } = useDeleteSchoolingPlanItem();

  function toggleExpand(id: number) {
    setExpandedPlans(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleCreatePlan(e: React.FormEvent) {
    e.preventDefault();
    if (!planForm.riderId || !planForm.ponyId || !planForm.title) {
      toast({ title: "Please fill in required fields.", variant: "destructive" });
      return;
    }
    let plan: SchoolingPlanDetail;
    try {
      plan = await createPlan({
        data: {
          riderId: Number(planForm.riderId),
          ponyId: Number(planForm.ponyId),
          title: planForm.title,
          goals: planForm.goals || undefined,
          videoUrl: planForm.videoUrl || undefined,
        }
      });
    } catch {
      toast({ title: "Failed to create plan.", variant: "destructive" });
      return;
    }

    // Plan exists from here on. Adding checklist items is a separate phase so a
    // failed item insert never reports as a failed plan or triggers a duplicate retry.
    const itemsToAdd = pendingItems;
    setNewPlanOpen(false);
    setPlanForm({ riderId: "", ponyId: "", title: "", goals: "", videoUrl: "" });
    setPendingItems([]);
    setActiveTab("plans");
    setExpandedPlans(prev => new Set([...prev, plan.id]));

    let itemsFailed = 0;
    for (const description of itemsToAdd) {
      try {
        await addItem({ id: plan.id, data: { description } });
      } catch {
        itemsFailed++;
      }
    }
    qc.invalidateQueries({ queryKey: ["/api/schooling-plans"] });
    if (itemsFailed > 0) {
      toast({ title: "Plan created, but some exercises couldn't be added.", variant: "destructive" });
    } else {
      toast({ title: "Schooling plan created!" });
    }
  }

  function useIdea(idea: (typeof schoolingIdeas)[number]) {
    setPlanForm({ riderId: "", ponyId: "", title: idea.title, goals: idea.goals, videoUrl: "" });
    setPendingItems(idea.exercises);
    setNewPlanOpen(true);
  }

  function startEditPlan(plan: SchoolingPlanDetail) {
    setEditingPlanId(plan.id);
    setEditPlanForm({ title: plan.title, goals: plan.goals ?? "", videoUrl: plan.videoUrl ?? "" });
    setExpandedPlans(prev => new Set([...prev, plan.id]));
  }

  function cancelEditPlan() {
    setEditingPlanId(null);
    setEditPlanForm({ title: "", goals: "", videoUrl: "" });
  }

  async function handleSavePlan(planId: number) {
    if (!editPlanForm.title.trim()) {
      toast({ title: "Plan title cannot be empty.", variant: "destructive" });
      return;
    }
    try {
      await updatePlan({
        id: planId,
        data: { title: editPlanForm.title.trim(), goals: editPlanForm.goals.trim() || undefined, videoUrl: editPlanForm.videoUrl.trim() || undefined },
      });
      qc.invalidateQueries({ queryKey: ["/api/schooling-plans"] });
      toast({ title: "Plan updated!" });
      cancelEditPlan();
    } catch {
      toast({ title: "Failed to update plan.", variant: "destructive" });
    }
  }

  async function handleDeletePlan() {
    if (!deleteTarget) return;
    try {
      await deletePlan({ id: deleteTarget.id });
      qc.invalidateQueries({ queryKey: ["/api/schooling-plans"] });
      toast({ title: "Plan deleted." });
      setDeleteTarget(null);
    } catch {
      toast({ title: "Failed to delete plan.", variant: "destructive" });
    }
  }

  async function handleAddItem(planId: number) {
    const text = newItemTexts[planId]?.trim();
    if (!text) return;
    try {
      await addItem({ id: planId, data: { description: text } });
      qc.invalidateQueries({ queryKey: ["/api/schooling-plans"] });
      setNewItemTexts(prev => ({ ...prev, [planId]: "" }));
    } catch {
      toast({ title: "Failed to add item.", variant: "destructive" });
    }
  }

  async function handleToggleItem(planId: number, itemId: number, current: boolean) {
    try {
      await updateItem({ planId, itemId, data: { isComplete: !current } });
      qc.invalidateQueries({ queryKey: ["/api/schooling-plans"] });
    } catch {
      toast({ title: "Failed to update item.", variant: "destructive" });
    }
  }

  async function handleDeleteItem() {
    if (!deleteItemTarget) return;
    const { planId, itemId } = deleteItemTarget;
    try {
      await deleteItem({ planId, itemId });
      qc.invalidateQueries({ queryKey: ["/api/schooling-plans"] });
      toast({ title: "Exercise deleted." });
      setDeleteItemTarget(null);
    } catch {
      toast({ title: "Failed to delete item.", variant: "destructive" });
    }
  }

  const groupedByRider = (plans ?? []).reduce<Record<string, typeof plans>>((acc, plan) => {
    const riderName = plan.rider?.name ?? "Unknown";
    if (!acc[riderName]) acc[riderName] = [];
    acc[riderName]!.push(plan);
    return acc;
  }, {});

  return (
    <Shell>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">Schooling Plans</h1>
            <p className="text-muted-foreground mt-1">Structured plans and exercise checklists for each rider.</p>
          </div>
          <Dialog open={newPlanOpen} onOpenChange={(o) => { setNewPlanOpen(o); if (!o) { setPendingItems([]); setPlanForm({ riderId: "", ponyId: "", title: "", goals: "", videoUrl: "" }); } }}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm">
                <Plus className="mr-2 h-4 w-4" />
                New Plan
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="font-serif">Create Schooling Plan</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreatePlan} className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Rider *</Label>
                    <Select value={planForm.riderId} onValueChange={v => setPlanForm(f => ({ ...f, riderId: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select rider" /></SelectTrigger>
                      <SelectContent>
                        {riders?.map(r => <SelectItem key={r.id} value={String(r.id)}>{r.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Pony *</Label>
                    <Select value={planForm.ponyId} onValueChange={v => setPlanForm(f => ({ ...f, ponyId: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select pony" /></SelectTrigger>
                      <SelectContent>
                        {ponies?.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Plan Title *</Label>
                  <Input placeholder="e.g. Working Trot Transitions" value={planForm.title} onChange={e => setPlanForm(f => ({ ...f, title: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Goals</Label>
                  <Textarea placeholder="What do you want to achieve?" value={planForm.goals} onChange={e => setPlanForm(f => ({ ...f, goals: e.target.value }))} rows={3} />
                </div>
                <MediaUploader accept="video" label="Video (Pivo, YouTube…)" value={planForm.videoUrl} onChange={v => setPlanForm(f => ({ ...f, videoUrl: v }))} />
                {pendingItems.length > 0 && (
                  <div className="rounded-md border border-border bg-muted/20 p-3 space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                      <Lightbulb className="h-3.5 w-3.5" /> Exercises added from idea
                    </p>
                    <ul className="space-y-1">
                      {pendingItems.map((ex, i) => (
                        <li key={i} className="text-sm text-foreground/90 flex gap-2">
                          <span className="text-primary">•</span>{ex}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => setNewPlanOpen(false)}>Cancel</Button>
                  <Button type="submit" className="flex-1" disabled={creatingPlan}>
                    {creatingPlan ? "Creating…" : "Create Plan"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 md:w-auto mb-2">
            <TabsTrigger value="plans">My Plans</TabsTrigger>
            <TabsTrigger value="ideas">Idea Library</TabsTrigger>
          </TabsList>

          <TabsContent value="plans" className="space-y-6 mt-4">
        {isLoading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-lg" />)}
          </div>
        ) : Object.keys(groupedByRider).length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-12 flex flex-col items-center text-center">
              <BookOpen className="h-10 w-10 text-muted-foreground/30 mb-4" />
              <h3 className="font-serif font-semibold text-lg text-primary mb-1">No schooling plans yet</h3>
              <p className="text-muted-foreground text-sm mb-4">Create structured plans with exercise checklists for each rider.</p>
              <Button onClick={() => setNewPlanOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create First Plan
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedByRider).map(([riderName, riderPlans]) => (
              <div key={riderName}>
                <h2 className="text-lg font-serif font-semibold text-primary mb-3 flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-secondary/10 flex items-center justify-center text-secondary border border-secondary/20 text-sm font-bold">
                    {riderName.charAt(0)}
                  </div>
                  {riderName}
                </h2>
                <div className="space-y-3">
                  {riderPlans?.map((plan) => {
                    const expanded = expandedPlans.has(plan.id);
                    const completed = plan.items.filter(i => i.isComplete).length;
                    const total = plan.items.length;
                    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

                    const isEditing = editingPlanId === plan.id;

                    return (
                      <Card key={plan.id} className="border-border bg-card hover:border-primary/20 transition-colors overflow-hidden">
                        {isEditing ? (
                          <CardHeader className="p-4 pb-3 space-y-3">
                            <div className="space-y-1.5">
                              <Label className="text-xs">Plan Title</Label>
                              <Input
                                value={editPlanForm.title}
                                onChange={e => setEditPlanForm(f => ({ ...f, title: e.target.value }))}
                                placeholder="Plan title"
                                autoFocus
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Goals</Label>
                              <Textarea
                                value={editPlanForm.goals}
                                onChange={e => setEditPlanForm(f => ({ ...f, goals: e.target.value }))}
                                placeholder="What do you want to achieve?"
                                rows={2}
                              />
                            </div>
                            <MediaUploader accept="video" label="Video Link" compact value={editPlanForm.videoUrl} onChange={v => setEditPlanForm(f => ({ ...f, videoUrl: v }))} />
                            <div className="flex gap-2 justify-end">
                              <Button variant="outline" size="sm" onClick={cancelEditPlan} disabled={updatingPlan}>
                                <X className="h-3.5 w-3.5 mr-1" />
                                Cancel
                              </Button>
                              <Button size="sm" onClick={() => handleSavePlan(plan.id)} disabled={updatingPlan}>
                                <Check className="h-3.5 w-3.5 mr-1" />
                                {updatingPlan ? "Saving…" : "Save"}
                              </Button>
                            </div>
                          </CardHeader>
                        ) : (
                        <CardHeader className="p-4 pb-3">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0 cursor-pointer" onClick={() => toggleExpand(plan.id)}>
                              <div className="flex items-center gap-2 flex-wrap">
                                <CardTitle className="text-base font-semibold text-foreground">{plan.title}</CardTitle>
                                <Badge variant="outline" className="text-xs font-medium shrink-0">
                                  <Leaf className="h-3 w-3 mr-1 text-primary/60" />
                                  {plan.pony?.name}
                                </Badge>
                              </div>
                              {plan.goals && (
                                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{plan.goals}</p>
                              )}
                              {safeVideoUrl(plan.videoUrl) && (
                                <div className="mt-1.5 flex items-center gap-4">
                                  <a
                                    href={safeVideoUrl(plan.videoUrl)!}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={e => e.stopPropagation()}
                                    className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                                  >
                                    <Video className="h-3.5 w-3.5" />
                                    Watch video
                                  </a>
                                  <VideoFeedbackDialog entityType="schooling_plan" entityId={plan.id} stopPropagation />
                                </div>
                              )}
                              <div className="flex items-center gap-3 mt-2">
                                <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                  <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                                </div>
                                <span className="text-xs text-muted-foreground shrink-0">{completed}/{total} done</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                onClick={() => startEditPlan(plan)}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                <span className="sr-only">Edit plan</span>
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                                onClick={() => setDeleteTarget(plan)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span className="sr-only">Delete plan</span>
                              </Button>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => toggleExpand(plan.id)}>
                                {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        )}

                        {expanded && (
                          <CardContent className="px-4 pb-4 pt-0 space-y-2">
                            <div className="border-t border-border/60 pt-3 space-y-2">
                              {plan.items.length === 0 && (
                                <p className="text-sm text-muted-foreground italic py-2">No exercises yet. Add one below.</p>
                              )}
                              {plan.items.map((item) => (
                                <div key={item.id} className="flex items-start gap-3 group py-1">
                                  <Checkbox
                                    id={`item-${item.id}`}
                                    checked={item.isComplete}
                                    onCheckedChange={() => handleToggleItem(plan.id, item.id, item.isComplete)}
                                    className="mt-0.5"
                                  />
                                  <label
                                    htmlFor={`item-${item.id}`}
                                    className={`flex-1 text-sm cursor-pointer leading-snug ${item.isComplete ? "line-through text-muted-foreground" : "text-foreground"}`}
                                  >
                                    {item.description}
                                    {item.isComplete && item.completedAt && (
                                      <span className="ml-2 text-xs text-muted-foreground/60 no-underline" style={{ textDecoration: "none" }}>
                                        ✓ {format(parseISO(item.completedAt), 'd MMM')}
                                      </span>
                                    )}
                                  </label>
                                  <button
                                    onClick={() => setDeleteItemTarget({ planId: plan.id, itemId: item.id, description: item.description })}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>

                            <div className="flex gap-2 pt-2">
                              <Input
                                placeholder="Add an exercise or milestone…"
                                value={newItemTexts[plan.id] ?? ""}
                                onChange={e => setNewItemTexts(prev => ({ ...prev, [plan.id]: e.target.value }))}
                                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleAddItem(plan.id); }}}
                                className="h-8 text-sm"
                              />
                              <Button size="sm" variant="outline" className="h-8 shrink-0" onClick={() => handleAddItem(plan.id)}>
                                <Plus className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </CardContent>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
          </TabsContent>

          <TabsContent value="ideas" className="space-y-6 mt-4">
            <div className="rounded-lg border border-border bg-muted/10 p-4 text-sm text-muted-foreground">
              Ready-made schooling ideas you can pick to do. Choose one and it will create a new plan with the exercises already filled in — just pick the rider and pony.
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {schoolingIdeas.map(idea => (
                <Card key={idea.id} className="border-border bg-card flex flex-col">
                  <CardHeader className="p-5 pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base font-serif font-semibold text-foreground leading-tight">{idea.title}</CardTitle>
                      <Badge variant="outline" className="shrink-0 bg-secondary/10 text-secondary border-secondary/20">{idea.focus}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{idea.goals}</p>
                  </CardHeader>
                  <CardContent className="px-5 pb-5 pt-0 flex flex-col flex-1">
                    <ul className="space-y-1.5 flex-1">
                      {idea.exercises.map((ex, i) => (
                        <li key={i} className="flex gap-2 text-sm text-foreground/90">
                          <span className="shrink-0 text-primary/60">•</span>
                          <span>{ex}</span>
                        </li>
                      ))}
                    </ul>
                    <Button className="mt-4 w-full" onClick={() => useIdea(idea)}>
                      <Lightbulb className="mr-2 h-4 w-4" />
                      Use this idea
                      <ArrowRight className="ml-auto h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <AlertDialog open={deleteTarget !== null} onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this schooling plan?</AlertDialogTitle>
              <AlertDialogDescription>
                {deleteTarget && (
                  <>
                    This will permanently remove "{deleteTarget.title}" and all{" "}
                    {deleteTarget.items.length} of its exercise{deleteTarget.items.length === 1 ? "" : "s"}. This cannot be undone.
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deletingPlan}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={(e) => { e.preventDefault(); handleDeletePlan(); }}
                disabled={deletingPlan}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deletingPlan ? "Deleting…" : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={deleteItemTarget !== null} onOpenChange={(o) => { if (!o) setDeleteItemTarget(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this exercise?</AlertDialogTitle>
              <AlertDialogDescription>
                {deleteItemTarget && (
                  <>
                    This will permanently remove "{deleteItemTarget.description}". This cannot be undone.
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={(e) => { e.preventDefault(); handleDeleteItem(); }}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Shell>
  );
}
