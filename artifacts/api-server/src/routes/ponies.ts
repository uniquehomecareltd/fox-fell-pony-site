import { Router } from "express";
import { db } from "@workspace/db";
import { poniesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreatePonyBody, UpdatePonyBody, GetPonyParams, UpdatePonyParams, DeletePonyParams, ListPoniesQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/ponies", async (req, res) => {
  const query = ListPoniesQueryParams.safeParse(req.query);
  const ponies = await db.select().from(poniesTable);
  const filtered = query.success && query.data.available !== undefined
    ? ponies.filter(p => p.isAvailable === query.data.available)
    : ponies;
  res.json(filtered);
});

router.post("/ponies", async (req, res) => {
  const body = CreatePonyBody.parse(req.body);
  const [pony] = await db.insert(poniesTable).values({
    name: body.name,
    breed: body.breed,
    age: body.age,
    color: body.color,
    difficulty: body.difficulty,
    isAvailable: body.isAvailable ?? true,
    imageUrl: body.imageUrl ?? null,
    description: body.description ?? null,
    heightHands: body.heightHands != null ? String(body.heightHands) : null,
  }).returning();
  res.status(201).json(pony);
});

router.get("/ponies/:id", async (req, res): Promise<void> => {
  const { id } = GetPonyParams.parse({ id: Number(req.params.id) });
  const [pony] = await db.select().from(poniesTable).where(eq(poniesTable.id, id));
  if (!pony) {
    res.status(404).json({ error: "Pony not found" });
    return;
  }
  res.json(pony);
});

router.patch("/ponies/:id", async (req, res): Promise<void> => {
  const { id } = UpdatePonyParams.parse({ id: Number(req.params.id) });
  const body = UpdatePonyBody.parse(req.body);
  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.breed !== undefined) updates.breed = body.breed;
  if (body.age !== undefined) updates.age = body.age;
  if (body.color !== undefined) updates.color = body.color;
  if (body.difficulty !== undefined) updates.difficulty = body.difficulty;
  if (body.isAvailable !== undefined) updates.isAvailable = body.isAvailable;
  if (body.imageUrl !== undefined) updates.imageUrl = body.imageUrl;
  if (body.description !== undefined) updates.description = body.description;
  if (body.heightHands !== undefined) updates.heightHands = body.heightHands != null ? String(body.heightHands) : null;
  if (body.feedMorning !== undefined) updates.feedMorning = body.feedMorning;
  if (body.feedEvening !== undefined) updates.feedEvening = body.feedEvening;
  if (body.feedHay !== undefined) updates.feedHay = body.feedHay;
  if (body.feedSupplements !== undefined) updates.feedSupplements = body.feedSupplements;
  const [pony] = await db.update(poniesTable).set(updates).where(eq(poniesTable.id, id)).returning();
  if (!pony) {
    res.status(404).json({ error: "Pony not found" });
    return;
  }
  res.json(pony);
});

router.delete("/ponies/:id", async (req, res) => {
  const { id } = DeletePonyParams.parse({ id: Number(req.params.id) });
  await db.delete(poniesTable).where(eq(poniesTable.id, id));
  res.status(204).send();
});

export default router;
