import { useState } from 'react';
import { downloadDocument } from '../services/documentsApi.js';

export default function DownloadButton({ documentId, fileName }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleDownload() {
    setIsDownloading(true);
    setErrorMessage('');

    try {
      const { blob, downloadName } = await downloadDocument(documentId);
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');

      anchor.href = objectUrl;
      anchor.download = downloadName || fileName || 'documento';
      anchor.click();

      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      setErrorMessage(error.message || 'Falha ao baixar o documento.');
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div style={wrapperStyle}>
      <button type="button" onClick={handleDownload} disabled={isDownloading} style={buttonStyle(isDownloading)}>
        {isDownloading ? 'Baixando...' : 'Baixar'}
      </button>
      {errorMessage ? <p style={errorStyle}>{errorMessage}</p> : null}
    </div>
  );
}

const wrapperStyle = {
  display: 'grid',
  gap: '6px',
  justifyItems: 'end'
};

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

const errorStyle = {
  margin: 0,
  fontSize: '0.8rem',
  color: '#b91c1c',
  fontWeight: 600,
  textAlign: 'right'
};