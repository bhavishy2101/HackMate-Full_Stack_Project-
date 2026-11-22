// ============================================================
// UPLOAD MIDDLEWARE - Multer + Cloudinary streaming
// Flow: HTTP multipart request → Multer (memoryStorage) →
//       buffer in memory → streamifier → Cloudinary upload stream
// Validates: MIME type (jpeg/png/webp only) + max 5MB file size
// Never writes to disk - all data stays in memory then to cloud
// ============================================================
const multer      = require('multer');
const cloudinary  = require('../config/cloudinary');
const streamifier = require('streamifier');
const AppError    = require('../utils/AppError');

// Store files in memory as Buffer objects (no disk I/O)
const storage = multer.memoryStorage();

// Only accept safe image MIME types
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);  // Accept the file
  } else {
    cb(new AppError('Only JPEG, PNG, and WebP images are allowed.', 400), false);
  }
};

// Multer instance with memory storage and size/type constraints
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});

/**
 * streamUploadToCloudinary
 * Wraps Cloudinary's upload_stream in a Promise so we can await it.
 * Applies automatic format selection (f_auto) and quality compression (q_auto).
 *
 * @param {Buffer} buffer - File data from multer's memoryStorage
 * @param {string} folder - Cloudinary subfolder (e.g. 'hackmate/avatars')
 * @returns {Promise<object>} Cloudinary upload result with secure_url
 */
const streamUploadToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        // Automatic format (webp on modern browsers) + quality optimization
        transformation: [{ fetch_format: 'auto', quality: 'auto', width: 800 }],
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(new AppError('Image upload to Cloudinary failed: ' + error.message, 500));
        resolve(result);
      }
    );
    // Pipe the in-memory buffer as a readable stream into Cloudinary's upload stream
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

module.exports = { upload, streamUploadToCloudinary };
