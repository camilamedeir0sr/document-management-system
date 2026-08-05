const documentsService = require('../services/documents.service');

function uploadDocument(req, res, next) {
  try {
    const owner = req.body?.owner;
    const document = documentsService.createDocument(req.file, owner);

    return res.status(201).json(document);
  } catch (error) {
    return next(error);
  }
}

function listDocuments(req, res, next) {
  try {
    const documents = documentsService.getDocuments(req.query?.owner);
    return res.json(documents);
  } catch (error) {
    return next(error);
  }
}

async function downloadDocument(req, res, next) {
  try {
    const { filePath, downloadName } = await documentsService.getDocumentDownloadById(req.params.id);

    return res.download(filePath, downloadName, (error) => {
      if (error && !res.headersSent) {
        next(error);
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  uploadDocument,
  listDocuments,
  downloadDocument
};
