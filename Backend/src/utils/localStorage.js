// utils/localStorage.js
import fs from "fs";
import path from "path";
import { promisify } from "util";
import crypto from "crypto";
import mime from "mime-types";

const writeFile = promisify(fs.writeFile);
const readFile = promisify(fs.readFile);
const unlink = promisify(fs.unlink);
const rename = promisify(fs.rename);
const stat = promisify(fs.stat);
const readdir = promisify(fs.readdir);

// Store private uploads OUTSIDE public/ so express.static never exposes citizen documents.
const DEFAULT_STORAGE_ROOT = path.resolve(process.cwd(), "storage");
const LEGACY_UPLOADS_ROOT = path.resolve(process.cwd(), "public", "uploads");

const STORAGE_CONFIG = {
  ROOT: path.resolve(process.env.STORAGE_ROOT || DEFAULT_STORAGE_ROOT),
  FOLDERS: {
    UNVERIFIED: "unverified",
    VERIFIED: "verified",
    CERTIFICATE: "certificate",
    TEMP: "temp",
  },
  BASE_URL: (process.env.STORAGE_BASE_URL || process.env.BASE_URL || "").replace(/\/+$/, ""),
  MAX_FILE_SIZE: 20 * 1024 * 1024,
  DEFAULT_SIGNED_URL_TTL: Number(process.env.FILE_SIGNED_URL_TTL || 300),
  ALLOWED_MIME_TYPES: [
    "application/pdf",
    "image/jpeg",
    "image/jpg",
    "image/png",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
};

const fileMetadataCache = new Map();

const getSigningSecret = () => {
  const secret = process.env.FILE_SIGNING_SECRET || process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    throw new Error("FILE_SIGNING_SECRET or ACCESS_TOKEN_SECRET must be set to sign file URLs");
  }
  return secret;
};

/**
 * Initialize storage directories with restrictive permissions.
 */
const initializeStorage = async () => {
  try {
    const rootPath = STORAGE_CONFIG.ROOT;

    if (!fs.existsSync(rootPath)) {
      fs.mkdirSync(rootPath, { recursive: true, mode: 0o750 });
    }

    for (const folder of Object.values(STORAGE_CONFIG.FOLDERS)) {
      const folderPath = path.join(rootPath, folder);
      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true, mode: 0o750 });
      }
    }

    console.log(`Storage directories initialized at: ${rootPath}`);
  } catch (error) {
    console.error("Failed to initialize storage:", error);
    throw new Error(`Storage initialization failed: ${error.message}`);
  }
};

/**
 * Normalize a key, path, legacy /uploads/ URL, or signed /api/files/access URL into "<folder>/<filename>".
 */
const extractFileKey = (filePathOrKey) => {
  if (!filePathOrKey || typeof filePathOrKey !== "string") {
    throw new Error("Invalid file key");
  }

  let key = filePathOrKey.trim();

  if (key.startsWith("http://") || key.startsWith("https://")) {
    const parsed = new URL(key);
    if (parsed.pathname.endsWith("/api/files/access") && parsed.searchParams.get("key")) {
      key = parsed.searchParams.get("key");
    } else {
      key = parsed.pathname;
    }
  } else if (key.startsWith("/api/files/access")) {
    const parsed = new URL(key, "http://localhost");
    if (parsed.searchParams.get("key")) {
      key = parsed.searchParams.get("key");
    }
  }

  const normalizedRoot = STORAGE_CONFIG.ROOT.replace(/\\/g, "/");
  const normalizedKey = key.replace(/\\/g, "/");

  if (normalizedKey.startsWith(normalizedRoot + "/")) {
    key = normalizedKey.slice(normalizedRoot.length + 1);
  } else {
    key = normalizedKey.replace(/^\/?uploads\//, "").replace(/^\/+/, "");
  }

  if (!key || key.includes("\0")) {
    throw new Error("Invalid file key");
  }

  const segments = key.split("/").filter(Boolean);
  if (segments.length !== 2 || segments.some((seg) => seg === "." || seg === "..")) {
    throw new Error("Invalid file key format");
  }

  const [folder] = segments;
  const validFolders = Object.values(STORAGE_CONFIG.FOLDERS);
  if (!validFolders.includes(folder)) {
    throw new Error(`Invalid storage folder: ${folder}`);
  }

  return `${segments[0]}/${segments[1]}`;
};

/**
 * Resolve a storage key safely inside STORAGE_CONFIG.ROOT (or legacy public/uploads on read).
 */
const resolveSafeStoragePath = (filePathOrKey, { allowLegacyFallback = false } = {}) => {
  const key = extractFileKey(filePathOrKey);
  const rootResolved = path.resolve(STORAGE_CONFIG.ROOT);
  const primaryPath = path.resolve(rootResolved, key);

  if (!primaryPath.startsWith(rootResolved + path.sep)) {
    throw new Error("Path traversal detected");
  }

  if (fs.existsSync(primaryPath) || !allowLegacyFallback) {
    return { key, fullPath: primaryPath };
  }

  const legacyRoot = path.resolve(LEGACY_UPLOADS_ROOT);
  const legacyPath = path.resolve(legacyRoot, key);
  if (legacyPath.startsWith(legacyRoot + path.sep) && fs.existsSync(legacyPath)) {
    return { key, fullPath: legacyPath };
  }

  return { key, fullPath: primaryPath };
};

const getBaseUrlFromRequest = (req = null) => {
  if (STORAGE_CONFIG.BASE_URL) {
    return STORAGE_CONFIG.BASE_URL;
  }
  if (req && req.protocol && req.get) {
    const host = req.get("host");
    if (host) {
      return `${req.protocol}://${host}`;
    }
  }
  return "";
};

/**
 * Create an HMAC-SHA256 signed URL for /api/files/access.
 */
const createSignedFileUrl = (fileKey, expiresInSeconds = STORAGE_CONFIG.DEFAULT_SIGNED_URL_TTL, req = null) => {
  const safeKey = extractFileKey(fileKey);
  const ttl = Math.max(30, Number(expiresInSeconds) || STORAGE_CONFIG.DEFAULT_SIGNED_URL_TTL);
  const expires = Math.floor(Date.now() / 1000) + ttl;
  const payload = `${safeKey}:${expires}`;
  const sig = crypto.createHmac("sha256", getSigningSecret()).update(payload).digest("hex");

  const relativeSignedPath = `/api/files/access?key=${encodeURIComponent(safeKey)}&expires=${expires}&sig=${sig}`;
  const baseUrl = getBaseUrlFromRequest(req);
  return baseUrl ? `${baseUrl}${relativeSignedPath}` : relativeSignedPath;
};

/**
 * Verify an HMAC-SHA256 signed file URL token using constant-time comparison.
 */
const verifySignedFileToken = ({ key, expires, sig }) => {
  if (!key || !expires || !sig) {
    return { valid: false, reason: "Missing signature parameters" };
  }

  const expiresNum = Number(expires);
  if (!Number.isFinite(expiresNum) || Math.floor(Date.now() / 1000) > expiresNum) {
    return { valid: false, reason: "Signed URL expired" };
  }

  let safeKey;
  try {
    safeKey = extractFileKey(String(key));
  } catch {
    return { valid: false, reason: "Invalid file key" };
  }

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(`${safeKey}:${expiresNum}`)
    .digest("hex");

  const sigBuf = Buffer.from(String(sig), "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, reason: "Invalid signature" };
  }

  return { valid: true, key: safeKey };
};

const getContentType = (fileName) => {
  const mimeType = mime.lookup(fileName);
  if (!mimeType || !STORAGE_CONFIG.ALLOWED_MIME_TYPES.includes(mimeType)) {
    return "application/octet-stream";
  }
  return mimeType;
};

const generateFileName = (originalName) => {
  const timestamp = Date.now();
  const randomHash = crypto.randomBytes(8).toString("hex");
  const ext = path.extname(originalName);
  const baseName = path.basename(originalName, ext);
  const sanitized = baseName.replace(/[^a-zA-Z0-9_-]/g, "_");
  return `${timestamp}-${randomHash}-${sanitized}${ext}`;
};

const validateFile = (filePath, fileName) => {
  if (!fs.existsSync(filePath)) {
    throw new Error("File not found at specified path");
  }

  const stats = fs.statSync(filePath);
  if (stats.size > STORAGE_CONFIG.MAX_FILE_SIZE) {
    throw new Error(
      `File size exceeds maximum allowed size of ${STORAGE_CONFIG.MAX_FILE_SIZE / 1024 / 1024}MB`
    );
  }

  const contentType = getContentType(fileName);
  if (!STORAGE_CONFIG.ALLOWED_MIME_TYPES.includes(contentType)) {
    throw new Error(`File type not allowed. Allowed types: ${STORAGE_CONFIG.ALLOWED_MIME_TYPES.join(", ")}`);
  }

  return { size: stats.size, contentType };
};

const uploadToLocal = async (filePath, fileName, folder = "unverified") => {
  try {
    const allowedFolders = Object.values(STORAGE_CONFIG.FOLDERS);
    if (!allowedFolders.includes(folder)) {
      throw new Error(`Invalid folder. Must be one of: ${allowedFolders.join(", ")}`);
    }

    const { size, contentType } = validateFile(filePath, fileName);

    const uniqueFileName = generateFileName(fileName);
    const key = `${folder}/${uniqueFileName}`;
    const { fullPath: targetPath } = resolveSafeStoragePath(key);

    await fs.promises.mkdir(path.dirname(targetPath), { recursive: true, mode: 0o750 });

    const fileContent = await readFile(filePath);
    await writeFile(targetPath, fileContent, { mode: 0o640 });
    await unlink(filePath);

    const relativePath = `/uploads/${key}`;
    const fileUrl = STORAGE_CONFIG.BASE_URL ? `${STORAGE_CONFIG.BASE_URL}${relativePath}` : relativePath;

    const metadata = {
      originalName: fileName,
      uploadedAt: new Date().toISOString(),
      folder,
      contentType,
      size,
    };
    fileMetadataCache.set(uniqueFileName, metadata);

    return {
      key,
      location: fileUrl,
      originalName: fileName,
      folder,
      contentType,
      fileSize: size,
      filePath: targetPath,
    };
  } catch (error) {
    if (fs.existsSync(filePath)) {
      await unlink(filePath);
    }
    throw new Error(`Local upload failed: ${error.message}`);
  }
};

const moveFileToFolder = async (currentKey, newFolder) => {
  try {
    const allowedFolders = Object.values(STORAGE_CONFIG.FOLDERS).filter((f) => f !== "temp");
    if (!allowedFolders.includes(newFolder)) {
      throw new Error(`Invalid folder. Must be one of: ${allowedFolders.join(", ")}`);
    }

    const { key: safeOldKey, fullPath: currentPath } = resolveSafeStoragePath(currentKey, {
      allowLegacyFallback: true,
    });
    const fileName = path.basename(safeOldKey);
    const newKey = `${newFolder}/${fileName}`;
    const { fullPath: newPath } = resolveSafeStoragePath(newKey);

    if (!fs.existsSync(currentPath)) {
      throw new Error("Source file not found");
    }

    await fs.promises.mkdir(path.dirname(newPath), { recursive: true, mode: 0o750 });
    await rename(currentPath, newPath);

    const cached = fileMetadataCache.get(fileName);
    if (cached) {
      cached.folder = newFolder;
      cached.movedAt = new Date().toISOString();
    }

    const newUrl = STORAGE_CONFIG.BASE_URL ? `${STORAGE_CONFIG.BASE_URL}/uploads/${newKey}` : `/uploads/${newKey}`;

    return {
      oldKey: safeOldKey,
      newKey,
      folder: newFolder,
      location: newUrl,
    };
  } catch (error) {
    throw new Error(`Failed to move file to ${newFolder}: ${error.message}`);
  }
};

const deleteFile = async (fileKey) => {
  try {
    const { key, fullPath: filePath } = resolveSafeStoragePath(fileKey, { allowLegacyFallback: true });

    if (!fs.existsSync(filePath)) {
      console.warn(`File not found for deletion: ${key}`);
      return true;
    }

    await unlink(filePath);
    fileMetadataCache.delete(path.basename(key));

    return true;
  } catch (error) {
    throw new Error(`Failed to delete file: ${error.message}`);
  }
};

const fileExists = async (fileKey) => {
  try {
    const { fullPath } = resolveSafeStoragePath(fileKey, { allowLegacyFallback: true });
    await stat(fullPath);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
};

const getFileDetails = async (fileKey) => {
  try {
    const { key, fullPath: filePath } = resolveSafeStoragePath(fileKey, { allowLegacyFallback: true });
    const stats = await stat(filePath);
    const fileName = path.basename(key);
    const folder = path.dirname(key);

    return {
      key,
      size: stats.size,
      lastModified: stats.mtime,
      created: stats.birthtime,
      folder,
      fileName,
      contentType: getContentType(fileName),
    };
  } catch (error) {
    throw new Error(`Failed to get file details: ${error.message}`);
  }
};

const listFilesByFolder = async (folder = "all", limit = 1000) => {
  try {
    const files = [];
    const foldersToScan =
      folder === "all"
        ? Object.values(STORAGE_CONFIG.FOLDERS).filter((f) => f !== "temp")
        : [folder];

    for (const folderName of foldersToScan) {
      const folderPath = path.join(STORAGE_CONFIG.ROOT, folderName);

      if (!fs.existsSync(folderPath)) {
        continue;
      }

      const fileNames = await readdir(folderPath);

      for (const fileName of fileNames) {
        const filePath = path.join(folderPath, fileName);
        const stats = await stat(filePath);

        if (stats.isFile()) {
          const fileKey = `${folderName}/${fileName}`;
          let originalName = fileName;
          const match = fileName.match(/^\d+-[a-f0-9]+-(.+)$/);
          if (match) {
            originalName = match[1];
          }

          const extension = path.extname(originalName).toLowerCase().slice(1);

          files.push({
            key: fileKey,
            fileName,
            originalName,
            size: stats.size,
            lastModified: stats.mtime,
            created: stats.birthtime,
            folder: folderName,
            fileType: getFileType(extension),
            extension,
            contentType: getContentType(fileName),
            downloadUrl: createSignedFileUrl(fileKey),
          });

          if (files.length >= limit) {
            return files;
          }
        }
      }
    }

    return files;
  } catch (error) {
    throw new Error(`Failed to list files: ${error.message}`);
  }
};

const getFileType = (extension) => {
  const types = {
    pdf: "PDF Document",
    jpg: "Image",
    jpeg: "Image",
    png: "Image",
    docx: "Word Document",
    doc: "Word Document",
  };
  return types[extension.toLowerCase()] || "Unknown";
};

const processUploadedFiles = async (files, folder = "unverified") => {
  if (!files || !files.length) return [];

  const uploadedFiles = [];

  for (const file of files) {
    const localPath = file.path;
    if (!localPath) continue;

    try {
      const result = await uploadToLocal(localPath, file.originalname, folder);

      if (result) {
        uploadedFiles.push({
          fileName: result.key,
          originalName: file.originalname,
          filePath: result.location,
          fileType: file.mimetype,
          fileSize: file.size,
          s3Key: result.key,
          folder,
          contentType: result.contentType,
        });
      }
    } catch (error) {
      console.error(`Error uploading file ${file.originalname}:`, error);
    }
  }

  return uploadedFiles;
};

/**
 * Generate a time-limited HMAC-signed URL for accessing a file stored in localStorage.
 */
const getSecureFileUrl = async (
  filePathOrKey,
  req = null,
  expiresInSeconds = STORAGE_CONFIG.DEFAULT_SIGNED_URL_TTL
) => {
  try {
    const { key, fullPath } = resolveSafeStoragePath(filePathOrKey, { allowLegacyFallback: true });
    if (!fs.existsSync(fullPath)) {
      throw new Error("File not found");
    }
    return createSignedFileUrl(key, expiresInSeconds, req);
  } catch (error) {
    console.error("Error generating secure URL:", error);
    throw new Error(`Failed to generate secure URL: ${error.message}`);
  }
};

/**
 * Generate a time-limited HMAC-signed download URL (used by blogs/downloads).
 */
const getFileDownloadUrl = async (fileKey, expiresIn = 3600, req = null) => {
  const { key, fullPath } = resolveSafeStoragePath(fileKey, { allowLegacyFallback: true });
  if (!fs.existsSync(fullPath)) {
    throw new Error("File not found");
  }
  return createSignedFileUrl(key, expiresIn, req);
};

const cleanupTempFiles = async (maxAge = 24 * 60 * 60 * 1000) => {
  try {
    const tempPath = path.join(STORAGE_CONFIG.ROOT, STORAGE_CONFIG.FOLDERS.TEMP);
    if (!fs.existsSync(tempPath)) return 0;

    const files = await readdir(tempPath);
    const now = Date.now();
    let cleaned = 0;

    for (const file of files) {
      const filePath = path.join(tempPath, file);
      const stats = await stat(filePath);

      if (now - stats.mtime.getTime() > maxAge) {
        await unlink(filePath);
        cleaned++;
      }
    }

    console.log(`Cleaned up ${cleaned} temp files`);
    return cleaned;
  } catch (error) {
    console.error("Temp cleanup error:", error);
    return 0;
  }
};

initializeStorage().catch(console.error);

export {
  uploadToLocal,
  moveFileToFolder,
  deleteFile,
  fileExists,
  getFileDetails,
  listFilesByFolder,
  processUploadedFiles,
  getSecureFileUrl,
  getFileDownloadUrl,
  getContentType,
  getFileType,
  cleanupTempFiles,
  extractFileKey,
  resolveSafeStoragePath,
  createSignedFileUrl,
  verifySignedFileToken,
  STORAGE_CONFIG,
};
