import { useRef, useState } from "react";
import { Shell } from "@/components/layout/shell";
import { useGetPony, useUpdatePony, useListHealthRecords, getGetPonyQueryKey, getListPoniesQueryKey } from "@workspace/api-client-react";
import type { HealthRecord } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Leaf, Ruler, CalendarDays, ArrowLeft, Heart, Syringe, Scissors, ShieldAlert, Activity, Stethoscope, Camera, Wheat, Sun, Moon, FlaskConical, Pencil, Check, X } from "lucide-react";
import { useUpload } from "@workspace/object-storage-web";
import { format, parseISO, differenceInDays } from "date-fns";
import defaultPonyImg from "../assets/images/default-pony.png";
import { useToast } from "@/hooks/use-toast";

export default function PonyDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  const { toast } = useToast();

  const queryClient = useQueryClient();
  const { data: pony, isLoading } = useGetPony(id);
  const { data: healthRecords, isLoading: loadingHealth } = useListHealthRecords({ ponyId: id });
  const updatePony = useUpdatePony();

  const refreshPony = () => {
    void queryClient.invalidateQueries({ queryKey: getGetPonyQueryKey(id) });
    void queryClient.invalidateQueries({ queryKey: getListPoniesQueryKey() });
  };

  const photoInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile: uploadPhoto, isUploading: photoUploading, progress: photoProgress } = useUpload({
    onSuccess: (resp) => {
      updatePony.mutate({ id, data: { imageUrl: `/api/storage${resp.objectPath}` } }, {
        onSuccess: () => {
          refreshPony();
          toast({ title: "Photo updated!" });
        },
      });
    },
  });
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadPhoto(file);
    e.target.value = "";
  };

  const today = new Date();
  const upcomingHealth = (healthRecords ?? [])
    .filter((r) => r.nextDueDate)
    .sort((a, b) => parseISO(a.nextDueDate!).getTime() - parseISO(b.nextDueDate!).getTime());
  const recentHealth = (healthRecords ?? [])
    .slice()
    .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime())
    .slice(0, 4);

  // ── Profile edit ──────────────────────────────────────────────────────────
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    breed: "",
    age: "",
    color: "",
    heightHands: "",
    difficulty: "beginner" as "beginner" | "intermediate" | "advanced",
    description: "",
  });

  function startProfileEdit() {
    setProfileForm({
      name: pony?.name ?? "",
      breed: pony?.breed ?? "",
      age: pony?.age != null ? String(pony.age) : "",
      color: pony?.color ?? "",
      heightHands: pony?.heightHands != null ? String(pony.heightHands) : "",
      difficulty: (pony?.difficulty as "beginner" | "intermediate" | "advanced") ?? "beginner",
      description: pony?.description ?? "",
    });
    setEditingProfile(true);
  }

  function saveProfileEdit() {
    if (!profileForm.name.trim() || !profileForm.breed.trim() || !profileForm.color.trim()) return;
    updatePony.mutate(
      {
        id,
        data: {
          name: profileForm.name.trim(),
          breed: profileForm.breed.trim(),
          age: profileForm.age ? parseInt(profileForm.age) : undefined,
          color: profileForm.color.trim(),
          heightHands: profileForm.heightHands ? parseFloat(profileForm.heightHands) : undefined,
          difficulty: profileForm.difficulty,
          description: profileForm.description.trim() || undefined,
        },
      },
      {
        onSuccess: () => { refreshPony(); toast({ title: "Profile updated!" }); setEditingProfile(false); },
        onError: () => toast({ title: "Failed to save changes.", variant: "destructive" }),
      }
    );
  }

  // ── Feeding edit ──────────────────────────────────────────────────────────
  const [editingFeeding, setEditingFeeding] = useState(false);
  const [feedForm, setFeedForm] = useState({ feedMorning: "", feedEvening: "", feedHay: "", feedSupplements: "" });

  function startFeedEdit() {
    setFeedForm({
      feedMorning: pony?.feedMorning ?? "",
      feedEvening: pony?.feedEvening ?? "",
      feedHay: pony?.feedHay ?? "",
      feedSupplements: pony?.feedSupplements ?? "",
    });
    setEditingFeeding(true);
  }

  function saveFeedEdit() {
    updatePony.mutate(
      { id, data: { feedMorning: feedForm.feedMorning || undefined, feedEvening: feedForm.feedEvening || undefined, feedHay: feedForm.feedHay || undefined, feedSupplements: feedForm.feedSupplements || undefined } },
      {
        onSuccess: () => { refreshPony(); toast({ title: "Feeding routine saved!" }); setEditingFeeding(false); },
        onError: () => toast({ title: "Failed to save feeding routine.", variant: "destructive" }),
      }
    );
  }

  const handleAvailabilityChange = (checked: boolean) => {
    updatePony.mutate({ id, data: { isAvailable: checked } }, {
      onSuccess: () => {
        refreshPony();
        toast({
          title: "Status updated",
          description: `${pony?.name} is now ${checked ? 'available' : 'unavailable'} to ride.`,
        });
      }
    });
  };

  const difficultyColors = {
    beginner: "bg-green-100 text-green-800 border-green-200",
    intermediate: "bg-yellow-100 text-yellow-800 border-yellow-200",
    advanced: "bg-red-100 text-red-800 border-red-200"
  };

  const healthTypeConfig: Record<string, { color: string; icon: typeof Activity }> = {
    vet: { color: "bg-red-100 text-red-800 border-red-200", icon: Stethoscope },
    farrier: { color: "bg-blue-100 text-blue-800 border-blue-200", icon: Scissors },
    vaccination: { color: "bg-green-100 text-green-800 border-green-200", icon: Syringe },
    worming: { color: "bg-purple-100 text-purple-800 border-purple-200", icon: ShieldAlert },
    dental: { color: "bg-orange-100 text-orange-800 border-orange-200", icon: Activity },
    weight_check: { color: "bg-slate-100 text-slate-800 border-slate-200", icon: Activity },
    other: { color: "bg-gray-100 text-gray-800 border-gray-200", icon: Activity },
  };

  function dueStatus(record: HealthRecord) {
    if (!record.nextDueDate) return null;
    const daysTo = differenceInDays(parseISO(record.nextDueDate), today);
    if (daysTo < 0) return { label: "Overdue", className: "bg-red-100 text-red-800 border-red-200" };
    if (daysTo <= 14) return { label: "Due soon", className: "bg-amber-100 text-amber-800 border-amber-200" };
    return { label: "Upcoming", className: "bg-muted text-muted-foreground" };
  }

  return (
    <Shell>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div>
          <Link href="/ponies">
            <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Roster
            </Button>
          </Link>

          {isLoading ? (
            <div className="flex flex-col md:flex-row gap-8">
              <Skeleton className="w-full md:w-1/3 aspect-[4/3] rounded-md" />
              <div className="space-y-4 flex-1">
                <Skeleton className="h-10 w-2/3" />
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-24 w-full mt-6" />
              </div>
            </div>
          ) : !pony ? (
            <div className="py-12 text-center text-muted-foreground">Pony not found.</div>
          ) : (
            <div className="flex flex-col md:flex-row gap-8 md:gap-12">
              {/* ── Left column: photo + availability ── */}
              <div className="w-full md:w-5/12 lg:w-1/3">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-md border border-border shadow-sm bg-muted relative">
                  <img
                    src={pony.imageUrl || defaultPonyImg}
                    alt={pony.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="mt-2 flex justify-center">
                  <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={photoUploading} />
                  <Button type="button" variant="ghost" size="sm" onClick={() => photoInputRef.current?.click()} disabled={photoUploading} className="text-muted-foreground gap-1.5 text-xs h-8">
                    <Camera className="h-3.5 w-3.5" />
                    {photoUploading ? `Uploading ${photoProgress}%…` : "Change photo"}
                  </Button>
                </div>

                <Card className="mt-6 border-border shadow-sm">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">Availability</p>
                      <p className="text-xs text-muted-foreground">Available to ride</p>
                    </div>
                    <Switch
                      checked={pony.isAvailable}
                      onCheckedChange={handleAvailabilityChange}
                      disabled={updatePony.isPending}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* ── Right column: profile + health + feeding ── */}
              <div className="flex-1 space-y-6">

                {/* Profile section */}
                <div>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      {!editingProfile ? (
                        <>
                          <div className="flex items-center gap-3 mb-2">
                            <Badge variant="outline" className={`capitalize ${difficultyColors[pony.difficulty]}`}>
                              {pony.difficulty}
                            </Badge>
                            {!pony.isAvailable && <Badge variant="destructive">Unavailable</Badge>}
                          </div>
                          <h1 className="text-4xl font-serif font-bold text-primary">{pony.name}</h1>
                          <p className="text-lg text-muted-foreground mt-1">{pony.breed} • {pony.age} yrs • {pony.color}</p>
                        </>
                      ) : (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-2 space-y-1.5">
                              <Label className="text-xs">Name</Label>
                              <Input value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} placeholder="Pony name" />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Breed</Label>
                              <Input value={profileForm.breed} onChange={e => setProfileForm(f => ({ ...f, breed: e.target.value }))} placeholder="e.g. Fell Pony" />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Colour</Label>
                              <Input value={profileForm.color} onChange={e => setProfileForm(f => ({ ...f, color: e.target.value }))} placeholder="e.g. Black" />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Age (years)</Label>
                              <Input type="number" min={0} max={40} value={profileForm.age} onChange={e => setProfileForm(f => ({ ...f, age: e.target.value }))} placeholder="e.g. 12" />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs flex items-center gap-1"><Ruler className="h-3 w-3" /> Height (hh)</Label>
                              <Input type="number" step="0.1" min={8} max={18} value={profileForm.heightHands} onChange={e => setProfileForm(f => ({ ...f, heightHands: e.target.value }))} placeholder="e.g. 13.2" />
                            </div>
                            <div className="col-span-2 space-y-1.5">
                              <Label className="text-xs">Suitability</Label>
                              <Select value={profileForm.difficulty} onValueChange={v => setProfileForm(f => ({ ...f, difficulty: v as "beginner" | "intermediate" | "advanced" }))}>
                                <SelectTrigger className="h-9">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="beginner">Beginner</SelectItem>
                                  <SelectItem value="intermediate">Intermediate</SelectItem>
                                  <SelectItem value="advanced">Advanced</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="col-span-2 space-y-1.5">
                              <Label className="text-xs">Description</Label>
                              <Textarea value={profileForm.description} onChange={e => setProfileForm(f => ({ ...f, description: e.target.value }))} placeholder="A few words about this pony…" rows={3} />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="shrink-0 pt-1">
                      {!editingProfile ? (
                        <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-muted-foreground hover:text-foreground" onClick={startProfileEdit}>
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Button>
                      ) : (
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground" onClick={() => setEditingProfile(false)}>
                            <X className="h-4 w-4" />
                          </Button>
                          <Button size="sm" className="h-8 gap-1.5" onClick={saveProfileEdit} disabled={updatePony.isPending || !profileForm.name.trim()}>
                            <Check className="h-3.5 w-3.5" /> Save
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {!editingProfile && (
                    <>
                      <div className="prose prose-sm md:prose-base prose-stone text-foreground max-w-none mt-3">
                        <p>{pony.description || "A dependable member of our yard."}</p>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-border mt-4">
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider">Height</p>
                          <p className="font-medium flex items-center gap-1">
                            <Ruler className="h-4 w-4 text-secondary" />
                            {pony.heightHands ? `${pony.heightHands} hh` : 'Unknown'}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider">Suitability</p>
                          <p className="font-medium capitalize">{pony.difficulty}</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Health & Care section */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-serif font-semibold text-primary flex items-center gap-2">
                      <Heart className="h-5 w-5 text-secondary" />
                      Health &amp; Care
                    </h2>
                    <Link href="/health">
                      <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                        View all
                      </Button>
                    </Link>
                  </div>

                  {loadingHealth ? (
                    <div className="space-y-3">
                      {Array(2).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                    </div>
                  ) : (healthRecords?.length ?? 0) === 0 ? (
                    <div className="p-6 bg-muted/30 rounded-md border border-border text-center text-muted-foreground text-sm">
                      No health records yet. Add one from the Health page.
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {upcomingHealth.length > 0 && (
                        <div className="space-y-3">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Upcoming &amp; Due</h3>
                          {upcomingHealth.map((record) => {
                            const config = healthTypeConfig[record.type] ?? healthTypeConfig.other;
                            const Icon = config.icon;
                            const status = dueStatus(record);
                            return (
                              <div key={`due-${record.id}`} className="p-3 bg-card border border-border rounded-md flex items-center justify-between hover:border-primary/20 transition-colors">
                                <div className="flex items-center gap-3">
                                  <div className={`h-10 w-10 rounded-full flex items-center justify-center border ${config.color}`}>
                                    <Icon className="h-4 w-4" />
                                  </div>
                                  <div>
                                    <p className="font-medium text-sm text-foreground">{record.title}</p>
                                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                      <CalendarDays className="h-3 w-3" />
                                      <span>Due {format(parseISO(record.nextDueDate!), 'MMM do, yyyy')}</span>
                                    </div>
                                  </div>
                                </div>
                                {status && (
                                  <Badge variant="outline" className={status.className}>{status.label}</Badge>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="space-y-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent Records</h3>
                        {recentHealth.map((record) => {
                          const config = healthTypeConfig[record.type] ?? healthTypeConfig.other;
                          const Icon = config.icon;
                          return (
                            <div key={`recent-${record.id}`} className="p-3 bg-card border border-border rounded-md flex items-center justify-between hover:border-primary/20 transition-colors">
                              <div className="flex items-center gap-3">
                                <div className={`h-10 w-10 rounded-full flex items-center justify-center border ${config.color}`}>
                                  <Icon className="h-4 w-4" />
                                </div>
                                <div>
                                  <p className="font-medium text-sm text-foreground">{record.title}</p>
                                  <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                    <CalendarDays className="h-3 w-3" />
                                    <span>{format(parseISO(record.date), 'MMM do, yyyy')}</span>
                                    {record.performedBy && <span>• {record.performedBy}</span>}
                                  </div>
                                </div>
                              </div>
                              <Badge variant="outline" className={`capitalize font-normal ${config.color}`}>
                                {record.type.replace('_', ' ')}
                              </Badge>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Feeding Routine section */}
                <div className="pt-4">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-serif font-semibold text-primary flex items-center gap-2">
                      <Wheat className="h-5 w-5 text-secondary" />
                      Feeding Routine
                    </h2>
                    {!editingFeeding ? (
                      <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1.5" onClick={startFeedEdit}>
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground" onClick={() => setEditingFeeding(false)}><X className="h-4 w-4" /></Button>
                        <Button size="sm" className="h-8 gap-1.5" onClick={saveFeedEdit} disabled={updatePony.isPending}><Check className="h-3.5 w-3.5" /> Save</Button>
                      </div>
                    )}
                  </div>

                  {editingFeeding ? (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <Label className="flex items-center gap-1.5 text-xs"><Sun className="h-3.5 w-3.5" /> Morning feed</Label>
                        <Textarea placeholder="e.g. ½ scoop Happy Hoof, handful chaff…" value={feedForm.feedMorning} onChange={e => setFeedForm(f => ({ ...f, feedMorning: e.target.value }))} rows={2} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="flex items-center gap-1.5 text-xs"><Moon className="h-3.5 w-3.5" /> Evening feed</Label>
                        <Textarea placeholder="e.g. Same as morning, add linseed oil in winter…" value={feedForm.feedEvening} onChange={e => setFeedForm(f => ({ ...f, feedEvening: e.target.value }))} rows={2} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="flex items-center gap-1.5 text-xs"><Wheat className="h-3.5 w-3.5" /> Hay / forage</Label>
                        <Input placeholder="e.g. Haylage ad lib in stable, small net out…" value={feedForm.feedHay} onChange={e => setFeedForm(f => ({ ...f, feedHay: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="flex items-center gap-1.5 text-xs"><FlaskConical className="h-3.5 w-3.5" /> Supplements</Label>
                        <Input placeholder="e.g. Biotin daily, joint supplement Mon/Wed/Fri…" value={feedForm.feedSupplements} onChange={e => setFeedForm(f => ({ ...f, feedSupplements: e.target.value }))} />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-0 rounded-md border border-border overflow-hidden">
                      {[
                        { icon: Sun, label: "Morning feed", value: pony.feedMorning },
                        { icon: Moon, label: "Evening feed", value: pony.feedEvening },
                        { icon: Wheat, label: "Hay / forage", value: pony.feedHay },
                        { icon: FlaskConical, label: "Supplements", value: pony.feedSupplements },
                      ].map(({ icon: Icon, label, value }) => (
                        <div key={label} className="flex items-start gap-3 p-3 border-b border-border/50 last:border-0 bg-card hover:bg-muted/20 transition-colors">
                          <div className="h-7 w-7 rounded-md bg-primary/5 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="h-4 w-4 text-primary/60" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">{label}</p>
                            <p className="text-sm text-foreground leading-snug">
                              {value?.trim() || <span className="text-muted-foreground italic">Not set — click Edit to add</span>}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
