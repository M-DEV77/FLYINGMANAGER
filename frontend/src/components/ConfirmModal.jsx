import React from 'react';

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Sim', cancelLabel = 'Não' }) {
  if (!isOpen) return null;

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      backdropFilter: 'blur(3px)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 9999,
      padding: '1.5rem'
    }}>
      <div style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-medium)',
        borderRadius: '8px',
        padding: '2rem',
        maxWidth: '440px',
        width: '100%',
        boxShadow: 'var(--shadow-lg)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-sans)',
        animation: 'modalFadeIn 0.2s ease-out'
      }}>
        <h3 style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '1.15rem',
          color: 'var(--text-primary)',
          marginBottom: '1rem',
          letterSpacing: '0.02em',
          textTransform: 'uppercase'
        }}>
          {title}
        </h3>

        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
          marginBottom: '1.75rem',
          lineHeight: '1.6',
          whiteSpace: 'pre-line'
        }}>
          {message}
        </p>

        <div style={{ display: 'flex', justifyContent: 'end', gap: '0.75rem' }}>
          <button
            onClick={onClose}
            className="btn btn-secondary"
            style={{
              padding: '0.5rem 1.25rem',
              fontSize: '0.85rem',
              height: 'auto'
            }}
          >
            {cancelLabel}
          </button>

          <button
            onClick={handleConfirm}
            className="btn btn-primary"
            style={{
              padding: '0.5rem 1.5rem',
              fontSize: '0.85rem',
              height: 'auto'
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>

      {/* Embedded modal animation helper style */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes modalFadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}} />
    </div>
  );
}
