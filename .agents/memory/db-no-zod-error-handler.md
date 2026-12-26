---
name: api-server has no ZodError->400 handler
description: Why required-input routes in api-server must use safeParse, not parse
---

The Express api-server (`artifacts/api-server`) has **no global error-handling middleware** that maps a thrown `ZodError` to HTTP 400. `app.ts` only wires cors/json/urlencoded then mounts the router.

**Consequence:** a route that calls `Schema.parse(...)` on invalid input throws → Express returns **500**, not 400.

**Why it usually looks fine:** most existing list routes have *optional* query params, so `parse` rarely throws. A route with *required* query params (or a numeric path id that can be `NaN`) is the one that surfaces the 500.

**How to apply:** in new routes, validate with `Schema.safeParse(...)` and return `res.status(400).json({ error: ... })` on `!success`, rather than letting `.parse()` throw.
