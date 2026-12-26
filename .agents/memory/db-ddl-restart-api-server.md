---
name: Restart API server after DB schema changes
description: Why inserts can 500 with "column ... does not exist" even after the column is confirmed present in the DB.
---

# Restart the API server after `db push` / DDL

After adding a column (e.g. `pnpm --filter @workspace/db run push` or any `ALTER TABLE`), a long-running api-server can keep failing inserts with errors referencing the new column **even though the column exists** (verified via SQL).

**Cause:** the running process holds pooled Postgres connections with cached/prepared query plans from before the DDL. The generated SQL already includes the new column, the live DB has it, yet the pooled connection's plan is stale.

**Fix:** restart the api-server workflow after schema changes. `db push` saying "No changes detected" only means the DB matches the schema files — it does not refresh the server's live connections.

**Why:** burned significant time root-causing this; executeSql/push both saw the column, only the long-lived server failed.
