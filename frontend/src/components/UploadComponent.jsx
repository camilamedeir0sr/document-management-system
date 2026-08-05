import { useRef, useState } from 'react';
import { uploadDocument } from '../services/documentsApi.js';

export default function UploadComponent({ onUploadSuccess }) {
  const fileInputRef = useRef(null);
  const [owner, setOwner] = useState('');
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    if (!file) {
      setErrorMessage('Selecione um arquivo para enviar.');
      setStatusMessage('');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      await uploadDocument({ file, owner: owner.trim() });
      setStatusMessage('Documento enviado com sucesso.');
      setFile(null);
      setOwner('');

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      onUploadSuccess?.();
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={cardStyle}>
      <div style={cardHeaderStyle}>
        <p style={cardLabelStyle}>Envio</p>
        <h2 style={cardTitleStyle}>Adicionar documento</h2>
      </div>

      <label style={fieldStyle}>
        <span style={fieldLabelStyle}>Dono do documento</span>
        <input
          type="text"
          value={owner}
          onChange={(event) => setOwner(event.target.value)}
          placeholder="Ex.: Camila"
          style={inputStyle}
        />
      </label>

      <label style={fieldStyle}>
        <span style={fieldLabelStyle}>Arquivo</span>
        <input
          ref={fileInputRef}
          type="file"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          style={fileInputStyle}
        />
      </label>

      {statusMessage ? <p style={successStyle}>{statusMessage}</p> : null}
      {errorMessage ? <p style={errorStyle}>{errorMessage}</p> : null}

      <button type="submit" disabled={isSubmitting} style={buttonStyle(isSubmitting)}>
        {isSubmitting ? 'Enviando...' : 'Enviar arquivo'}
      </button>
    </form>
  );
}

const cardStyle = {
  padding: '24px',
  borderRadius: '24px',
  background: 'rgba(255, 255, 255, 0.82)',
  boxShadow: '0 24px 60px rgba(15, 23, 42, 0.12)',
  border: '1px solid rgba(148, 163, 184, 0.2)',
  backdropFilter: 'blur(16px)'
};

const cardHeaderStyle = {
  marginBottom: '20px'
};

const cardLabelStyle = {
  margin: '0 0 6px',
  fontSize: '0.8rem',
  fontWeight: 700,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: '#475569'
};

const cardTitleStyle = {
  margin: 0,
  fontSize: '1.4rem'
};

const fieldStyle = {
  display: 'grid',
  gap: '8px',
  marginBottom: '16px'
};

const fieldLabelStyle = {
  fontSize: '0.95rem',
  fontWeight: 600,
  color: '#0f172a'
};

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: '14px',
  border: '1px solid #cbd5e1',
  background: '#fff',
  fontSize: '0.98rem',
  color: '#0f172a'
};

const fileInputStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: '14px',
  border: '1px dashed #cbd5e1',
  background: '#f8fafc',
  fontSize: '0.95rem',
  color: '#334155'
};

const successStyle = {
  margin: '0 0 12px',
  color: '#166534',
  fontWeight: 600
};

const errorStyle = {
  margin: '0 0 12px',
  color: '#b91c1c',
  fontWeight: 600
};

function buttonStyle(isDisabled) {
  return {
    width: '100%',
    padding: '13px 16px',
    border: 'none',
    borderRadius: '14px',
    background: isDisabled ? '#94a3b8' : 'linear-gradient(135deg, #0f172a 0%, #334155 100%)',
    color: '#fff',
    fontSize: '0.98rem',
    fontWeight: 700,
    cursor: isDisabled ? 'wait' : 'pointer'
  };
}