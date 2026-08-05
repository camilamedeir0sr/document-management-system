const fs = require('node:fs');
const path = require('node:path');
const multer = require('multer');
const { randomUUID } = require('node:crypto');

const storageDirectory = path.resolve(__dirname, '../../storage');
const metadataStore = new Map();

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(storageDirectory, { recursive: true });
    cb(null, storageDirectory);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const uploadMiddleware = multer({ storage: diskStorage }).single('file');

function saveMetadata({ file, owner }) {
  const id = randomUUID();
  const metadata = {
    id,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    uploadedAt: new Date().toISOString(),
    owner: owner || 'anonymous',
    storageName: file.filename
  };

  metadataStore.set(id, metadata);
  return metadata;
}

function listMetadata() {
  return Array.from(metadataStore.values()).map((item) => ({
    id: item.id,
    originalName: item.originalName,
    mimeType: item.mimeType,
    size: item.size,
    uploadedAt: item.uploadedAt,
    owner: item.owner
  }));
}

function findMetadataById(id) {
  return metadataStore.get(id) || null;
}

function resolveFilePath(storageName) {
  return path.join(storageDirectory, storageName);
}

module.exports = {
  uploadMiddleware,
  saveMetadata,
  listMetadata,
  findMetadataById,
  resolveFilePath
};
