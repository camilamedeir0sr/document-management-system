const path = require('node:path');
const { randomUUID } = require('node:crypto');

const storageDirectory = path.resolve(__dirname, '../../storage');
const metadataStore = new Map();

function buildStoragePath(filename) {
  const normalizedName = path.basename(filename || '');

  if (!normalizedName || normalizedName !== filename) {
    const error = new Error('Nome de arquivo inválido para armazenamento.');
    error.status = 400;
    error.code = 'INVALID_STORAGE_NAME';
    throw error;
  }

  const resolvedPath = path.resolve(storageDirectory, normalizedName);
  const storagePrefix = `${storageDirectory}${path.sep}`;

  if (resolvedPath !== storageDirectory && !resolvedPath.startsWith(storagePrefix)) {
    const error = new Error('Caminho de arquivo inválido para armazenamento.');
    error.status = 400;
    error.code = 'INVALID_STORAGE_PATH';
    throw error;
  }

  return resolvedPath;
}

function saveMetadata({ file, owner }) {
  const id = randomUUID();
  const normalizedOwner = String(owner || 'anonymous').trim() || 'anonymous';
  const metadata = {
    id,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    uploadedAt: new Date().toISOString(),
    owner: normalizedOwner,
    filename: file.filename,
    storagePath: buildStoragePath(file.filename)
  };

  metadataStore.set(id, metadata);
  return metadata;
}

function listMetadata(owner) {
  const normalizedOwner = typeof owner === 'string' ? owner.trim() : '';

  return Array.from(metadataStore.values())
    .filter((item) => (normalizedOwner ? item.owner === normalizedOwner : true))
    .map((item) => ({
    id: item.id,
    originalName: item.originalName,
    filename: item.filename,
    mimeType: item.mimeType,
    size: item.size,
    storagePath: item.storagePath,
    uploadedAt: item.uploadedAt,
    owner: item.owner
    }));
}

function findMetadataById(id) {
  return metadataStore.get(id) || null;
}

function resolveFilePath(storageName) {
  return buildStoragePath(storageName);
}

function clearMetadataStore() {
  metadataStore.clear();
}

module.exports = {
  saveMetadata,
  listMetadata,
  findMetadataById,
  resolveFilePath,
  clearMetadataStore,
  storageDirectory
};
