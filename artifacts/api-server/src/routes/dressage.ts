import { Router } from "express";
import { db } from "@workspace/db";
import { dressageTestsTable, dressageSessionsTable, dressageTestMovementsTable, poniesTable, ridersTable } from "@workspace/db";
import { eq, asc, count } from "drizzle-orm";
import {
  CreateDressageTestBody,
  CreateDressageSessionBody,
  DeleteDressageSessionParams,
  ListDressageSessionsQueryParams,
} from "@workspace/api-zod";
import { sanitizeVideoUrl } from "../lib/url";

const router = Router();

router.get("/dressage/tests", async (_req, res) => {
  const tests = await db.select().from(dressageTestsTable);
  const counts = await db.select({
    testId: dressageTestMovementsTable.testId,
    movementCount: count(),
  }).from(dressageTestMovementsTable).groupBy(dressageTestMovementsTable.testId);
  const countMap = new Map(counts.map(c => [c.testId, c.movementCount]));
  res.json(tests.map(t => ({ ...t, movementCount: countMap.get(t.id) ?? 0 })));
});

router.get("/dressage/tests/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [test] = await db.select().from(dressageTestsTable).where(eq(dressageTestsTable.id, id));
  if (!test) { res.status(404).json({ error: "Not found" }); return; }
  const movements = await db.select().from(dressageTestMovementsTable)
    .where(eq(dressageTestMovementsTable.testId, id))
    .orderBy(asc(dressageTestMovementsTable.orderIndex));
  res.json({ ...test, movements });
});

router.post("/dressage/tests", async (req, res) => {
  const body = CreateDressageTestBody.parse(req.body);
  const [test] = await db.insert(dressageTestsTable).values({
    name: body.name,
    level: body.level,
    description: body.description ?? null,
    totalMovements: body.totalMovements ?? 20,
    maxScore: body.maxScore ?? 200,
  }).returning();
  res.status(201).json(test);
});

router.get("/dressage/sessions", async (req, res) => {
  const query = ListDressageSessionsQueryParams.safeParse(req.query);
  let sessions = await db.select().from(dressageSessionsTable);
  if (query.success) {
    const { riderId, ponyId, testId } = query.data;
    if (riderId) sessions = sessions.filter(s => s.riderId === riderId);
    if (ponyId) sessions = sessions.filter(s => s.ponyId === ponyId);
    if (testId) sessions = sessions.filter(s => s.testId === testId);
  }
  const tests = await db.select().from(dressageTestsTable);
  const ponies = await db.select().from(poniesTable);
  const riders = await db.select().from(ridersTable);
  const testMap = new Map(tests.map(t => [t.id, t]));
  const ponyMap = new Map(ponies.map(p => [p.id, p]));
  const riderMap = new Map(riders.map(r => [r.id, r]));
  const result = sessions
    .sort((a, b) => (a.date > b.date ? -1 : 1))
    .map(s => ({
      ...s,
      score: parseFloat(String(s.score)),
      percentage: parseFloat(String(s.percentage)),
      test: testMap.get(s.testId),
      pony: ponyMap.get(s.ponyId),
      rider: riderMap.get(s.riderId),
    }))
    .filter(s => s.test && s.pony && s.rider);
  res.json(result);
});

router.post("/dressage/sessions", async (req, res) => {
  const body = CreateDressageSessionBody.parse(req.body);
  const percentage = parseFloat(((body.score / body.maxScore) * 100).toFixed(2));
  const [session] = await db.insert(dressageSessionsTable).values({
    riderId: body.riderId,
    ponyId: body.ponyId,
    testId: body.testId,
    date: body.date.toISOString().slice(0, 10),
    score: String(body.score),
    maxScore: body.maxScore,
    percentage: String(percentage),
    judgeComments: body.judgeComments ?? null,
    notes: body.notes ?? null,
    videoUrl: sanitizeVideoUrl(body.videoUrl),
  }).returning();
  const [test] = await db.select().from(dressageTestsTable).where(eq(dressageTestsTable.id, session.testId));
  const [pony] = await db.select().from(poniesTable).where(eq(poniesTable.id, session.ponyId));
  const [rider] = await db.select().from(ridersTable).where(eq(ridersTable.id, session.riderId));
  res.status(201).json({ ...session, score: parseFloat(String(session.score)), percentage: parseFloat(String(session.percentage)), test, pony, rider });
});

router.delete("/dressage/sessions/:id", async (req, res) => {
  const { id } = DeleteDressageSessionParams.parse({ id: Number(req.params.id) });
  await db.delete(dressageSessionsTable).where(eq(dressageSessionsTable.id, id));
  res.status(204).send();
});

export default router;
