// utils/localStorage.js
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import crypto from 'crypto';
import mime from 'mime-types';

const writeFile = promisify(fs.writeFile);
const readFile = promisify(fs.readFile);
const unlink = promisify(fs.unlink);
const rename = promisify(fs.rename);
const stat = promisify(fs.stat);
const readdir = promisify(fs.readdir);

// Base storage configuration
// Defaults are development-friendly: store uploads under the project's public/uploads
// and expose them via the backend HTTP server. Override with env vars for production.
const STORAGE_CONFIG = {
  ROOT: process.env.STORAGE_ROOT || '/var/www/uploads',
  FOLDERS: {
    UNVERIFIED: 'unverified',
    VERIFIED: 'verified',
    CERTIFICATE: 'certificate',
    TEMP: 'temp'
  },
  BASE_URL: process.env.STORAGE_BASE_URL || process.env.BASE_URL || '',
  MAX_FILE_SIZE: 20 * 1024 * 1024,
  ALLOWED_MIME_TYPES: [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
};


// Cache for file metadata
const fileMetadataCache = new Map();

/**
 * Initialize storage directories
 */
const initializeStorage = async () => {
  try {
    const rootPath = STORAGE_CONFIG.ROOT;
    
    // Create root directory if not exists
    if (!fs.existsSync(rootPath)) {
      fs.mkdirSync(rootPath, { recursive: true, mode: 0o755 });
    }
    
    // Create all required folders
    for (const folder of Object.values(STORAGE_CONFIG.FOLDERS)) {
      const folderPath = path.join(rootPath, folder);
      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true, mode: 0o755 });
      }
    }
    
    console.log('Storage directories initialized successfully');
  } catch (error) {
    console.error('Failed to initialize storage:', error);
    throw new Error(`Storage initialization failed: ${error.message}`);
  }
};

/**
 * Get content type based on file extension
 */
const getContentType = (fileName) => {
  const mimeType = mime.lookup(fileName);
  if (!mimeType || !STORAGE_CONFIG.ALLOWED_MIME_TYPES.includes(mimeType)) {
    return 'application/octet-stream';
  }
  return mimeType;
};

/**
 * Generate unique file name with timestamp
 */
const generateFileName = (originalName) => {
  const timestamp = Date.now();
  const randomHash = crypto.randomBytes(8).toString('hex');
  const ext = path.extname(originalName);
  const baseName = path.basename(originalName, ext);
  const sanitized = baseName.replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${timestamp}-${randomHash}-${sanitized}${ext}`;
};

/**
 * Validate file before upload
 */
const validateFile = (filePath, fileName) => {
  if (!fs.existsSync(filePath)) {
    throw new Error('File not found at specified path');
  }
  
  const stats = fs.statSync(filePath);
  if (stats.size > STORAGE_CONFIG.MAX_FILE_SIZE) {
    throw new Error(`File size exceeds maximum allowed size of ${STORAGE_CONFIG.MAX_FILE_SIZE / 1024 / 1024}MB`);
  }
  
  const contentType = getContentType(fileName);
  if (!STORAGE_CONFIG.ALLOWED_MIME_TYPES.includes(contentType)) {
    throw new Error(`File type not allowed. Allowed types: ${STORAGE_CONFIG.ALLOWED_MIME_TYPES.join(', ')}`);
  }
  
  return { size: stats.size, contentType };
};

/**
 * Upload file to local storage
 * @param {string} filePath - Temporary file path
 * @param {string} fileName - Original file name
 * @param {string} folder - Target folder ('unverified', 'verified', 'certificate')
 * @returns {Object} Upload result with file details
 */
const uploadToLocal = async (filePath, fileName, folder = 'unverified') => {
  try {
    // Validate folder
    const allowedFolders = Object.values(STORAGE_CONFIG.FOLDERS);
    if (!allowedFolders.includes(folder)) {
      throw new Error(`Invalid folder. Must be one of: ${allowedFolders.join(', ')}`);
    }
    
    // Validate file
    const { size, contentType } = validateFile(filePath, fileName);
    
    // Generate unique file name
    const uniqueFileName = generateFileName(fileName);
    const targetPath = path.join(STORAGE_CONFIG.ROOT, folder, uniqueFileName);
    
    // Read file content
    const fileContent = await readFile(filePath);
    
    // Write to target location
    await writeFile(targetPath, fileContent, { mode: 0o644 });
    
    // Clean up temp file
    await unlink(filePath);
    
    // Generate file URL. Use absolute BASE_URL if provided, otherwise produce
    // a relative path so browsers will request the file from the same origin
    // as the frontend (or the host that served the frontend).
    const relativePath = `/uploads/${folder}/${uniqueFileName}`;
    const fileUrl = STORAGE_CONFIG.BASE_URL ? `${STORAGE_CONFIG.BASE_URL}${relativePath}` : relativePath;
    
    // Cache metadata
    const metadata = {
      originalName: fileName,
      uploadedAt: new Date().toISOString(),
      folder: folder,
      contentType: contentType,
      size: size
    };
    fileMetadataCache.set(uniqueFileName, metadata);
    
    return {
      key: `${folder}/${uniqueFileName}`,
      location: fileUrl,
      originalName: fileName,
      folder: folder,
      contentType: contentType,
      fileSize: size,
      filePath: targetPath
    };
  } catch (error) {
    // Clean up temp file on error
    if (fs.existsSync(filePath)) {
      await unlink(filePath);
    }
    throw new Error(`Local upload failed: ${error.message}`);
  }
};

/**
 * Move file from one folder to another
 * @param {string} currentKey - Current file key (folder/filename)
 * @param {string} newFolder - New folder name
 * @returns {Object} New file details
 */
const moveFileToFolder = async (currentKey, newFolder) => {
  try {
    const allowedFolders = Object.values(STORAGE_CONFIG.FOLDERS).filter(f => f !== 'temp');
    if (!allowedFolders.includes(newFolder)) {
      throw new Error(`Invalid folder. Must be one of: ${allowedFolders.join(', ')}`);
    }
    
    const fileName = path.basename(currentKey);
    const currentPath = path.join(STORAGE_CONFIG.ROOT, currentKey);
    const newKey = `${newFolder}/${fileName}`;
    const newPath = path.join(STORAGE_CONFIG.ROOT, newKey);
    
    // Check if source file exists
    if (!fs.existsSync(currentPath)) {
      throw new Error('Source file not found');
    }
    
    // Move file
    await rename(currentPath, newPath);
    
    // Update cache
    const cached = fileMetadataCache.get(fileName);
    if (cached) {
      cached.folder = newFolder;
      cached.movedAt = new Date().toISOString();
    }
    
    const newUrl = STORAGE_CONFIG.BASE_URL ? `${STORAGE_CONFIG.BASE_URL}/uploads/${newKey}` : `/uploads/${newKey}`;
    
    return {
      oldKey: currentKey,
      newKey: newKey,
      folder: newFolder,
      location: newUrl
    };
  } catch (error) {
    throw new Error(`Failed to move file to ${newFolder}: ${error.message}`);
  }
};

/**
 * Delete file from storage
 * @param {string} fileKey - File key (folder/filename)
 * @returns {boolean} Success status
 */
const deleteFile = async (fileKey) => {
  try {
    const filePath = path.join(STORAGE_CONFIG.ROOT, fileKey);
    
    if (!fs.existsSync(filePath)) {
      console.warn(`File not found for deletion: ${fileKey}`);
      return true; // Consider it deleted if doesn't exist
    }
    
    await unlink(filePath);
    
    // Remove from cache
    const fileName = path.basename(fileKey);
    fileMetadataCache.delete(fileName);
    
    return true;
  } catch (error) {
    throw new Error(`Failed to delete file: ${error.message}`);
  }
};

/**
 * Check if file exists
 * @param {string} fileKey - File key (folder/filename)
 * @returns {boolean} File existence status
 */
const fileExists = async (fileKey) => {
  try {
    const filePath = path.join(STORAGE_CONFIG.ROOT, fileKey);
    await stat(filePath);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
};

/**
 * Get file details
 * @param {string} fileKey - File key (folder/filename)
 * @returns {Object} File details
 */
const getFileDetails = async (fileKey) => {
  try {
    const filePath = path.join(STORAGE_CONFIG.ROOT, fileKey);
    const stats = await stat(filePath);
    const fileName = path.basename(fileKey);
    const folder = path.dirname(fileKey);
    
    return {
      key: fileKey,
      size: stats.size,
      lastModified: stats.mtime,
      created: stats.birthtime,
      folder: folder,
      fileName: fileName,
      contentType: getContentType(fileName)
    };
  } catch (error) {
    throw new Error(`Failed to get file details: ${error.message}`);
  }
};

/**
 * List files by folder
 * @param {string} folder - Folder name or 'all'
 * @param {number} limit - Maximum number of files
 * @returns {Array} Array of file objects
 */
const listFilesByFolder = async (folder = 'all', limit = 1000) => {
  try {
    const files = [];
    const foldersToScan = folder === 'all' 
      ? Object.values(STORAGE_CONFIG.FOLDERS).filter(f => f !== 'temp')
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
          
          // Extract original name
          let originalName = fileName;
          const match = fileName.match(/^\d+-[a-f0-9]+-(.+)$/);
          if (match) {
            originalName = match[1];
          }
          
          const extension = path.extname(originalName).toLowerCase().slice(1);
          
          files.push({
            key: fileKey,
            fileName: fileName,
            originalName: originalName,
            size: stats.size,
            lastModified: stats.mtime,
            created: stats.birthtime,
            folder: folderName,
            fileType: getFileType(extension),
            extension: extension,
            contentType: getContentType(fileName),
            downloadUrl: STORAGE_CONFIG.BASE_URL ? `${STORAGE_CONFIG.BASE_URL}/uploads/${fileKey}` : `/uploads/${fileKey}`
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

/**
 * Get file type category
 */
const getFileType = (extension) => {
  const types = {
    'pdf': 'PDF Document',
    'jpg': 'Image',
    'jpeg': 'Image',
    'png': 'Image',
    'docx': 'Word Document',
    'doc': 'Word Document'
  };
  return types[extension.toLowerCase()] || 'Unknown';
};

/**
 * Process uploaded files (replacement for S3 version)
 * @param {Array} files - Array of multer file objects
 * @param {string} folder - Target folder
 * @returns {Array} Array of processed file objects
 */
const processUploadedFiles = async (files, folder = 'unverified') => {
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
          s3Key: result.key, // Keep for compatibility
          folder: folder,
          contentType: result.contentType
        });
      }
    } catch (error) {
      console.error(`Error uploading file ${file.originalname}:`, error);
      // Continue with other files
    }
  }
  
  return uploadedFiles;
};

/**
 * Get secure file URL (for compatibility with S3 code)
 * @param {string} filePathOrKey - File path or key
 * @returns {string} File URL
 */
const getSecureFileUrl = async (filePathOrKey, req = null) => {
  try {
    // Extract key if full path was provided
    let key = filePathOrKey;
    if (filePathOrKey.includes(STORAGE_CONFIG.ROOT)) {
      key = filePathOrKey.replace(STORAGE_CONFIG.ROOT + '/', '');
    } else if (filePathOrKey.startsWith('http')) {
      // Extract from URL
      const url = new URL(filePathOrKey);
      key = url.pathname.replace('/uploads/', '');
    }
    
    // Verify file exists
    const exists = await fileExists(key);
    if (!exists) {
      throw new Error('File not found');
    }
    
    // Determine base URL: prefer explicit STORAGE_CONFIG.BASE_URL, else derive
    // from incoming request if provided, otherwise return a relative path.
    const relativePath = `/uploads/${key}`;
    if (STORAGE_CONFIG.BASE_URL) return `${STORAGE_CONFIG.BASE_URL}${relativePath}`;
    if (req && req.protocol && req.get) {
      const host = req.get('host');
      if (host) return `${req.protocol}://${host}${relativePath}`;
    }
    return relativePath;
  } catch (error) {
    console.error("Error generating secure URL:", error);
    throw new Error(`Failed to generate secure URL: ${error.message}`);
  }
};

/**
 * Get download URL (for compatibility)
 */
const getFileDownloadUrl = async (fileKey, expiresIn = 3600, req = null) => {
  // For local storage, we don't need expiring URLs.
  // Return absolute URL when possible: prefer STORAGE_CONFIG.BASE_URL,
  // fallback to deriving it from the incoming request (`req`) if provided,
  // otherwise return a relative path which will be resolved by the browser
  // against the origin that served the frontend.
  const relativePath = `/uploads/${fileKey}`;
  if (STORAGE_CONFIG.BASE_URL) return `${STORAGE_CONFIG.BASE_URL}${relativePath}`;
  if (req && req.protocol && req.get) {
    const host = req.get('host');
    if (host) return `${req.protocol}://${host}${relativePath}`;
  }
  return relativePath;
};

/**
 * Clean up old temp files
 */
const cleanupTempFiles = async (maxAge = 24 * 60 * 60 * 1000) => {
  try {
    const tempPath = path.join(STORAGE_CONFIG.ROOT, STORAGE_CONFIG.FOLDERS.TEMP);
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
    console.error('Temp cleanup error:', error);
    return 0;
  }
};

// Initialize on module load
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
  STORAGE_CONFIG
};