import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { poniesTable, ridersTable, bookingsTable } from "../../lib/db/src/schema/index.js";

const { Pool } = pg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function seed() {
  console.log("Clearing existing data...");
  await db.delete(bookingsTable);
  await db.delete(ridersTable);
  await db.delete(poniesTable);

  console.log("Inserting real ponies...");
  await db.insert(poniesTable).values([
    {
      name: "Angus",
      breed: "Fell Pony",
      age: 9,
      color: "Black",
      difficulty: "intermediate",
      isAvailable: true,
      description: "Angus is a bold and willing Fell Pony with a big character. He enjoys hacking and schooling work.",
      heightHands: "13.2",
    },
    {
      name: "Foxy",
      breed: "Fell Pony",
      age: 12,
      color: "Bay",
      difficulty: "beginner",
      isAvailable: true,
      description: "Foxy is a kind and reliable mare, perfect for building confidence. Gentle on the ground and steady under saddle.",
      heightHands: "13.0",
    },
  ]);

  console.log("Inserting real riders...");
  await db.insert(ridersTable).values([
    {
      name: "Michelle",
      email: "michelle@foxfell.co.uk",
      experienceLevel: "advanced",
    },
    {
      name: "Lauren",
      email: "lauren@foxfell.co.uk",
      experienceLevel: "intermediate",
    },
    {
      name: "Emma",
      email: "emma@foxfell.co.uk",
      experienceLevel: "intermediate",
    },
    {
      name: "Chris",
      email: "chris@foxfell.co.uk",
      experienceLevel: "beginner",
    },
  ]);

  console.log("Seed complete.");
  await pool.end();
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
