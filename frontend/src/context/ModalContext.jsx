import React, { createContext, useContext, useState } from 'react';

const ModalContext = createContext(null);

export function ModalProvider({ children }) {
  const [alertState, setAlertState] = useState({
    isOpen: false,
    title: '',
    message: '',
    resolve: null
  });

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    resolve: null
  });

  const showAlert = (title, message) => {
    // If only one argument is provided, treat it as message with a default title
    const actualTitle = message === undefined ? 'AVISO' : title;
    const actualMessage = message === undefined ? title : message;

    return new Promise((resolve) => {
      setAlertState({
        isOpen: true,
        title: actualTitle,
        message: actualMessage,
        resolve
      });
    });
  };

  const showConfirm = (title, message) => {
    const actualTitle = message === undefined ? 'CONFIRMAÇÃO' : title;
    const actualMessage = message === undefined ? title : message;

    return new Promise((resolve) => {
      setConfirmState({
        isOpen: true,
        title: actualTitle,
        message: actualMessage,
        resolve
      });
    });
  };

  const handleAlertClose = () => {
    if (alertState.resolve) alertState.resolve(true);
    setAlertState({ isOpen: false, title: '', message: '', resolve: null });
  };

  const handleConfirmAction = (choice) => {
    if (confirmState.resolve) confirmState.resolve(choice);
    setConfirmState({ isOpen: false, title: '', message: '', resolve: null });
  };

  return (
    <ModalContext.Provider value={{ showAlert, showConfirm }}>
      {children}

      {/* Global Alert Modal Overlay */}
      {alertState.isOpen && (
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
            maxWidth: '420px',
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
              {alertState.title}
            </h3>
            
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: '0.9rem',
              marginBottom: '1.75rem',
              lineHeight: '1.6',
              whiteSpace: 'pre-line'
            }}>
              {alertState.message}
            </p>

            <div style={{ display: 'flex', justifyContent: 'end' }}>
              <button
                onClick={handleAlertClose}
                className="btn btn-primary"
                style={{ padding: '0.5rem 1.5rem', fontSize: '0.85rem', height: 'auto' }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Confirm Modal Overlay */}
      {confirmState.isOpen && (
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
            maxWidth: '420px',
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
              {confirmState.title}
            </h3>
            
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: '0.9rem',
              marginBottom: '1.75rem',
              lineHeight: '1.6',
              whiteSpace: 'pre-line'
            }}>
              {confirmState.message}
            </p>

            <div style={{ display: 'flex', justifyContent: 'end', gap: '0.75rem' }}>
              <button
                onClick={() => handleConfirmAction(false)}
                className="btn btn-secondary"
                style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem', height: 'auto' }}
              >
                Cancelar
              </button>
              
              <button
                onClick={() => handleConfirmAction(true)}
                className="btn btn-primary"
                style={{ padding: '0.5rem 1.5rem', fontSize: '0.85rem', height: 'auto' }}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Embedded modal animation helper style */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes modalFadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}} />
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal deve ser usado dentro de um ModalProvider');
  }
  return context;
}
