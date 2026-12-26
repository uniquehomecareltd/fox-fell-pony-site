import { useState } from "react";
import { Shell } from "@/components/layout/shell";
import { safeVideoUrl } from "@/lib/utils";
import { VideoFeedbackDialog } from "@/components/video-feedback-dialog";
import { MediaUploader } from "@/components/media-uploader";
import { 
  useListShows,
  useListShowingSessions,
  useCreateShow,
  useUpdateShow,
  useCreateShowingSession,
  getListShowsQueryKey,
  getListShowingSessionsQueryKey,
  useListShowingPlans,
  useCreateShowingPlan,
  useUpdateShowingPlan,
  useDeleteShowingPlan,
  getListShowingPlansQueryKey,
  useListPonies,
  useListRiders
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trophy, Calendar, Star, MapPin, Target, Trash2, User, Video, CheckCircle2, Pencil } from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { showingRoutines } from "@/lib/showing-routines";
import { guideSections } from "@/lib/showing-guide";

export default function Showing() {
  const queryClient = useQueryClient();
  const { data: shows, isLoading: loadingShows } = useListShows();
  const { data: sessions, isLoading: loadingSessions } = useListShowingSessions();
  const { data: plans, isLoading: loadingPlans } = useListShowingPlans();
  const { data: ponies } = useListPonies();
  const { data: riders } = useListRiders();

  const createShow = useCreateShow();
  const updateShow = useUpdateShow();
  const createSession = useCreateShowingSession();
  const createPlan = useCreateShowingPlan();
  const updatePlan = useUpdateShowingPlan();
  const deletePlan = useDeleteShowingPlan();

  const [activeTab, setActiveTab] = useState("sessions");

  // Plan state
  const [planOpen, setPlanOpen] = useState(false);
  const [pRiderId, setPRiderId] = useState("");
  const [pPonyId, setPPonyId] = useState("");
  const [pTargetShow, setPTargetShow] = useState("");
  const [pClass, setPClass] = useState("");
  const [pCategory, setPCategory] = useState("mountain_moorland");
  const [pTargetDate, setPTargetDate] = useState("");
  const [pGoals, setPGoals] = useState("");

  // Show state
  const [showOpen, setShowOpen] = useState(false);
  const [showName, setShowName] = useState("");
  const [showDate, setShowDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [showVenue, setShowVenue] = useState("");
  const [showType, setShowType] = useState("local");
  const [showIsNcpa, setShowIsNcpa] = useState(false);

  // Edit show state
  const [editShowId, setEditShowId] = useState<number | null>(null);
  const [editShowName, setEditShowName] = useState("");
  const [editShowDate, setEditShowDate] = useState("");
  const [editShowVenue, setEditShowVenue] = useState("");
  const [editShowType, setEditShowType] = useState("local");
  const [editShowIsNcpa, setEditShowIsNcpa] = useState(false);

  // Session state
  const [sessionOpen, setSessionOpen] = useState(false);
  const [sPonyId, setSPonyId] = useState("");
  const [sRiderId, setSRiderId] = useState("in_hand"); // special value for no rider
  const [sShowId, setSShowId] = useState("");
  const [sDate, setSDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [sCategory, setSCategory] = useState("in_hand");
  const [sClass, setSClass] = useState("");
  const [sPlacement, setSPlacement] = useState("");
  const [sNotes, setSNotes] = useState("");
  const [sVideoUrl, setSVideoUrl] = useState("");

  function openEditShow(show: NonNullable<typeof shows>[0]) {
    setEditShowId(show.id);
    setEditShowName(show.name);
    setEditShowDate(show.date);
    setEditShowVenue(show.venue);
    setEditShowType(show.type);
    setEditShowIsNcpa(show.isNcpaQualifier);
  }

  const handleUpdateShow = async () => {
    if (!editShowId) return;
    try {
      await updateShow.mutateAsync({
        id: editShowId,
        data: { name: editShowName, date: editShowDate, venue: editShowVenue, type: editShowType as any, isNcpaQualifier: editShowIsNcpa }
      });
      toast.success("Show updated");
      setEditShowId(null);
      queryClient.invalidateQueries({ queryKey: getListShowsQueryKey() });
    } catch {
      toast.error("Failed to update show");
    }
  };

  const handleCreateShow = async () => {
    try {
      await createShow.mutateAsync({
        data: {
          name: showName,
          date: showDate,
          venue: showVenue,
          type: showType as any,
          isNcpaQualifier: showIsNcpa,
        }
      });
      toast.success("Show added successfully");
      setShowOpen(false);
      queryClient.invalidateQueries({ queryKey: getListShowsQueryKey() });
      setShowName("");
      setShowVenue("");
      setShowType("local");
      setShowIsNcpa(false);
    } catch (e) {
      toast.error("Failed to add show");
    }
  };

  const handleCreatePlan = async () => {
    try {
      await createPlan.mutateAsync({
        data: {
          riderId: parseInt(pRiderId),
          ponyId: parseInt(pPonyId),
          targetShow: pTargetShow,
          className: pClass,
          category: pCategory as any,
          targetDate: pTargetDate || undefined,
          goals: pGoals || undefined,
        }
      });
      toast.success("Showing plan added");
      setPlanOpen(false);
      queryClient.invalidateQueries({ queryKey: getListShowingPlansQueryKey() });
      setPRiderId("");
      setPPonyId("");
      setPTargetShow("");
      setPClass("");
      setPTargetDate("");
      setPGoals("");
    } catch (e) {
      toast.error("Failed to add plan");
    }
  };

  const handlePlanStatus = async (id: number, status: "planned" | "entered" | "completed") => {
    try {
      await updatePlan.mutateAsync({ id, data: { status } });
      queryClient.invalidateQueries({ queryKey: getListShowingPlansQueryKey() });
    } catch (e) {
      toast.error("Failed to update plan");
    }
  };

  const handleDeletePlan = async (id: number) => {
    try {
      await deletePlan.mutateAsync({ id });
      toast.success("Plan removed");
      queryClient.invalidateQueries({ queryKey: getListShowingPlansQueryKey() });
    } catch (e) {
      toast.error("Failed to remove plan");
    }
  };

  const handleCreateSession = async () => {
    try {
      await createSession.mutateAsync({
        data: {
          ponyId: parseInt(sPonyId),
          riderId: sRiderId === "in_hand" ? undefined : parseInt(sRiderId),
          showId: sShowId ? parseInt(sShowId) : undefined,
          date: sDate,
          category: sCategory as any,
          className: sClass,
          placement: sPlacement ? parseInt(sPlacement) : undefined,
          notes: sNotes,
          videoUrl: sVideoUrl || undefined,
        }
      });
      toast.success("Session logged successfully");
      setSessionOpen(false);
      queryClient.invalidateQueries({ queryKey: getListShowingSessionsQueryKey() });
      
      setSClass("");
      setSPlacement("");
      setSNotes("");
      setSVideoUrl("");
    } catch (e) {
      toast.error("Failed to log session");
    }
  };

  return (
    <Shell>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">Showing</h1>
            <p className="text-muted-foreground mt-1">Practice sessions and show calendar.</p>
          </div>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 md:w-auto mb-6">
            <TabsTrigger value="sessions">Practice Sessions</TabsTrigger>
            <TabsTrigger value="plans">Rider Plans</TabsTrigger>
            <TabsTrigger value="shows">Shows Calendar</TabsTrigger>
            <TabsTrigger value="guide">Showing Guide</TabsTrigger>
          </TabsList>

          <TabsContent value="guide" className="space-y-10">
            {/* Producer guide sections */}
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-serif font-semibold text-foreground">Producer's Guide</h2>
                <p className="text-sm text-muted-foreground mt-1">Practical knowledge for showing fell ponies — turnout, ringcraft, training and show day preparation.</p>
              </div>
              <Accordion type="multiple" className="space-y-2">
                {guideSections.map(section => (
                  <AccordionItem
                    key={section.id}
                    value={section.id}
                    className="border border-border rounded-lg bg-card/50 px-5 data-[state=open]:bg-card"
                  >
                    <AccordionTrigger className="py-4 hover:no-underline">
                      <div className="flex items-center gap-3 text-left">
                        <span className="text-primary font-serif text-lg leading-none">{section.icon}</span>
                        <span className="font-serif font-semibold text-base text-foreground">{section.title}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-5">
                      <p className="text-sm text-muted-foreground mb-5 border-l-2 border-primary/30 pl-3 italic">{section.intro}</p>
                      <div className="space-y-4">
                        {section.tips.map((tip, i) => (
                          <div key={i} className="space-y-1">
                            <p className="text-sm font-semibold text-foreground">{tip.heading}</p>
                            <p className="text-sm text-muted-foreground leading-relaxed">{tip.body}</p>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            {/* Class routines */}
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-serif font-semibold text-foreground">Class Routines</h2>
                <p className="text-sm text-muted-foreground mt-1">How each class runs in the ring and what the judge is looking for.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {showingRoutines.map(routine => (
                  <Card key={routine.id} className="border-border bg-card/50">
                    <CardContent className="p-5 space-y-4">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-serif font-semibold text-lg text-foreground leading-tight">{routine.title}</h3>
                          <Badge variant="outline" className="shrink-0 bg-secondary/10 text-secondary border-secondary/20">{routine.category}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{routine.summary}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">How the class runs</p>
                        <ol className="space-y-1.5">
                          {routine.steps.map((step, i) => (
                            <li key={i} className="flex gap-2 text-sm text-foreground/90">
                              <span className="shrink-0 font-medium text-primary">{i + 1}.</span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">What the judge looks for</p>
                        <ul className="space-y-1.5">
                          {routine.judgeLooksFor.map((point, i) => (
                            <li key={i} className="flex gap-2 text-sm text-foreground/90">
                              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-primary/70" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="sessions" className="space-y-6">
            <div className="flex justify-end">
              <Dialog open={sessionOpen} onOpenChange={setSessionOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:shadow-md">
                    <Plus className="mr-2 h-4 w-4" />
                    Log Session
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Log Showing Session</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Pony</Label>
                        <Select value={sPonyId} onValueChange={setSPonyId}>
                          <SelectTrigger><SelectValue placeholder="Select pony" /></SelectTrigger>
                          <SelectContent>
                            {ponies?.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Rider (or In Hand)</Label>
                        <Select value={sRiderId} onValueChange={setSRiderId}>
                          <SelectTrigger><SelectValue placeholder="Select rider" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="in_hand">In Hand (No Rider)</SelectItem>
                            {riders?.map(r => <SelectItem key={r.id} value={r.id.toString()}>{r.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Category</Label>
                        <Select value={sCategory} onValueChange={setSCategory}>
                          <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="in_hand">In Hand</SelectItem>
                            <SelectItem value="ridden">Ridden</SelectItem>
                            <SelectItem value="working_hunter">Working Hunter</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input type="date" value={sDate} onChange={e => setSDate(e.target.value)} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Linked Show (Optional)</Label>
                      <Select value={sShowId} onValueChange={setSShowId}>
                        <SelectTrigger><SelectValue placeholder="Practice (No Show)" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Practice (No Show)</SelectItem>
                          {shows?.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name} ({format(parseISO(s.date), 'dd/MM/yyyy')})</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Class Name</Label>
                        <Input value={sClass} onChange={e => setSClass(e.target.value)} placeholder="e.g. M&M Ridden" />
                      </div>
                      <div className="space-y-2">
                        <Label>Placement (Optional)</Label>
                        <Input type="number" min="1" value={sPlacement} onChange={e => setSPlacement(e.target.value)} placeholder="1, 2, 3..." />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Notes</Label>
                      <Textarea value={sNotes} onChange={e => setSNotes(e.target.value)} />
                    </div>
                    <MediaUploader accept="video" label="Video (Pivo, YouTube…)" value={sVideoUrl} onChange={setSVideoUrl} />
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setSessionOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateSession} disabled={!sPonyId || !sClass || createSession.isPending}>
                      {createSession.isPending ? "Saving..." : "Save Session"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            
            <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                    <tr>
                      <th className="px-6 py-4 font-medium">Date</th>
                      <th className="px-6 py-4 font-medium">Pony & Rider</th>
                      <th className="px-6 py-4 font-medium">Category / Class</th>
                      <th className="px-6 py-4 font-medium">Show</th>
                      <th className="px-6 py-4 font-medium">Placement</th>
                      <th className="px-6 py-4 font-medium">Video</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {loadingSessions ? (
                      Array(3).fill(0).map((_, i) => (
                        <tr key={i}>
                          <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                          <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                          <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                          <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                          <td className="px-6 py-4"><Skeleton className="h-6 w-16" /></td>
                          <td className="px-6 py-4"><Skeleton className="h-4 w-12" /></td>
                        </tr>
                      ))
                    ) : sessions?.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                          <Star className="h-10 w-10 mx-auto mb-3 opacity-20" />
                          <p>No showing sessions logged yet.</p>
                        </td>
                      </tr>
                    ) : (
                      sessions?.map((session) => (
                        <tr key={session.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-6 py-4 font-medium">{format(parseISO(session.date), 'dd MMM yyyy')}</td>
                          <td className="px-6 py-4">
                            <span className="font-medium">{session.pony?.name}</span>
                            <span className="text-muted-foreground ml-1">
                              {session.rider ? `(ridden by ${session.rider.name})` : "(in hand)"}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <Badge variant="outline" className="mb-1 capitalize bg-indigo-50 text-indigo-700 border-indigo-200">
                              {session.category.replace('_', ' ')}
                            </Badge>
                            <div className="text-muted-foreground">{session.className}</div>
                          </td>
                          <td className="px-6 py-4 text-muted-foreground">
                            {session.show ? session.show.name : "Practice"}
                          </td>
                          <td className="px-6 py-4">
                            {session.placement === 1 ? (
                              <div className="flex items-center gap-1 text-amber-500 font-bold">
                                <Trophy className="h-4 w-4" /> 1st
                              </div>
                            ) : session.placement ? (
                              <div className="font-medium text-foreground">{session.placement}{
                                session.placement === 2 ? 'nd' : session.placement === 3 ? 'rd' : 'th'
                              }</div>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {safeVideoUrl(session.videoUrl) ? (
                              <div className="flex flex-col gap-1.5 items-start">
                                <a href={safeVideoUrl(session.videoUrl)!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                                  <Video className="h-4 w-4" /> Watch
                                </a>
                                <VideoFeedbackDialog entityType="showing_session" entityId={session.id} />
                              </div>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="plans" className="space-y-6">
            <div className="flex justify-end">
              <Dialog open={planOpen} onOpenChange={setPlanOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:shadow-md">
                    <Plus className="mr-2 h-4 w-4" />
                    New Plan
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>New Showing Plan</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Rider</Label>
                        <Select value={pRiderId} onValueChange={setPRiderId}>
                          <SelectTrigger><SelectValue placeholder="Select rider" /></SelectTrigger>
                          <SelectContent>
                            {riders?.map(r => <SelectItem key={r.id} value={r.id.toString()}>{r.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Pony</Label>
                        <Select value={pPonyId} onValueChange={setPPonyId}>
                          <SelectTrigger><SelectValue placeholder="Select pony" /></SelectTrigger>
                          <SelectContent>
                            {ponies?.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Target Show</Label>
                      <Input value={pTargetShow} onChange={e => setPTargetShow(e.target.value)} placeholder="e.g. Cumberland County Show" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Class</Label>
                        <Input value={pClass} onChange={e => setPClass(e.target.value)} placeholder="e.g. M&M Ridden" />
                      </div>
                      <div className="space-y-2">
                        <Label>Category</Label>
                        <Select value={pCategory} onValueChange={setPCategory}>
                          <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="mountain_moorland">Mountain & Moorland</SelectItem>
                            <SelectItem value="working_hunter">Working Hunter</SelectItem>
                            <SelectItem value="hack">Hack</SelectItem>
                            <SelectItem value="in_hand">In Hand</SelectItem>
                            <SelectItem value="lead_rein">Lead Rein</SelectItem>
                            <SelectItem value="open">Open</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Target Date (Optional)</Label>
                      <Input type="date" value={pTargetDate} onChange={e => setPTargetDate(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Goals (Optional)</Label>
                      <Textarea value={pGoals} onChange={e => setPGoals(e.target.value)} placeholder="What is this rider working toward for this show?" />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setPlanOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreatePlan} disabled={!pRiderId || !pPonyId || !pTargetShow || !pClass || createPlan.isPending}>
                      {createPlan.isPending ? "Saving..." : "Save Plan"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {loadingPlans ? (
                Array(3).fill(0).map((_, i) => (
                  <Card key={i} className="border-border">
                    <CardContent className="p-6">
                      <Skeleton className="h-5 w-3/4 mb-4" />
                      <Skeleton className="h-4 w-1/2 mb-2" />
                      <Skeleton className="h-4 w-1/3" />
                    </CardContent>
                  </Card>
                ))
              ) : plans?.length === 0 ? (
                <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed border-border rounded-lg bg-muted/10">
                  <Target className="h-10 w-10 mx-auto mb-3 opacity-20" />
                  <p>No showing plans yet. Set a target show for a rider to get started.</p>
                </div>
              ) : (
                plans?.map(plan => {
                  const statusStyles: Record<string, string> = {
                    planned: "bg-blue-50 text-blue-700 border-blue-200",
                    entered: "bg-amber-50 text-amber-700 border-amber-200",
                    completed: "bg-green-50 text-green-700 border-green-200",
                  };
                  return (
                    <Card key={plan.id} className="border-border bg-card/50 hover:border-primary/30 transition-all hover:shadow-md">
                      <CardContent className="p-5 flex flex-col h-full justify-between gap-4">
                        <div>
                          <div className="flex justify-between items-start mb-3 gap-2">
                            <h3 className="font-semibold text-foreground leading-tight">{plan.targetShow}</h3>
                            <Badge variant="outline" className={`capitalize shrink-0 ${statusStyles[plan.status] ?? ""}`}>{plan.status}</Badge>
                          </div>
                          <div className="space-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 opacity-70" />
                              <span className="font-medium text-foreground">{plan.rider?.name}</span>
                              <span>on {plan.pony?.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Star className="h-4 w-4 opacity-70" />
                              <Badge variant="outline" className="capitalize bg-indigo-50 text-indigo-700 border-indigo-200">{plan.category.replace(/_/g, ' ')}</Badge>
                              <span>{plan.className}</span>
                            </div>
                            {plan.targetDate && (
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 opacity-70" />
                                <span>{format(parseISO(plan.targetDate), 'dd MMM yyyy')}</span>
                              </div>
                            )}
                            {plan.goals && <p className="pt-1 text-foreground/80 italic">"{plan.goals}"</p>}
                          </div>
                        </div>
                        <div className="pt-4 border-t border-border/50 flex items-center justify-between gap-2">
                          <Select value={plan.status} onValueChange={(v) => handlePlanStatus(plan.id, v as any)}>
                            <SelectTrigger className="h-8 w-[130px] text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="planned">Planned</SelectItem>
                              <SelectItem value="entered">Entered</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDeletePlan(plan.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="shows" className="space-y-6">
             <div className="flex justify-end">
              <Dialog open={showOpen} onOpenChange={setShowOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:shadow-md">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Show
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Show to Calendar</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Show Name</Label>
                      <Input value={showName} onChange={e => setShowName(e.target.value)} placeholder="e.g. Westmorland County Show" />
                    </div>
                    <div className="space-y-2">
                      <Label>Venue</Label>
                      <Input value={showVenue} onChange={e => setShowVenue(e.target.value)} placeholder="e.g. Crooklands, Cumbria" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input type="date" value={showDate} onChange={e => setShowDate(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Type</Label>
                        <Select value={showType} onValueChange={setShowType}>
                          <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="local">Local</SelectItem>
                            <SelectItem value="county">County</SelectItem>
                            <SelectItem value="national">National</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-md border border-border bg-amber-50/50">
                      <input
                        type="checkbox"
                        id="ncpa-qualifier"
                        checked={showIsNcpa}
                        onChange={e => setShowIsNcpa(e.target.checked)}
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                      <label htmlFor="ncpa-qualifier" className="text-sm font-medium cursor-pointer select-none">
                        <span className="text-amber-700 font-semibold">NCPA Qualifier</span>
                        <span className="text-muted-foreground ml-1">— counts towards NCPA Championship</span>
                      </label>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateShow} disabled={!showName || !showVenue || createShow.isPending}>
                      {createShow.isPending ? "Saving..." : "Save Show"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Edit Show Dialog */}
              <Dialog open={editShowId !== null} onOpenChange={(o) => { if (!o) setEditShowId(null); }}>
                <DialogContent>
                  <DialogHeader><DialogTitle>Edit Show</DialogTitle></DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Show Name</Label>
                      <Input value={editShowName} onChange={e => setEditShowName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Venue</Label>
                      <Input value={editShowVenue} onChange={e => setEditShowVenue(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input type="date" value={editShowDate} onChange={e => setEditShowDate(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Type</Label>
                        <Select value={editShowType} onValueChange={setEditShowType}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="local">Local</SelectItem>
                            <SelectItem value="county">County</SelectItem>
                            <SelectItem value="national">National</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-md border border-border bg-amber-50/50">
                      <input
                        type="checkbox"
                        id="edit-ncpa-qualifier"
                        checked={editShowIsNcpa}
                        onChange={e => setEditShowIsNcpa(e.target.checked)}
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                      <label htmlFor="edit-ncpa-qualifier" className="text-sm font-medium cursor-pointer select-none">
                        <span className="text-amber-700 font-semibold">NCPA Qualifier</span>
                        <span className="text-muted-foreground ml-1">— counts towards NCPA Championship</span>
                      </label>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setEditShowId(null)}>Cancel</Button>
                    <Button onClick={handleUpdateShow} disabled={!editShowName || !editShowVenue || updateShow.isPending}>
                      {updateShow.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {loadingShows ? (
                Array(3).fill(0).map((_, i) => (
                  <Card key={i} className="border-border">
                    <CardContent className="p-6">
                      <Skeleton className="h-5 w-3/4 mb-4" />
                      <Skeleton className="h-4 w-1/2 mb-2" />
                      <Skeleton className="h-4 w-1/3" />
                    </CardContent>
                  </Card>
                ))
              ) : shows?.length === 0 ? (
                 <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed border-border rounded-lg bg-muted/10">
                  <Calendar className="h-10 w-10 mx-auto mb-3 opacity-20" />
                  <p>No shows in the calendar.</p>
                </div>
              ) : (
                shows?.map(show => {
                  const showDate = parseISO(show.date);
                  const isPast = showDate < new Date();
                  const daysTo = differenceInDays(showDate, new Date());
                  
                  return (
                    <Card key={show.id} className={`border-border hover:border-primary/30 transition-all hover:shadow-md ${isPast ? 'bg-muted/30 opacity-70' : 'bg-card/50'}`}>
                      <CardContent className="p-5 flex flex-col h-full justify-between gap-4">
                        <div>
                          <div className="flex justify-between items-start mb-2 gap-2">
                            <h3 className="font-semibold text-foreground leading-snug">{show.name}</h3>
                            <Badge variant="outline" className={`capitalize shrink-0 ${isPast ? 'bg-gray-100 text-gray-700' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                              {show.type}
                            </Badge>
                          </div>
                          {show.isNcpaQualifier && (
                            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-semibold mb-2">
                              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                              NCPA Qualifier
                            </div>
                          )}
                          <div className="space-y-2 mt-3 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 opacity-70" />
                              <span>{format(showDate, 'dd MMMM yyyy')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 opacity-70" />
                              <span className="truncate">{show.venue}</span>
                            </div>
                          </div>
                        </div>
                        <div className="pt-4 border-t border-border/50 text-sm font-medium flex items-center justify-between">
                          {isPast ? (
                            <span className="text-muted-foreground">Completed</span>
                          ) : (
                            <span className="text-secondary flex items-center gap-1">
                              {daysTo === 0 ? "Today" : `${daysTo} days to go`}
                            </span>
                          )}
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground" onClick={() => openEditShow(show)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Shell>
  );
}