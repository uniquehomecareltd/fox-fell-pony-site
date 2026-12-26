import { Router } from "express";
import { db } from "@workspace/db";
import { showsTable, showingSessionsTable, poniesTable, ridersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateShowBody,
  DeleteShowParams,
  CreateShowingSessionBody,
  DeleteShowingSessionParams,
  ListShowingSessionsQueryParams,
} from "@workspace/api-zod";
import { sanitizeVideoUrl } from "../lib/url";

const router = Router();

router.get("/shows", async (_req, res) => {
  const shows = await db.select().from(showsTable);
  res.json(shows.sort((a, b) => (a.date > b.date ? 1 : -1)));
});

router.post("/shows", async (req, res) => {
  const body = CreateShowBody.parse(req.body);
  const [show] = await db.insert(showsTable).values({
    name: body.name,
    venue: body.venue,
    date: String(body.date),
    type: (body.type as "local" | "county" | "national") ?? "local",
    isNcpaQualifier: body.isNcpaQualifier ?? false,
    distanceMiles: body.distanceMiles != null ? String(body.distanceMiles) : null,
    notes: body.notes ?? null,
  }).returning();
  res.status(201).json(show);
});

router.patch("/shows/:id", async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const body = CreateShowBody.parse(req.body);
  const [show] = await db.update(showsTable).set({
    name: body.name,
    venue: body.venue,
    date: String(body.date),
    type: (body.type as "local" | "county" | "national") ?? "local",
    isNcpaQualifier: body.isNcpaQualifier ?? false,
    distanceMiles: body.distanceMiles != null ? String(body.distanceMiles) : null,
    notes: body.notes ?? null,
  }).where(eq(showsTable.id, id)).returning();
  if (!show) { res.status(404).json({ error: "Show not found" }); return; }
  res.json(show);
});

router.delete("/shows/:id", async (req, res) => {
  const { id } = DeleteShowParams.parse({ id: Number(req.params.id) });
  await db.delete(showsTable).where(eq(showsTable.id, id));
  res.status(204).send();
});

router.get("/showing/sessions", async (req, res) => {
  const query = ListShowingSessionsQueryParams.safeParse(req.query);
  let sessions = await db.select().from(showingSessionsTable);
  if (query.success) {
    const { ponyId, showId } = query.data;
    if (ponyId) sessions = sessions.filter(s => s.ponyId === ponyId);
    if (showId) sessions = sessions.filter(s => s.showId === showId);
  }
  const ponies = await db.select().from(poniesTable);
  const riders = await db.select().from(ridersTable);
  const shows = await db.select().from(showsTable);
  const ponyMap = new Map(ponies.map(p => [p.id, p]));
  const riderMap = new Map(riders.map(r => [r.id, r]));
  const showMap = new Map(shows.map(s => [s.id, s]));
  const result = sessions
    .sort((a, b) => (a.date > b.date ? -1 : 1))
    .map(s => ({
      ...s,
      pony: ponyMap.get(s.ponyId),
      rider: s.riderId ? riderMap.get(s.riderId) ?? null : null,
      show: s.showId ? showMap.get(s.showId) ?? null : null,
    }))
    .filter(s => s.pony);
  res.json(result);
});

router.post("/showing/sessions", async (req, res) => {
  const body = CreateShowingSessionBody.parse(req.body);
  const [session] = await db.insert(showingSessionsTable).values({
    ponyId: body.ponyId,
    riderId: body.riderId ?? null,
    showId: body.showId ?? null,
    className: body.className,
    category: body.category,
    date: body.date.toISOString().slice(0, 10),
    placement: body.placement ?? null,
    notes: body.notes ?? null,
    judgeFeedback: body.judgeFeedback ?? null,
    videoUrl: sanitizeVideoUrl(body.videoUrl),
  }).returning();
  const [pony] = await db.select().from(poniesTable).where(eq(poniesTable.id, session.ponyId));
  const rider = session.riderId
    ? (await db.select().from(ridersTable).where(eq(ridersTable.id, session.riderId)))[0] ?? null
    : null;
  const show = session.showId
    ? (await db.select().from(showsTable).where(eq(showsTable.id, session.showId)))[0] ?? null
    : null;
  res.status(201).json({ ...session, pony, rider, show });
});

router.delete("/showing/sessions/:id", async (req, res) => {
  const { id } = DeleteShowingSessionParams.parse({ id: Number(req.params.id) });
  await db.delete(showingSessionsTable).where(eq(showingSessionsTable.id, id));
  res.status(204).send();
});

export default router;
