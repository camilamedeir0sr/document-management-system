const documentsService = require('../services/documents.service');

function sendError(res, error) {
  const status = error.status || 500;
  const code = error.code || 'INTERNAL_ERROR';
  const message = status === 500 ? 'Erro interno do servidor.' : error.message;

  return res.status(status).json({
    error: message,
    code
  });
}

function uploadDocument(req, res) {
  try {
    const owner = req.body?.owner;
    const document = documentsService.createDocument(req.file, owner);

    return res.status(201).json(document);
  } catch (error) {
    return sendError(res, error);
  }
}

function listDocuments(req, res) {
  try {
    const documents = documentsService.getDocuments();
    return res.json(documents);
  } catch (error) {
    return sendError(res, error);
  }
}

async function downloadDocument(req, res) {
  try {
    const { filePath, downloadName } = await documentsService.getDocumentDownloadById(req.params.id);

    return res.download(filePath, downloadName, (error) => {
      if (error && !res.headersSent) {
        sendError(res, error);
      }
    });
  } catch (error) {
    return sendError(res, error);
  }
}

module.exports = {
  uploadDocument,
  listDocuments,
  downloadDocument
};
