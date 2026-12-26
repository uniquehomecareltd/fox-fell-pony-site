import { Router } from "express";
import { db } from "@workspace/db";
import { ridersTable, bookingsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { CreateRiderBody, UpdateRiderBody, GetRiderParams, UpdateRiderParams, DeleteRiderParams } from "@workspace/api-zod";

const router = Router();

router.get("/riders", async (_req, res) => {
  const riders = await db.select().from(ridersTable);
  const counts = await db
    .select({ riderId: bookingsTable.riderId, total: count() })
    .from(bookingsTable)
    .groupBy(bookingsTable.riderId);
  const countMap = new Map(counts.map(c => [c.riderId, c.total]));
  const result = riders.map(r => ({ ...r, totalRides: countMap.get(r.id) ?? 0 }));
  res.json(result);
});

router.post("/riders", async (req, res) => {
  const body = CreateRiderBody.parse(req.body);
  const [rider] = await db.insert(ridersTable).values({
    name: body.name,
    phone: body.phone ?? null,
    experienceLevel: (body.experienceLevel as "beginner" | "intermediate" | "advanced") ?? "beginner",
  }).returning();
  res.status(201).json({ ...rider, totalRides: 0 });
});

router.get("/riders/:id", async (req, res): Promise<void> => {
  const { id } = GetRiderParams.parse({ id: Number(req.params.id) });
  const [rider] = await db.select().from(ridersTable).where(eq(ridersTable.id, id));
  if (!rider) {
    res.status(404).json({ error: "Rider not found" });
    return;
  }
  const [{ total }] = await db
    .select({ total: count() })
    .from(bookingsTable)
    .where(eq(bookingsTable.riderId, id));
  res.json({ ...rider, totalRides: total ?? 0 });
});

router.patch("/riders/:id", async (req, res): Promise<void> => {
  const { id } = UpdateRiderParams.parse({ id: Number(req.params.id) });
  const body = UpdateRiderBody.parse(req.body);
  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.phone !== undefined) updates.phone = body.phone;
  if (body.experienceLevel !== undefined) updates.experienceLevel = body.experienceLevel;
  const [rider] = await db.update(ridersTable).set(updates).where(eq(ridersTable.id, id)).returning();
  if (!rider) {
    res.status(404).json({ error: "Rider not found" });
    return;
  }
  const [{ total }] = await db
    .select({ total: count() })
    .from(bookingsTable)
    .where(eq(bookingsTable.riderId, id));
  res.json({ ...rider, totalRides: total ?? 0 });
});

router.delete("/riders/:id", async (req, res): Promise<void> => {
  const parsed = DeleteRiderParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(ridersTable).where(eq(ridersTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
