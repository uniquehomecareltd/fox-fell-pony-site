---
name: OpenAPI date fields → zod.coerce.date()
description: How date-typed OpenAPI fields become Date objects in routes, and how to persist them to Postgres date columns.
---

# OpenAPI `format: date` becomes a JS Date in routes

An OpenAPI field declared `type: string, format: date` makes Orval generate `zod.coerce.date()` in the request body schema (`@workspace/api-zod`). After `Body.parse(req.body)`, that field is a **JS `Date` object**, not a string.

**Rule:** When inserting into a Drizzle `date("col")` column (default `mode: "string"`), convert with `body.date.toISOString().slice(0, 10)` to get `YYYY-MM-DD`. Do **not** use `String(body.date)` — that yields `"Mon Jun 08 2026 00:00:00 GMT+0000 (...)"` which Postgres rejects with "invalid input syntax for type date".

**Why:** This silently broke all dressage + showing session creation (tables were empty / every POST 500'd) until found. Routes reading raw `req.body` (no zod coercion) were unaffected because the string passed straight through.

**How to apply:** Any route that parses a generated zod body containing a date/datetime field and writes it to a Postgres date column must format the Date, not stringify it.
