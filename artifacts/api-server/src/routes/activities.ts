import { Router } from "express";
import { db } from "@workspace/db";
import { activitiesTable, ridersTable, poniesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { sanitizeVideoUrl } from "../lib/url";

const router = Router();

router.get("/activities", async (req, res) => {
  const riderId = req.query.riderId ? Number(req.query.riderId) : undefined;
  const ponyId = req.query.ponyId ? Number(req.query.ponyId) : undefined;

  let activities = await db.select().from(activitiesTable).orderBy(activitiesTable.date);
  if (riderId) activities = activities.filter(a => a.riderId === riderId);
  if (ponyId) activities = activities.filter(a => a.ponyId === ponyId);
  activities = activities.reverse();

  const riders = await db.select().from(ridersTable);
  const ponies = await db.select().from(poniesTable);
  const riderMap = new Map(riders.map(r => [r.id, r]));
  const ponyMap = new Map(ponies.map(p => [p.id, p]));

  const result = activities.map(a => ({
    ...a,
    rider: riderMap.get(a.riderId),
    pony: ponyMap.get(a.ponyId),
  }));

  res.json(result);
});

router.post("/activities", async (req, res) => {
  const { riderId, ponyId, date, activityType, durationMinutes, notes, videoUrl } = req.body;
  const [activity] = await db.insert(activitiesTable).values({
    riderId: Number(riderId),
    ponyId: Number(ponyId),
    date: String(date),
    activityType,
    durationMinutes: durationMinutes ? Number(durationMinutes) : null,
    notes: notes ?? null,
    videoUrl: sanitizeVideoUrl(videoUrl),
  }).returning();

  const [rider] = await db.select().from(ridersTable).where(eq(ridersTable.id, activity.riderId));
  const [pony] = await db.select().from(poniesTable).where(eq(poniesTable.id, activity.ponyId));
  res.status(201).json({ ...activity, rider, pony });
});

router.get("/activities/:id", async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const [activity] = await db.select().from(activitiesTable).where(eq(activitiesTable.id, id));
  if (!activity) { res.status(404).json({ error: "Activity not found" }); return; }
  const [rider] = await db.select().from(ridersTable).where(eq(ridersTable.id, activity.riderId));
  const [pony] = await db.select().from(poniesTable).where(eq(poniesTable.id, activity.ponyId));
  res.json({ ...activity, rider, pony });
});

router.patch("/activities/:id", async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const { date, activityType, durationMinutes, notes, videoUrl } = req.body;
  const updates: Record<string, unknown> = {};
  if (date !== undefined) updates.date = String(date);
  if (activityType !== undefined) updates.activityType = activityType;
  if (durationMinutes !== undefined) updates.durationMinutes = durationMinutes ? Number(durationMinutes) : null;
  if (notes !== undefined) updates.notes = notes;
  if (videoUrl !== undefined) updates.videoUrl = sanitizeVideoUrl(videoUrl);
  const [activity] = await db.update(activitiesTable).set(updates).where(eq(activitiesTable.id, id)).returning();
  if (!activity) { res.status(404).json({ error: "Activity not found" }); return; }
  const [rider] = await db.select().from(ridersTable).where(eq(ridersTable.id, activity.riderId));
  const [pony] = await db.select().from(poniesTable).where(eq(poniesTable.id, activity.ponyId));
  res.json({ ...activity, rider, pony });
});

router.delete("/activities/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(activitiesTable).where(eq(activitiesTable.id, id));
  res.status(204).send();
});

export default router;
