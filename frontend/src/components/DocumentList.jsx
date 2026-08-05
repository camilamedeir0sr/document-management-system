import DownloadButton from './DownloadButton.jsx';

export default function DocumentList({ documents, isLoading, errorMessage, onRetry }) {
  return (
    <section style={cardStyle}>
      <div style={headerStyle}>
        <div>
          <p style={labelStyle}>Catálogo</p>
          <h2 style={titleStyle}>Documentos enviados</h2>
        </div>

        <button type="button" onClick={onRetry} style={secondaryButtonStyle}>
          Atualizar
        </button>
      </div>

      {isLoading ? <p style={messageStyle}>Carregando documentos...</p> : null}
      {!isLoading && errorMessage ? <p style={errorStyle}>{errorMessage}</p> : null}
      {!isLoading && !errorMessage && documents.length === 0 ? (
        <p style={messageStyle}>Nenhum documento cadastrado ainda.</p>
      ) : null}

      {!isLoading && !errorMessage && documents.length > 0 ? (
        <ul style={listStyle}>
          {documents.map((document) => (
            <li key={document.id} style={itemStyle}>
              <div style={itemMetaStyle}>
                <h3 style={itemTitleStyle}>{document.originalName}</h3>
                <p style={itemDetailsStyle}>
                  {formatFileSize(document.size)} · {formatDate(document.uploadedAt)} · {document.owner}
                </p>
              </div>

              <DownloadButton documentId={document.id} fileName={document.originalName} />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

const cardStyle = {
  padding: '24px',
  borderRadius: '24px',
  background: 'rgba(255, 255, 255, 0.82)',
  boxShadow: '0 24px 60px rgba(15, 23, 42, 0.1)',
  border: '1px solid rgba(148, 163, 184, 0.2)',
  backdropFilter: 'blur(16px)'
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: '16px',
  alignItems: 'center',
  marginBottom: '20px'
};

const labelStyle = {
  margin: '0 0 6px',
  fontSize: '0.8rem',
  fontWeight: 700,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: '#475569'
};

const titleStyle = {
  margin: 0,
  fontSize: '1.4rem'
};

const secondaryButtonStyle = {
  padding: '10px 14px',
  borderRadius: '12px',
  border: '1px solid #cbd5e1',
  background: '#fff',
  color: '#0f172a',
  fontWeight: 600,
  cursor: 'pointer'
};

const listStyle = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'grid',
  gap: '12px'
};

const itemStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: '16px',
  alignItems: 'center',
  padding: '16px',
  borderRadius: '18px',
  background: '#f8fafc',
  border: '1px solid #e2e8f0'
};

const itemMetaStyle = {
  minWidth: 0
};

const itemTitleStyle = {
  margin: '0 0 6px',
  fontSize: '1rem',
  wordBreak: 'break-word'
};

const itemDetailsStyle = {
  margin: 0,
  color: '#475569',
  fontSize: '0.92rem'
};

const messageStyle = {
  margin: 0,
  color: '#475569'
};

const errorStyle = {
  margin: 0,
  color: '#b91c1c',
  fontWeight: 600
};

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) {
    return 'Tamanho desconhecido';
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}

function formatDate(isoDate) {
  if (!isoDate) {
    return 'Data indisponível';
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(isoDate));
}