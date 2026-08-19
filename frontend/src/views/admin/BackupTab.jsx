import React from 'react';
import { Download, Upload } from 'lucide-react';

export default function BackupTab({
  handleDownloadBackup,
  handleRestoreBackup,
  restoreFile, setRestoreFile,
  restoreLoading
}) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
      {/* Download Card */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '2rem' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(52,211,153,0.15)', border: '1px solid rgba(52,211,153,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
          <Download size={24} color="var(--color-success)" />
        </div>
        <h3 style={{ color: '#e2e8f0', fontSize: '1.2rem', marginBottom: '0.5rem', fontFamily: 'var(--font-mono)' }}>Exportar Backup Excel</h3>
        <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
          Gera um arquivo <strong>.xlsx</strong> contendo todas as 15 tabelas do banco de dados (Usuários, Campeonatos, Batalhas, Votos, Ligas, Sponsors, Logs, etc.) separadas em abas individuais.
        </p>
        <button
          onClick={handleDownloadBackup}
          style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', border: 'none', borderRadius: '10px', padding: '0.75rem 1.5rem', fontWeight: '700', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', justifyContent: 'center' }}
        >
          <Download size={18} /> Baixar Backup (.xlsx)
        </button>
      </div>

      {/* Restore Card */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '16px', padding: '2rem' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
          <Upload size={24} color="var(--color-danger-light)" />
        </div>
        <h3 style={{ color: 'var(--color-danger-light)', fontSize: '1.2rem', marginBottom: '0.5rem', fontFamily: 'var(--font-mono)' }}>Restaurar do Excel</h3>
        <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: '1.6', marginBottom: '1.25rem' }}>
          Selecione um arquivo de backup <strong>.xlsx</strong> anteriormente exportado para reimportar todos os dados no banco de dados.
        </p>
        <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '8px', padding: '0.75rem', marginBottom: '1.25rem', fontSize: '0.78rem', color: 'var(--color-danger-light)' }}>
          ⚠️ <strong>Atenção:</strong> Esta ação irá sobrescrever dados das tabelas existentes. A tabela de usuários é preservada por segurança.
        </div>
        <form onSubmit={handleRestoreBackup} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input
            type="file" accept=".xlsx, .xls"
            onChange={e => setRestoreFile(e.target.files[0])}
            style={{ fontSize: '0.85rem', color: '#ccc' }}
          />
          <button
            type="submit" disabled={restoreLoading || !restoreFile}
            style={{ background: restoreFile ? 'linear-gradient(135deg, var(--color-danger), var(--color-danger-dark))' : '#334155', color: '#fff', border: 'none', borderRadius: '10px', padding: '0.75rem 1.5rem', fontWeight: '700', fontSize: '0.9rem', cursor: restoreFile ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}
          >
            <Upload size={18} /> {restoreLoading ? 'Restaurando...' : 'Restaurar Dados'}
          </button>
        </form>
      </div>
    </div>
  );
}
