import multer from 'multer';
import path from 'path';

// Store uploaded files in memory so they are persisted directly into PostgreSQL
// (Render free web services wipe local disk on restart/sleep/deploy).
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/pjpeg'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedExts.includes(ext) && allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Format de fichier non supporté. Utilisez uniquement JPG, PNG ou WebP.'), false);
  }
};

export const uploadProducts = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
}).array('images', 10);

export const uploadSingle = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
}).single('image');

export function setUploadPath(uploadPath) {
  return (req, res, next) => {
    req.uploadPath = uploadPath;
    next();
  };
}
