const express = require('express');
const documentsController = require('../controllers/documents.controller');
const documentsRepository = require('../repositories/documents.repository');

const router = express.Router();

router.post('/upload', documentsRepository.uploadMiddleware, documentsController.uploadDocument);
router.get('/documents', documentsController.listDocuments);
router.get('/documents/:id/download', documentsController.downloadDocument);

module.exports = router;
