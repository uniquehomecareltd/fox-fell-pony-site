import { Router } from "express";
import { db } from "@workspace/db";
import { bookingsTable, poniesTable, ridersTable } from "@workspace/db";
import { gte, count, eq } from "drizzle-orm";

const router = Router();

router.get("/dashboard/summary", async (_req, res) => {
  const ponies = await db.select().from(poniesTable);
  const riders = await db.select().from(ridersTable);
  const bookings = await db.select().from(bookingsTable);

  const today = new Date().toISOString().split("T")[0];
  const upcoming = bookings.filter(b => b.status === "upcoming" && b.date >= today);
  const completed = bookings.filter(b => b.status === "completed");
  const cancelled = bookings.filter(b => b.status === "cancelled");

  res.json({
    totalPonies: ponies.length,
    availablePonies: ponies.filter(p => p.isAvailable).length,
    totalRiders: riders.length,
    totalBookings: bookings.length,
    upcomingBookings: upcoming.length,
    completedRides: completed.length,
    cancelledBookings: cancelled.length,
  });
});

router.get("/dashboard/upcoming", async (_req, res) => {
  const today = new Date();
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const todayStr = today.toISOString().split("T")[0];
  const nextWeekStr = nextWeek.toISOString().split("T")[0];

  const bookings = await db.select().from(bookingsTable);
  const upcoming = bookings.filter(
    b => b.status === "upcoming" && b.date >= todayStr && b.date <= nextWeekStr
  );

  const ponies = await db.select().from(poniesTable);
  const riders = await db.select().from(ridersTable);
  const ponyMap = new Map(ponies.map(p => [p.id, p]));
  const riderMap = new Map(riders.map(r => [r.id, r]));

  const ridersWithTotal = await Promise.all(
    riders.map(async r => {
      const [{ total }] = await db
        .select({ total: count() })
        .from(bookingsTable)
        .where(eq(bookingsTable.riderId, r.id));
      return { ...r, totalRides: total ?? 0 };
    })
  );
  const riderWithTotalMap = new Map(ridersWithTotal.map(r => [r.id, r]));

  const result = upcoming
    .sort((a, b) => (a.date > b.date ? 1 : -1))
    .map(b => ({
      ...b,
      pony: ponyMap.get(b.ponyId),
      rider: riderWithTotalMap.get(b.riderId),
    }))
    .filter(b => b.pony && b.rider);

  res.json(result);
});

router.get("/dashboard/popular-ponies", async (_req, res) => {
  const bookings = await db.select().from(bookingsTable);
  const ponies = await db.select().from(poniesTable);

  const stats = new Map<number, { totalBookings: number; completedRides: number }>();
  for (const b of bookings) {
    const curr = stats.get(b.ponyId) ?? { totalBookings: 0, completedRides: 0 };
    curr.totalBookings += 1;
    if (b.status === "completed") curr.completedRides += 1;
    stats.set(b.ponyId, curr);
  }

  const result = ponies
    .map(p => ({
      pony: p,
      totalBookings: stats.get(p.id)?.totalBookings ?? 0,
      completedRides: stats.get(p.id)?.completedRides ?? 0,
    }))
    .sort((a, b) => b.totalBookings - a.totalBookings)
    .slice(0, 5);

  res.json(result);
});

export default router;
