import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Calendar, MapPin, Award, LogOut, Edit, Trophy, Users, Send, Check, X, Clock, Star, Layers, Shield, Menu } from 'lucide-react';
import { useModal } from '../context/ModalContext';
import { getApiBaseUrl } from '../utils/apiConfig';
import { getImgUrl } from '../utils/imageUrl';

export default function Dashboard({ navigateTo }) {
  const { user, setUser, token, logout } = useAuth();
  const { showAlert } = useModal();
  const [campeonatos, setCampeonatos] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Profile edit states
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [profileNome, setProfileNome] = useState('');
  const [profileSenha, setProfileSenha] = useState('');
  const [profileFotoUrl, setProfileFotoUrl] = useState('');
  const [profileTelefone, setProfileTelefone] = useState('');
  const [profileEndereco, setProfileEndereco] = useState('');
  const [profileApelido, setProfileApelido] = useState('');
  const [profileNomeArtistico, setProfileNomeArtistico] = useState('');
  const [profileCrewGrupo, setProfileCrewGrupo] = useState('');
  const [profileIdade, setProfileIdade] = useState('');
  const [profileResumoArtistico, setProfileResumoArtistico] = useState('');
  const [profileAltura, setProfileAltura] = useState('');
  const [profilePeso, setProfilePeso] = useState('');
  const [profileNacionalidade, setProfileNacionalidade] = useState('');
  const [profileUpdating, setProfileUpdating] = useState(false);

  // Dancer-specific states
  const [activeTab, setActiveTab] = useState('disponiveis');
  const [allChampionships, setAllChampionships] = useState([]);
  const [myInvites, setMyInvites] = useState([]);
  const [loadingRequest, setLoadingRequest] = useState(null);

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
  const [tamanhoChaveamento, setTamanhoChaveamento] = useState(8);
  const [arteUrl, setArteUrl] = useState('');
  const [corLadoA, setCorLadoA] = useState('#ff9500');
  const [corLadoB, setCorLadoB] = useState('#007aff');

  // League states
  const [ligas, setLigas] = useState([]);
  const [showCreateLeague, setShowCreateLeague] = useState(false);
  const [ligaNome, setLigaNome] = useState('');
  const [ligaDescricao, setLigaDescricao] = useState('');
  const [ligaDataInicio, setLigaDataInicio] = useState('');
  const [ligaDataFim, setLigaDataFim] = useState('');
  const [ligaArteUrl, setLigaArteUrl] = useState('');

  // Permission modal state
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [creatorRequestMsg, setCreatorRequestMsg] = useState('');
  const [creatorRequestStatus, setCreatorRequestStatus] = useState(null); // null | 'pendente' | 'aprovado' | 'rejeitado'
  const [creatorRequestSending, setCreatorRequestSending] = useState(false);
  const [creatorRequestSent, setCreatorRequestSent] = useState(false);

  // Helper: verifica se o usuário pode criar campeonatos/ligas
  const canCreate = user?.role === 'creator' || user?.role === 'superadmin';

  const handleNovoCampeonato = () => {
    if (!canCreate) {
      // Verifica status atual da solicitação antes de abrir
      fetch(`${getApiBaseUrl()}/api/my-creator-request`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(r => r.json()).then(data => {
        if (data) setCreatorRequestStatus(data.status);
        else setCreatorRequestStatus(null);
        setCreatorRequestSent(false);
        setCreatorRequestMsg('');
        setShowPermissionModal(true);
      }).catch(() => setShowPermissionModal(true));
      return;
    }
    setShowCreateForm(!showCreateForm);
  };

  const handleNovaLiga = () => {
    if (!canCreate) {
      fetch(`${getApiBaseUrl()}/api/my-creator-request`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(r => r.json()).then(data => {
        if (data) setCreatorRequestStatus(data.status);
        else setCreatorRequestStatus(null);
        setCreatorRequestSent(false);
        setCreatorRequestMsg('');
        setShowPermissionModal(true);
      }).catch(() => setShowPermissionModal(true));
      return;
    }
    setShowCreateLeague(!showCreateLeague);
  };

  const handleSendCreatorRequest = async () => {
    setCreatorRequestSending(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/request-creator`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ mensagem: creatorRequestMsg })
      });
      const data = await res.json();
      if (res.ok) {
        setCreatorRequestSent(true);
        setCreatorRequestStatus('pendente');
      } else {
        // Já tem pendente ou já é creator
        if (data.error?.includes('pendente')) setCreatorRequestStatus('pendente');
        showAlert('AVISO', data.error);
      }
    } catch {
      showAlert('ERRO', 'Erro de conexão.');
    } finally {
      setCreatorRequestSending(false);
    }
  };

  const handleOpenEditProfile = () => {
    setProfileNome(user?.nome || '');
    setProfileSenha('');
    setProfileFotoUrl(user?.foto_url || '');
    setProfileTelefone(user?.telefone || '');
    setProfileEndereco(user?.endereco || '');
    setProfileApelido(user?.apelido || '');
    setProfileNomeArtistico(user?.nome_artistico || '');
    setProfileCrewGrupo(user?.crew_grupo || '');
    setProfileIdade(user?.idade ? String(user.idade) : '');
    setProfileResumoArtistico(user?.resumo_artistico || '');
    setProfileAltura(user?.altura ? String(user.altura) : '');
    setProfilePeso(user?.peso ? String(user.peso) : '');
    setProfileNacionalidade(user?.nacionalidade || '');
    setShowEditProfileModal(true);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileUpdating(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome: profileNome,
          senha: profileSenha || undefined,
          foto_url: profileFotoUrl,
          telefone: profileTelefone,
          endereco: profileEndereco,
          apelido: profileApelido,
          nome_artistico: profileNomeArtistico,
          crew_grupo: profileCrewGrupo,
          idade: profileIdade ? parseInt(profileIdade) : null,
          resumo_artistico: profileResumoArtistico,
          altura: profileAltura ? parseFloat(profileAltura) : null,
          peso: profilePeso ? parseFloat(profilePeso) : null,
          nacionalidade: profileNacionalidade
        })
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.usuario);
        showAlert('SUCESSO', 'Perfil atualizado com sucesso!');
        setShowEditProfileModal(false);
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao atualizar perfil.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao salvar perfil.');
    } finally {
      setProfileUpdating(false);
    }
  };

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

  const fetchAllChampionships = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/public`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAllChampionships(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMyInvites = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/my-invites`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMyInvites(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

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
    fetchCampeonatos();
    fetchLigas();
    if (user?.role !== 'creator' && user?.role !== 'superadmin') {
      fetchAllChampionships();
      fetchMyInvites();
    }
  }, [token]);

  const handleRequestParticipation = async (campId) => {
    setLoadingRequest(campId);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${campId}/request-participation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ mensagem: 'Gostaria de participar deste campeonato!' })
      });
      if (res.ok) {
        showAlert('SUCESSO', 'Solicitação enviada! Aguarde a aprovação do organizador.');
        fetchAllChampionships();
      } else {
        const err = await res.json();
        showAlert('ATENÇÃO', err.error || 'Erro ao solicitar participação.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    } finally {
      setLoadingRequest(null);
    }
  };

  const handleRespondInvite = async (requestId, status) => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/participation-requests/${requestId}/respond`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showAlert('SUCESSO', status === 'aprovado' ? 'Convite aceito!' : 'Convite recusado.');
        fetchMyInvites();
        fetchCampeonatos();
        fetchAllChampionships();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao responder convite.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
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
          duracao_horas: parseInt(duracao),
          preco_inscricao: parseFloat(precoInscricao),
          formato_premiacao: formatoPremiacao,
          tamanho_chaveamento: parseInt(tamanhoChaveamento),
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
        setCorLadoA('#ff9500');
        setCorLadoB('#007aff');
        fetchCampeonatos();
      }
    } catch (err) {
      console.error(err);
    }
  };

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
        showAlert('ERRO', 'Erro ao fazer upload da imagem.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao fazer upload.');
    }
  };

  // Tab styles
  const tabStyle = (isActive) => ({
    padding: '0.75rem 1.5rem',
    fontSize: '0.85rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    background: isActive ? 'var(--text-primary)' : 'transparent',
    color: isActive ? 'var(--bg-primary)' : 'var(--text-secondary)',
    border: isActive ? 'none' : '1px solid var(--border-medium)',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'all 0.2s ease'
  });

  const statusBadge = (status) => {
    const colors = {
      aberto: { bg: '#1a3a1a', color: '#34c759', label: 'Aberto' },
      fechado: { bg: '#3a2a1a', color: '#ff9500', label: 'Fechado' },
      em_andamento: { bg: '#1a2a3a', color: '#007aff', label: 'Em Andamento' },
      finalizado: { bg: '#2a2a2a', color: '#8e8e93', label: 'Finalizado' }
    };
    const s = colors[status] || colors.aberto;
    return (
      <span style={{
        fontSize: '0.7rem',
        fontWeight: 'bold',
        backgroundColor: s.bg,
        color: s.color,
        padding: '3px 8px',
        borderRadius: '4px',
        textTransform: 'uppercase'
      }}>
        {s.label}
      </span>
    );
  };

  const pendingInvites = myInvites.filter(i => i.status === 'pendente');

  // ========================
  // DANCER DASHBOARD
  // ========================
  if (user?.role !== 'creator' && user?.role !== 'superadmin') {
    return (
      <div style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <header style={{
          display: 'flex',
          justifyContent: 'between',
          alignItems: 'center',
          borderBottom: '1px solid var(--border-light)',
          paddingBottom: '1.5rem',
          marginBottom: '2rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div>
            <img src="/trofel.svg" alt="icon" style={{width:'5vw'}}/>
            <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', letterSpacing: '0.02em' }}>
              MEU PAINEL
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Logado como: <strong>{user?.nome}</strong> ({user?.email})
            </p>
          </div>
          <div className="dashboard-header-right" style={{ marginLeft: 'auto' }}>
            <div>
              <button 
                className="mobile-menu-toggle" 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
            <div className={`action-buttons ${isMobileMenuOpen ? 'open' : ''}`}>
              {/* Botão Painel Admin — superadmin vendo o painel de participante */}
              {user?.role === 'superadmin' && (
                <button
                  onClick={() => navigateTo('#admin')}
                  className="btn"
                  style={{
                    display: 'flex', gap: '6px', alignItems: 'center',
                    background: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(217,119,6,0.15))',
                    border: '1px solid rgba(245,158,11,0.5)',
                    borderRadius: '6px', padding: '0.5rem 1rem',
                    color: '#f59e0b', cursor: 'pointer', fontWeight: '600',
                    fontSize: '0.85rem', transition: 'all 0.2s', flex: '1 1 auto', justifyContent: 'center'
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'linear-gradient(135deg, rgba(245,158,11,0.35), rgba(217,119,6,0.25))'}
                  onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(217,119,6,0.15))'}
                >
                  <Shield size={15} /> Painel Admin
                </button>
              )}
              <button onClick={handleOpenEditProfile} className="btn btn-secondary" style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '0.5rem 1rem', borderRadius: '6px', flex: '1 1 auto', justifyContent: 'center' }}>
                <Edit size={16} /> Editar Perfil
              </button>
              <button onClick={logout} className="btn btn-secondary" style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '0.5rem 1rem', borderRadius: '6px', flex: '1 1 auto', justifyContent: 'center' }}>
                <LogOut size={16} /> Sair
              </button>
            </div>
          </div>
        </header>

        {/* User Profile Card */}
        <div className="card" style={{ marginBottom: '2rem', display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {user?.foto_url ? (
            <img src={getImgUrl(user?.foto_url)} alt="Profile" style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-medium)' }} />
          ) : (
            <div style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', color: 'var(--text-secondary)', border: '2px solid var(--border-medium)' }}>
              👤
            </div>
          )}
          <div style={{ flex: 1, minWidth: '250px' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              {user?.nome_artistico || user?.apelido || user?.nome}
              <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '4px', border: '1px solid var(--border-light)', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                {user?.role === 'superadmin' ? 'Super Admin' : user?.role || 'Usuário'}
              </span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.25rem', fontSize: '0.9rem' }}><strong>Email:</strong> {user?.email}</p>
            {(user?.crew_grupo || user?.nacionalidade) && (
              <p style={{ color: 'var(--text-secondary)', marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                {user?.crew_grupo && <span><strong>Crew:</strong> {user.crew_grupo}</span>}
                {user?.crew_grupo && user?.nacionalidade && <span> &bull; </span>}
                {user?.nacionalidade && <span><strong>Origem:</strong> {user.nacionalidade}</span>}
              </p>
            )}
            {user?.resumo_artistico && (
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.75rem', fontStyle: 'italic', fontSize: '0.85rem', lineHeight: '1.4' }}>
                "{user.resumo_artistico}"
              </p>
            )}
          </div>
        </div>

        {/* Tabs Navigation */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <button style={tabStyle(activeTab === 'disponiveis')} onClick={() => setActiveTab('disponiveis')}>
            <Trophy size={16} /> Campeonatos Disponíveis
          </button>
          <button style={tabStyle(activeTab === 'meus')} onClick={() => setActiveTab('meus')}>
            <Star size={16} /> Minhas Participações
          </button>
          <button style={tabStyle(activeTab === 'convites')} onClick={() => setActiveTab('convites')}>
            <Send size={16} /> Convites
            {pendingInvites.length > 0 && (
              <span style={{
                backgroundColor: '#ff453a',
                color: '#fff',
                borderRadius: '50%',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.7rem',
                fontWeight: 'bold'
              }}>
                {pendingInvites.length}
              </span>
            )}
          </button>
          <button style={tabStyle(activeTab === 'ligas')} onClick={() => setActiveTab('ligas')}>
            <Layers size={16} /> Ligas
          </button>
        </div>

        {/* Tab: Campeonatos Disponíveis */}
        {activeTab === 'disponiveis' && (
          <>
            <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>TODOS OS CAMPEONATOS</h3>
            {allChampionships.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                Nenhum campeonato cadastrado no momento.
              </div>
            ) : (
              <div className="grid grid-cols-3" style={{ gap: '1.5rem' }}>
                {allChampionships.map((camp) => (
                  <div
                    key={camp.id}
                    className="card"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      minHeight: '240px',
                      border: '1px solid var(--border-medium)',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    {camp.arte_url && (
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '80px',
                        backgroundImage: `url(${getImgUrl(camp.arte_url)})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        opacity: 0.15
                      }} />
                    )}
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                        <h4 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: '600' }}>
                          {camp.nome}
                        </h4>
                        {statusBadge(camp.status)}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                        <Calendar size={14} /> {camp.data}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                        <MapPin size={14} /> {camp.local}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                        <Award size={14} /> {camp.tipo_danca}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                        <Users size={14} /> {camp.total_dancarinos} dançarinos | {camp.formato_disputa}
                      </div>
                      {camp.criador && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                          Organizador: {camp.criador.nome}
                        </div>
                      )}
                    </div>
                    <div style={{
                      marginTop: '1rem',
                      borderTop: '1px solid var(--border-light)',
                      paddingTop: '1rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      position: 'relative',
                      zIndex: 1
                    }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        R$ {camp.preco_inscricao}
                      </span>
                      {camp.ja_participa ? (
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          color: '#34c759',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <Check size={14} /> Participando
                        </span>
                      ) : camp.status_solicitacao === 'pendente' ? (
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          color: '#ffb300',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <Clock size={14} /> Aguardando
                        </span>
                      ) : camp.status_solicitacao === 'rejeitado' ? (
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          color: '#ff453a',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <X size={14} /> Rejeitado
                        </span>
                      ) : camp.status === 'aberto' ? (
                        <button
                          className="btn btn-primary"
                          style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                          onClick={() => handleRequestParticipation(camp.id)}
                          disabled={loadingRequest === camp.id}
                        >
                          {loadingRequest === camp.id ? 'Enviando...' : 'Solicitar Participação'}
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Inscrições encerradas
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Tab: Minhas Participações */}
        {activeTab === 'meus' && (
          <>
            <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>SEUS EVENTOS E CONTRATOS</h3>
            {campeonatos.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                Você não está alocado em nenhum campeonato no momento. Solicite participação na aba "Campeonatos Disponíveis".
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
                      justifyContent: 'between',
                      minHeight: '200px',
                      border: '1px solid var(--border-medium)',
                      transition: 'border-color 0.2s ease'
                    }}
                    onClick={() => navigateTo(`${camp.role_participante}/${camp.id}`)}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                        <h4 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: '600' }}>
                          {camp.nome}
                        </h4>
                        <span style={{
                          fontSize: '0.7rem',
                          fontWeight: 'bold',
                          backgroundColor: 'var(--border-medium)',
                          color: 'var(--text-secondary)',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          textTransform: 'uppercase'
                        }}>
                          {camp.role_participante}
                        </span>
                      </div>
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
                      <span>Cadastro: <strong style={{ color: camp.status_cadastro === 'concluido' ? '#34c759' : '#ffb300' }}>{camp.status_cadastro}</strong></span>
                      <span style={{
                        backgroundColor: 'var(--text-primary)',
                        padding: '4px 10px',
                        borderRadius: '4px',
                        color: 'var(--bg-primary)',
                        fontWeight: 'bold'
                      }}>
                        Acessar Painel
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Tab: Convites */}
        {activeTab === 'convites' && (
          <>
            <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>CONVITES RECEBIDOS</h3>
            {myInvites.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                Nenhum convite recebido.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {myInvites.map((invite) => (
                  <div
                    key={invite.id}
                    className="card"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      border: invite.status === 'pendente' ? '1px solid #ffb300' : '1px solid var(--border-light)',
                      flexWrap: 'wrap',
                      gap: '1rem'
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                        {invite.Campeonato?.nome || 'Campeonato'}
                      </h4>
                      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                        <span><Calendar size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> {invite.Campeonato?.data}</span>
                        <span><MapPin size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> {invite.Campeonato?.local}</span>
                        <span><Award size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> {invite.Campeonato?.tipo_danca}</span>
                      </div>
                      {invite.mensagem && (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontStyle: 'italic' }}>
                          "{invite.mensagem}"
                        </p>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      {invite.status === 'pendente' ? (
                        <>
                          <button
                            className="btn btn-primary"
                            style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                            onClick={() => handleRespondInvite(invite.id, 'aprovado')}
                          >
                            <Check size={14} /> Aceitar
                          </button>
                          <button
                            className="btn btn-danger"
                            style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                            onClick={() => handleRespondInvite(invite.id, 'rejeitado')}
                          >
                            <X size={14} /> Recusar
                          </button>
                        </>
                      ) : (
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          color: invite.status === 'aprovado' ? '#34c759' : '#ff453a'
                        }}>
                          {invite.status === 'aprovado' ? '✓ Aceito' : '✗ Recusado'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Tab: Ligas */}
        {activeTab === 'ligas' && (
          <>
            <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>LIGAS DISPONÍVEIS</h3>
            {ligas.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                Nenhuma liga criada ainda.
              </div>
            ) : (
              <div className="grid grid-cols-3" style={{ gap: '1.5rem' }}>
                {ligas.map((liga) => (
                  <div
                    key={liga.id}
                    className="card"
                    style={{
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      minHeight: '180px',
                      border: '1px solid var(--border-medium)'
                    }}
                    onClick={() => navigateTo(`league/${liga.id}`)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Layers size={20} style={{ color: '#ff9500' }} />
                      <h4 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: '600' }}>
                        {liga.nome}
                      </h4>
                    </div>
                    {liga.descricao && (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                        {liga.descricao.length > 100 ? liga.descricao.slice(0, 100) + '...' : liga.descricao}
                      </p>
                    )}
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                      Organizador: {liga.criadorLiga?.nome}
                    </div>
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
                        color: liga.status === 'ativa' ? '#34c759' : '#8e8e93',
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
          </>
        )}

        {/* Edit Profile Modal */}
        {renderEditProfileModal()}
      </div>
    );
  }

  // ========================
  // CREATOR DASHBOARD
  // ========================

  function renderEditProfileModal() {
    if (!showEditProfileModal) return null;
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
        padding: '1.5rem',
        overflowY: 'auto'
      }}>
        <div style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-medium)',
          borderRadius: '8px',
          padding: '2rem',
          maxWidth: '650px',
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
            ⚙️ Editar Perfil
          </h3>

          <form onSubmit={handleUpdateProfile} className="grid grid-cols-2" style={{ gap: '1rem' }}>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Nome Completo</label>
              <input
                type="text"
                className="form-input"
                value={profileNome}
                onChange={(e) => setProfileNome(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Nova Senha (deixe em branco para não alterar)</label>
              <input
                type="password"
                className="form-input"
                value={profileSenha}
                onChange={(e) => setProfileSenha(e.target.value)}
                placeholder="Nova senha de acesso"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Nome Artístico</label>
              <input
                type="text"
                className="form-input"
                value={profileNomeArtistico}
                onChange={(e) => setProfileNomeArtistico(e.target.value)}
                placeholder="Ex: B-Boy Style"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Apelido</label>
              <input
                type="text"
                className="form-input"
                value={profileApelido}
                onChange={(e) => setProfileApelido(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Grupo / Crew</label>
              <input
                type="text"
                className="form-input"
                value={profileCrewGrupo}
                onChange={(e) => setProfileCrewGrupo(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Idade</label>
              <input
                type="number"
                className="form-input"
                value={profileIdade}
                onChange={(e) => setProfileIdade(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Altura (metros)</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                value={profileAltura}
                onChange={(e) => setProfileAltura(e.target.value)}
                placeholder="Ex: 1.75"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Peso (kg)</label>
              <input
                type="number"
                step="0.1"
                className="form-input"
                value={profilePeso}
                onChange={(e) => setProfilePeso(e.target.value)}
                placeholder="Ex: 70"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Nacionalidade</label>
              <input
                type="text"
                className="form-input"
                value={profileNacionalidade}
                onChange={(e) => setProfileNacionalidade(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Telefone</label>
              <input
                type="text"
                className="form-input"
                value={profileTelefone}
                onChange={(e) => setProfileTelefone(e.target.value)}
                placeholder="(00) 00000-0000"
              />
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Endereço</label>
              <input
                type="text"
                className="form-input"
                value={profileEndereco}
                onChange={(e) => setProfileEndereco(e.target.value)}
                placeholder="Rua, Número, Cidade"
              />
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Foto / Avatar (URL)</label>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, setProfileFotoUrl)}
                  style={{ fontSize: '0.85rem' }}
                />
                <input
                  type="text"
                  className="form-input"
                  style={{ flex: 1 }}
                  value={profileFotoUrl}
                  onChange={(e) => setProfileFotoUrl(e.target.value)}
                  placeholder="Ou insira URL da imagem"
                />
              </div>
              {profileFotoUrl && (
                <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <img src={getImgUrl(profileFotoUrl)} alt="Preview" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-medium)' }} />
                  <span style={{ fontSize: '0.75rem', color: '#34c759' }}>Imagem carregada!</span>
                </div>
              )}
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Resumo Artístico / Mini Bio</label>
              <textarea
                className="form-input"
                value={profileResumoArtistico}
                onChange={(e) => setProfileResumoArtistico(e.target.value)}
                rows={3}
                placeholder="Conte um pouco sobre sua trajetória artística..."
              />
            </div>

            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '0.75rem', justifyContent: 'end', marginTop: '1rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowEditProfileModal(false)}
                disabled={profileUpdating}
                style={{ height: 'auto', padding: '0.5rem 1.25rem' }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={profileUpdating}
                style={{ height: 'auto', padding: '0.5rem 1.5rem' }}
              >
                {profileUpdating ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-light)',
        paddingBottom: '1.5rem',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <img src="/trofel.svg" alt="icon" style={{width:'5vw'}}/>
          <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', letterSpacing: '0.02em' }}>
            MEU PAINEL
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Logado como: <strong>{user?.nome}</strong> ({user?.email})
          </p>
        </div>
        <div className="dashboard-header-right" style={{ marginLeft: 'auto' }}>
          <div>
            <button 
              className="mobile-menu-toggle" 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
          <div className={`action-buttons ${isMobileMenuOpen ? 'open' : ''}`}>
            {/* Botão Painel Admin — apenas superadmin */}
            {user?.role === 'superadmin' && (
              <button
                onClick={() => navigateTo('#admin')}
                className="btn"
                style={{
                  display: 'flex', gap: '6px', alignItems: 'center',
                  background: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(217,119,6,0.15))',
                  border: '1px solid rgba(245,158,11,0.5)',
                  borderRadius: '6px', padding: '0.5rem 1rem',
                  color: '#f59e0b', cursor: 'pointer', fontWeight: '600',
                  fontSize: '0.85rem', transition: 'all 0.2s', flex: '1 1 auto', justifyContent: 'center'
                }}
                onMouseOver={e => e.currentTarget.style.background = 'linear-gradient(135deg, rgba(245,158,11,0.35), rgba(217,119,6,0.25))'}
                onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(217,119,6,0.15))'}
              >
                <Shield size={15} /> Painel Admin
              </button>
            )}
            <button
              onClick={handleOpenEditProfile}
              className="btn btn-secondary"
              style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '0.5rem 1rem', borderRadius: '6px', flex: '1 1 auto', justifyContent: 'center' }}
            >
              <Edit size={16} /> Editar Perfil
            </button>
            {(user?.role === 'creator' || user?.role === 'superadmin') && (
              <>
                <button
                  onClick={handleNovoCampeonato}
                  className="btn btn-primary"
                  style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '0.5rem 1rem', borderRadius: '6px', flex: '1 1 auto', justifyContent: 'center' }}
                >
                  <Plus size={18} /> Novo Campeonato
                </button>
                <button
                  onClick={handleNovaLiga}
                  className="btn btn-primary"
                  style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '0.5rem 1rem', borderRadius: '6px', flex: '1 1 auto', justifyContent: 'center' }}
                >
                  <Plus size={18} /> Nova Liga
                </button>
              </>
            )}
            <button onClick={logout} className="btn btn-secondary" style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '0.5rem 1rem', borderRadius: '6px', flex: '1 1 auto', justifyContent: 'center' }}>
              <LogOut size={16} /> Sair
            </button>
          </div>
        </div>
      </header>

      {/* User Profile Card */}
      <div className="card" style={{ marginBottom: '2rem', display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
        {user?.foto_url ? (
          <img src={getImgUrl(user?.foto_url)} alt="Profile" style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-medium)' }} />
        ) : (
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', color: 'var(--text-secondary)', border: '2px solid var(--border-medium)' }}>
            👤
          </div>
        )}
        <div style={{ flex: 1, minWidth: '250px' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {user?.nome_artistico || user?.apelido || user?.nome}
            <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '4px', border: '1px solid var(--border-light)', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
              {user?.role === 'superadmin' ? 'Super Admin' : user?.role || 'Usuário'}
            </span>
            <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', backgroundColor: 'var(--primary-color)', borderRadius: '4px', textTransform: 'uppercase', color: '#000', fontWeight: 'bold' }}>
              Plano: {user?.plano_status || 'Grátis'}
            </span>
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.5rem', marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {user?.nome && <div><strong>Nome Completo:</strong> {user.nome}</div>}
            {user?.email && <div><strong>Email:</strong> {user.email}</div>}
            {user?.telefone && <div><strong>Telefone:</strong> {user.telefone}</div>}
            {user?.endereco && <div><strong>Endereço:</strong> {user.endereco}</div>}
            {user?.nacionalidade && <div><strong>Origem:</strong> {user.nacionalidade}</div>}
            {user?.idade && <div><strong>Idade:</strong> {user.idade} anos</div>}
            {user?.altura && <div><strong>Altura:</strong> {user.altura}m</div>}
            {user?.peso && <div><strong>Peso:</strong> {user.peso}kg</div>}
            {user?.crew_grupo && <div><strong>Crew/Grupo:</strong> {user.crew_grupo}</div>}
          </div>

          {user?.resumo_artistico && (
            <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
              <p style={{ fontStyle: 'italic', fontSize: '0.85rem', lineHeight: '1.4', margin: 0 }}>
                "{user.resumo_artistico}"
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Create form modal-like view */}
      {showCreateForm && (
        <div className="card" style={{ marginBottom: '2.5rem', animation: 'fadeIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
            Configurar Novo Campeonato
          </h3>
          <form onSubmit={handleCreate} className="grid grid-cols-2" style={{ gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Nome do Campeonato</label>
              <input
                type="text"
                className="form-input"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tipo de Dança (Gênero)</label>
              <input
                type="text"
                className="form-input"
                value={tipoDanca}
                onChange={(e) => setTipoDanca(e.target.value)}
                placeholder="Ex: Breaking, Popping, Hip Hop"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Data do Evento</label>
              <input
                type="date"
                className="form-input"
                value={data}
                onChange={(e) => setData(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Local</label>
              <input
                type="text"
                className="form-input"
                value={local}
                onChange={(e) => setLocal(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Duração Estimada (Horas)</label>
              <input
                type="number"
                className="form-input"
                value={duracao}
                onChange={(e) => setDuracao(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Taxa de Inscrição (R$)</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                value={precoInscricao}
                onChange={(e) => setPrecoInscricao(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Formato de Premiação</label>
              <select
                className="form-input"
                value={formatoPremiacao}
                onChange={(e) => setFormatoPremiacao(e.target.value)}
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
                value={formatoDisputa}
                onChange={(e) => setFormatoDisputa(e.target.value)}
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
              <label className="form-label">Tamanho do Chaveamento (Plano de Utilização)</label>
              <select
                className="form-input"
                value={tamanhoChaveamento}
                onChange={(e) => setTamanhoChaveamento(e.target.value)}
                style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              >
                <option value={4}>Tamanho 4 — Plano Grátis (sem eliminatória)</option>
                <option value={8}>Tamanho 8 — Plano R$ 200,00</option>
                <option value={16}>Tamanho 16+ — Plano R$ 450,00</option>
              </select>
              {user && user.role !== 'superadmin' && parseInt(tamanhoChaveamento) > (user.plano_max_chaveamento || 4) && (
                <div style={{
                  marginTop: '0.5rem',
                  backgroundColor: 'rgba(255,69,58,0.15)',
                  border: '1px solid #ff453a',
                  color: '#ff453a',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '6px',
                  fontSize: '0.8rem'
                }}>
                  ⚠️ Seu plano liberado permite no máximo chaveamento de tamanho {user.plano_max_chaveamento || 4}. Solicite a liberação de um novo plano ao Super Admin para utilizar esta opção.
                </div>
              )}
            </div>
            
            <div className="form-group">
              <label className="form-label">Cor Lado Esquerdo (1º Dançarino)</label>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input type="color" className="form-input" style={{height: '40px', padding: '0.2rem', width: '60px'}} value={corLadoA} onChange={(e) => setCorLadoA(e.target.value)} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Dançarino da esquerda no Telão e chaves.</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Cor Lado Direito (2º Dançarino)</label>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input type="color" className="form-input" style={{height: '40px', padding: '0.2rem', width: '60px'}} value={corLadoB} onChange={(e) => setCorLadoB(e.target.value)} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Dançarino da direita no Telão e chaves.</span>
              </div>
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Arte de Fundo do Telão</label>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, setArteUrl)}
                  style={{ fontSize: '0.85rem' }}
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ou insira URL:</span>
                <input
                  type="text"
                  className="form-input"
                  style={{ flex: 1 }}
                  value={arteUrl}
                  onChange={(e) => setArteUrl(e.target.value)}
                  placeholder="Ex: https://exemplo.com/banner-background.jpg"
                />
              </div>
              {arteUrl && (
                <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <img src={getImgUrl(arteUrl)} alt="Preview" style={{ width: '80px', height: '45px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-medium)' }} />
                  <span style={{ fontSize: '0.75rem', color: '#34c759' }}>Imagem carregada com sucesso!</span>
                </div>
              )}
            </div>
            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', justifyContent: 'end', marginTop: '1rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowCreateForm(false)}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Confirmar Criação
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Championships Grid */}
      {(user?.role === 'creator' || user?.role === 'superadmin') && (
        <>
          <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>SEUS EVENTOS</h3>
      {campeonatos.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Nenhum campeonato criado ainda. Clique em "Novo Campeonato" para começar.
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
                justifyContent: 'between',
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
                justifyContent: 'between',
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
        </>
      )}

      {/* Leagues Section */}
      {(user?.role === 'creator' || user?.role === 'superadmin') && (
        <div style={{ marginTop: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontFamily: 'var(--font-mono)' }}>
            <Layers size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem' }} />
            SUAS LIGAS
          </h3>
        </div>

        {/* Create League Form */}
        {showCreateLeague && (
          <div className="card" style={{ marginBottom: '1.5rem', animation: 'fadeIn 0.3s ease' }}>
            <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              Configurar Nova Liga
            </h3>
            <form onSubmit={handleCreateLeague} className="grid grid-cols-2" style={{ gap: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">Nome da Liga</label>
                <input
                  type="text"
                  className="form-input"
                  value={ligaNome}
                  onChange={(e) => setLigaNome(e.target.value)}
                  placeholder="Ex: Liga Nacional de Breaking 2026"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Data Início</label>
                <input
                  type="date"
                  className="form-input"
                  value={ligaDataInicio}
                  onChange={(e) => setLigaDataInicio(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Data Fim</label>
                <input
                  type="date"
                  className="form-input"
                  value={ligaDataFim}
                  onChange={(e) => setLigaDataFim(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Arte / Banner (URL)</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, setLigaArteUrl)}
                    style={{ fontSize: '0.8rem' }}
                  />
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

        {ligas.filter(l => l.criador_id === user?.id).length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            Nenhuma liga criada. Clique em "Nova Liga" para criar uma que agrupe seus campeonatos.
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
                  <Layers size={20} style={{ color: '#ff9500' }} />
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
                    color: liga.status === 'ativa' ? '#34c759' : '#8e8e93',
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
      )}

      {/* Edit Profile Modal */}
      {renderEditProfileModal()}

      {/* Modal de Solicitação de Permissão de Criador */}
      {showPermissionModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          backgroundColor: 'rgba(0,0,0,0.8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '1rem', animation: 'fadeIn 0.2s ease'
        }}>
          <div style={{
            background: 'linear-gradient(145deg, #0f172a, #1e1b4b)',
            border: '1px solid rgba(167,139,250,0.3)',
            borderRadius: '20px', padding: '2.5rem',
            maxWidth: '500px', width: '100%',
            boxShadow: '0 30px 70px rgba(0,0,0,0.7)',
            textAlign: 'center'
          }}>

            {/* Ícone */}
            <div style={{
              width: '72px', height: '72px', borderRadius: '50%',
              background: creatorRequestStatus === 'pendente'
                ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                : creatorRequestStatus === 'rejeitado'
                ? 'linear-gradient(135deg, #ef4444, #b91c1c)'
                : 'linear-gradient(135deg, #a78bfa, #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 1.5rem', fontSize: '2rem',
              boxShadow: '0 0 32px rgba(167,139,250,0.4)'
            }}>
              {creatorRequestStatus === 'pendente' ? '⏳'
                : creatorRequestStatus === 'rejeitado' ? '❌'
                : '🏆'}
            </div>

            {/* Título dinâmico */}
            {creatorRequestStatus === 'pendente' ? (
              <>
                <h2 style={{ fontFamily: 'var(--font-mono)', color: '#f59e0b', marginBottom: '0.75rem', fontSize: '1.2rem' }}>
                  AGUARDANDO APROVAÇÃO
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.75rem', lineHeight: 1.6 }}>
                  Sua solicitação para se tornar criador já foi enviada e está <strong style={{ color: '#f59e0b' }}>aguardando análise</strong> do administrador.
                  <br /><br />
                  Você será notificado assim que houver uma resposta.
                </p>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <a href="https://wa.me/5541992764459" target="_blank" rel="noopener noreferrer"
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)',
                      borderRadius: '10px', padding: '0.65rem', color: '#4ade80',
                      textDecoration: 'none', fontWeight: '600', fontSize: '0.85rem'
                    }}>
                    📱 WhatsApp
                  </a>
                  <button onClick={() => setShowPermissionModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                    Fechar
                  </button>
                </div>
              </>
            ) : creatorRequestStatus === 'rejeitado' ? (
              <>
                <h2 style={{ fontFamily: 'var(--font-mono)', color: '#f87171', marginBottom: '0.75rem', fontSize: '1.2rem' }}>
                  SOLICITAÇÃO REJEITADA
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.75rem', lineHeight: 1.6 }}>
                  Sua solicitação anterior foi rejeitada. Você pode enviar uma nova solicitação ou entrar em contato diretamente com o administrador.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="Descreva por que deseja criar campeonatos e ligas..."
                    value={creatorRequestMsg}
                    onChange={e => setCreatorRequestMsg(e.target.value)}
                    style={{ resize: 'none', fontSize: '0.9rem' }}
                  />
                  <button
                    onClick={handleSendCreatorRequest}
                    disabled={creatorRequestSending}
                    style={{
                      background: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
                      border: 'none', borderRadius: '10px', padding: '0.7rem',
                      color: '#fff', fontWeight: '700', cursor: 'pointer', fontSize: '0.95rem'
                    }}
                  >
                    {creatorRequestSending ? 'Enviando...' : '📤 Reenviar Solicitação'}
                  </button>
                  <button onClick={() => setShowPermissionModal(false)} className="btn btn-secondary">
                    Fechar
                  </button>
                </div>
              </>
            ) : creatorRequestSent ? (
              <>
                <h2 style={{ fontFamily: 'var(--font-mono)', color: '#34d399', marginBottom: '0.75rem', fontSize: '1.2rem' }}>
                  SOLICITAÇÃO ENVIADA! ✅
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.75rem', lineHeight: 1.6 }}>
                  Sua solicitação foi enviada com sucesso! O administrador irá analisá-la em breve.
                </p>
                <button onClick={() => setShowPermissionModal(false)} className="btn btn-secondary" style={{ width: '100%' }}>
                  Fechar
                </button>
              </>
            ) : (
              <>
                <h2 style={{ fontFamily: 'var(--font-mono)', color: '#a78bfa', marginBottom: '0.75rem', fontSize: '1.3rem', letterSpacing: '0.05em' }}>
                  SOLICITAR PERMISSÃO DE CRIADOR
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.6, fontSize: '0.95rem' }}>
                  Para criar campeonatos e ligas, você precisa da aprovação do administrador.
                  Envie sua solicitação abaixo:
                </p>

                <textarea
                  className="form-input"
                  rows={4}
                  placeholder="Explique brevemente por que deseja criar campeonatos e ligas (opcional)..."
                  value={creatorRequestMsg}
                  onChange={e => setCreatorRequestMsg(e.target.value)}
                  style={{ resize: 'none', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'left' }}
                />

                {/* Contatos alternativos */}
                <div style={{
                  display: 'flex', gap: '0.5rem', marginBottom: '1.25rem'
                }}>
                  <a href="mailto:marceloolimpiofbc@gmail.com"
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                      background: 'rgba(96,165,250,0.08)', border: '1px solid rgba(96,165,250,0.2)',
                      borderRadius: '8px', padding: '0.5rem', color: '#60a5fa',
                      textDecoration: 'none', fontSize: '0.8rem', fontWeight: '600'
                    }}>
                    📧 E-mail
                  </a>
                  <a href="https://wa.me/5541992764459" target="_blank" rel="noopener noreferrer"
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                      background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)',
                      borderRadius: '8px', padding: '0.5rem', color: '#4ade80',
                      textDecoration: 'none', fontSize: '0.8rem', fontWeight: '600'
                    }}>
                    📱 WhatsApp
                  </a>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => setShowPermissionModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                    Cancelar
                  </button>
                  <button
                    onClick={handleSendCreatorRequest}
                    disabled={creatorRequestSending}
                    style={{
                      flex: 2,
                      background: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
                      border: 'none', borderRadius: '8px', padding: '0.65rem 1rem',
                      color: '#fff', fontWeight: '700', cursor: 'pointer',
                      fontSize: '0.95rem', transition: 'opacity 0.2s'
                    }}
                    onMouseOver={e => e.currentTarget.style.opacity = '0.85'}
                    onMouseOut={e => e.currentTarget.style.opacity = '1'}
                  >
                    {creatorRequestSending ? 'Enviando...' : '📤 Enviar Solicitação'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
