import { useState } from "react";
import { Shell } from "@/components/layout/shell";
import { useGetRider, useListActivities, useUpdateRider } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Phone, Clock, Leaf, Activity, StickyNote, Pencil, Check, X } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const activityColors: Record<string, string> = {
  Hacking: "bg-green-100 text-green-800 border-green-200",
  Schooling: "bg-blue-100 text-blue-800 border-blue-200",
  Lunging: "bg-purple-100 text-purple-800 border-purple-200",
  Groundwork: "bg-orange-100 text-orange-800 border-orange-200",
  "Trail Ride": "bg-teal-100 text-teal-800 border-teal-200",
  "Competition Prep": "bg-rose-100 text-rose-800 border-rose-200",
};

export default function RiderDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  const { toast } = useToast();

  const { data: rider, isLoading } = useGetRider(id);
  const { data: activities, isLoading: loadingActivities } = useListActivities({ riderId: id });
  const updateRider = useUpdateRider();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", experienceLevel: "beginner" as "beginner" | "intermediate" | "advanced" });

  function startEdit() {
    setForm({
      name: rider?.name ?? "",
      phone: rider?.phone ?? "",
      experienceLevel: (rider?.experienceLevel as "beginner" | "intermediate" | "advanced") ?? "beginner",
    });
    setEditing(true);
  }

  function saveEdit() {
    if (!form.name.trim()) return;
    updateRider.mutate(
      { id, data: { name: form.name.trim(), phone: form.phone.trim() || undefined, experienceLevel: form.experienceLevel } },
      {
        onSuccess: () => { toast({ title: "Rider updated!" }); setEditing(false); },
        onError: () => toast({ title: "Failed to save changes.", variant: "destructive" }),
      }
    );
  }

  return (
    <Shell>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div>
          <Link href="/riders">
            <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Riders
            </Button>
          </Link>

          {isLoading ? (
            <div className="space-y-8">
              <div className="flex items-center gap-6">
                <Skeleton className="h-20 w-20 rounded-full" />
                <div className="space-y-3 flex-1">
                  <Skeleton className="h-8 w-1/3" />
                  <Skeleton className="h-4 w-1/4" />
                </div>
              </div>
              <Skeleton className="h-64 w-full rounded-md" />
            </div>
          ) : !rider ? (
            <div className="py-12 text-center text-muted-foreground">Rider not found.</div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-border">
                <div className="flex items-center gap-6">
                  <div className="h-20 w-20 rounded-full bg-secondary/10 flex items-center justify-center text-secondary font-serif font-bold text-3xl border border-secondary/20 shadow-sm shrink-0">
                    {rider.name.charAt(0).toUpperCase()}
                  </div>

                  {editing ? (
                    <div className="space-y-3 flex-1 max-w-sm">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Name</Label>
                        <Input
                          value={form.name}
                          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                          placeholder="Rider name"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs flex items-center gap-1.5"><Phone className="h-3 w-3" /> Phone</Label>
                        <Input
                          value={form.phone}
                          onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                          placeholder="e.g. 07700 900000"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Experience level</Label>
                        <Select value={form.experienceLevel} onValueChange={v => setForm(f => ({ ...f, experienceLevel: v as "beginner" | "intermediate" | "advanced" }))}>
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
                    </div>
                  ) : (
                    <div>
                      <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">{rider.name}</h1>
                      {rider.phone && (
                        <div className="flex items-center gap-1.5 mt-2 text-sm text-muted-foreground">
                          <Phone className="h-3.5 w-3.5" />
                          <span>{rider.phone}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  {!editing ? (
                    <>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="capitalize text-sm font-medium px-3 py-1">
                          {rider.experienceLevel} Rider
                        </Badge>
                        <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-muted-foreground hover:text-foreground" onClick={startEdit}>
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Button>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {activities?.length ?? 0} activities logged
                      </span>
                    </>
                  ) : (
                    <div className="flex gap-2 items-center">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground" onClick={() => setEditing(false)}>
                        <X className="h-4 w-4" />
                      </Button>
                      <Button size="sm" className="h-8 gap-1.5" onClick={saveEdit} disabled={updateRider.isPending || !form.name.trim()}>
                        <Check className="h-3.5 w-3.5" /> Save
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-serif font-semibold text-primary mb-4 flex items-center gap-2">
                  <Activity className="h-5 w-5 text-secondary" />
                  Activity Log
                </h2>
                <div className="space-y-3">
                  {loadingActivities ? (
                    Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
                  ) : activities?.length === 0 ? (
                    <div className="p-8 bg-muted/20 border border-dashed border-border rounded-lg text-center flex flex-col items-center">
                      <Activity className="h-8 w-8 text-muted-foreground/30 mb-3" />
                      <p className="text-muted-foreground">No activities logged for {rider.name} yet.</p>
                      <Link href="/activities">
                        <Button variant="outline" size="sm" className="mt-4">Log an activity</Button>
                      </Link>
                    </div>
                  ) : (
                    activities?.map((activity) => (
                      <Card key={activity.id} className="border-border bg-card hover:border-primary/20 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="h-9 w-9 rounded-md bg-primary/5 flex items-center justify-center text-primary border border-primary/10 shrink-0 mt-0.5">
                                <Leaf className="h-4 w-4 opacity-70" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="font-medium text-foreground">{activity.pony?.name}</p>
                                  <span className="text-muted-foreground text-xs">
                                    {format(parseISO(activity.date), 'EEE d MMM yyyy')}
                                  </span>
                                  {activity.durationMinutes && (
                                    <span className="text-muted-foreground text-xs flex items-center gap-1">
                                      <Clock className="h-3 w-3" />{activity.durationMinutes} min
                                    </span>
                                  )}
                                </div>
                                {activity.notes && (
                                  <p className="mt-1.5 text-sm text-muted-foreground flex items-start gap-1.5">
                                    <StickyNote className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground/40" />
                                    <span className="italic">{activity.notes}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                            <Badge variant="outline" className={`shrink-0 font-medium text-xs ${activityColors[activity.activityType] ?? ""}`}>
                              {activity.activityType}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))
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
