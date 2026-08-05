const express = require('express');
const documentsController = require('../controllers/documents.controller');
const { uploadDocumentMiddleware } = require('../middlewares/upload.middleware');

const router = express.Router();

router.post('/upload', uploadDocumentMiddleware, documentsController.uploadDocument);
router.get('/documents', documentsController.listDocuments);
router.get('/documents/:id/download', documentsController.downloadDocument);

module.exports = router;
