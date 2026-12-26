import { Router, type IRouter, type Request, type Response } from "express";
import express from "express";
import {
  RequestUploadUrlBody,
  RequestUploadUrlResponse,
} from "@workspace/api-zod";
import {
  MAX_UPLOAD_BYTES,
  ObjectStorageService,
  ObjectNotFoundError,
} from "../lib/objectStorage";
import { consumeUploadQuota, isAllowedDeclaredType } from "../lib/media";

const router: IRouter = Router();
const objectStorageService = new ObjectStorageService();

function viewerKey(res: Response): string {
  if (typeof res.locals.viewerKey !== "string" || res.locals.viewerKey === "") {
    throw Object.assign(new Error("unauthorized"), { status: 401 });
  }
  return res.locals.viewerKey;
}

router.post("/storage/uploads/request-url", async (req: Request, res: Response) => {
  const parsed = RequestUploadUrlBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing or invalid required fields" });
    return;
  }

  try {
    const { name, size, contentType } = parsed.data;
    if (!isAllowedDeclaredType(contentType)) {
      res.status(415).json({ error: "Only image and video uploads are allowed" });
      return;
    }
    if (size > MAX_UPLOAD_BYTES) {
      res.status(413).json({ error: "File too large" });
      return;
    }
    if (!consumeUploadQuota(viewerKey(res))) {
      res.status(429).json({ error: "Too many uploads, try again later" });
      return;
    }

    const slot = await objectStorageService.createUploadSlot(viewerKey(res));

    res.json(
      RequestUploadUrlResponse.parse({
        uploadURL: slot.uploadPath,
        objectPath: slot.objectPath,
        metadata: { name, size, contentType },
      }),
    );
  } catch (error) {
    const status = typeof error === "object" && error && "status" in error ? Number(error.status) : 500;
    if (status === 401) {
      res.status(401).json({ error: "unauthorized" });
      return;
    }
    req.log.error({ err: error }, "Error generating upload URL");
    res.status(500).json({ error: "Failed to generate upload URL" });
  }
});

router.put(
  "/storage/uploads/:objectId",
  express.raw({ type: "*/*", limit: MAX_UPLOAD_BYTES }),
  async (req: Request, res: Response) => {
    try {
      const objectId = String(req.params.objectId ?? "");
      const body = Buffer.isBuffer(req.body) ? req.body : Buffer.from([]);
      const contentType = String(req.headers["content-type"] || "application/octet-stream");
      const objectPath = await objectStorageService.saveUploadedObject({
        objectId,
        data: body,
        contentType,
        ownerSub: viewerKey(res),
      });
      res.status(201).json({ objectPath });
    } catch (error) {
      if (error instanceof ObjectNotFoundError) {
        res.status(404).json({ error: "Object not found" });
        return;
      }
      const status = typeof error === "object" && error && "status" in error ? Number(error.status) : 500;
      if (status === 400 || status === 401 || status === 413 || status === 415) {
        res.status(status).json({ error: error instanceof Error ? error.message : "Upload failed" });
        return;
      }
      req.log.error({ err: error }, "Error saving upload");
      res.status(500).json({ error: "Failed to save upload" });
    }
  },
);

router.get("/storage/public-objects/*filePath", async (req: Request, res: Response) => {
  try {
    const raw = req.params.filePath;
    const filePath = Array.isArray(raw) ? raw.join("/") : raw;
    const file = await objectStorageService.getPublicObject(filePath);
    if (!file) {
      res.status(404).json({ error: "File not found" });
      return;
    }

    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Disposition", "attachment");
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Length", String(file.data.byteLength));
    res.end(file.data);
  } catch (error) {
    req.log.error({ err: error }, "Error serving public object");
    res.status(500).json({ error: "Failed to serve public object" });
  }
});

router.get("/storage/objects/*path", async (req: Request, res: Response) => {
  try {
    const raw = req.params.path;
    const wildcardPath = Array.isArray(raw) ? raw.join("/") : raw;
    const objectPath = `/objects/${wildcardPath}`;
    const objectFile = await objectStorageService.getObjectEntity(objectPath);

    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Length", String(objectFile.byteSize));
    if (objectFile.safeInline) {
      res.setHeader("Content-Type", objectFile.contentType);
      res.setHeader("Content-Disposition", "inline");
    } else {
      res.setHeader("Content-Type", "application/octet-stream");
      res.setHeader("Content-Disposition", "attachment");
    }
    res.end(objectFile.data);
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      req.log.warn({ err: error }, "Object not found");
      res.status(404).json({ error: "Object not found" });
      return;
    }
    req.log.error({ err: error }, "Error serving object");
    res.status(500).json({ error: "Failed to serve object" });
  }
});

export default router;
