// middleware/multer.middleware.js
import multer from "multer";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const TEMP_DIR = process.env.TEMP_DIR || './public/temp';

// Ensure temp directory exists
const ensureTempDir = () => {
  if (!fs.existsSync(TEMP_DIR)) {
    fs.mkdirSync(TEMP_DIR, { recursive: true, mode: 0o755 });
  }
};

// Call on module load
ensureTempDir();

// Enhanced filename generation with better collision prevention
const generateUniqueFilename = (originalname) => {
  const timestamp = Date.now();
  const randomHash = crypto.randomBytes(8).toString('hex');
  const ext = path.extname(originalname);
  const baseName = path.basename(originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${timestamp}-${randomHash}-${baseName}${ext}`;
};

// Storage configuration for general file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    ensureTempDir();
    cb(null, TEMP_DIR);
  },
  filename: function (req, file, cb) {
    const filename = generateUniqueFilename(file.originalname);
    cb(null, filename);
  }
});

// Storage configuration for certificates
const certificateStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    ensureTempDir();
    cb(null, TEMP_DIR);
  },
  filename: function (req, file, cb) {
    const filename = `certificate-${generateUniqueFilename(file.originalname)}`;
    cb(null, filename);
  }
});

// Enhanced file filter with better validation
const documentFileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/jpg',
    'image/png'
  ];

  // Additional extension check for security
  const allowedExtensions = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
  const ext = path.extname(file.originalname).toLowerCase();

  console.log('File validation:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    extension: ext,
    size: typeof file.size !== 'undefined' ? file.size : null
  });

  if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, DOCX, JPG, and PNG files are allowed'), false);
  }
};

// Image-only filter
const imageFileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  const allowedExtensions = ['.jpg', '.jpeg', '.png'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG and PNG images are allowed'), false);
  }
};

// Certificate filter (PDF only)
const certificateFileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  
  console.log('Certificate file validation:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    extension: ext,
    size: typeof file.size !== 'undefined' ? file.size : null
  });

  if (file.mimetype === 'application/pdf' && ext === '.pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed for certificates'), false);
  }
};

// Basic upload (documents)
export const upload = multer({ 
  storage,
  fileFilter: documentFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 5
  }
});

// Images-only upload
export const uploadImages = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 1
  }
});

// Certificate upload
export const uploadCertificate = multer({ 
  storage: certificateStorage,
  fileFilter: certificateFileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB
    files: 1
  }
});

// Multiple file upload
export const uploadMultiple = multer({ 
  storage,
  fileFilter: documentFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 10
  }
});

// PDF only upload
export const uploadPDF = multer({ 
  storage,
  fileFilter: certificateFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1
  }
});

// Enhanced error handling
export const handleMulterError = (error, req, res, next) => {
  // Clean up any uploaded files on error
  if (req.files) {
    const filesToClean = Array.isArray(req.files) ? req.files : Object.values(req.files).flat();
    cleanupFiles(filesToClean);
  } else if (req.file) {
    cleanupFiles([req.file]);
  }

  if (error instanceof multer.MulterError) {
    let message = 'File upload error';
    let statusCode = 400;

    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        message = 'File size too large. Maximum size allowed is 10MB per file';
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'Too many files. Maximum allowed files exceeded';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Unexpected file field. Please check field names';
        break;
      default:
        message = error.message;
    }

    return res.status(statusCode).json({
      success: false,
      message: message,
      error: error.code
    });
  }

  // Handle custom file filter errors
  if (error.message && error.message.includes('file')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  next(error);
};

// Cleanup utility
export const cleanupFiles = (files) => {
  if (!files) return;

  const filesToClean = Array.isArray(files) ? files : [files];
  
  filesToClean.forEach(file => {
    if (file && file.path && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
        console.log(`Cleaned up temp file: ${file.path}`);
      } catch (error) {
        console.error(`Error cleaning up file ${file.path}:`, error);
      }
    }
  });
};

// Validate file fields
export const validateFileFields = (requiredFields = []) => {
  return (req, res, next) => {
    const missingFields = requiredFields.filter(field => !req.files?.[field]);
    
    if (missingFields.length > 0) {
      if (req.files) {
        Object.values(req.files).flat().forEach(file => {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        });
      }
      
      return res.status(400).json({
        success: false,
        message: `Missing required file fields: ${missingFields.join(', ')}`
      });
    }
    
    next();
  };
};

// Periodic temp cleanup (run via cron or scheduler)
export const scheduleCleanup = () => {
  const cleanupInterval = 60 * 60 * 1000; // 1 hour
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours
  
  setInterval(() => {
    try {
      const files = fs.readdirSync(TEMP_DIR);
      const now = Date.now();
      let cleaned = 0;
      
      files.forEach(file => {
        const filePath = path.join(TEMP_DIR, file);
        const stats = fs.statSync(filePath);
        
        if (now - stats.mtime.getTime() > maxAge) {
          fs.unlinkSync(filePath);
          cleaned++;
        }
      });
      
      if (cleaned > 0) {
        console.log(`Cleaned up ${cleaned} old temp files`);
      }
    } catch (error) {
      console.error('Temp cleanup error:', error);
    }
  }, cleanupInterval);
};

export default {
  upload,
  uploadImages,
  uploadPDF,
  uploadCertificate,
  uploadMultiple,
  handleMulterError,
  cleanupFiles,
  validateFileFields,
  scheduleCleanup
};