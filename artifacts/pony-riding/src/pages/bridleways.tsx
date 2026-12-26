import { useState } from "react";
import { Shell } from "@/components/layout/shell";
import { 
  useListBridleways,
  useListBridlewayRides,
  useCreateBridleway,
  useCreateBridlewayRide,
  getListBridlewaysQueryKey,
  getListBridlewayRidesQueryKey,
  useListPonies,
  useListRiders
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, MapPin, Compass, Clock, Map } from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function Bridleways() {
  const queryClient = useQueryClient();
  const { data: bridleways, isLoading: loadingBridleways } = useListBridleways();
  const { data: ponies } = useListPonies();
  const { data: riders } = useListRiders();

  const [selectedBridleway, setSelectedBridleway] = useState<number | null>(null);
  
  const { data: rides, isLoading: loadingRides } = useListBridlewayRides(
    selectedBridleway ? { bridlewayId: selectedBridleway } : {}
  );

  const createBridleway = useCreateBridleway();
  const createRide = useCreateBridlewayRide();

  // Bridleway state
  const [bOpen, setBOpen] = useState(false);
  const [bName, setBName] = useState("");
  const [bDistance, setBDistance] = useState("");
  const [bTerrain, setBTerrain] = useState("woodland");
  const [bDifficulty, setBDifficulty] = useState("easy");

  // Ride state
  const [rOpen, setROpen] = useState(false);
  const [rBridlewayId, setRBridlewayId] = useState("");
  const [rPonyId, setRPonyId] = useState("");
  const [rRiderId, setRRiderId] = useState("");
  const [rDate, setRDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [rDuration, setRDuration] = useState("");
  const [rConditions, setRConditions] = useState("good");
  const [rNotes, setRNotes] = useState("");

  const handleCreateBridleway = async () => {
    try {
      await createBridleway.mutateAsync({
        data: {
          name: bName,
          distanceKm: parseFloat(bDistance),
          terrain: bTerrain as any,
          difficulty: bDifficulty as any
        }
      });
      toast.success("Bridleway added");
      setBOpen(false);
      queryClient.invalidateQueries({ queryKey: getListBridlewaysQueryKey() });
      setBName("");
      setBDistance("");
    } catch (e) {
      toast.error("Failed to add bridleway");
    }
  };

  const handleCreateRide = async () => {
    try {
      await createRide.mutateAsync({
        data: {
          bridlewayId: parseInt(rBridlewayId),
          ponyId: parseInt(rPonyId),
          riderId: parseInt(rRiderId),
          date: rDate,
          durationMinutes: parseInt(rDuration),
          conditions: rConditions as any,
          notes: rNotes
        }
      });
      toast.success("Ride logged");
      setROpen(false);
      queryClient.invalidateQueries({ queryKey: getListBridlewayRidesQueryKey() });
      queryClient.invalidateQueries({ queryKey: getListBridlewaysQueryKey() }); // Refresh counts
      setRDuration("");
      setRNotes("");
    } catch (e) {
      toast.error("Failed to log ride");
    }
  };

  const conditionsColors = {
    excellent: "bg-green-100 text-green-800 border-green-200",
    good: "bg-blue-100 text-blue-800 border-blue-200",
    fair: "bg-amber-100 text-amber-800 border-amber-200",
    poor: "bg-red-100 text-red-800 border-red-200"
  };

  return (
    <Shell>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">Bridleways</h1>
            <p className="text-muted-foreground mt-1">Local trails and ride logs.</p>
          </div>
          <div className="flex gap-2">
            <Dialog open={bOpen} onOpenChange={setBOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="shadow-sm">
                  <Map className="mr-2 h-4 w-4" />
                  Add Route
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Bridleway</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Route Name</Label>
                    <Input value={bName} onChange={e => setBName(e.target.value)} placeholder="e.g. The Old Railway Line" />
                  </div>
                  <div className="space-y-2">
                    <Label>Distance (km)</Label>
                    <Input type="number" step="0.1" value={bDistance} onChange={e => setBDistance(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Terrain</Label>
                      <Select value={bTerrain} onValueChange={setBTerrain}>
                        <SelectTrigger><SelectValue placeholder="Terrain" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="woodland">Woodland</SelectItem>
                          <SelectItem value="moorland">Moorland</SelectItem>
                          <SelectItem value="road">Road</SelectItem>
                          <SelectItem value="mixed">Mixed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Difficulty</Label>
                      <Select value={bDifficulty} onValueChange={setBDifficulty}>
                        <SelectTrigger><SelectValue placeholder="Difficulty" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="moderate">Moderate</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setBOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreateBridleway} disabled={!bName || !bDistance || createBridleway.isPending}>
                    {createBridleway.isPending ? "Saving..." : "Save Route"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={rOpen} onOpenChange={setROpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Log Ride
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Log Bridleway Ride</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Route</Label>
                    <Select value={rBridlewayId} onValueChange={setRBridlewayId}>
                      <SelectTrigger><SelectValue placeholder="Select route" /></SelectTrigger>
                      <SelectContent>
                        {bridleways?.map(b => <SelectItem key={b.id} value={b.id.toString()}>{b.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Pony</Label>
                      <Select value={rPonyId} onValueChange={setRPonyId}>
                        <SelectTrigger><SelectValue placeholder="Select pony" /></SelectTrigger>
                        <SelectContent>
                          {ponies?.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Rider</Label>
                      <Select value={rRiderId} onValueChange={setRRiderId}>
                        <SelectTrigger><SelectValue placeholder="Select rider" /></SelectTrigger>
                        <SelectContent>
                          {riders?.map(r => <SelectItem key={r.id} value={r.id.toString()}>{r.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Date</Label>
                      <Input type="date" value={rDate} onChange={e => setRDate(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Duration (mins)</Label>
                      <Input type="number" value={rDuration} onChange={e => setRDuration(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Conditions</Label>
                    <Select value={rConditions} onValueChange={setRConditions}>
                      <SelectTrigger><SelectValue placeholder="Conditions" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="excellent">Excellent</SelectItem>
                        <SelectItem value="good">Good</SelectItem>
                        <SelectItem value="fair">Fair</SelectItem>
                        <SelectItem value="poor">Poor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Notes</Label>
                    <Textarea value={rNotes} onChange={e => setRNotes(e.target.value)} />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setROpen(false)}>Cancel</Button>
                  <Button onClick={handleCreateRide} disabled={!rBridlewayId || !rPonyId || !rRiderId || !rDuration || createRide.isPending}>
                    {createRide.isPending ? "Saving..." : "Save Ride"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)] min-h-[600px]">
          <div className="lg:col-span-1 border border-border bg-card/50 rounded-lg flex flex-col overflow-hidden shadow-sm">
            <div className="p-4 border-b border-border bg-muted/30">
              <h2 className="font-semibold text-foreground flex items-center justify-between">
                Routes
                {selectedBridleway && (
                  <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setSelectedBridleway(null)}>Show All</Button>
                )}
              </h2>
            </div>
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-3">
                {loadingBridleways ? (
                  Array(4).fill(0).map((_, i) => (
                    <Card key={i} className="border-border shadow-none">
                      <CardContent className="p-4"><Skeleton className="h-4 w-3/4 mb-2" /><Skeleton className="h-3 w-1/2" /></CardContent>
                    </Card>
                  ))
                ) : bridleways?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">No routes added.</div>
                ) : (
                  bridleways?.map(b => (
                    <Card 
                      key={b.id} 
                      className={`border-border cursor-pointer transition-all ${selectedBridleway === b.id ? 'ring-2 ring-primary border-primary bg-primary/5' : 'hover:border-primary/30 shadow-none'}`}
                      onClick={() => setSelectedBridleway(selectedBridleway === b.id ? null : b.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold text-foreground text-sm">{b.name}</h3>
                          <Badge variant="outline" className="text-[10px] h-5 px-1.5 capitalize bg-background">{b.difficulty}</Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-3">
                          <span className="flex items-center"><Compass className="h-3 w-3 mr-1" /> {b.distanceKm}km</span>
                          <span className="flex items-center capitalize"><MapPin className="h-3 w-3 mr-1" /> {b.terrain}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>

          <div className="lg:col-span-2 border border-border bg-card rounded-lg flex flex-col overflow-hidden shadow-sm">
             <div className="p-4 border-b border-border bg-muted/30">
              <h2 className="font-semibold text-foreground">
                Ride Log {selectedBridleway && bridleways?.find(b => b.id === selectedBridleway) && `— ${bridleways.find(b => b.id === selectedBridleway)?.name}`}
              </h2>
            </div>
            <div className="flex-1 overflow-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border sticky top-0 backdrop-blur-md">
                  <tr>
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 font-medium">Route</th>
                    <th className="px-6 py-4 font-medium">Pony & Rider</th>
                    <th className="px-6 py-4 font-medium">Duration</th>
                    <th className="px-6 py-4 font-medium">Conditions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loadingRides ? (
                    Array(5).fill(0).map((_, i) => (
                      <tr key={i}>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                        <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                      </tr>
                    ))
                  ) : rides?.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                        <MapPin className="h-10 w-10 mx-auto mb-3 opacity-20" />
                        <p>No rides logged for this selection.</p>
                      </td>
                    </tr>
                  ) : (
                    rides?.map((ride) => (
                      <tr key={ride.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 font-medium">{format(parseISO(ride.date), 'dd MMM yyyy')}</td>
                        <td className="px-6 py-4 text-foreground">{ride.bridleway?.name}</td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {ride.pony?.name} / {ride.rider?.name}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> {ride.durationMinutes}m</span>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="outline" className={`capitalize font-normal ${conditionsColors[ride.conditions as keyof typeof conditionsColors]}`}>
                            {ride.conditions}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}