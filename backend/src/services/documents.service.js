const fs = require('node:fs/promises');
const documentsRepository = require('../repositories/documents.repository');

class AppError extends Error {
  constructor(message, code, status) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
  }
}

function createDocument(file, owner) {
  if (!file) {
    throw new AppError('Nenhum arquivo foi enviado.', 'FILE_REQUIRED', 400);
  }

  return documentsRepository.saveMetadata({ file, owner });
}

function getDocuments(owner) {
  return documentsRepository.listMetadata(owner);
}

async function getDocumentDownloadById(id) {
  const metadata = documentsRepository.findMetadataById(id);

  if (!metadata) {
    throw new AppError('Documento não encontrado.', 'DOCUMENT_NOT_FOUND', 404);
  }

  const filePath = documentsRepository.resolveFilePath(metadata.filename);

  try {
    await fs.access(filePath);
  } catch {
    throw new AppError('Arquivo não está disponível para download.', 'FILE_NOT_FOUND', 404);
  }

  return {
    filePath,
    downloadName: metadata.originalName
  };
}

module.exports = {
  AppError,
  createDocument,
  getDocuments,
  getDocumentDownloadById
};
