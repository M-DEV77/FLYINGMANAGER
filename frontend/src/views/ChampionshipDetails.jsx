import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { ArrowLeft, UserPlus, DollarSign, Tv, Play, Award, ShieldAlert, Heart, Copy, Check, Star, StarOff, Image, User, Edit, Trash2, List, Settings } from 'lucide-react';
import { useModal } from '../context/ModalContext';

export default function ChampionshipDetails({ championshipId, navigateTo }) {
  const { token, user } = useAuth();
  const socket = useSocket();
  const { showAlert, showConfirm } = useModal();
  const [camp, setCamp] = useState(null);
  const [loading, setLoading] = useState(true);

  // Forms
  const [showAddParticipant, setShowAddParticipant] = useState(false);
  const [showAddSponsor, setShowAddSponsor] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);

  // Edit Championship form fields state
  const [editNome, setEditNome] = useState('');
  const [editTipoDanca, setEditTipoDanca] = useState('');
  const [editData, setEditData] = useState('');
  const [editLocal, setEditLocal] = useState('');
  const [editDuracao, setEditDuracao] = useState(4);
  const [editPrecoInscricao, setEditPrecoInscricao] = useState(0);
  const [editFormatoPremiacao, setEditFormatoPremiacao] = useState('fixo');
  const [editTamanhoChaveamento, setEditTamanhoChaveamento] = useState(8);
  const [editTaxaRateio, setEditTaxaRateio] = useState(0);
  const [editArteUrl, setEditArteUrl] = useState('');
  const [editFormatoDisputa, setEditFormatoDisputa] = useState('1x1');
  const [editCorLadoA, setEditCorLadoA] = useState('#ff9500');
  const [editCorLadoB, setEditCorLadoB] = useState('#007aff');

  // Participant Form state
  const [partEmail, setPartEmail] = useState('');
  const [partRole, setPartRole] = useState('dancarino');
  const [partSubRole, setPartSubRole] = useState('');
  const [partCache, setPartCache] = useState(0);
  const [partStatusPagamento, setPartStatusPagamento] = useState('Pendente');
  const [partNomeArtistico, setPartNomeArtistico] = useState('');
  const [partFotoUrl, setPartFotoUrl] = useState('');

  // Sponsor Form state
  const [sponNome, setSponNome] = useState('');
  const [sponLogo, setSponLogo] = useState('');
  const [sponLink, setSponLink] = useState('');
  const [sponTipo, setSponTipo] = useState('Financeiro');
  const [sponValor, setSponValor] = useState(0);
  const [sponDesc, setSponDesc] = useState('');

  // Copy status
  const [copiedId, setCopiedId] = useState(null);
  const [showManagerMenu, setShowManagerMenu] = useState(false);

  // Participant editing states
  const [showEditParticipantModal, setShowEditParticipantModal] = useState(false);
  const [editPartId, setEditPartId] = useState(null);
  const [editPartRole, setEditPartRole] = useState('dancer');
  const [editPartSubRole, setEditPartSubRole] = useState('');
  const [editPartCache, setEditPartCache] = useState(0);
  const [editPartStatusPagamento, setEditPartStatusPagamento] = useState('Pendente');
  const [editPartIsBypass, setEditPartIsBypass] = useState(false);

  // Participant profile editing states
  const [editPartNome, setEditPartNome] = useState('');
  const [editPartApelido, setEditPartApelido] = useState('');
  const [editPartNomeArtistico, setEditPartNomeArtistico] = useState('');
  const [editPartCrewGrupo, setEditPartCrewGrupo] = useState('');
  const [editPartIdade, setEditPartIdade] = useState('');
  const [editPartResumoArtistico, setEditPartResumoArtistico] = useState('');
  const [editPartAltura, setEditPartAltura] = useState('');
  const [editPartPeso, setEditPartPeso] = useState('');
  const [editPartNacionalidade, setEditPartNacionalidade] = useState('');
  const [editPartFotoUrl, setEditPartFotoUrl] = useState('');
  const [editPartTelefone, setEditPartTelefone] = useState('');
  const [editPartEndereco, setEditPartEndereco] = useState('');

  // Participant manual registration states
  const [showManualRegistrationModal, setShowManualRegistrationModal] = useState(false);
  const [manPartId, setManPartId] = useState(null);
  const [manNome, setManNome] = useState('');
  const [manSenha, setManSenha] = useState('123456');
  const [manTelefone, setManTelefone] = useState('');
  const [manEndereco, setManEndereco] = useState('');
  const [manApelido, setManApelido] = useState('');
  const [manNomeArtistico, setManNomeArtistico] = useState('');
  const [manCrewGrupo, setManCrewGrupo] = useState('');
  const [manIdade, setManIdade] = useState('');
  const [manResumoArtistico, setManResumoArtistico] = useState('');
  const [manAltura, setManAltura] = useState('');
  const [manPeso, setManPeso] = useState('');
  const [manNacionalidade, setManNacionalidade] = useState('');
  const [manFotoUrl, setManFotoUrl] = useState('');
  const [manLoading, setManLoading] = useState(false);

  const fetchDetails = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/championships/${championshipId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCamp(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [championshipId, token]);

  useEffect(() => {
    if (!socket || !championshipId) return;

    socket.emit('join_championship', championshipId);

    socket.on('participant_updated', () => {
      fetchDetails();
    });

    return () => {
      socket.off('participant_updated');
    };
  }, [socket, championshipId]);

  const toggleBypass = async (participantId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/participants/${participantId}/toggle-bypass`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchDetails();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddParticipant = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5000/api/championships/${championshipId}/participants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          email: partEmail,
          role: partRole,
          sub_role: partSubRole,
          cache_valor: parseFloat(partCache),
          status_pagamento: partStatusPagamento,
          nome_artistico: partNomeArtistico,
          foto_url: partFotoUrl
        })
      });

      if (res.ok) {
        setPartEmail('');
        setPartNomeArtistico('');
        setPartSubRole('');
        setPartCache(0);
        setPartFotoUrl('');
        setShowAddParticipant(false);
        fetchDetails();
      } else {
        const errData = await res.json();
        showAlert('ERRO', errData.error || 'Erro ao adicionar participante');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSponsor = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5000/api/championships/${championshipId}/sponsors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome_social: sponNome,
          logo_url: sponLogo,
          link_social: sponLink,
          tipo_apoio: sponTipo,
          valor_apoio: parseFloat(sponValor),
          descricao_ajuda: sponDesc
        })
      });

      if (res.ok) {
        setSponNome('');
        setSponLogo('');
        setSponLink('');
        setSponValor(0);
        setSponDesc('');
        setShowAddSponsor(false);
        fetchDetails();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyQRLink = (participantLinkId) => {
    // Always use the real LAN IP so phones on the same network can open the link
    const origin = (camp?.localIp && camp.localIp !== 'localhost')
      ? `http://${camp.localIp}:5173`
      : window.location.origin;
    const registrationLink = `${origin}${window.location.pathname}#complete-registration/${participantLinkId}`;
    navigator.clipboard.writeText(registrationLink);
    setCopiedId(participantLinkId);
    setTimeout(() => setCopiedId(null), 2000);
  };



  const handleOpenEditParticipant = (p) => {
    setEditPartId(p.id);
    setEditPartRole(p.role);
    setEditPartSubRole(p.sub_role || '');
    setEditPartCache(p.cache_valor || 0);
    setEditPartStatusPagamento(p.status_pagamento || 'Pendente');
    setEditPartIsBypass(p.is_bypass || false);
    
    // Load profile fields
    setEditPartNome(p.detalhesUsuario?.nome || '');
    setEditPartApelido(p.apelido || '');
    setEditPartNomeArtistico(p.nome_artistico || p.detalhesUsuario?.nome || '');
    setEditPartCrewGrupo(p.crew_grupo || '');
    setEditPartIdade(p.idade || '');
    setEditPartResumoArtistico(p.resumo_artistico || '');
    setEditPartAltura(p.altura || '');
    setEditPartPeso(p.peso || '');
    setEditPartNacionalidade(p.nacionalidade || '');
    setEditPartFotoUrl(p.detalhesUsuario?.foto_url || '');
    setEditPartTelefone(p.detalhesUsuario?.telefone || '');
    setEditPartEndereco(p.detalhesUsuario?.endereco || '');
    
    setShowEditParticipantModal(true);
  };

  const handleUpdateParticipant = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5000/api/participants/${editPartId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          role: editPartRole,
          sub_role: editPartSubRole,
          cache_valor: parseFloat(editPartCache),
          status_pagamento: editPartStatusPagamento,
          is_bypass: editPartIsBypass,
          nome: editPartNome,
          apelido: editPartApelido,
          nome_artistico: editPartNomeArtistico,
          crew_grupo: editPartCrewGrupo,
          idade: editPartIdade ? parseInt(editPartIdade) : null,
          resumo_artistico: editPartResumoArtistico,
          altura: editPartAltura ? parseFloat(editPartAltura) : null,
          peso: editPartPeso ? parseFloat(editPartPeso) : null,
          nacionalidade: editPartNacionalidade,
          foto_url: editPartFotoUrl,
          telefone: editPartTelefone,
          endereco: editPartEndereco
        })
      });

      if (res.ok) {
        showAlert('SUCESSO', 'Participante atualizado com sucesso!');
        setShowEditParticipantModal(false);
        fetchDetails();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao atualizar participante.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao salvar participante.');
    }
  };

  const handleDeleteParticipant = async (participantId) => {
    const confirmed = await showConfirm('REMOVER PARTICIPANTE', 'Tem certeza de que deseja remover este participante da competição?');
    if (!confirmed) return;

    try {
      const res = await fetch(`http://localhost:5000/api/participants/${participantId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        showAlert('SUCESSO', 'Participante removido com sucesso!');
        fetchDetails();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao remover participante.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao remover participante.');
    }
  };

  const handleOpenManualRegistration = (p) => {
    setManPartId(p.id);
    setManNome(p.detalhesUsuario?.nome || '');
    setManSenha('123456');
    setManTelefone(p.detalhesUsuario?.telefone || '');
    setManEndereco(p.detalhesUsuario?.endereco || '');
    setManApelido(p.apelido || '');
    setManNomeArtistico(p.nome_artistico || p.detalhesUsuario?.nome || '');
    setManCrewGrupo(p.crew_grupo || '');
    setManIdade(p.idade || '');
    setManResumoArtistico(p.resumo_artistico || '');
    setManAltura(p.altura || '');
    setManPeso(p.peso || '');
    setManNacionalidade(p.nacionalidade || '');
    setManFotoUrl(p.detalhesUsuario?.foto_url || '');
    setShowManualRegistrationModal(true);
  };

  const handleManualRegistrationSubmit = async (e) => {
    e.preventDefault();
    setManLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/participants/${manPartId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senha: manSenha,
          nome: manNome,
          telefone: manTelefone,
          endereco: manEndereco,
          apelido: manApelido,
          nome_artistico: manNomeArtistico,
          crew_grupo: manCrewGrupo,
          idade: manIdade ? parseInt(manIdade) : null,
          resumo_artistico: manResumoArtistico,
          altura: manAltura ? parseFloat(manAltura) : null,
          peso: manPeso ? parseFloat(manPeso) : null,
          nacionalidade: manNacionalidade,
          foto_url: manFotoUrl
        })
      });

      if (res.ok) {
        showAlert('SUCESSO', 'Cadastro concluído manualmente com sucesso!');
        setShowManualRegistrationModal(false);
        fetchDetails();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao concluir cadastro.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao salvar cadastro.');
    } finally {
      setManLoading(false);
    }
  };

  const handleGenerateBracket = async () => {
    const confirmed = await showConfirm('PLAYOFFS', 'Deseja inicializar as chaves oficiais para esta competição?');
    if (!confirmed) return;
    try {
      const res = await fetch(`http://localhost:5000/api/battles/generate-bracket`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ campeonato_id: championshipId })
      });
      if (res.ok) {
        showAlert('SUCESSO', 'Bracket inicializado com sucesso!');
        navigateTo(`telao/${championshipId}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUpload = async (e, setUrlCallback) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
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

  const openEditForm = () => {
    if (!camp) return;
    setEditNome(camp.nome || '');
    setEditTipoDanca(camp.tipo_danca || '');
    setEditData(camp.data || '');
    setEditLocal(camp.local || '');
    setEditDuracao(camp.duracao_horas || 4);
    setEditPrecoInscricao(camp.preco_inscricao || 0);
    setEditFormatoPremiacao(camp.formato_premiacao || 'fixo');
    setEditFormatoDisputa(camp.formato_disputa || '1x1');
    setEditTamanhoChaveamento(camp.tamanho_chaveamento || 8);
    setEditTaxaRateio(camp.taxa_rateio_organizacao || 0);
    setEditArteUrl(camp.arte_url || '');
    setEditCorLadoA(camp.cor_lado_a || '#ff9500');
    setEditCorLadoB(camp.cor_lado_b || '#007aff');
    setShowEditForm(true);
  };

  const handleUpdateChampionship = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5000/api/championships/${championshipId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome: editNome,
          tipo_danca: editTipoDanca,
          data: editData,
          local: editLocal,
          duracao_horas: parseInt(editDuracao),
          preco_inscricao: parseFloat(editPrecoInscricao),
          formato_premiacao: editFormatoPremiacao,
          formato_disputa: editFormatoDisputa,
          tamanho_chaveamento: parseInt(editTamanhoChaveamento),
          taxa_rateio_organizacao: parseFloat(editTaxaRateio),
          arte_url: editArteUrl,
          cor_lado_a: editCorLadoA,
          cor_lado_b: editCorLadoB
        })
      });

      if (res.ok) {
        showAlert('SUCESSO', 'Campeonato atualizado com sucesso!');
        setShowEditForm(false);
        fetchDetails();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao atualizar campeonato.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteChampionship = async () => {
    const confirmed = await showConfirm('EXCLUIR CAMPEONATO', 'AVISO: Tem certeza de que deseja excluir este campeonato? Esta ação é irreversível e excluirá todas as batalhas, votos, patrocinadores e inscrições vinculadas!');
    if (!confirmed) return;
    try {
      const res = await fetch(`http://localhost:5000/api/championships/${championshipId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        showAlert('SUCESSO', 'Campeonato excluído com sucesso!');
        navigateTo('dashboard');
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao excluir campeonato.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Carregando campeonato...</div>;
  }

  if (!camp) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Campeonato não encontrado.</div>;
  }

  return (
    <div style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Navigation */}
      <button
        onClick={() => navigateTo('dashboard')}
        className="btn btn-secondary"
        style={{ marginBottom: '1.5rem' }}
      >
        <ArrowLeft size={16} /> Voltar ao Painel
      </button>

      {/* Edit form modal-like view */}
      {showEditForm && (
        <div className="card" style={{ marginBottom: '2rem', border: '1px solid #ffb300', animation: 'fadeIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem', fontFamily: 'var(--font-mono)' }}>
            Editar Configurações do Campeonato
          </h3>
          <form onSubmit={handleUpdateChampionship} className="grid grid-cols-2" style={{ gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Nome do Campeonato</label>
              <input
                type="text"
                className="form-input"
                value={editNome}
                onChange={(e) => setEditNome(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tipo de Dança (Gênero)</label>
              <input
                type="text"
                className="form-input"
                value={editTipoDanca}
                onChange={(e) => setEditTipoDanca(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Data do Evento</label>
              <input
                type="date"
                className="form-input"
                value={editData}
                onChange={(e) => setEditData(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Local</label>
              <input
                type="text"
                className="form-input"
                value={editLocal}
                onChange={(e) => setEditLocal(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Duração Estimada (Horas)</label>
              <input
                type="number"
                className="form-input"
                value={editDuracao}
                onChange={(e) => setEditDuracao(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Taxa de Inscrição (R$)</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                value={editPrecoInscricao}
                onChange={(e) => setEditPrecoInscricao(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Formato de Premiação</label>
              <select
                className="form-input"
                value={editFormatoPremiacao}
                onChange={(e) => setEditFormatoPremiacao(e.target.value)}
                style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              >
                <option value="fixo">Prêmio Fixo</option>
                <option value="rateio">Rateio (Percentual das inscrições)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Formato de Disputa</label>
              <select
                className="form-input"
                value={editFormatoDisputa}
                onChange={(e) => setEditFormatoDisputa(e.target.value)}
                style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              >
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
              <label className="form-label">Tamanho do Chaveamento</label>
              <select
                className="form-input"
                value={editTamanhoChaveamento}
                onChange={(e) => setEditTamanhoChaveamento(e.target.value)}
                style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              >
                <option value={4}>4 Vagas (Semi e Final)</option>
                <option value={8}>8 Vagas (Quartas, Semi e Final)</option>
                <option value={16}>16 Vagas (Oitavas, Quartas, Semi e Final)</option>
              </select>
            </div>
            {editFormatoPremiacao === 'rateio' && (
              <div className="form-group">
                <label className="form-label">Taxa Organizadora (%)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  value={editTaxaRateio}
                  onChange={(e) => setEditTaxaRateio(e.target.value)}
                />
              </div>
            )}
            
            <div className="form-group">
              <label className="form-label">Cor Lado Esquerdo (1º Dançarino)</label>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input type="color" className="form-input" style={{height: '40px', padding: '0.2rem', width: '60px'}} value={editCorLadoA} onChange={(e) => setEditCorLadoA(e.target.value)} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Dançarino da esquerda no Telão.</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Cor Lado Direito (2º Dançarino)</label>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input type="color" className="form-input" style={{height: '40px', padding: '0.2rem', width: '60px'}} value={editCorLadoB} onChange={(e) => setEditCorLadoB(e.target.value)} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Dançarino da direita no Telão.</span>
              </div>
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Arte de Fundo do Telão</label>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, setEditArteUrl)}
                  style={{ fontSize: '0.85rem' }}
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ou insira URL:</span>
                <input
                  type="text"
                  className="form-input"
                  style={{ flex: 1 }}
                  value={editArteUrl}
                  onChange={(e) => setEditArteUrl(e.target.value)}
                  placeholder="Ex: https://exemplo.com/banner-background.jpg"
                />
              </div>
              {editArteUrl && (
                <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <img src={editArteUrl} alt="Preview" style={{ width: '80px', height: '45px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-medium)' }} />
                  <span style={{ fontSize: '0.75rem', color: '#34c759' }}>Imagem carregada com sucesso!</span>
                </div>
              )}
            </div>
            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', justifyContent: 'end', marginTop: '1rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowEditForm(false)}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Salvar Alterações
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Championship Main Info */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'between',
          alignItems: 'start',
          flexWrap: 'wrap',
          gap: '1.5rem'
        }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Detalhes da Competição
            </span>
            <h2 style={{ fontSize: '2rem', marginTop: '0.25rem', fontFamily: 'var(--font-mono)' }}>
              {camp.nome}
            </h2>
            <p style={{ marginTop: '0.5rem' }}>
              Estilo: <strong>{camp.tipo_danca}</strong> | Formato: <strong>{camp.formato_disputa}</strong> | Vagas: <strong>{camp.tamanho_chaveamento}</strong>
            </p>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Local: {camp.local} | Data: {camp.data}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginLeft: 'auto', flexWrap: 'wrap' }}>
            <button onClick={openEditForm} className="btn btn-secondary" style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              <Edit size={16} /> Editar
            </button>
            <button onClick={handleDeleteChampionship} className="btn btn-danger" style={{ display: 'flex', gap: '4px', alignItems: 'center', backgroundColor: '#ff453a', borderColor: 'transparent', color: '#fff' }}>
              <Trash2 size={16} /> Excluir
            </button>
            <button onClick={() => navigateTo(`finance/${camp.id}`)} className="btn btn-secondary">
              <DollarSign size={16} /> Financeiro
            </button>
            <button onClick={() => navigateTo(`presenter/${camp.id}`)} className="btn btn-secondary">
              <Play size={16} /> Controle MC/DJ
            </button>
            <button onClick={() => window.open(`${window.location.origin}${window.location.pathname}#telao/${camp.id}`, '_blank')} className="btn btn-secondary">
              <Tv size={16} /> Telão
            </button>
            <button onClick={() => setShowManagerMenu(true)} className="btn btn-secondary" style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              <Settings size={16} /> Gerência & Testes
            </button>
            <button onClick={handleGenerateBracket} className="btn btn-primary">
              <Award size={16} /> Iniciar Chaves
            </button>
          </div>
        </div>
      </div>

      {/* Participation Requests & Invites Section */}
      <ParticipationRequestsSection championshipId={championshipId} token={token} showAlert={showAlert} fetchDetails={fetchDetails} />

      {/* Grid: Sponsors & Participants */}
      <div className="grid grid-cols-2" style={{ gap: '2rem', alignItems: 'start' }}>
        
        {/* Participants Side */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem' }}>PARTICIPANTES E EQUIPE</h3>
            <button onClick={() => setShowAddParticipant(!showAddParticipant)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
              <UserPlus size={14} /> Adicionar
            </button>
          </div>

          {showAddParticipant && (
            <form onSubmit={handleAddParticipant} style={{
              backgroundColor: 'var(--bg-secondary)',
              padding: '1.25rem',
              borderRadius: '6px',
              border: '1px solid var(--border-medium)',
              marginBottom: '1.5rem'
            }}>
              <h4 style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>Adicionar Colaborador / Dançarino</h4>
              
              <div className="form-group">
                <label className="form-label">E-mail do Usuário</label>
                <input
                  type="email"
                  className="form-input"
                  value={partEmail}
                  onChange={(e) => setPartEmail(e.target.value)}
                  placeholder="exemplo@email.com"
                  required
                />
              </div>

              {partRole !== 'dancer' && partRole !== 'dancarino' && (
                <div className="form-group">
                  <label className="form-label">Nome / Nome Artístico</label>
                  <input
                    type="text"
                    className="form-input"
                    value={partNomeArtistico}
                    onChange={(e) => setPartNomeArtistico(e.target.value)}
                    placeholder="Apelido ou Nome de dança"
                  />
                </div>
              )}

              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Função / Categoria</label>
                  <select
                    className="form-input"
                    value={partRole}
                    onChange={(e) => setPartRole(e.target.value)}
                    style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                  >
                    <option value="dancarino">Dançarino(a)</option>
                    <option value="jurado">Jurado(a)</option>
                    <option value="dj">DJ</option>
                    <option value="mc">MC</option>
                    <option value="producao">Produção / Staff</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Cachê / Custo (R$)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={partCache}
                    onChange={(e) => setPartCache(e.target.value)}
                  />
                </div>
              </div>

              {(partRole === 'production' || partRole === 'producao') && (
                <div className="form-group">
                  <label className="form-label">Cargo de Produção</label>
                  <input
                    type="text"
                    className="form-input"
                    value={partSubRole}
                    onChange={(e) => setPartSubRole(e.target.value)}
                    placeholder="Ex: Segurança, Coordenador de Palco"
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Status Financeiro</label>
                <select
                  className="form-input"
                  value={partStatusPagamento}
                  onChange={(e) => setPartStatusPagamento(e.target.value)}
                  style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                >
                  <option value="Pendente">Pendente</option>
                  <option value="Adiantado">Adiantado</option>
                  <option value="Pago">Pago</option>
                  <option value="Isento">Isento (Apenas competidores)</option>
                </select>
              </div>

              {partRole !== 'dancer' && partRole !== 'dancarino' && (
                <div className="form-group">
                  <label className="form-label">Foto / Avatar do Participante</label>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, setPartFotoUrl)}
                      style={{ fontSize: '0.85rem' }}
                    />
                    <input
                      type="text"
                      className="form-input"
                      style={{ flex: 1 }}
                      value={partFotoUrl}
                      onChange={(e) => setPartFotoUrl(e.target.value)}
                      placeholder="Ou insira URL da foto"
                    />
                  </div>
                  {partFotoUrl && (
                    <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <img src={partFotoUrl} alt="Preview" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-medium)' }} />
                      <span style={{ fontSize: '0.75rem', color: '#34c759' }}>Imagem carregada!</span>
                    </div>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddParticipant(false)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                  Salvar
                </button>
              </div>
            </form>
          )}

          {/* Participants List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {camp.participantes?.length === 0 ? (
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Nenhum participante adicionado.</p>
            ) : (
              camp.participantes?.map((p) => (
                <div key={p.id} style={{
                  padding: '1rem',
                  border: '1px solid var(--border-light)',
                  borderRadius: '6px',
                  backgroundColor: 'var(--bg-secondary)',
                  display: 'flex',
                  justifyContent: 'between',
                  alignItems: 'center'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {p.detalhesUsuario?.foto_url ? (
                      <img
                        src={p.detalhesUsuario.foto_url}
                        alt="Avatar"
                        style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-medium)' }}
                      />
                    ) : (
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--border-light)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <User size={18} style={{ color: 'var(--text-secondary)' }} />
                      </div>
                    )}
                    <div>
                      <h5 style={{ fontSize: '0.95rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {p.nome_artistico || p.detalhesUsuario?.nome}
                        {(p.role === 'dancer' || p.role === 'dancarino') && (
                          <button
                            onClick={() => toggleBypass(p.id)}
                            title={p.is_bypass ? "Bypass Ativo (Vai direto para chaves)" : "Definir Bypass (Vai direto para chaves)"}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: p.is_bypass ? '#ffb300' : 'var(--text-muted)', display: 'flex', alignItems: 'center', padding: 0 }}
                          >
                            {p.is_bypass ? <Star size={16} fill="#ffb300" /> : <Star size={16} />}
                          </button>
                        )}
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          backgroundColor: 'var(--border-medium)',
                          color: 'var(--text-secondary)',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          textTransform: 'uppercase'
                        }}>
                          {p.role}
                        </span>
                      </h5>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        E-mail: {p.detalhesUsuario?.email}
                      </p>
                      {(p.role === 'production' || p.role === 'producao') && p.sub_role && (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          Cargo: {p.sub_role}
                        </p>
                      )}
                      {p.status_cadastro === 'pendente' && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                          <span style={{ fontSize: '0.75rem', color: '#ffb300', display: 'flex', alignItems: 'center', gap: '2px' }}>
                            <ShieldAlert size={12} /> Cadastro pendente
                          </span>
                          <button
                            onClick={() => copyQRLink(p.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--text-primary)',
                              fontSize: '0.75rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '2px',
                              cursor: 'pointer',
                              textDecoration: 'underline'
                            }}
                          >
                            {copiedId === p.id ? <Check size={12} /> : <Copy size={12} />}
                            {copiedId === p.id ? 'Copiado!' : 'Copiar Link QR'}
                          </button>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>|</span>
                          <button
                            onClick={() => handleOpenManualRegistration(p)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#ffb300',
                              fontSize: '0.75rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '2px',
                              cursor: 'pointer',
                              textDecoration: 'underline'
                            }}
                          >
                            Concluir Manualmente
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'end', gap: '0.5rem' }}>
                    <div style={{ textAlign: 'right', fontSize: '0.8rem' }}>
                      <p style={{ fontWeight: '600' }}>R$ {p.cache_valor}</p>
                      <p style={{
                        color: p.status_pagamento === 'Pago' ? '#34c759' : '#ff3b30',
                        fontWeight: '500'
                      }}>
                        {p.status_pagamento}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <button
                        onClick={() => handleOpenEditParticipant(p)}
                        title="Editar"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', padding: '2px' }}
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteParticipant(p.id)}
                        title="Remover"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ff453a', display: 'flex', alignItems: 'center', padding: '2px' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sponsors Side */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem' }}>PATROCINADORES / APOIOS</h3>
            {/* Botão de adicionar patrocinador — exclusivo do superadmin */}
            {user?.role === 'superadmin' && (
              <button onClick={() => setShowAddSponsor(!showAddSponsor)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                <Heart size={14} /> Adicionar
              </button>
            )}
          </div>

          {/* Formulário de adicionar patrocinador — exclusivo do superadmin */}
          {showAddSponsor && user?.role === 'superadmin' && (
            <form onSubmit={handleAddSponsor} style={{
              backgroundColor: 'var(--bg-secondary)',
              padding: '1.25rem',
              borderRadius: '6px',
              border: '1px solid var(--border-medium)',
              marginBottom: '1.5rem'
            }}>
              <h4 style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>Adicionar Apoiador</h4>
              
              <div className="form-group">
                <label className="form-label">Nome / Razão Social</label>
                <input
                  type="text"
                  className="form-input"
                  value={sponNome}
                  onChange={(e) => setSponNome(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Link ou Rede Social</label>
                <input
                  type="text"
                  className="form-input"
                  value={sponLink}
                  onChange={(e) => setSponLink(e.target.value)}
                  placeholder="https://instagram.com/marca"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Logo / Imagem do Apoiador</label>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, setSponLogo)}
                    style={{ fontSize: '0.85rem' }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    style={{ flex: 1 }}
                    value={sponLogo}
                    onChange={(e) => setSponLogo(e.target.value)}
                    placeholder="Ou insira URL da logo"
                  />
                </div>
                {sponLogo && (
                  <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <img src={sponLogo} alt="Preview" style={{ width: '40px', height: '40px', objectFit: 'contain', border: '1px solid var(--border-medium)', padding: '2px', borderRadius: '4px', backgroundColor: '#fff' }} />
                    <span style={{ fontSize: '0.75rem', color: '#34c759' }}>Imagem carregada!</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Tipo de Apoio</label>
                  <select
                    className="form-input"
                    value={sponTipo}
                    onChange={(e) => setSponTipo(e.target.value)}
                    style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                  >
                    <option value="Financeiro">Apoio Financeiro</option>
                    <option value="Material">Material / Infra</option>
                    <option value="Alimentação">Alimentação</option>
                    <option value="Som">Equipamento de Som</option>
                    <option value="Divulgação">Divulgação / Mídia</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Valor (se Financeiro)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={sponValor}
                    onChange={(e) => setSponValor(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Descrição da Ajuda</label>
                <textarea
                  className="form-input"
                  value={sponDesc}
                  onChange={(e) => setSponDesc(e.target.value)}
                  placeholder="Descreva o suporte fornecido..."
                  rows={2}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddSponsor(false)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                  Salvar
                </button>
              </div>
            </form>
          )}

          {/* Sponsors List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {camp.patrocinadoresVinculados?.length === 0 ? (
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Nenhum patrocinador cadastrado.</p>
            ) : (
              camp.patrocinadoresVinculados?.map((pat) => (
                <div key={pat.id} style={{
                  padding: '1rem',
                  border: '1px solid var(--border-light)',
                  borderRadius: '6px',
                  backgroundColor: 'var(--bg-secondary)',
                  display: 'flex',
                  justifyContent: 'between',
                  alignItems: 'center'
                }}>
                  <div>
                    <h5 style={{ fontSize: '0.95rem', fontWeight: '600' }}>
                      {pat.detalhesSponsor?.nome_social}
                    </h5>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Tipo: {pat.tipo_apoio} {pat.descricao_ajuda ? `(${pat.descricao_ajuda})` : ''}
                    </p>
                    {pat.detalhesSponsor?.link_social && (
                      <a href={pat.detalhesSponsor.link_social} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: 'var(--accent-gray)', textDecoration: 'underline' }}>
                        Ver link
                      </a>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.9rem', fontWeight: '600' }}>
                    {pat.tipo_apoio === 'Financeiro' ? `R$ ${pat.valor_apoio}` : 'Apoio Físico'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Test/Manager Modal */}
      {showManagerMenu && (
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
            maxWidth: '520px',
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
              marginBottom: '0.5rem',
              letterSpacing: '0.02em',
              textTransform: 'uppercase'
            }}>
              ⚙️ Menu de Gerência & Testes
            </h3>
            
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: '0.85rem',
              marginBottom: '1.5rem',
              lineHeight: '1.5'
            }}>
              Utilize os atalhos abaixo para abrir as interfaces de cada papel em novas abas do navegador. Isso facilita simular o andamento do evento em tempo real.
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.75rem',
              marginBottom: '1.5rem'
            }}>
              <button
                onClick={() => window.open(`${window.location.origin}${window.location.pathname}#presenter/${camp.id}`, '_blank')}
                className="btn btn-secondary"
                style={{ justifyContent: 'start', padding: '0.75rem', fontSize: '0.85rem' }}
              >
                🎤 Controle Principal (Presenter)
              </button>
              <button
                onClick={() => window.open(`${window.location.origin}${window.location.pathname}#telao/${camp.id}`, '_blank')}
                className="btn btn-secondary"
                style={{ justifyContent: 'start', padding: '0.75rem', fontSize: '0.85rem' }}
              >
                📺 Telão do Público
              </button>
              <button
                onClick={() => window.open(`${window.location.origin}${window.location.pathname}#mc/${camp.id}`, '_blank')}
                className="btn btn-secondary"
                style={{ justifyContent: 'start', padding: '0.75rem', fontSize: '0.85rem' }}
              >
                📣 Interface do MC
              </button>
              <button
                onClick={() => window.open(`${window.location.origin}${window.location.pathname}#dj/${camp.id}`, '_blank')}
                className="btn btn-secondary"
                style={{ justifyContent: 'start', padding: '0.75rem', fontSize: '0.85rem' }}
              >
                🎧 Interface do DJ
              </button>
              <button
                onClick={() => window.open(`${window.location.origin}${window.location.pathname}#judge/${camp.id}`, '_blank')}
                className="btn btn-secondary"
                style={{ justifyContent: 'start', padding: '0.75rem', fontSize: '0.85rem' }}
              >
                ⚖️ Interface dos Jurados
              </button>
              <button
                onClick={() => window.open(`${window.location.origin}${window.location.pathname}#dancer/${camp.id}`, '_blank')}
                className="btn btn-secondary"
                style={{ justifyContent: 'start', padding: '0.75rem', fontSize: '0.85rem' }}
              >
                🕺 Interface do Dançarino
              </button>
              <button
                onClick={() => window.open(`${window.location.origin}${window.location.pathname}#production/${camp.id}`, '_blank')}
                className="btn btn-secondary"
                style={{ justifyContent: 'start', padding: '0.75rem', fontSize: '0.85rem', gridColumn: 'span 2' }}
              >
                🛠️ Interface da Produção / Staff
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'end' }}>
              <button
                onClick={() => setShowManagerMenu(false)}
                className="btn btn-primary"
                style={{ padding: '0.5rem 1.5rem', fontSize: '0.85rem', height: 'auto' }}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Edit Participant Modal */}
      {showEditParticipantModal && (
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
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: 'var(--shadow-lg)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-sans)',
            animation: 'modalFadeIn 0.2s ease-out'
          }}>
            <h3 style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '1.15rem',
              color: 'var(--text-primary)',
              marginBottom: '1.5rem',
              letterSpacing: '0.02em',
              textTransform: 'uppercase'
            }}>
              ✏️ Editar Participante
            </h3>

            <form onSubmit={handleUpdateParticipant} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Função / Categoria</label>
                <select
                  className="form-input"
                  value={editPartRole}
                  onChange={(e) => setEditPartRole(e.target.value)}
                  style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                >
                  <option value="dancarino">Dançarino(a)</option>
                  <option value="jurado">Jurado(a)</option>
                  <option value="dj">DJ</option>
                  <option value="mc">MC</option>
                  <option value="producao">Produção / Staff</option>
                </select>
              </div>

              {(editPartRole === 'production' || editPartRole === 'producao') && (
                <div className="form-group">
                  <label className="form-label">Cargo de Produção</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editPartSubRole}
                    onChange={(e) => setEditPartSubRole(e.target.value)}
                    placeholder="Ex: Segurança, Coordenador de Palco"
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Cachê / Custo (R$)</label>
                <input
                  type="number"
                  className="form-input"
                  value={editPartCache}
                  onChange={(e) => setEditPartCache(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Status Financeiro</label>
                <select
                  className="form-input"
                  value={editPartStatusPagamento}
                  onChange={(e) => setEditPartStatusPagamento(e.target.value)}
                  style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                >
                  <option value="Pendente">Pendente</option>
                  <option value="Adiantado">Adiantado</option>
                  <option value="Pago">Pago</option>
                  <option value="Isento">Isento</option>
                </select>
              </div>

              {(editPartRole === 'dancer' || editPartRole === 'dancarino') && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <input
                    type="checkbox"
                    id="edit_part_bypass"
                    checked={editPartIsBypass}
                    onChange={(e) => setEditPartIsBypass(e.target.checked)}
                    style={{ cursor: 'pointer' }}
                  />
                  <label htmlFor="edit_part_bypass" style={{ fontSize: '0.85rem', color: 'var(--text-primary)', cursor: 'pointer' }}>
                    Definir como Bypass (vai direto para chaves oficiais)
                  </label>
                </div>
              )}

              {/* Profile Details for future edits / changes / photo swaps */}
              <div style={{
                marginTop: '1rem',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-light)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
              }}>
                <h4 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: '#ffb300', textTransform: 'uppercase' }}>
                  👤 Dados de Perfil / Cadastro
                </h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Nome Completo</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editPartNome}
                      onChange={(e) => setEditPartNome(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nome Artístico</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editPartNomeArtistico}
                      onChange={(e) => setEditPartNomeArtistico(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Apelido (Código)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editPartApelido}
                      onChange={(e) => setEditPartApelido(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Grupo / Crew</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editPartCrewGrupo}
                      onChange={(e) => setEditPartCrewGrupo(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Idade</label>
                    <input
                      type="number"
                      className="form-input"
                      value={editPartIdade}
                      onChange={(e) => setEditPartIdade(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Altura (m)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={editPartAltura}
                      onChange={(e) => setEditPartAltura(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Peso (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      className="form-input"
                      value={editPartPeso}
                      onChange={(e) => setEditPartPeso(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nacionalidade</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editPartNacionalidade}
                      onChange={(e) => setEditPartNacionalidade(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Telefone</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editPartTelefone}
                      onChange={(e) => setEditPartTelefone(e.target.value)}
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Endereço</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editPartEndereco}
                      onChange={(e) => setEditPartEndereco(e.target.value)}
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Foto de Perfil (URL / Upload)</label>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, setEditPartFotoUrl)}
                        style={{ fontSize: '0.85rem' }}
                      />
                      <input
                        type="text"
                        className="form-input"
                        style={{ flex: 1 }}
                        value={editPartFotoUrl}
                        onChange={(e) => setEditPartFotoUrl(e.target.value)}
                        placeholder="URL da Imagem"
                      />
                    </div>
                    {editPartFotoUrl && (
                      <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <img src={editPartFotoUrl} alt="Preview" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-medium)' }} />
                        <span style={{ fontSize: '0.75rem', color: '#34c759' }}>Imagem atualizada!</span>
                      </div>
                    )}
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Resumo Artístico</label>
                    <textarea
                      className="form-input"
                      value={editPartResumoArtistico}
                      onChange={(e) => setEditPartResumoArtistico(e.target.value)}
                      rows={2}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'end', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowEditParticipantModal(false)}
                  style={{ height: 'auto', padding: '0.5rem 1.25rem' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ height: 'auto', padding: '0.5rem 1.5rem' }}
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Manual Registration Modal */}
      {showManualRegistrationModal && (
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
            maxWidth: '550px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: 'var(--shadow-lg)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-sans)',
            animation: 'modalFadeIn 0.2s ease-out'
          }}>
            <h3 style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '1.15rem',
              color: 'var(--text-primary)',
              marginBottom: '1.5rem',
              letterSpacing: '0.02em',
              textTransform: 'uppercase'
            }}>
              📝 Concluir Cadastro Manualmente
            </h3>

            <form onSubmit={handleManualRegistrationSubmit} className="grid grid-cols-2" style={{ gap: '1rem' }}>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Nome Completo</label>
                <input
                  type="text"
                  className="form-input"
                  value={manNome}
                  onChange={(e) => setManNome(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Definir Senha do Usuário</label>
                <input
                  type="password"
                  className="form-input"
                  value={manSenha}
                  onChange={(e) => setManSenha(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Nome Artístico</label>
                <input
                  type="text"
                  className="form-input"
                  value={manNomeArtistico}
                  onChange={(e) => setManNomeArtistico(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Apelido (Código)</label>
                <input
                  type="text"
                  className="form-input"
                  value={manApelido}
                  onChange={(e) => setManApelido(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Grupo / Crew</label>
                <input
                  type="text"
                  className="form-input"
                  value={manCrewGrupo}
                  onChange={(e) => setManCrewGrupo(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Idade</label>
                <input
                  type="number"
                  className="form-input"
                  value={manIdade}
                  onChange={(e) => setManIdade(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Altura (m)</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-input"
                  value={manAltura}
                  onChange={(e) => setManAltura(e.target.value)}
                  placeholder="Ex: 1.75"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Peso (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  value={manPeso}
                  onChange={(e) => setManPeso(e.target.value)}
                  placeholder="Ex: 70"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Nacionalidade</label>
                <input
                  type="text"
                  className="form-input"
                  value={manNacionalidade}
                  onChange={(e) => setManNacionalidade(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Telefone</label>
                <input
                  type="text"
                  className="form-input"
                  value={manTelefone}
                  onChange={(e) => setManTelefone(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Endereço</label>
                <input
                  type="text"
                  className="form-input"
                  value={manEndereco}
                  onChange={(e) => setManEndereco(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Foto / Avatar (URL)</label>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, setManFotoUrl)}
                    style={{ fontSize: '0.85rem' }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    style={{ flex: 1 }}
                    value={manFotoUrl}
                    onChange={(e) => setManFotoUrl(e.target.value)}
                    placeholder="Ou insira a URL da foto"
                  />
                </div>
                {manFotoUrl && (
                  <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <img src={manFotoUrl} alt="Preview" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-medium)' }} />
                    <span style={{ fontSize: '0.75rem', color: '#34c759' }}>Imagem carregada!</span>
                  </div>
                )}
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Resumo Artístico / Mini Bio</label>
                <textarea
                  className="form-input"
                  value={manResumoArtistico}
                  onChange={(e) => setManResumoArtistico(e.target.value)}
                  rows={2}
                />
              </div>

              <div style={{ gridColumn: 'span 2', display: 'flex', gap: '0.75rem', justifyContent: 'end', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowManualRegistrationModal(false)}
                  disabled={manLoading}
                  style={{ height: 'auto', padding: '0.5rem 1.25rem' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={manLoading}
                  style={{ height: 'auto', padding: '0.5rem 1.5rem' }}
                >
                  {manLoading ? 'Salvando...' : 'Concluir Cadastro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Sub-component: Participation Requests & Invites Management
function ParticipationRequestsSection({ championshipId, token, showAlert, fetchDetails }) {
  const [requests, setRequests] = useState([]);
  const [showSection, setShowSection] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitingAll, setInvitingAll] = useState(false);

  const fetchRequests = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/championships/${championshipId}/participation-requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [championshipId]);

  const handleRespond = async (requestId, status) => {
    try {
      const res = await fetch(`http://localhost:5000/api/participation-requests/${requestId}/respond`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showAlert('SUCESSO', status === 'aprovado' ? 'Solicitação aprovada!' : 'Solicitação rejeitada.');
        fetchRequests();
        fetchDetails();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao responder.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleInviteUser = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5000/api/championships/${championshipId}/invite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ email: inviteEmail })
      });
      if (res.ok) {
        const data = await res.json();
        showAlert('SUCESSO', data.message);
        setInviteEmail('');
        fetchRequests();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao convidar.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleInviteAll = async () => {
    setInvitingAll(true);
    try {
      const res = await fetch(`http://localhost:5000/api/championships/${championshipId}/invite-all`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        showAlert('SUCESSO', data.message);
        fetchRequests();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao convidar todos.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setInvitingAll(false);
    }
  };

  const pendingRequests = requests.filter(r => r.tipo === 'solicitacao' && r.status === 'pendente');
  const allOther = requests.filter(r => !(r.tipo === 'solicitacao' && r.status === 'pendente'));

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        onClick={() => setShowSection(!showSection)}
      >
        <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          📩 SOLICITAÇÕES E CONVITES
          {pendingRequests.length > 0 && (
            <span style={{
              backgroundColor: '#ff453a',
              color: '#fff',
              borderRadius: '50%',
              width: '22px',
              height: '22px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.7rem',
              fontWeight: 'bold'
            }}>
              {pendingRequests.length}
            </span>
          )}
        </h3>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          {showSection ? '▲ Fechar' : '▼ Expandir'}
        </span>
      </div>

      {showSection && (
        <div style={{ marginTop: '1.5rem' }}>
          {/* Invite Controls */}
          <div style={{
            display: 'flex',
            gap: '0.75rem',
            marginBottom: '1.5rem',
            flexWrap: 'wrap',
            alignItems: 'end'
          }}>
            <form onSubmit={handleInviteUser} style={{ display: 'flex', gap: '0.5rem', flex: 1, minWidth: '250px' }}>
              <input
                type="email"
                className="form-input"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="E-mail do usuário para convidar"
                style={{ flex: 1 }}
                required
              />
              <button type="submit" className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem', whiteSpace: 'nowrap' }}>
                Convidar
              </button>
            </form>
            <button
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem', whiteSpace: 'nowrap' }}
              onClick={handleInviteAll}
              disabled={invitingAll}
            >
              {invitingAll ? 'Enviando...' : '📢 Convidar Todos os Usuários'}
            </button>
          </div>

          {/* Pending Requests */}
          {pendingRequests.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '0.85rem', color: '#ffb300', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Solicitações Pendentes ({pendingRequests.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {pendingRequests.map(req => (
                  <div key={req.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem 1rem',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: '6px',
                    border: '1px solid #ffb300',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {req.solicitante?.foto_url ? (
                        <img src={req.solicitante.foto_url} alt="" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--border-medium)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <User size={16} />
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                          {req.solicitante?.nome_artistico || req.solicitante?.nome || 'Desconhecido'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {req.solicitante?.email} {req.solicitante?.crew_grupo ? `· ${req.solicitante.crew_grupo}` : ''}
                        </div>
                        {req.mensagem && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '2px' }}>
                            "{req.mensagem}"
                          </div>
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className="btn btn-primary"
                        style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}
                        onClick={() => handleRespond(req.id, 'aprovado')}
                      >
                        ✓ Aprovar
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}
                        onClick={() => handleRespond(req.id, 'rejeitado')}
                      >
                        ✗ Rejeitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* History of all requests/invites */}
          {allOther.length > 0 && (
            <div>
              <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Histórico ({allOther.length})
              </h4>
              <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {allOther.map(req => (
                  <div key={req.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.8rem',
                    borderBottom: '1px solid var(--border-light)'
                  }}>
                    <div>
                      <span style={{ fontWeight: '500' }}>{req.solicitante?.nome || 'Desconhecido'}</span>
                      <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                        ({req.tipo === 'solicitacao' ? 'solicitou' : 'convidado'})
                      </span>
                    </div>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: 'bold',
                      color: req.status === 'aprovado' ? '#34c759' : req.status === 'rejeitado' ? '#ff453a' : '#ffb300',
                      textTransform: 'uppercase'
                    }}>
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {requests.length === 0 && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>
              Nenhuma solicitação ou convite registrado.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
