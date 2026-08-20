import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, MapPin, Award } from 'lucide-react';

const getApiBaseUrl = () => {
  const isLocal = window.location.hostname === 'localhost' || 
                  window.location.hostname === '127.0.0.1' || 
                  window.location.hostname.startsWith('192.168.') || 
                  window.location.hostname.startsWith('10.') || 
                  window.location.hostname.startsWith('172.');
  
  if (isLocal) return `http://${window.location.hostname}:5000`;
  if (window.location.hostname.includes('ngrok-free.app')) return window.location.origin;
  return 'https://flyingmanager-backend.onrender.com';
};

const getImgUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${getApiBaseUrl()}${path}`;
};

export default function Events({ navigateTo }) {
  const { token, user } = useAuth();
  const [campeonatos, setCampeonatos] = useState([]);
  
  // Creator-specific states
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [nome, setNome] = useState('');
  const [data, setData] = useState('');
  const [local, setLocal] = useState('');
  const [tipoDanca, setTipoDanca] = useState('');
  const [duracao, setDuracao] = useState(4);
  const [precoInscricao, setPrecoInscricao] = useState(0);
  const [formatoPremiacao, setFormatoPremiacao] = useState('fixo');
  const [formatoDisputa, setFormatoDisputa] = useState('1x1');
  // Use the user's plan limit or default to 4 to prevent validation errors on creation
  const [tamanhoChaveamento, setTamanhoChaveamento] = useState(user?.plano_max_chaveamento || 4);
  const [arteUrl, setArteUrl] = useState('');
  const [corLadoA, setCorLadoA] = useState('#ffb300');
  const [corLadoB, setCorLadoB] = useState('#3b82f6');

  const fetchCampeonatos = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCampeonatos(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchCampeonatos();
  }, [token]);

  useEffect(() => {
    const handleAction = (e) => {
      if (e.detail === 'new-championship') {
        setShowCreateForm(prev => !prev);
      }
    };
    window.addEventListener('fm:action', handleAction);
    return () => window.removeEventListener('fm:action', handleAction);
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    // Adicionando um alerta no inicio para sabermos se o botao ta de fato chamando a funcao
    alert("Iniciando submissão do formulário...");
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome,
          data,
          local,
          tipo_danca: tipoDanca,
          formato_disputa: formatoDisputa,
          duracao_horas: parseInt(duracao) || 4,
          preco_inscricao: parseFloat(precoInscricao) || 0,
          formato_premiacao: formatoPremiacao,
          tamanho_chaveamento: parseInt(tamanhoChaveamento) || 4,
          arte_url: arteUrl,
          cor_lado_a: corLadoA,
          cor_lado_b: corLadoB
        })
      });

      if (res.ok) {
        setShowCreateForm(false);
        setNome('');
        setData('');
        setLocal('');
        setTipoDanca('');
        setArteUrl('');
        setCorLadoA('#ffb300');
        setCorLadoB('#3b82f6');
        fetchCampeonatos();
      } else {
        let err;
        try {
          err = await res.json();
        } catch(err2) {
          alert('Erro do servidor: Falha ao interpretar JSON. Status: ' + res.status);
          return;
        }
        alert(err.error || 'Erro ao criar campeonato. Status: ' + res.status);
      }
    } catch (err) {
      console.error(err);
      alert('Erro inesperado (falha de rede ou sintaxe): ' + err.message);
    }
  };

  const handleFileUpload = async (e, setUrlCallback, type = 'championships') => {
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
        alert('Erro ao fazer upload da imagem.');
      }
    } catch (err) {
      console.error(err);
      alert('Erro de conexão ao fazer upload.');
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
      
      {showCreateForm && (
        <div className="card" style={{ marginBottom: '2.5rem', animation: 'fadeIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
            Configurar Novo Campeonato
          </h3>
          <form onSubmit={handleCreate} className="grid grid-cols-2" style={{ gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Nome do Campeonato</label>
              <input type="text" className="form-input" value={nome} onChange={(e) => setNome(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Tipo de Dança (Gênero)</label>
              <input type="text" className="form-input" value={tipoDanca} onChange={(e) => setTipoDanca(e.target.value)} placeholder="Ex: Breaking, Popping, Hip Hop" required />
            </div>
            <div className="form-group">
              <label className="form-label">Data do Evento</label>
              <input type="date" className="form-input" value={data} onChange={(e) => setData(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Local</label>
              <input type="text" className="form-input" value={local} onChange={(e) => setLocal(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Duração Estimada (Horas)</label>
              <input type="number" className="form-input" value={duracao} onChange={(e) => setDuracao(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Taxa de Inscrição (R$)</label>
              <input type="number" step="0.01" className="form-input" value={precoInscricao} onChange={(e) => setPrecoInscricao(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Formato de Premiação</label>
              <select className="form-input" value={formatoPremiacao} onChange={(e) => setFormatoPremiacao(e.target.value)} style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                <option value="fixo">Prêmio Fixo</option>
                <option value="rateio">Rateio (Percentual das inscrições)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Formato de Disputa</label>
              <select className="form-input" value={formatoDisputa} onChange={(e) => setFormatoDisputa(e.target.value)} style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                <option value="1x1">1x1 (Individual)</option>
                <option value="2x2">2x2 (Duplas)</option>
                <option value="3x3">3x3 (Trios)</option>
                <option value="4x4">4x4</option>
                <option value="5x5">5x5</option>
                <option value="6x6">6x6</option>
                <option value="7x7">7x7</option>
                <option value="8x8">8x8</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tamanho do Chaveamento (Plano de Utilização)</label>
              <select className="form-input" value={tamanhoChaveamento} onChange={(e) => setTamanhoChaveamento(e.target.value)} style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                <option value={4}>Tamanho 4 — Plano Grátis (sem eliminatória)</option>
                <option value={8}>Tamanho 8 — Plano R$ 200,00</option>
                <option value={16}>Tamanho 16+ — Plano R$ 450,00</option>
              </select>
              {user && user.role !== 'superadmin' && parseInt(tamanhoChaveamento) > (user.plano_max_chaveamento || 4) && (
                <div style={{ marginTop: '0.5rem', backgroundColor: 'rgba(255,69,58,0.15)', border: '1px solid var(--color-danger)', color: 'var(--color-danger)', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.8rem' }}>
                  ⚠️ Seu plano liberado permite no máximo chaveamento de tamanho {user.plano_max_chaveamento || 4}. Solicite a liberação de um novo plano ao Super Admin para utilizar esta opção.
                </div>
              )}
            </div>
            <div className="form-group">
              <label className="form-label">Cor Lado Esquerdo (1º Dançarino)</label>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input type="color" className="form-input" style={{height: '40px', padding: '0.2rem', width: '60px'}} value={corLadoA} onChange={(e) => setCorLadoA(e.target.value)} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Dançarino da esquerda no Telão.</span>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Cor Lado Direito (2º Dançarino)</label>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input type="color" className="form-input" style={{height: '40px', padding: '0.2rem', width: '60px'}} value={corLadoB} onChange={(e) => setCorLadoB(e.target.value)} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Dançarino da direita no Telão.</span>
              </div>
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Arte de Fundo do Telão</label>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, setArteUrl)} style={{ fontSize: '0.85rem' }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ou insira URL:</span>
                <input type="text" className="form-input" style={{ flex: 1 }} value={arteUrl} onChange={(e) => setArteUrl(e.target.value)} placeholder="Ex: https://exemplo.com/banner-background.jpg" />
              </div>
              {arteUrl && (
                <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <img src={getImgUrl(arteUrl)} alt="Preview" style={{ width: '80px', height: '45px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-medium)' }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>Imagem carregada com sucesso!</span>
                </div>
              )}
            </div>
            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', justifyContent: 'end', marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreateForm(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Confirmar Criação
              </button>
            </div>
          </form>
        </div>
      )}

      <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>SEUS EVENTOS</h3>
      {campeonatos.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Nenhum campeonato criado ainda. Clique em "Novo Campeonato" no menu lateral para começar.
        </div>
      ) : (
        <div className="grid grid-cols-3" style={{ gap: '1.5rem' }}>
          {campeonatos.map((camp) => (
            <div
              key={camp.id}
              className="card"
              style={{
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '200px'
              }}
              onClick={() => navigateTo(`championship/${camp.id}`)}
            >
              <div>
                <h4 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                  {camp.nome}
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  <Calendar size={14} /> {camp.data}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  <MapPin size={14} /> {camp.local}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <Award size={14} /> {camp.tipo_danca}
                </div>
              </div>
              <div style={{
                marginTop: '1.5rem',
                borderTop: '1px solid var(--border-light)',
                paddingTop: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)'
              }}>
                <span>Chave: {camp.tamanho_chaveamento} vagas</span>
                <span style={{
                  backgroundColor: 'var(--border-light)',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  color: 'var(--text-primary)',
                  fontWeight: '500'
                }}>
                  R$ {camp.preco_inscricao}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
