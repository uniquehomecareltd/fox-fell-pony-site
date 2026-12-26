import { Router } from "express";
import { db } from "@workspace/db";
import { bookingsTable, poniesTable, ridersTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import {
  CreateBookingBody,
  UpdateBookingBody,
  GetBookingParams,
  UpdateBookingParams,
  DeleteBookingParams,
  ListBookingsQueryParams,
} from "@workspace/api-zod";

const router = Router();

function calcPrice(durationMinutes: number): string {
  const ratePerHour = 45;
  return ((durationMinutes / 60) * ratePerHour).toFixed(2);
}

async function enrichBookings(bookings: (typeof bookingsTable.$inferSelect)[]) {
  const ponies = await db.select().from(poniesTable);
  const riders = await db.select().from(ridersTable);
  const rideCounts = await db
    .select({ riderId: bookingsTable.riderId, total: count() })
    .from(bookingsTable)
    .groupBy(bookingsTable.riderId);
  const ponyMap = new Map(ponies.map(p => [p.id, p]));
  const countMap = new Map(rideCounts.map(c => [c.riderId, c.total]));
  const riderMap = new Map(riders.map(r => [r.id, { ...r, totalRides: countMap.get(r.id) ?? 0 }]));
  return bookings
    .map(b => ({ ...b, pony: ponyMap.get(b.ponyId), rider: riderMap.get(b.riderId) }))
    .filter(b => b.pony && b.rider);
}

router.get("/bookings", async (req, res) => {
  const query = ListBookingsQueryParams.safeParse(req.query);
  let bookings = await db.select().from(bookingsTable);
  if (query.success) {
    const { riderId, status, date } = query.data;
    if (riderId) bookings = bookings.filter(b => b.riderId === riderId);
    if (status) bookings = bookings.filter(b => b.status === status);
    if (date) bookings = bookings.filter(b => String(b.date) === String(date));
  }
  bookings.sort((a, b) => (a.date > b.date ? -1 : 1));
  res.json(await enrichBookings(bookings));
});

router.post("/bookings", async (req, res) => {
  const body = CreateBookingBody.parse(req.body);
  const price = calcPrice(body.durationMinutes);
  const [booking] = await db.insert(bookingsTable).values({
    riderId: body.riderId,
    ponyId: body.ponyId,
    date: String(body.date),
    timeSlot: body.timeSlot,
    durationMinutes: body.durationMinutes,
    status: "upcoming",
    priceGbp: price,
    notes: body.notes ?? null,
  }).returning();
  const [enriched] = await enrichBookings([booking]);
  res.status(201).json(enriched);
});

router.get("/bookings/:id", async (req, res): Promise<void> => {
  const { id } = GetBookingParams.parse({ id: Number(req.params.id) });
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  const [enriched] = await enrichBookings([booking]);
  res.json(enriched);
});

router.patch("/bookings/:id", async (req, res): Promise<void> => {
  const { id } = UpdateBookingParams.parse({ id: Number(req.params.id) });
  const body = UpdateBookingBody.parse(req.body);
  const updates: Record<string, unknown> = {};
  if (body.date !== undefined) updates.date = String(body.date);
  if (body.timeSlot !== undefined) updates.timeSlot = body.timeSlot;
  if (body.durationMinutes !== undefined) {
    updates.durationMinutes = body.durationMinutes;
    updates.priceGbp = calcPrice(body.durationMinutes);
  }
  if (body.status !== undefined) updates.status = body.status;
  if (body.notes !== undefined) updates.notes = body.notes;
  const [booking] = await db.update(bookingsTable).set(updates).where(eq(bookingsTable.id, id)).returning();
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  const [enriched] = await enrichBookings([booking]);
  res.json(enriched);
});

router.delete("/bookings/:id", async (req, res) => {
  const { id } = DeleteBookingParams.parse({ id: Number(req.params.id) });
  await db.delete(bookingsTable).where(eq(bookingsTable.id, id));
  res.status(204).send();
});

export default router;
