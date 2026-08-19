import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Layers } from 'lucide-react';
import { useModal } from '../context/ModalContext';

const getApiBaseUrl = () => {
  if (window.location.hostname === 'localhost') return 'http://localhost:5000';
  if (window.location.hostname.includes('ngrok-free.app')) return window.location.origin;
  return 'https://flyingmanager-backend.onrender.com';
};

const getImgUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${getApiBaseUrl()}${path}`;
};

export default function Leagues({ navigateTo }) {
  const { token, user } = useAuth();
  const { showAlert } = useModal();
  const [ligas, setLigas] = useState([]);
  
  // Creator-specific states for League
  const [showCreateLeague, setShowCreateLeague] = useState(false);
  const [ligaNome, setLigaNome] = useState('');
  const [ligaDescricao, setLigaDescricao] = useState('');
  const [ligaDataInicio, setLigaDataInicio] = useState('');
  const [ligaDataFim, setLigaDataFim] = useState('');
  const [ligaArteUrl, setLigaArteUrl] = useState('');

  const fetchLigas = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/leagues`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLigas(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchLigas();
  }, [token]);

  useEffect(() => {
    const handleAction = (e) => {
      if (e.detail === 'new-league') {
        setShowCreateLeague(prev => !prev);
      }
    };
    window.addEventListener('fm:action', handleAction);
    return () => window.removeEventListener('fm:action', handleAction);
  }, []);

  const handleCreateLeague = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/leagues`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome: ligaNome,
          descricao: ligaDescricao,
          data_inicio: ligaDataInicio || null,
          data_fim: ligaDataFim || null,
          arte_url: ligaArteUrl || null
        })
      });
      if (res.ok) {
        setShowCreateLeague(false);
        setLigaNome('');
        setLigaDescricao('');
        setLigaDataInicio('');
        setLigaDataFim('');
        setLigaArteUrl('');
        fetchLigas();
        showAlert('SUCESSO', 'Liga criada com sucesso!');
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao criar liga.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    }
  };

  const handleFileUpload = async (e, setUrlCallback, type = 'leagues') => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/upload?type=${type}`, {
        method: 'POST',
        headers: {
          'x-upload-type': type
        },
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setUrlCallback(data.imageUrl);
      } else {
        showAlert('ERRO', 'Erro ao fazer upload da imagem.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao fazer upload.');
    }
  };

  // Se não for creator ou superadmin
  if (user?.role !== 'creator' && user?.role !== 'superadmin') {
    return (
      <div style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Você não tem permissão para acessar esta área.
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
      
      {showCreateLeague && (
        <div className="card" style={{ marginBottom: '2.5rem', animation: 'fadeIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
            Criar Nova Liga
          </h3>
          <form onSubmit={handleCreateLeague} className="grid grid-cols-2" style={{ gap: '1.5rem' }}>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Nome da Liga</label>
              <input
                type="text"
                className="form-input"
                value={ligaNome}
                onChange={(e) => setLigaNome(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Data Início (Opcional)</label>
              <input
                type="date"
                className="form-input"
                value={ligaDataInicio}
                onChange={(e) => setLigaDataInicio(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Data Fim (Opcional)</label>
              <input
                type="date"
                className="form-input"
                value={ligaDataFim}
                onChange={(e) => setLigaDataFim(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Imagem/Arte da Liga</label>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, setLigaArteUrl)}
                  style={{ fontSize: '0.85rem' }}
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ou URL:</span>
                <input
                  type="text"
                  className="form-input"
                  style={{ flex: 1 }}
                  value={ligaArteUrl}
                  onChange={(e) => setLigaArteUrl(e.target.value)}
                  placeholder="URL da imagem"
                />
              </div>
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Descrição</label>
              <textarea
                className="form-input"
                value={ligaDescricao}
                onChange={(e) => setLigaDescricao(e.target.value)}
                rows={2}
                placeholder="Descreva a liga, regras de pontuação, etc."
              />
            </div>
            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', justifyContent: 'end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreateLeague(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Criar Liga
              </button>
            </div>
          </form>
        </div>
      )}

      <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>SUAS LIGAS</h3>
      {ligas.filter(l => l.criador_id === user?.id).length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
          Nenhuma liga criada. Clique em "Nova Liga" no menu para criar uma que agrupe seus campeonatos.
        </div>
      ) : (
        <div className="grid grid-cols-3" style={{ gap: '1.5rem' }}>
          {ligas.filter(l => l.criador_id === user?.id).map((liga) => (
            <div
              key={liga.id}
              className="card"
              style={{
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                minHeight: '160px'
              }}
              onClick={() => navigateTo(`league/${liga.id}`)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Layers size={20} style={{ color: 'var(--color-primary)' }} />
                <h4 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: '600' }}>
                  {liga.nome}
                </h4>
              </div>
              {liga.descricao && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  {liga.descricao.length > 80 ? liga.descricao.slice(0, 80) + '...' : liga.descricao}
                </p>
              )}
              <div style={{
                marginTop: 'auto',
                borderTop: '1px solid var(--border-light)',
                paddingTop: '0.75rem',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)'
              }}>
                <span>{liga.campeonatosVinculados?.length || 0} campeonatos</span>
                <span style={{
                  backgroundColor: liga.status === 'ativa' ? '#1a3a1a' : '#2a2a2a',
                  color: liga.status === 'ativa' ? 'var(--color-success)' : '#8e8e93',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                  textTransform: 'uppercase'
                }}>
                  {liga.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
