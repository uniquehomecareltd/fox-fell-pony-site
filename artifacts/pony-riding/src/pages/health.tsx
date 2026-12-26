import { useState } from "react";
import { Shell } from "@/components/layout/shell";
import { 
  useListPonies,
  useListHealthRecords,
  useCreateHealthRecord,
  useUpdateHealthRecord,
  useDeleteHealthRecord,
  getListHealthRecordsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Activity, CalendarDays, Syringe, Scissors, ShieldAlert, Heart, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { format, parseISO, differenceInDays, isPast } from "date-fns";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { HealthRecord, Pony } from "@workspace/api-client-react";

type HealthRecordItem = HealthRecord & { pony?: Pony };

export default function Health() {
  const queryClient = useQueryClient();
  const [selectedPony, setSelectedPony] = useState<number | null>(null);
  const { data: ponies } = useListPonies();
  const { data: records, isLoading } = useListHealthRecords(selectedPony ? { ponyId: selectedPony } : {});
  
  const createRecord = useCreateHealthRecord();
  const updateRecord = useUpdateHealthRecord();
  const deleteRecord = useDeleteHealthRecord();

  const [open, setOpen] = useState(false);
  const [ponyId, setPonyId] = useState("");
  const [type, setType] = useState("vet");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [performedBy, setPerformedBy] = useState("");
  const [nextDueDate, setNextDueDate] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [conditionScore, setConditionScore] = useState("");

  const [editing, setEditing] = useState<HealthRecordItem | null>(null);
  const [editForm, setEditForm] = useState({
    ponyId: "",
    type: "vet",
    date: "",
    title: "",
    description: "",
    performedBy: "",
    nextDueDate: "",
    weightKg: "",
    conditionScore: "",
  });
  const [deleteTarget, setDeleteTarget] = useState<HealthRecordItem | null>(null);

  const handleCreate = async () => {
    try {
      await createRecord.mutateAsync({
        data: {
          ponyId: parseInt(ponyId),
          type: type as any,
          date,
          title,
          description,
          performedBy,
          nextDueDate: nextDueDate || undefined,
          weightKg: weightKg ? parseFloat(weightKg) : undefined,
          conditionScore: conditionScore ? parseFloat(conditionScore) : undefined
        }
      });
      toast.success("Health record added");
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: getListHealthRecordsQueryKey() });
      
      // Reset
      setTitle("");
      setDescription("");
      setPerformedBy("");
      setNextDueDate("");
      setWeightKg("");
      setConditionScore("");
    } catch (e) {
      toast.error("Failed to add record");
    }
  };

  const openEdit = (record: HealthRecordItem) => {
    setEditing(record);
    setEditForm({
      ponyId: String(record.ponyId),
      type: record.type,
      date: record.date,
      title: record.title,
      description: record.description ?? "",
      performedBy: record.performedBy ?? "",
      nextDueDate: record.nextDueDate ?? "",
      weightKg: record.weightKg != null ? String(record.weightKg) : "",
      conditionScore: record.conditionScore != null ? String(record.conditionScore) : "",
    });
  };

  const handleEdit = async () => {
    if (!editing) return;
    try {
      await updateRecord.mutateAsync({
        id: editing.id,
        data: {
          ponyId: parseInt(editForm.ponyId),
          type: editForm.type as any,
          date: editForm.date,
          title: editForm.title,
          description: editForm.description,
          performedBy: editForm.performedBy,
          nextDueDate: editForm.nextDueDate || undefined,
          weightKg: editForm.weightKg ? parseFloat(editForm.weightKg) : undefined,
          conditionScore: editForm.conditionScore ? parseFloat(editForm.conditionScore) : undefined,
        },
      });
      toast.success("Health record updated");
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: getListHealthRecordsQueryKey() });
    } catch (e) {
      toast.error("Failed to update record");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRecord.mutateAsync({ id: deleteTarget.id });
      toast.success("Health record deleted");
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: getListHealthRecordsQueryKey() });
    } catch (e) {
      toast.error("Failed to delete record");
    }
  };

  const typeStyles = {
    vet: { color: "bg-red-100 text-red-800 border-red-200", icon: Activity },
    farrier: { color: "bg-blue-100 text-blue-800 border-blue-200", icon: Scissors },
    vaccination: { color: "bg-green-100 text-green-800 border-green-200", icon: Syringe },
    worming: { color: "bg-purple-100 text-purple-800 border-purple-200", icon: ShieldAlert },
    dental: { color: "bg-orange-100 text-orange-800 border-orange-200", icon: Activity },
    weight_check: { color: "bg-slate-100 text-slate-800 border-slate-200", icon: Activity },
    other: { color: "bg-gray-100 text-gray-800 border-gray-200", icon: Activity }
  };

  return (
    <Shell>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary tracking-tight">Health & Wellbeing</h1>
            <p className="text-muted-foreground mt-1">Pony medical records and care timeline.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:shadow-md">
                <Plus className="mr-2 h-4 w-4" />
                Add Record
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>New Health Record</DialogTitle>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-4 py-4 px-1">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Pony</Label>
                      <Select value={ponyId} onValueChange={setPonyId}>
                        <SelectTrigger><SelectValue placeholder="Select pony" /></SelectTrigger>
                        <SelectContent>
                          {ponies?.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select value={type} onValueChange={setType}>
                        <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="vet">Vet</SelectItem>
                          <SelectItem value="farrier">Farrier</SelectItem>
                          <SelectItem value="vaccination">Vaccination</SelectItem>
                          <SelectItem value="worming">Worming</SelectItem>
                          <SelectItem value="dental">Dental</SelectItem>
                          <SelectItem value="weight_check">Weight Check</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Annual Boosters" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Date</Label>
                      <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Next Due (Optional)</Label>
                      <Input type="date" value={nextDueDate} onChange={e => setNextDueDate(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Performed By</Label>
                    <Input value={performedBy} onChange={e => setPerformedBy(e.target.value)} placeholder="e.g. Dr. Smith" />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea value={description} onChange={e => setDescription(e.target.value)} />
                  </div>
                  {type === 'weight_check' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Weight (kg)</Label>
                        <Input type="number" step="0.1" value={weightKg} onChange={e => setWeightKg(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Condition Score (1-9)</Label>
                        <Input type="number" min="1" max="9" step="0.5" value={conditionScore} onChange={e => setConditionScore(e.target.value)} />
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate} disabled={!ponyId || !title || createRecord.isPending}>
                  {createRecord.isPending ? "Saving..." : "Save Record"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        
        {/* Avatar Filter Row */}
        <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar">
          <div 
            className={`flex flex-col items-center gap-2 cursor-pointer transition-all ${selectedPony === null ? 'opacity-100 scale-105' : 'opacity-50 hover:opacity-80'}`}
            onClick={() => setSelectedPony(null)}
          >
            <div className={`w-16 h-16 rounded-full flex items-center justify-center border-2 ${selectedPony === null ? 'border-primary bg-primary/10' : 'border-border bg-muted/50'}`}>
              <Heart className={`h-6 w-6 ${selectedPony === null ? 'text-primary' : 'text-muted-foreground'}`} />
            </div>
            <span className="text-xs font-medium font-serif">All Ponies</span>
          </div>
          {ponies?.map(pony => (
             <div 
              key={pony.id}
              className={`flex flex-col items-center gap-2 cursor-pointer transition-all ${selectedPony === pony.id ? 'opacity-100 scale-105' : 'opacity-50 hover:opacity-80'}`}
              onClick={() => setSelectedPony(pony.id)}
            >
              <Avatar className={`w-16 h-16 border-2 ${selectedPony === pony.id ? 'border-primary' : 'border-transparent'}`}>
                <AvatarImage src={`https://api.dicebear.com/7.x/notionists/svg?seed=${pony.name}`} alt={pony.name} />
                <AvatarFallback className="bg-secondary/10 text-secondary font-serif">{pony.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <span className="text-xs font-medium font-serif">{pony.name}</span>
            </div>
          ))}
        </div>

        {/* Timeline */}
        <div className="mt-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
          {isLoading ? (
            <div className="space-y-6 flex flex-col items-center">
              <Skeleton className="h-32 w-full max-w-md rounded-lg" />
              <Skeleton className="h-32 w-full max-w-md rounded-lg" />
            </div>
          ) : records?.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground bg-muted/10 border border-dashed border-border rounded-lg max-w-lg mx-auto">
              <Activity className="h-10 w-10 mx-auto mb-3 opacity-20" />
              <p>No health records found.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {records?.map((record) => {
                const typeConfig = typeStyles[record.type as keyof typeof typeStyles] || typeStyles.other;
                const Icon = typeConfig.icon;
                
                let nextDueStatus = null;
                if (record.nextDueDate) {
                  const dueDate = parseISO(record.nextDueDate);
                  const daysTo = differenceInDays(dueDate, new Date());
                  if (daysTo < 0) nextDueStatus = "overdue";
                  else if (daysTo <= 14) nextDueStatus = "soon";
                  else nextDueStatus = "future";
                }

                return (
                  <div key={record.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-card shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    
                    <Card className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] border-border hover:border-primary/30 transition-all hover:shadow-md bg-card/80 backdrop-blur-sm">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-3">
                          <Badge variant="outline" className={`capitalize font-normal ${typeConfig.color}`}>
                            {record.type.replace('_', ' ')}
                          </Badge>
                          <div className="flex items-center gap-1">
                            <time className="text-xs font-medium text-muted-foreground flex items-center">
                              <CalendarDays className="h-3 w-3 mr-1" />
                              {format(parseISO(record.date), 'dd MMM yyyy')}
                            </time>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground">
                                  <MoreVertical className="h-4 w-4" />
                                  <span className="sr-only">Record actions</span>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onSelect={() => openEdit(record)}>
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={() => setDeleteTarget(record)}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                        
                        <h3 className="font-semibold text-foreground text-lg mb-1">{record.title}</h3>
                        {!selectedPony && <p className="text-sm text-secondary font-medium mb-3">{ponies?.find((pony) => pony.id === record.ponyId)?.name}</p>}
                        
                        <p className="text-sm text-muted-foreground mb-4">{record.description}</p>
                        
                        <div className="flex items-center justify-between pt-4 border-t border-border/50">
                          <span className="text-xs text-muted-foreground">By {record.performedBy}</span>
                          {record.nextDueDate && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-muted-foreground">Due:</span>
                              <Badge variant="outline" className={`text-[10px] h-5 ${
                                nextDueStatus === 'overdue' ? 'bg-red-100 text-red-800 border-red-200' :
                                nextDueStatus === 'soon' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                                'bg-muted text-muted-foreground'
                              }`}>
                                {format(parseISO(record.nextDueDate), 'dd MMM')}
                              </Badge>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <Dialog open={editing !== null} onOpenChange={(o) => { if (!o) setEditing(null); }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Health Record</DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-4 py-4 px-1">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Pony</Label>
                    <Select value={editForm.ponyId} onValueChange={v => setEditForm(f => ({ ...f, ponyId: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select pony" /></SelectTrigger>
                      <SelectContent>
                        {ponies?.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select value={editForm.type} onValueChange={v => setEditForm(f => ({ ...f, type: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vet">Vet</SelectItem>
                        <SelectItem value="farrier">Farrier</SelectItem>
                        <SelectItem value="vaccination">Vaccination</SelectItem>
                        <SelectItem value="worming">Worming</SelectItem>
                        <SelectItem value="dental">Dental</SelectItem>
                        <SelectItem value="weight_check">Weight Check</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={editForm.title} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Annual Boosters" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input type="date" value={editForm.date} onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Next Due (Optional)</Label>
                    <Input type="date" value={editForm.nextDueDate} onChange={e => setEditForm(f => ({ ...f, nextDueDate: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Performed By</Label>
                  <Input value={editForm.performedBy} onChange={e => setEditForm(f => ({ ...f, performedBy: e.target.value }))} placeholder="e.g. Dr. Smith" />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea value={editForm.description} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                {editForm.type === 'weight_check' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Weight (kg)</Label>
                      <Input type="number" step="0.1" value={editForm.weightKg} onChange={e => setEditForm(f => ({ ...f, weightKg: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Condition Score (1-9)</Label>
                      <Input type="number" min="1" max="9" step="0.5" value={editForm.conditionScore} onChange={e => setEditForm(f => ({ ...f, conditionScore: e.target.value }))} />
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={handleEdit} disabled={!editForm.ponyId || !editForm.title || updateRecord.isPending}>
                {updateRecord.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteTarget !== null} onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this health record?</AlertDialogTitle>
              <AlertDialogDescription>
                {deleteTarget && (
                  <>
                    This will permanently remove the "{deleteTarget.title}" record
                    {deleteTarget.pony?.name ? ` for ${deleteTarget.pony.name}` : ""} on{" "}
                    {format(parseISO(deleteTarget.date), 'd MMM yyyy')}. This cannot be undone.
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleteRecord.isPending}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={(e) => { e.preventDefault(); handleDelete(); }}
                disabled={deleteRecord.isPending}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deleteRecord.isPending ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Shell>
  );
}