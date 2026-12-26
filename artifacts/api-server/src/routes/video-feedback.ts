import { Router } from "express";
import { db } from "@workspace/db";
import { videoFeedbackTable } from "@workspace/db";
import { eq, and, asc } from "drizzle-orm";
import {
  CreateVideoFeedbackBody,
  ListVideoFeedbackQueryParams,
  DeleteVideoFeedbackParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/video-feedback", async (req, res) => {
  const parsed = ListVideoFeedbackQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  const { entityType, entityId } = parsed.data;
  const feedback = await db
    .select()
    .from(videoFeedbackTable)
    .where(
      and(
        eq(videoFeedbackTable.entityType, entityType),
        eq(videoFeedbackTable.entityId, entityId),
      ),
    )
    .orderBy(asc(videoFeedbackTable.createdAt));
  res.json(feedback);
});

router.post("/video-feedback", async (req, res) => {
  const parsed = CreateVideoFeedbackBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const body = parsed.data;
  const comment = body.comment.trim();
  if (comment === "") {
    res.status(400).json({ error: "Comment cannot be empty" });
    return;
  }
  const [feedback] = await db
    .insert(videoFeedbackTable)
    .values({
      entityType: body.entityType,
      entityId: body.entityId,
      comment,
    })
    .returning();
  res.status(201).json(feedback);
});

router.delete("/video-feedback/:id", async (req, res) => {
  const parsed = DeleteVideoFeedbackParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(videoFeedbackTable).where(eq(videoFeedbackTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
