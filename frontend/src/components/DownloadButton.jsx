import { useState } from 'react';
import { downloadDocument } from '../services/documentsApi.js';

export default function DownloadButton({ documentId, fileName }) {
  const [isDownloading, setIsDownloading] = useState(false);

  async function handleDownload() {
    setIsDownloading(true);

    try {
      const { blob, downloadName } = await downloadDocument(documentId);
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');

      anchor.href = objectUrl;
      anchor.download = downloadName || fileName || 'documento';
      anchor.click();

      URL.revokeObjectURL(objectUrl);
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <button type="button" onClick={handleDownload} disabled={isDownloading} style={buttonStyle(isDownloading)}>
      {isDownloading ? 'Baixando...' : 'Baixar'}
    </button>
  );
}

const buttonStyle = (isDisabled) => ({
  flexShrink: 0,
  padding: '10px 14px',
  borderRadius: '12px',
  border: '1px solid #0f172a',
  background: isDisabled ? '#94a3b8' : '#0f172a',
  color: '#fff',
  fontWeight: 700,
  cursor: isDisabled ? 'wait' : 'pointer'
});