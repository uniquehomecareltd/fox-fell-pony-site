import { Router } from "express";
import { db } from "@workspace/db";
import { schoolingPlansTable, schoolingPlanItemsTable, ridersTable, poniesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { sanitizeVideoUrl } from "../lib/url";

const router = Router();

async function getPlanWithDetails(planId: number) {
  const [plan] = await db.select().from(schoolingPlansTable).where(eq(schoolingPlansTable.id, planId));
  if (!plan) return null;
  const items = await db.select().from(schoolingPlanItemsTable).where(eq(schoolingPlanItemsTable.planId, planId));
  const [rider] = await db.select().from(ridersTable).where(eq(ridersTable.id, plan.riderId));
  const [pony] = await db.select().from(poniesTable).where(eq(poniesTable.id, plan.ponyId));
  return { ...plan, items, rider, pony };
}

router.get("/schooling-plans", async (req, res) => {
  const riderId = req.query.riderId ? Number(req.query.riderId) : undefined;
  let plans = await db.select().from(schoolingPlansTable);
  if (riderId) plans = plans.filter(p => p.riderId === riderId);

  const riders = await db.select().from(ridersTable);
  const ponies = await db.select().from(poniesTable);
  const riderMap = new Map(riders.map(r => [r.id, r]));
  const ponyMap = new Map(ponies.map(p => [p.id, p]));

  const result = await Promise.all(plans.map(async plan => {
    const items = await db.select().from(schoolingPlanItemsTable).where(eq(schoolingPlanItemsTable.planId, plan.id));
    return { ...plan, items, rider: riderMap.get(plan.riderId), pony: ponyMap.get(plan.ponyId) };
  }));

  res.json(result);
});

router.post("/schooling-plans", async (req, res) => {
  const { riderId, ponyId, title, goals, videoUrl } = req.body;
  const [plan] = await db.insert(schoolingPlansTable).values({
    riderId: Number(riderId),
    ponyId: Number(ponyId),
    title: String(title),
    goals: goals ?? null,
    videoUrl: sanitizeVideoUrl(videoUrl),
  }).returning();
  res.status(201).json({ ...plan, items: [], rider: null, pony: null });
});

router.get("/schooling-plans/:id", async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const plan = await getPlanWithDetails(id);
  if (!plan) { res.status(404).json({ error: "Plan not found" }); return; }
  res.json(plan);
});

router.patch("/schooling-plans/:id", async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const { title, goals, videoUrl } = req.body;
  const updates: Record<string, unknown> = {};
  if (title !== undefined) updates.title = title;
  if (goals !== undefined) updates.goals = goals;
  if (videoUrl !== undefined) updates.videoUrl = sanitizeVideoUrl(videoUrl);
  const [plan] = await db.update(schoolingPlansTable).set(updates).where(eq(schoolingPlansTable.id, id)).returning();
  if (!plan) { res.status(404).json({ error: "Plan not found" }); return; }
  const full = await getPlanWithDetails(id);
  res.json(full);
});

router.delete("/schooling-plans/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schoolingPlansTable).where(eq(schoolingPlansTable.id, id));
  res.status(204).send();
});

router.post("/schooling-plans/:id/items", async (req, res): Promise<void> => {
  const planId = Number(req.params.id);
  const { description } = req.body;
  const [item] = await db.insert(schoolingPlanItemsTable).values({
    planId,
    description: String(description),
    isComplete: false,
  }).returning();
  res.status(201).json(item);
});

router.patch("/schooling-plans/:planId/items/:itemId", async (req, res): Promise<void> => {
  const itemId = Number(req.params.itemId);
  const { isComplete, description } = req.body;
  const updates: Record<string, unknown> = {};
  if (isComplete !== undefined) {
    updates.isComplete = Boolean(isComplete);
    updates.completedAt = Boolean(isComplete) ? new Date() : null;
  }
  if (description !== undefined) updates.description = description;
  const [item] = await db.update(schoolingPlanItemsTable).set(updates).where(eq(schoolingPlanItemsTable.id, itemId)).returning();
  if (!item) { res.status(404).json({ error: "Item not found" }); return; }
  res.json(item);
});

router.delete("/schooling-plans/:planId/items/:itemId", async (req, res) => {
  const itemId = Number(req.params.itemId);
  await db.delete(schoolingPlanItemsTable).where(eq(schoolingPlanItemsTable.id, itemId));
  res.status(204).send();
});

export default router;
