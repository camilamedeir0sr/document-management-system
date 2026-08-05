const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { mkdir } = require('node:fs/promises');
const multer = require('multer');
const { storageDirectory } = require('../repositories/documents.repository');

const maxUploadSize = Number.parseInt(process.env.MAX_UPLOAD_SIZE_BYTES || `${10 * 1024 * 1024}`, 10);

function sanitizeExtension(originalName) {
  const rawExtension = path.extname(originalName || '');
  const safeExtension = rawExtension.toLowerCase().replace(/[^a-z0-9.]/g, '').slice(0, 16);

  if (!safeExtension || safeExtension === '.') {
    return '';
  }

  return safeExtension;
}

const diskStorage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      await mkdir(storageDirectory, { recursive: true });
      cb(null, storageDirectory);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const extension = sanitizeExtension(file.originalname);
    cb(null, `${Date.now()}-${randomUUID()}${extension}`);
  }
});

const uploadDocumentMiddleware = multer({
  storage: diskStorage,
  limits: {
    fileSize: Number.isFinite(maxUploadSize) && maxUploadSize > 0 ? maxUploadSize : 10 * 1024 * 1024,
    files: 1
  }
}).single('file');

module.exports = {
  uploadDocumentMiddleware
};