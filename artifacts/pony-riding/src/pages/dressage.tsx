import { useState } from "react";
import { Shell } from "@/components/layout/shell";
import { safeVideoUrl } from "@/lib/utils";
import { VideoFeedbackDialog } from "@/components/video-feedback-dialog";
import { MediaUploader } from "@/components/media-uploader";
import { 
  useListDressageSessions, 
  useListDressageTests,
  useGetDressageTest,
  useCreateDressageSession,
  useCreateDressageTest,
  getListDressageSessionsQueryKey,
  getListDressageTestsQueryKey,
  useListDressageTargets,
  useCreateDressageTarget,
  useUpdateDressageTarget,
  useDeleteDressageTarget,
  getListDressageTargetsQueryKey,
  useListRiders,
  useListPonies
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trophy, FileText, ClipboardList, Target, Trash2, User, Calendar, Video, ChevronRight, BarChart2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";

import type { DressageTest as TestSummary, DressageSessionDetail as SessionDetail } from "@workspace/api-client-react";

function TestDetailSheetContent({
  test,
  sessions,
  onLogPractice,
}: {
  test: TestSummary;
  sessions: SessionDetail[];
  onLogPractice: (test: TestSummary) => void;
}) {
  const { data: fullTest, isLoading } = useGetDressageTest(test.id);

  const testSessions = sessions
    .filter(s => s.test?.id === test.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const best = testSessions.length
    ? testSessions.reduce((b, s) => (s.maxScore && s.score / s.maxScore > (b.score / (b.maxScore ?? 1)) ? s : b))
    : null;

  return (
    <div className="space-y-6 pt-2">
      <SheetHeader>
        <div className="flex-1">
          <SheetTitle className="text-2xl font-serif text-primary">{test.name}</SheetTitle>
          <Badge variant="outline" className="capitalize bg-secondary/10 text-secondary border-secondary/20 mt-2">
            {test.level.replace(/_/g, ' ')}
          </Badge>
        </div>
      </SheetHeader>

      {test.description && (
        <p className="text-sm text-muted-foreground leading-relaxed">{test.description}</p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-md border border-border bg-muted/30 p-3 text-center">
          <p className="text-2xl font-bold text-primary">{test.totalMovements}</p>
          <p className="text-xs text-muted-foreground mt-0.5">movements</p>
        </div>
        <div className="rounded-md border border-border bg-muted/30 p-3 text-center">
          <p className="text-2xl font-bold text-primary">{test.maxScore}</p>
          <p className="text-xs text-muted-foreground mt-0.5">max score</p>
        </div>
      </div>

      <Button className="w-full" onClick={() => onLogPractice(test)}>
        <Plus className="mr-2 h-4 w-4" /> Log Practice Session
      </Button>

      {/* Full movement sheet */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
          <ClipboardList className="h-4 w-4" /> Test Sheet
        </h3>
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : !fullTest?.movements?.length ? (
          <div className="py-6 text-center border border-dashed border-border rounded-md">
            <FileText className="h-7 w-7 mx-auto mb-2 text-muted-foreground/20" />
            <p className="text-sm text-muted-foreground">No movement sheet available for this test.</p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {fullTest.movements.map((m) => (
              <div key={m.id} className="rounded-md border border-border bg-card/60 p-3">
                <div className="flex items-start gap-3">
                  <div className="shrink-0 flex flex-col items-center gap-0.5">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold">{m.orderIndex}</span>
                    {m.coefficient > 1 && (
                      <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 rounded px-1">×{m.coefficient}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-primary/70 uppercase tracking-wider">{m.marker}</span>
                      <span className="text-xs text-muted-foreground shrink-0">{m.maxMarks * m.coefficient} pts</span>
                    </div>
                    <p className="text-sm text-foreground mt-0.5 leading-snug">{m.instruction}</p>
                    {m.directive && (
                      <p className="text-xs text-muted-foreground/70 italic mt-1 leading-snug">{m.directive}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Practice history */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
          <BarChart2 className="h-4 w-4" /> Practice History
        </h3>
        {testSessions.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-border rounded-md">
            <Trophy className="h-8 w-8 mx-auto mb-2 text-muted-foreground/20" />
            <p className="text-sm text-muted-foreground">No sessions logged for this test yet.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {best && (
              <div className="rounded-md bg-green-50 border border-green-200 px-3 py-2 text-sm text-green-700 flex items-center justify-between mb-3">
                <span className="flex items-center gap-1.5"><Trophy className="h-3.5 w-3.5" /> Best score</span>
                <span className="font-semibold">{((best.score / (best.maxScore ?? 1)) * 100).toFixed(1)}% on {format(parseISO(best.date), 'd MMM yyyy')}</span>
              </div>
            )}
            {testSessions.map(s => {
              const pct = s.maxScore ? (s.score / s.maxScore) * 100 : 0;
              const color = pct >= 65 ? "bg-green-100 text-green-800 border-green-200"
                : pct >= 55 ? "bg-amber-100 text-amber-800 border-amber-200"
                : "bg-red-100 text-red-800 border-red-200";
              return (
                <div key={s.id} className="flex items-center justify-between py-2.5 px-3 rounded-md border border-border bg-card/50 text-sm">
                  <div>
                    <p className="font-medium text-foreground">{format(parseISO(s.date), 'd MMM yyyy')}</p>
                    <p className="text-xs text-muted-foreground">{s.rider?.name}{s.pony?.name ? ` · ${s.pony.name}` : ''}</p>
                    {s.notes && <p className="text-xs text-muted-foreground/70 italic mt-0.5 line-clamp-1">{s.notes}</p>}
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <Badge variant="outline" className={`${color} font-semibold`}>{pct.toFixed(1)}%</Badge>
                    <p className="text-xs text-muted-foreground mt-1">{s.score}/{s.maxScore}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Dressage() {
  const queryClient = useQueryClient();
  const { data: sessions, isLoading: loadingSessions } = useListDressageSessions();
  const { data: tests, isLoading: loadingTests } = useListDressageTests();
  const { data: targets, isLoading: loadingTargets } = useListDressageTargets();
  const { data: riders } = useListRiders();
  const { data: ponies } = useListPonies();

  const createSession = useCreateDressageSession();
  const createTest = useCreateDressageTest();
  const createTarget = useCreateDressageTarget();
  const updateTarget = useUpdateDressageTarget();
  const deleteTarget = useDeleteDressageTarget();

  const [activeTab, setActiveTab] = useState("log");

  // Target state
  const [targetOpen, setTargetOpen] = useState(false);
  const [tRiderId, setTRiderId] = useState("");
  const [tPonyId, setTPonyId] = useState("");
  const [tTestId, setTTestId] = useState("");
  const [tTargetDate, setTTargetDate] = useState("");
  const [tTargetPct, setTTargetPct] = useState("");
  const [tNotes, setTNotes] = useState("");

  // New session state
  const [sessionOpen, setSessionOpen] = useState(false);
  const [riderId, setRiderId] = useState("");
  const [ponyId, setPonyId] = useState("");
  const [testId, setTestId] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [score, setScore] = useState("");
  const [maxScore, setMaxScore] = useState("");
  const [judgeComments, setJudgeComments] = useState("");
  const [notes, setNotes] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  // Test detail sheet
  const [selectedTest, setSelectedTest] = useState<(typeof tests extends (infer T)[] | undefined ? T : never) | null>(null);

  function openPracticeFromTest(test: NonNullable<typeof selectedTest>) {
    setTestId(String(test.id));
    setMaxScore(String(test.maxScore));
    setSelectedTest(null);
    setSessionOpen(true);
  }

  // New test state
  const [testOpen, setTestOpen] = useState(false);
  const [testName, setTestName] = useState("");
  const [testLevel, setTestLevel] = useState("introductory");
  const [testMovements, setTestMovements] = useState("");
  const [testMaxScore, setTestMaxScore] = useState("");

  const handleCreateSession = async () => {
    try {
      await createSession.mutateAsync({
        data: {
          riderId: parseInt(riderId),
          ponyId: parseInt(ponyId),
          testId: parseInt(testId),
          date,
          score: parseFloat(score),
          maxScore: parseFloat(maxScore),
          judgeComments,
          notes,
          videoUrl: videoUrl || undefined,
        }
      });
      toast.success("Session logged successfully");
      setSessionOpen(false);
      queryClient.invalidateQueries({ queryKey: getListDressageSessionsQueryKey() });
      
      // Reset
      setScore("");
      setMaxScore("");
      setJudgeComments("");
      setNotes("");
      setVideoUrl("");
    } catch (e) {
      toast.error("Failed to log session");
    }
  };

  const handleCreateTarget = async () => {
    try {
      await createTarget.mutateAsync({
        data: {
          riderId: parseInt(tRiderId),
          ponyId: parseInt(tPonyId),
          testId: parseInt(tTestId),
          targetDate: tTargetDate || undefined,
          targetPercentage: tTargetPct ? parseFloat(tTargetPct) : undefined,
          notes: tNotes || undefined,
        }
      });
      toast.success("Test target added");
      setTargetOpen(false);
      queryClient.invalidateQueries({ queryKey: getListDressageTargetsQueryKey() });
      setTRiderId("");
      setTPonyId("");
      setTTestId("");
      setTTargetDate("");
      setTTargetPct("");
      setTNotes("");
    } catch (e) {
      toast.error("Failed to add target");
    }
  };

  const handleTargetStatus = async (id: number, status: "working" | "achieved") => {
    try {
      await updateTarget.mutateAsync({ id, data: { status } });
      queryClient.invalidateQueries({ queryKey: getListDressageTargetsQueryKey() });
    } catch (e) {
      toast.error("Failed to update target");
    }
  };

  const handleDeleteTarget = async (id: number) => {
    try {
      await deleteTarget.mutateAsync({ id });
      toast.success("Target removed");
      queryClient.invalidateQueries({ queryKey: getListDressageTargetsQueryKey() });
    } catch (e) {
      toast.error("Failed to remove target");
    }
  };

  const handleCreateTest = async () => {
    try {
      await createTest.mutateAsync({
        data: {
          name: testName,
          level: testLevel as any,
          totalMovements: parseInt(testMovements),
          maxScore: parseInt(testMaxScore)
        }
      });
      toast.success("Test created successfully");
      setTestOpen(false);
      queryClient.invalidateQueries({ queryKey: getListDressageTestsQueryKey() });
      
      // Reset
      setTestName("");
      setTestMovements("");
      setTestMaxScore("");
    } catch (e) {
      toast.error("Failed to create test");
    }
  };

  return (
    <Shell>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">Dressage</h1>
            <p className="text-muted-foreground mt-1">Practice logs and test scores.</p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 md:w-auto mb-6">
            <TabsTrigger value="log">Practice Log</TabsTrigger>
            <TabsTrigger value="targets">Rider Targets</TabsTrigger>
            <TabsTrigger value="tests">Tests</TabsTrigger>
          </TabsList>

          <TabsContent value="log" className="space-y-6">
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
                    <DialogTitle>Log Practice Session</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Rider</Label>
                        <Select value={riderId} onValueChange={setRiderId}>
                          <SelectTrigger><SelectValue placeholder="Select rider" /></SelectTrigger>
                          <SelectContent>
                            {riders?.map(r => <SelectItem key={r.id} value={r.id.toString()}>{r.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Pony</Label>
                        <Select value={ponyId} onValueChange={setPonyId}>
                          <SelectTrigger><SelectValue placeholder="Select pony" /></SelectTrigger>
                          <SelectContent>
                            {ponies?.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Test</Label>
                        <Select value={testId} onValueChange={setTestId}>
                          <SelectTrigger><SelectValue placeholder="Select test" /></SelectTrigger>
                          <SelectContent>
                            {tests?.map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Score</Label>
                        <Input type="number" step="0.5" value={score} onChange={e => setScore(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Max Score</Label>
                        <Input type="number" value={maxScore} onChange={e => setMaxScore(e.target.value)} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Judge Comments</Label>
                      <Textarea value={judgeComments} onChange={e => setJudgeComments(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Private Notes</Label>
                      <Textarea value={notes} onChange={e => setNotes(e.target.value)} />
                    </div>
                    <MediaUploader accept="video" label="Video (Pivo, YouTube…)" value={videoUrl} onChange={setVideoUrl} />
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setSessionOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateSession} disabled={!riderId || !ponyId || !testId || !score || !maxScore || createSession.isPending}>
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
                      <th className="px-6 py-4 font-medium">Rider</th>
                      <th className="px-6 py-4 font-medium">Pony</th>
                      <th className="px-6 py-4 font-medium">Test</th>
                      <th className="px-6 py-4 font-medium">Score</th>
                      <th className="px-6 py-4 font-medium">Notes</th>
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
                          <td className="px-6 py-4"><Skeleton className="h-6 w-16 rounded-full" /></td>
                          <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                          <td className="px-6 py-4"><Skeleton className="h-4 w-12" /></td>
                        </tr>
                      ))
                    ) : sessions?.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                          <ClipboardList className="h-10 w-10 mx-auto mb-3 opacity-20" />
                          <p>No practice sessions logged yet.</p>
                        </td>
                      </tr>
                    ) : (
                      sessions?.map((session) => {
                        const percentage = session.maxScore ? (session.score / session.maxScore) * 100 : 0;
                        let colorClass = "bg-red-100 text-red-800 border-red-200";
                        if (percentage >= 65) colorClass = "bg-green-100 text-green-800 border-green-200";
                        else if (percentage >= 55) colorClass = "bg-amber-100 text-amber-800 border-amber-200";

                        return (
                          <tr key={session.id} className="hover:bg-muted/30 transition-colors">
                            <td className="px-6 py-4 font-medium">{format(parseISO(session.date), 'dd MMM yyyy')}</td>
                            <td className="px-6 py-4 text-muted-foreground">{session.rider?.name}</td>
                            <td className="px-6 py-4 text-muted-foreground">{session.pony?.name}</td>
                            <td className="px-6 py-4 text-foreground">{session.test?.name}</td>
                            <td className="px-6 py-4">
                              <span className="mr-2 text-muted-foreground">{session.score}/{session.maxScore}</span>
                              <Badge variant="outline" className={colorClass}>{percentage.toFixed(1)}%</Badge>
                            </td>
                            <td className="px-6 py-4 max-w-[200px] truncate text-muted-foreground">{session.notes || "-"}</td>
                            <td className="px-6 py-4">
                              {safeVideoUrl(session.videoUrl) ? (
                                <div className="flex flex-col gap-1.5 items-start">
                                  <a href={safeVideoUrl(session.videoUrl)!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                                    <Video className="h-4 w-4" /> Watch
                                  </a>
                                  <VideoFeedbackDialog entityType="dressage_session" entityId={session.id} />
                                </div>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="targets" className="space-y-6">
            <div className="flex justify-end">
              <Dialog open={targetOpen} onOpenChange={setTargetOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:shadow-md">
                    <Plus className="mr-2 h-4 w-4" />
                    New Target
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>New Dressage Test Target</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Rider</Label>
                        <Select value={tRiderId} onValueChange={setTRiderId}>
                          <SelectTrigger><SelectValue placeholder="Select rider" /></SelectTrigger>
                          <SelectContent>
                            {riders?.map(r => <SelectItem key={r.id} value={r.id.toString()}>{r.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Pony</Label>
                        <Select value={tPonyId} onValueChange={setTPonyId}>
                          <SelectTrigger><SelectValue placeholder="Select pony" /></SelectTrigger>
                          <SelectContent>
                            {ponies?.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Test to work toward</Label>
                      <Select value={tTestId} onValueChange={setTTestId}>
                        <SelectTrigger><SelectValue placeholder="Select test" /></SelectTrigger>
                        <SelectContent>
                          {tests?.map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Target % (Optional)</Label>
                        <Input type="number" step="0.1" min="0" max="100" value={tTargetPct} onChange={e => setTTargetPct(e.target.value)} placeholder="e.g. 65" />
                      </div>
                      <div className="space-y-2">
                        <Label>Target Date (Optional)</Label>
                        <Input type="date" value={tTargetDate} onChange={e => setTTargetDate(e.target.value)} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Notes (Optional)</Label>
                      <Textarea value={tNotes} onChange={e => setTNotes(e.target.value)} placeholder="What does this rider need to work on for this test?" />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setTargetOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateTarget} disabled={!tRiderId || !tPonyId || !tTestId || createTarget.isPending}>
                      {createTarget.isPending ? "Saving..." : "Save Target"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {loadingTargets ? (
                Array(3).fill(0).map((_, i) => (
                  <Card key={i} className="border-border">
                    <CardContent className="p-6">
                      <Skeleton className="h-5 w-3/4 mb-4" />
                      <Skeleton className="h-4 w-1/2 mb-2" />
                      <Skeleton className="h-4 w-1/3" />
                    </CardContent>
                  </Card>
                ))
              ) : targets?.length === 0 ? (
                <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed border-border rounded-lg bg-muted/10">
                  <Target className="h-10 w-10 mx-auto mb-3 opacity-20" />
                  <p>No test targets yet. Set a test for a rider to work toward.</p>
                </div>
              ) : (
                targets?.map(target => {
                  const achieved = target.status === "achieved";
                  return (
                    <Card key={target.id} className="border-border bg-card/50 hover:border-primary/30 transition-all hover:shadow-md">
                      <CardContent className="p-5 flex flex-col h-full justify-between gap-4">
                        <div>
                          <div className="flex justify-between items-start mb-3 gap-2">
                            <h3 className="font-semibold text-foreground leading-tight">{target.test?.name}</h3>
                            <Badge variant="outline" className={`capitalize shrink-0 ${achieved ? "bg-green-50 text-green-700 border-green-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>{target.status}</Badge>
                          </div>
                          <div className="space-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 opacity-70" />
                              <span className="font-medium text-foreground">{target.rider?.name}</span>
                              <span>on {target.pony?.name}</span>
                            </div>
                            {target.test?.level && (
                              <div className="flex items-center gap-2">
                                <Trophy className="h-4 w-4 opacity-70" />
                                <Badge variant="outline" className="capitalize bg-secondary/10 text-secondary border-secondary/20">{target.test.level.replace(/_/g, ' ')}</Badge>
                              </div>
                            )}
                            {target.targetPercentage && (
                              <div className="flex items-center gap-2">
                                <Target className="h-4 w-4 opacity-70" />
                                <span>Goal: <span className="font-medium text-foreground">{target.targetPercentage}%</span></span>
                              </div>
                            )}
                            {target.targetDate && (
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 opacity-70" />
                                <span>by {format(parseISO(target.targetDate), 'dd MMM yyyy')}</span>
                              </div>
                            )}
                            {target.notes && <p className="pt-1 text-foreground/80 italic">"{target.notes}"</p>}
                          </div>
                        </div>
                        <div className="pt-4 border-t border-border/50 flex items-center justify-between gap-2">
                          <Select value={target.status} onValueChange={(v) => handleTargetStatus(target.id, v as any)}>
                            <SelectTrigger className="h-8 w-[130px] text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="working">Working</SelectItem>
                              <SelectItem value="achieved">Achieved</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDeleteTarget(target.id)}>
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

          <TabsContent value="tests" className="space-y-6">
             <div className="flex justify-end">
              <Dialog open={testOpen} onOpenChange={setTestOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:shadow-md">
                    <Plus className="mr-2 h-4 w-4" />
                    New Test
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Dressage Test</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Test Name</Label>
                      <Input value={testName} onChange={e => setTestName(e.target.value)} placeholder="e.g. Intro A" />
                    </div>
                    <div className="space-y-2">
                      <Label>Level</Label>
                      <Select value={testLevel} onValueChange={setTestLevel}>
                        <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="introductory">Introductory</SelectItem>
                          <SelectItem value="preliminary">Preliminary</SelectItem>
                          <SelectItem value="novice">Novice</SelectItem>
                          <SelectItem value="elementary">Elementary</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="advanced_medium">Advanced Medium</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Total Movements</Label>
                        <Input type="number" value={testMovements} onChange={e => setTestMovements(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Max Score</Label>
                        <Input type="number" value={testMaxScore} onChange={e => setTestMaxScore(e.target.value)} />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setTestOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateTest} disabled={!testName || !testMovements || !testMaxScore || createTest.isPending}>
                      {createTest.isPending ? "Saving..." : "Save Test"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {loadingTests ? (
                Array(3).fill(0).map((_, i) => (
                  <Card key={i} className="border-border">
                    <CardContent className="p-6">
                      <Skeleton className="h-5 w-3/4 mb-4" />
                      <Skeleton className="h-4 w-1/2 mb-2" />
                      <Skeleton className="h-4 w-1/3" />
                    </CardContent>
                  </Card>
                ))
              ) : tests?.length === 0 ? (
                 <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed border-border rounded-lg bg-muted/10">
                  <FileText className="h-10 w-10 mx-auto mb-3 opacity-20" />
                  <p>No tests defined yet.</p>
                </div>
              ) : (
                tests?.map(test => (
                  <Card
                    key={test.id}
                    className="border-border bg-card/50 hover:border-primary/30 transition-all hover:shadow-md cursor-pointer group"
                    onClick={() => setSelectedTest(test)}
                  >
                    <CardContent className="p-5 flex flex-col h-full justify-between gap-4">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{test.name}</h3>
                          <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary transition-colors shrink-0 mt-0.5" />
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          <Badge variant="outline" className="capitalize bg-secondary/10 text-secondary border-secondary/20">{test.level.replace(/_/g, ' ')}</Badge>
                          {test.movementCount > 0 && (
                            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 flex items-center gap-1">
                              <FileText className="h-3 w-3" /> Full sheet
                            </Badge>
                          )}
                        </div>
                        {test.description && <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{test.description}</p>}
                        <div className="text-sm text-muted-foreground space-y-1 mt-2">
                          <p>Movements: <span className="font-medium text-foreground">{test.totalMovements}</span> · Max: <span className="font-medium text-foreground">{test.maxScore}</span></p>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-border/50 text-sm text-muted-foreground flex items-center justify-between">
                        <span className="flex items-center gap-1.5"><BarChart2 className="h-3.5 w-3.5" /> {sessions?.filter(s => s.test?.id === test.id).length ?? 0} practice sessions</span>
                        <span className="text-xs text-primary font-medium group-hover:underline">Open →</span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Test detail sheet */}
      <Sheet open={selectedTest !== null} onOpenChange={(o) => { if (!o) setSelectedTest(null); }}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedTest && (
            <TestDetailSheetContent
              test={selectedTest}
              sessions={sessions ?? []}
              onLogPractice={openPracticeFromTest}
            />
          )}
        </SheetContent>
      </Sheet>
    </Shell>
  );
}