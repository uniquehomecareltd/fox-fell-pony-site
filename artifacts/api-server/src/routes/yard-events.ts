import { Router } from "express";
import { db } from "@workspace/db";
import { yardEventsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/yard-events", async (_req, res) => {
  const events = await db
    .select()
    .from(yardEventsTable)
    .orderBy(yardEventsTable.date);
  res.json(events);
});

router.post("/yard-events", async (req, res) => {
  const { date, coveredBy, notes } = req.body;
  if (!date || !coveredBy) {
    res.status(400).json({ error: "date and coveredBy are required" });
    return;
  }
  const [event] = await db
    .insert(yardEventsTable)
    .values({ date, coveredBy, notes: notes || null })
    .returning();
  res.status(201).json(event);
});

router.delete("/yard-events/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(yardEventsTable).where(eq(yardEventsTable.id, id));
  res.status(204).send();
});

export default router;
