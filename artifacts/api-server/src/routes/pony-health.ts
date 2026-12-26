import { Router } from "express";
import { db } from "@workspace/db";
import { healthRecordsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateHealthRecordBody,
  UpdateHealthRecordBody,
  UpdateHealthRecordParams,
  DeleteHealthRecordParams,
  ListHealthRecordsQueryParams,
} from "@workspace/api-zod";

const router = Router();

function toDateStr(value: unknown): string {
  return new Date(value as string | number | Date).toISOString().slice(0, 10);
}

router.get("/health-records", async (req, res) => {
  const query = ListHealthRecordsQueryParams.safeParse(req.query);
  let records = await db.select().from(healthRecordsTable);
  if (query.success) {
    const { ponyId, type } = query.data;
    if (ponyId) records = records.filter(r => r.ponyId === ponyId);
    if (type) records = records.filter(r => r.type === type);
  }
  res.json(records.sort((a, b) => (a.date > b.date ? -1 : 1)));
});

router.post("/health-records", async (req, res) => {
  const body = CreateHealthRecordBody.parse(req.body);
  const [record] = await db.insert(healthRecordsTable).values({
    ponyId: body.ponyId,
    date: toDateStr(body.date),
    type: body.type,
    title: body.title,
    description: body.description ?? null,
    performedBy: body.performedBy ?? null,
    nextDueDate: body.nextDueDate ? toDateStr(body.nextDueDate) : null,
    weightKg: body.weightKg != null ? String(body.weightKg) : null,
    conditionScore: body.conditionScore ?? null,
  }).returning();
  res.status(201).json(record);
});

router.patch("/health-records/:id", async (req, res): Promise<void> => {
  const { id } = UpdateHealthRecordParams.parse({ id: Number(req.params.id) });
  const body = UpdateHealthRecordBody.parse(req.body);
  const updates: Record<string, unknown> = {};
  if (body.ponyId !== undefined) updates.ponyId = body.ponyId;
  if (body.date !== undefined) updates.date = toDateStr(body.date);
  if (body.type !== undefined) updates.type = body.type;
  if (body.title !== undefined) updates.title = body.title;
  if (body.description !== undefined) updates.description = body.description;
  if (body.performedBy !== undefined) updates.performedBy = body.performedBy;
  if (body.nextDueDate !== undefined) updates.nextDueDate = body.nextDueDate ? toDateStr(body.nextDueDate) : null;
  if (body.weightKg !== undefined) updates.weightKg = body.weightKg != null ? String(body.weightKg) : null;
  if (body.conditionScore !== undefined) updates.conditionScore = body.conditionScore;
  const [record] = await db.update(healthRecordsTable).set(updates).where(eq(healthRecordsTable.id, id)).returning();
  if (!record) {
    res.status(404).json({ error: "Record not found" });
    return;
  }
  res.json(record);
});

router.delete("/health-records/:id", async (req, res) => {
  const { id } = DeleteHealthRecordParams.parse({ id: Number(req.params.id) });
  await db.delete(healthRecordsTable).where(eq(healthRecordsTable.id, id));
  res.status(204).send();
});

export default router;
