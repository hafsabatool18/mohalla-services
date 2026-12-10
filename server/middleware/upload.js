
import multer from 'multer';
import AppError from '../utils/AppError.js';

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    if (['image/jpeg', 'image/png'].includes(file.mimetype)) {
      return cb(null, true);
    }

    cb(new AppError('Only JPG or PNG images are allowed', 400));
  },
});
