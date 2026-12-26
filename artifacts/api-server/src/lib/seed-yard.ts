import { db, poniesTable, ridersTable } from "@workspace/db";
import { logger } from "./logger";

export async function seedYardIfEmpty(): Promise<void> {
  const ponies = await db.select({ id: poniesTable.id }).from(poniesTable).limit(1);
  if (ponies.length === 0) {
    await db.insert(poniesTable).values([
      {
        name: "Angus",
        breed: "Fell Pony",
        age: 9,
        color: "Black",
        difficulty: "intermediate",
        isAvailable: true,
        imageUrl: "/angus.jpeg",
        description:
          "Angus is a bold and willing Fell Pony with a big character. He enjoys hacking and schooling work.",
        heightHands: "13.2",
      },
      {
        name: "Foxy",
        breed: "Fell Pony",
        age: 12,
        color: "Bay",
        difficulty: "beginner",
        isAvailable: true,
        imageUrl: "/foxy.jpeg",
        description:
          "Foxy is a kind and reliable mare, perfect for building confidence. Gentle on the ground and steady under saddle.",
        heightHands: "13.0",
      },
    ]);
    logger.info("Seeded starter ponies");
  }

  const riders = await db.select({ id: ridersTable.id }).from(ridersTable).limit(1);
  if (riders.length === 0) {
    await db.insert(ridersTable).values([
      { name: "Michelle", experienceLevel: "advanced" },
      { name: "Lauren", experienceLevel: "intermediate" },
      { name: "Emma", experienceLevel: "intermediate" },
      { name: "Chris", experienceLevel: "beginner" },
    ]);
    logger.info("Seeded starter riders");
  }
}
