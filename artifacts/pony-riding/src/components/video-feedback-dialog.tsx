import { useState } from "react";
import {
  useListVideoFeedback,
  useCreateVideoFeedback,
  useDeleteVideoFeedback,
  getListVideoFeedbackQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MessageSquare, Trash2, Send } from "lucide-react";

type VideoFeedbackEntity =
  | "dressage_session"
  | "showing_session"
  | "activity"
  | "schooling_plan";

interface VideoFeedbackDialogProps {
  entityType: VideoFeedbackEntity;
  entityId: number;
  stopPropagation?: boolean;
}

export function VideoFeedbackDialog({ entityType, entityId, stopPropagation }: VideoFeedbackDialogProps) {
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: feedback, isLoading } = useListVideoFeedback(
    { entityType, entityId },
    {
      query: {
        enabled: open,
        queryKey: getListVideoFeedbackQueryKey({ entityType, entityId }),
      },
    },
  );
  const { mutateAsync: createFeedback, isPending } = useCreateVideoFeedback();
  const { mutateAsync: deleteFeedback } = useDeleteVideoFeedback();

  const count = feedback?.length ?? 0;

  function invalidate() {
    qc.invalidateQueries({ queryKey: ["/api/video-feedback"] });
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = comment.trim();
    if (!trimmed) {
      toast({ title: "Please enter some feedback.", variant: "destructive" });
      return;
    }
    try {
      await createFeedback({ data: { entityType, entityId, comment: trimmed } });
      invalidate();
      setComment("");
      toast({ title: "Feedback added." });
    } catch {
      toast({ title: "Failed to add feedback.", variant: "destructive" });
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteFeedback({ id });
      invalidate();
      toast({ title: "Feedback removed." });
    } catch {
      toast({ title: "Failed to remove feedback.", variant: "destructive" });
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Feedback{count > 0 ? ` (${count})` : ""}
        </button>
      </DialogTrigger>
      <DialogContent
        className="sm:max-w-md"
        onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
      >
        <DialogHeader>
          <DialogTitle>Video feedback</DialogTitle>
        </DialogHeader>

        <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : count === 0 ? (
            <p className="text-sm text-muted-foreground">No feedback yet. Add the first comment below.</p>
          ) : (
            feedback!.map((f) => (
              <div key={f.id} className="rounded-md border bg-muted/30 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm whitespace-pre-wrap break-words">{f.comment}</p>
                  <button
                    type="button"
                    onClick={() => handleDelete(f.id)}
                    className="shrink-0 text-muted-foreground hover:text-destructive transition-colors"
                    aria-label="Delete feedback"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {format(parseISO(f.createdAt), "EEE d MMM yyyy, HH:mm")}
                </p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleAdd} className="space-y-2">
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add feedback on this video…"
            rows={3}
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={isPending}>
              <Send className="h-3.5 w-3.5 mr-1.5" />
              Add feedback
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
