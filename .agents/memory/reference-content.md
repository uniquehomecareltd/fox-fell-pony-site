---
name: Reference content strategy
description: How built-in yard reference libraries (dressage tests, showing routines, schooling ideas) are stored and seeded.
---

# Built-in reference content

The pony-riding app ships "reference libraries" the yard can browse/use. They are stored two different ways on purpose:

- **Dressage tests → DB-backed.** `dressage_sessions.testId` is a NOT NULL FK to `dressage_tests`, so tests must be real rows. Seed them via the existing `POST /dressage/tests` API.
- **Showing routines + schooling ideas → static frontend constants** in `artifacts/pony-riding/src/lib/showing-routines.ts` and `schooling-ideas.ts`, surfaced as extra tabs ("Class Guides" on Showing, "Idea Library" on Schooling). No new tables/endpoints.

**Why:** static content ships identically in dev and prod with the build, avoiding all prod-seeding work for content that nothing FKs to. Only the FK-constrained dressage tests need DB rows.

**How to apply:** when adding more browse-only reference material that nothing references by FK, add it as a static constant + tab, not a DB table. Schooling "Use this idea" prefills the create-plan dialog (title/goals + staged checklist items) — it does not need its own table.

# Seeding production data

The production DB is **read-only** via the executeSql tool. To put data into prod, POST to the live HTTPS API (e.g. `https://fox-fell-pony.replit.app/api/...`). The live API exposes the same create endpoints as dev. Always GET first to avoid duplicates — prod may already hold content from a prior session.
