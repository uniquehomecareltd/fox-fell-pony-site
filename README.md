# Fox Fell Pony Riding

Yard dashboard for ponies, riders, training, health, and diary records.

## Run locally

```bash
pnpm install
export DATABASE_URL=postgresql://ubuntu:ubuntu@127.0.0.1:5432/foxfell
export UPLOAD_DIR=./uploads
pnpm run build
pnpm start
```

The production server listens on `PORT` (default `8080`) and serves both the web app and `/api`.

For development with Vite hot reload:

```bash
pnpm run dev
```

## Database

The original 18 Drizzle tables are unchanged so a Replit production `pg_dump` can be imported directly:

`ponies`, `riders`, `bookings`, `dressage_tests`, `dressage_sessions`, `dressage_test_movements`, `shows`, `showing_sessions`, `bridleways`, `bridleway_rides`, `health_records`, `activities`, `schooling_plans`, `schooling_plan_items`, `showing_plans`, `dressage_targets`, `video_feedback`, `yard_events`.

`uploaded_objects` stores pony photos and videos so they survive container restarts. Files are also written to `UPLOAD_DIR`.

Import a dump into an empty database, then run `node scripts/migrate.mjs` to add `uploaded_objects` if it is missing.

## Mobile

`artifacts/pony-mobile` stays in the repository and is excluded from the web build.
