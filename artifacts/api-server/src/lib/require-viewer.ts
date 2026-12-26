import type { NextFunction, Request, Response } from "express";
import { getIdentity } from "../../../../cursor/identity";

export async function requireViewer(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (req.path === "/healthz") {
    next();
    return;
  }

  const identity = await getIdentity(req);
  if (!identity.verified) {
    res.status(401).json({ error: "unauthorized" });
    return;
  }

  res.locals.viewerKey = identity.sub;
  res.setHeader("Cache-Control", "private, no-store");
  next();
}
