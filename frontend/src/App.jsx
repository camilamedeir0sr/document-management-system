import { useEffect, useState } from 'react';
import UploadComponent from './components/UploadComponent.jsx';
import DocumentList from './components/DocumentList.jsx';
import { listDocuments } from './services/documentsApi.js';

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  async function loadDocuments() {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await listDocuments();
      setDocuments(response);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  return (
    <main style={pageStyle}>
      <section style={heroStyle}>
        <div>
          <p style={eyebrowStyle}>Document Management System</p>
          <h1 style={titleStyle}>Upload, organize e baixe documentos em um só lugar.</h1>
          <p style={descriptionStyle}>
            Faça upload de arquivos locais, veja os metadados em tempo real e baixe
            qualquer item direto da interface.
          </p>
        </div>

        <UploadComponent onUploadSuccess={loadDocuments} />
      </section>

      <section style={panelStyle}>
        <DocumentList
          documents={documents}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onRetry={loadDocuments}
        />
      </section>
    </main>
  );
}

const pageStyle = {
  minHeight: '100vh',
  padding: '32px',
  fontFamily: 'Inter, system-ui, sans-serif',
  background:
    'radial-gradient(circle at top left, rgba(241, 245, 249, 0.92), transparent 34%), linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)',
  color: '#0f172a'
};

const heroStyle = {
  maxWidth: '1120px',
  margin: '0 auto 24px',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.3fr) minmax(320px, 0.9fr)',
  gap: '24px',
  alignItems: 'start'
};

const panelStyle = {
  maxWidth: '1120px',
  margin: '0 auto'
};

const eyebrowStyle = {
  margin: '0 0 12px',
  fontSize: '0.85rem',
  letterSpacing: '0.16em',
  textTransform: 'uppercase',
  color: '#475569',
  fontWeight: 700
};

const titleStyle = {
  margin: 0,
  fontSize: 'clamp(2.4rem, 5vw, 4.5rem)',
  lineHeight: 1,
  letterSpacing: '-0.05em',
  maxWidth: '10ch'
};

const descriptionStyle = {
  margin: '18px 0 0',
  maxWidth: '58ch',
  fontSize: '1.05rem',
  lineHeight: 1.6,
  color: '#334155'
};
