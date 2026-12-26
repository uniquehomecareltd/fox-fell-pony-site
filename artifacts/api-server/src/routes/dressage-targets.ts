import { Router } from "express";
import { db } from "@workspace/db";
import { dressageTargetsTable, dressageTestsTable, ridersTable, poniesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function getTargetWithDetails(targetId: number) {
  const [target] = await db.select().from(dressageTargetsTable).where(eq(dressageTargetsTable.id, targetId));
  if (!target) return null;
  const [rider] = await db.select().from(ridersTable).where(eq(ridersTable.id, target.riderId));
  const [pony] = await db.select().from(poniesTable).where(eq(poniesTable.id, target.ponyId));
  const [test] = await db.select().from(dressageTestsTable).where(eq(dressageTestsTable.id, target.testId));
  return { ...target, rider, pony, test };
}

router.get("/dressage-targets", async (req, res) => {
  const riderId = req.query.riderId ? Number(req.query.riderId) : undefined;
  let targets = await db.select().from(dressageTargetsTable);
  if (riderId) targets = targets.filter(t => t.riderId === riderId);

  const riders = await db.select().from(ridersTable);
  const ponies = await db.select().from(poniesTable);
  const tests = await db.select().from(dressageTestsTable);
  const riderMap = new Map(riders.map(r => [r.id, r]));
  const ponyMap = new Map(ponies.map(p => [p.id, p]));
  const testMap = new Map(tests.map(t => [t.id, t]));

  const result = targets.map(target => ({
    ...target,
    rider: riderMap.get(target.riderId),
    pony: ponyMap.get(target.ponyId),
    test: testMap.get(target.testId),
  }));

  res.json(result);
});

router.post("/dressage-targets", async (req, res) => {
  const { riderId, ponyId, testId, targetDate, targetPercentage, notes, status } = req.body;
  const [target] = await db.insert(dressageTargetsTable).values({
    riderId: Number(riderId),
    ponyId: Number(ponyId),
    testId: Number(testId),
    targetDate: targetDate ?? null,
    targetPercentage: targetPercentage != null ? String(targetPercentage) : null,
    notes: notes ?? null,
    status: status ?? "working",
  }).returning();
  const full = await getTargetWithDetails(target.id);
  res.status(201).json(full);
});

router.get("/dressage-targets/:id", async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const target = await getTargetWithDetails(id);
  if (!target) { res.status(404).json({ error: "Target not found" }); return; }
  res.json(target);
});

router.patch("/dressage-targets/:id", async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const { testId, targetDate, targetPercentage, notes, status } = req.body;
  const updates: Record<string, unknown> = {};
  if (testId !== undefined) updates.testId = Number(testId);
  if (targetDate !== undefined) updates.targetDate = targetDate;
  if (targetPercentage !== undefined) updates.targetPercentage = targetPercentage != null ? String(targetPercentage) : null;
  if (notes !== undefined) updates.notes = notes;
  if (status !== undefined) updates.status = status;
  const [target] = await db.update(dressageTargetsTable).set(updates).where(eq(dressageTargetsTable.id, id)).returning();
  if (!target) { res.status(404).json({ error: "Target not found" }); return; }
  const full = await getTargetWithDetails(id);
  res.json(full);
});

router.delete("/dressage-targets/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(dressageTargetsTable).where(eq(dressageTargetsTable.id, id));
  res.status(204).send();
});

export default router;
