const { before, after, beforeEach, test } = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { rm } = require('node:fs/promises');
const app = require('../src/app');
const documentsRepository = require('../src/repositories/documents.repository');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await onceListening(server);
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }
});

beforeEach(() => {
  documentsRepository.clearMetadataStore();
});

// Teste de fumaça do seed: garante que o app Express foi exportado.
// Novos testes serão adicionados durante os Steps 2, 6 e 7 com auxílio do Copilot.
test('o app backend é exportado', () => {
  assert.ok(app, 'o app deve estar definido');
  assert.strictEqual(typeof app, 'function', 'o app Express deve ser uma função');
});

test('upload sem arquivo retorna 400 com payload padronizado', async () => {
  const response = await fetch(`${baseUrl}/upload`, {
    method: 'POST',
    body: new FormData()
  });

  assert.strictEqual(response.status, 400);
  const payload = await response.json();
  assert.strictEqual(payload.code, 'FILE_REQUIRED');
});

test('upload, listagem com filtro por owner e download preservam funcionalidades', async () => {
  const firstUpload = await uploadFile('../evil.txt', 'alpha', 'conteudo alpha');
  const secondUpload = await uploadFile('report.pdf', 'beta', 'conteudo beta');

  assert.strictEqual(firstUpload.status, 201);
  assert.strictEqual(secondUpload.status, 201);

  const firstDocument = await firstUpload.json();
  const secondDocument = await secondUpload.json();

  assert.strictEqual(path.basename(firstDocument.filename), firstDocument.filename);
  assert.ok(firstDocument.storagePath.startsWith(documentsRepository.storageDirectory));
  assert.ok(!firstDocument.filename.includes('..'));

  const allResponse = await fetch(`${baseUrl}/documents`);
  assert.strictEqual(allResponse.status, 200);
  const allDocuments = await allResponse.json();
  assert.strictEqual(allDocuments.length, 2);

  const filteredResponse = await fetch(`${baseUrl}/documents?owner=alpha`);
  assert.strictEqual(filteredResponse.status, 200);
  const filteredDocuments = await filteredResponse.json();
  assert.strictEqual(filteredDocuments.length, 1);
  assert.strictEqual(filteredDocuments[0].owner, 'alpha');

  const downloadResponse = await fetch(`${baseUrl}/documents/${secondDocument.id}/download`);
  assert.strictEqual(downloadResponse.status, 200);
  const downloadBuffer = Buffer.from(await downloadResponse.arrayBuffer());
  assert.strictEqual(downloadBuffer.toString(), 'conteudo beta');

  await cleanupFile(firstDocument.storagePath);
  await cleanupFile(secondDocument.storagePath);
});

test('download com id inexistente retorna 404', async () => {
  const response = await fetch(`${baseUrl}/documents/inexistente/download`);
  assert.strictEqual(response.status, 404);

  const payload = await response.json();
  assert.strictEqual(payload.code, 'DOCUMENT_NOT_FOUND');
});

function onceListening(httpServer) {
  return new Promise((resolve, reject) => {
    httpServer.once('error', reject);
    httpServer.once('listening', resolve);
  });
}

async function uploadFile(fileName, owner, content) {
  const formData = new FormData();
  const file = new File([content], fileName, { type: 'application/octet-stream' });

  formData.append('file', file);
  formData.append('owner', owner);

  return fetch(`${baseUrl}/upload`, {
    method: 'POST',
    body: formData
  });
}

async function cleanupFile(filePath) {
  if (!filePath) {
    return;
  }

  await rm(filePath, { force: true });
}
