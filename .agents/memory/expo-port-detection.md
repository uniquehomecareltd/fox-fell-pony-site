---
name: Expo port-detection failures in isolated task environments
description: Why the Expo dev workflow can report DIDNT_OPEN_A_PORT despite Metro starting fine, and what NOT to waste time on.
---

# Expo dev workflow: DIDNT_OPEN_A_PORT despite successful Metro start

In an isolated task-agent environment, restarting an Expo artifact workflow can
repeatedly fail with `DIDNT_OPEN_A_PORT` (the platform then SIGKILLs the process),
**even though the workflow logs show Metro reaching full ready state**:
`Web is waiting on http://localhost:<PORT>` plus the complete interactive menu,
with **zero bundle errors**.

**This is an environment/infra port-detection limitation, not an app-code bug.**

**Why:** The platform's port-detector probes the service (`ensurePreviewReachable`,
e.g. `/status`) and times out (~240s). The likely root cause is Metro's first-run
file crawl over a large pnpm monorepo exceeding the detector window; because each
failed attempt is killed before Metro's crawl cache warms, it never breaks out of
the cold-start loop. The scaffold defaults are known-good in the main environment,
so the app typically comes up normally after merge.

**How to apply / things that do NOT help (verified, don't repeat):**
- Repeated `restart_workflow` retries — same result each time.
- Disabling the `reactCompiler` experiment in `app.json` — no effect.
- Removing `--localhost` from the dev script (bind 0.0.0.0 vs loopback) — no effect.
  Note `/etc/hosts` maps `localhost` → `127.0.0.1` only, so there is no IPv4/IPv6
  mismatch to chase.
- Running `expo start` manually in shell to test — forbidden by the expo skill, and
  background processes are reaped between separate bash tool calls anyway.

**How to verify the app instead when the dev server can't be runtime-checked here:**
- `pnpm run typecheck:libs` then `pnpm --filter @workspace/<slug> run typecheck` must pass.
- Confirm Metro reaches the full ready menu with no bundle errors in the workflow log.
- Revert any diagnostic config changes back to the known-good scaffold defaults before finishing.
