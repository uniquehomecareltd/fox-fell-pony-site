import { restoreUploadsFromDatabase } from "./objectStorage";
import { seedDressageTests } from "./seed";
import { seedYardIfEmpty } from "./seed-yard";
import { logger } from "./logger";

let ready: Promise<void> | null = null;

export function ensureReady(): Promise<void> {
  ready ??= (async () => {
    await restoreUploadsFromDatabase();
    await seedDressageTests();
    await seedYardIfEmpty();
  })().catch((error: unknown) => {
    ready = null;
    logger.error({ err: error }, "Failed to prepare API server");
    throw error;
  });
  return ready;
}
