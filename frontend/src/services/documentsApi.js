const API_PREFIX = '/api';

export async function listDocuments() {
  return fetchJson(`${API_PREFIX}/documents`);
}

export async function uploadDocument({ file, owner }) {
  const formData = new FormData();
  formData.append('file', file);

  if (owner) {
    formData.append('owner', owner);
  }

  const response = await fetch(`${API_PREFIX}/upload`, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    throw await buildApiError(response);
  }

  return response.json();
}

export async function downloadDocument(id) {
  const response = await fetch(`${API_PREFIX}/documents/${id}/download`);

  if (!response.ok) {
    throw await buildApiError(response);
  }

  return {
    blob: await response.blob(),
    downloadName: getDownloadName(response.headers.get('content-disposition'))
  };
}

async function fetchJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw await buildApiError(response);
  }

  return response.json();
}

async function buildApiError(response) {
  try {
    const payload = await response.json();
    return new Error(payload.error || 'Falha na comunicação com a API.');
  } catch {
    return new Error('Falha na comunicação com a API.');
  }
}

function getDownloadName(contentDisposition) {
  if (!contentDisposition) {
    return '';
  }

  const match = contentDisposition.match(/filename="?([^";]+)"?/i);
  return match?.[1] ?? '';
}