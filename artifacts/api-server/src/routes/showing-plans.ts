import { Router } from "express";
import { db } from "@workspace/db";
import { showingPlansTable, ridersTable, poniesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function getPlanWithDetails(planId: number) {
  const [plan] = await db.select().from(showingPlansTable).where(eq(showingPlansTable.id, planId));
  if (!plan) return null;
  const [rider] = await db.select().from(ridersTable).where(eq(ridersTable.id, plan.riderId));
  const [pony] = await db.select().from(poniesTable).where(eq(poniesTable.id, plan.ponyId));
  return { ...plan, rider, pony };
}

router.get("/showing-plans", async (req, res) => {
  const riderId = req.query.riderId ? Number(req.query.riderId) : undefined;
  let plans = await db.select().from(showingPlansTable);
  if (riderId) plans = plans.filter(p => p.riderId === riderId);

  const riders = await db.select().from(ridersTable);
  const ponies = await db.select().from(poniesTable);
  const riderMap = new Map(riders.map(r => [r.id, r]));
  const ponyMap = new Map(ponies.map(p => [p.id, p]));

  const result = plans.map(plan => ({
    ...plan,
    rider: riderMap.get(plan.riderId),
    pony: ponyMap.get(plan.ponyId),
  }));

  res.json(result);
});

router.post("/showing-plans", async (req, res) => {
  const { riderId, ponyId, targetShow, className, category, targetDate, goals, status } = req.body;
  const [plan] = await db.insert(showingPlansTable).values({
    riderId: Number(riderId),
    ponyId: Number(ponyId),
    targetShow: String(targetShow),
    className: String(className),
    category,
    targetDate: targetDate ?? null,
    goals: goals ?? null,
    status: status ?? "planned",
  }).returning();
  const full = await getPlanWithDetails(plan.id);
  res.status(201).json(full);
});

router.get("/showing-plans/:id", async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const plan = await getPlanWithDetails(id);
  if (!plan) { res.status(404).json({ error: "Plan not found" }); return; }
  res.json(plan);
});

router.patch("/showing-plans/:id", async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const { targetShow, className, category, targetDate, goals, status } = req.body;
  const updates: Record<string, unknown> = {};
  if (targetShow !== undefined) updates.targetShow = targetShow;
  if (className !== undefined) updates.className = className;
  if (category !== undefined) updates.category = category;
  if (targetDate !== undefined) updates.targetDate = targetDate;
  if (goals !== undefined) updates.goals = goals;
  if (status !== undefined) updates.status = status;
  const [plan] = await db.update(showingPlansTable).set(updates).where(eq(showingPlansTable.id, id)).returning();
  if (!plan) { res.status(404).json({ error: "Plan not found" }); return; }
  const full = await getPlanWithDetails(id);
  res.json(full);
});

router.delete("/showing-plans/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(showingPlansTable).where(eq(showingPlansTable.id, id));
  res.status(204).send();
});

export default router;
