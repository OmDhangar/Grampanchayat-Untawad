import { Router } from "express";
import fs from "fs";
import path from "path";
import {
  verifySignedFileToken,
  resolveSafeStoragePath,
  getContentType,
} from "../utils/localStorage.js";

const router = Router();

/**
 * GET /api/files/access?key=<folder/file>&expires=<unix>&sig=<hmac>&download=1
 * Serves files from private local storage ONLY when presented with a valid, unexpired HMAC signature.
 */
router.get("/access", (req, res) => {
  const { key, expires, sig, download } = req.query;

  const verification = verifySignedFileToken({ key, expires, sig });
  if (!verification.valid) {
    return res.status(403).json({
      success: false,
      message: verification.reason || "Forbidden",
    });
  }

  let resolved;
  try {
    resolved = resolveSafeStoragePath(verification.key, { allowLegacyFallback: true });
  } catch {
    return res.status(400).json({ success: false, message: "Invalid file path" });
  }

  if (!fs.existsSync(resolved.fullPath)) {
    return res.status(404).json({ success: false, message: "File not found" });
  }

  const fileName = path.basename(resolved.key);
  const contentType = getContentType(fileName);
  const disposition = download === "1" || download === "true" ? "attachment" : "inline";

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Disposition", `${disposition}; filename="${fileName.replace(/"/g, "")}"`);

  return res.sendFile(resolved.fullPath);
});

export default router;
