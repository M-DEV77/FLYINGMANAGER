import React from 'react';
import { getImgUrl } from '../utils/imageUrl';
import { getApiUrl } from '../utils/apiConfig';

/**
 * Componente de upload de foto reutilizável
 * Pode ser usado em qualquer formulário que precise de foto/avatar
 */
export default function PhotoUpload({ 
  photoUrl, 
  setPhotoUrl, 
  previewSize = 40,
  label = 'Foto / Avatar',
  type = 'general'
}) {
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    formData.append('type', type);

    try {
      const res = await fetch(getApiUrl(`/api/upload?type=${type}`), {
        method: 'POST',
        headers: {
          'x-upload-type': type
        },
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setPhotoUrl(data.relativeUrl || data.imageUrl);
      }
    } catch (err) {
      console.error('Erro ao fazer upload da imagem:', err);
    }
  };

  return (
    <div className="form-group" style={{ gridColumn: 'span 2' }}>
      <label className="form-label">{label}</label>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          style={{ fontSize: '0.85rem' }}
        />
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ou insira URL:</span>
        <input
          type="text"
          className="form-input"
          style={{ flex: 1 }}
          value={photoUrl}
          onChange={(e) => setPhotoUrl(e.target.value)}
          placeholder="https://exemplo.com/imagem.jpg"
        />
      </div>
      {photoUrl && (
        <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <img 
            src={getImgUrl(photoUrl)} 
            alt="Preview" 
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://ui-avatars.com/api/?name=User&background=181818&color=ffb300';
            }}
            style={{ 
              width: `${previewSize}px`, 
              height: `${previewSize}px`, 
              borderRadius: '50%', 
              objectFit: 'cover', 
              border: '1px solid var(--border-medium)' 
            }} 
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>Imagem carregada com sucesso!</span>
        </div>
      )}
    </div>
  );
}
