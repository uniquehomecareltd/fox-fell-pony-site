import { Router } from "express";
import { db } from "@workspace/db";
import { bridlewaysTable, bridlewayRidesTable, poniesTable, ridersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateBridlewayBody,
  DeleteBridlewayParams,
  GetBridlewayParams,
  CreateBridlewayRideBody,
  DeleteBridlewayRideParams,
  ListBridlewayRidesQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/bridleways/rides", async (req, res) => {
  const query = ListBridlewayRidesQueryParams.safeParse(req.query);
  let rides = await db.select().from(bridlewayRidesTable);
  if (query.success) {
    const { bridlewayId, ponyId } = query.data;
    if (bridlewayId) rides = rides.filter(r => r.bridlewayId === bridlewayId);
    if (ponyId) rides = rides.filter(r => r.ponyId === ponyId);
  }
  const bridleways = await db.select().from(bridlewaysTable);
  const ponies = await db.select().from(poniesTable);
  const riders = await db.select().from(ridersTable);
  const bwMap = new Map(bridleways.map(b => [b.id, b]));
  const ponyMap = new Map(ponies.map(p => [p.id, p]));
  const riderMap = new Map(riders.map(r => [r.id, r]));
  const result = rides
    .sort((a, b) => (a.date > b.date ? -1 : 1))
    .map(r => ({
      ...r,
      bridleway: bwMap.get(r.bridlewayId),
      pony: ponyMap.get(r.ponyId),
      rider: r.riderId ? riderMap.get(r.riderId) ?? null : null,
    }))
    .filter(r => r.bridleway && r.pony);
  res.json(result);
});

router.post("/bridleways/rides", async (req, res) => {
  const body = CreateBridlewayRideBody.parse(req.body);
  const [ride] = await db.insert(bridlewayRidesTable).values({
    bridlewayId: body.bridlewayId,
    ponyId: body.ponyId,
    riderId: body.riderId ?? null,
    date: String(body.date),
    conditions: body.conditions ?? null,
    durationMinutes: body.durationMinutes ?? null,
    notes: body.notes ?? null,
  }).returning();
  const [bridleway] = await db.select().from(bridlewaysTable).where(eq(bridlewaysTable.id, ride.bridlewayId));
  const [pony] = await db.select().from(poniesTable).where(eq(poniesTable.id, ride.ponyId));
  const rider = ride.riderId
    ? (await db.select().from(ridersTable).where(eq(ridersTable.id, ride.riderId)))[0] ?? null
    : null;
  res.status(201).json({ ...ride, bridleway, pony, rider });
});

router.delete("/bridleways/rides/:id", async (req, res) => {
  const { id } = DeleteBridlewayRideParams.parse({ id: Number(req.params.id) });
  await db.delete(bridlewayRidesTable).where(eq(bridlewayRidesTable.id, id));
  res.status(204).send();
});

router.get("/bridleways", async (_req, res) => {
  const bridleways = await db.select().from(bridlewaysTable);
  res.json(bridleways);
});

router.post("/bridleways", async (req, res) => {
  const body = CreateBridlewayBody.parse(req.body);
  const [bridleway] = await db.insert(bridlewaysTable).values({
    name: body.name,
    distanceKm: String(body.distanceKm),
    terrain: body.terrain,
    difficulty: body.difficulty,
    description: body.description ?? null,
    startLocation: body.startLocation ?? null,
    notes: body.notes ?? null,
  }).returning();
  res.status(201).json(bridleway);
});

router.get("/bridleways/:id", async (req, res): Promise<void> => {
  const { id } = GetBridlewayParams.parse({ id: Number(req.params.id) });
  const [bridleway] = await db.select().from(bridlewaysTable).where(eq(bridlewaysTable.id, id));
  if (!bridleway) {
    res.status(404).json({ error: "Bridleway not found" });
    return;
  }
  res.json(bridleway);
});

router.delete("/bridleways/:id", async (req, res) => {
  const { id } = DeleteBridlewayParams.parse({ id: Number(req.params.id) });
  await db.delete(bridlewaysTable).where(eq(bridlewaysTable.id, id));
  res.status(204).send();
});

export default router;
