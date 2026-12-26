import { useState } from "react";
import { Shell } from "@/components/layout/shell";
import { useListRiders, useCreateRider, getListRidersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Phone, ArrowRight, Plus } from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";

export default function Riders() {
  const queryClient = useQueryClient();
  const { data: riders, isLoading } = useListRiders();
  const createRider = useCreateRider();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [experienceLevel, setExperienceLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");

  const handleCreate = async () => {
    if (!name.trim()) return;
    try {
      await createRider.mutateAsync({
        data: { name: name.trim(), phone: phone.trim() || undefined, experienceLevel }
      });
      toast.success(`${name.trim()} added as a rider`);
      setOpen(false);
      setName("");
      setPhone("");
      setExperienceLevel("beginner");
      queryClient.invalidateQueries({ queryKey: getListRidersQueryKey() });
    } catch {
      toast.error("Failed to add rider");
    }
  };

  const experienceColors = {
    beginner: "bg-blue-100 text-blue-800 border-blue-200",
    intermediate: "bg-indigo-100 text-indigo-800 border-indigo-200",
    advanced: "bg-violet-100 text-violet-800 border-violet-200"
  };

  return (
    <Shell>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">Riders</h1>
            <p className="text-muted-foreground mt-1">Everyone who rides at the yard.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:shadow-md">
                <Plus className="mr-2 h-4 w-4" />
                Add Rider
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Rider</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" />
                </div>
                <div className="space-y-2">
                  <Label>Phone (optional)</Label>
                  <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07..." type="tel" />
                </div>
                <div className="space-y-2">
                  <Label>Experience level</Label>
                  <Select value={experienceLevel} onValueChange={v => setExperienceLevel(v as any)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate} disabled={!name.trim() || createRider.isPending}>
                  {createRider.isPending ? "Saving..." : "Add Rider"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <Card key={i} className="border-border">
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : riders?.length === 0 ? (
            <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed border-border rounded-lg bg-muted/10">
              <Users className="h-10 w-10 mx-auto mb-3 opacity-20" />
              <p className="mb-4">No riders added yet.</p>
              <Button variant="outline" onClick={() => setOpen(true)}>
                <Plus className="mr-2 h-4 w-4" /> Add first rider
              </Button>
            </div>
          ) : (
            riders?.map((rider) => (
              <Link key={rider.id} href={`/riders/${rider.id}`}>
                <Card className="border-border hover:border-primary/30 transition-all hover:shadow-md cursor-pointer h-full group bg-card/50">
                  <CardContent className="p-5 flex flex-col h-full justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary font-serif font-bold text-lg shrink-0">
                          {rider.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{rider.name}</h3>
                          <p className="text-xs text-muted-foreground">Joined {format(parseISO(rider.createdAt), 'MMM yyyy')}</p>
                        </div>
                      </div>

                      {rider.phone && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="h-4 w-4 opacity-70 shrink-0" />
                          <span>{rider.phone}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border/50">
                      <Badge variant="outline" className={`capitalize font-normal ${experienceColors[rider.experienceLevel]}`}>
                        {rider.experienceLevel}
                      </Badge>
                      <div className="text-sm font-medium flex items-center text-muted-foreground group-hover:text-secondary transition-colors">
                        {rider.totalRides || 0} rides <ArrowRight className="ml-1 h-3 w-3 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </Shell>
  );
}
