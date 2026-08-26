import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { ArrowLeft, UserPlus, DollarSign, Tv, Play, Award, ShieldAlert, Heart, Copy, Check, Star, StarOff, Image, User, Edit, Trash2, List, Settings, Search, Users, Plus, CheckCircle2, Menu, X, Mail } from 'lucide-react';
import { useModal } from '../context/ModalContext';
import { getImgUrl } from '../utils/imageUrl';
import { getApiBaseUrl, getRegistrationUrl } from '../utils/apiConfig';
import SponsorHeaderSlider from '../components/SponsorHeaderSlider';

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
  const [editCorLadoA, setEditCorLadoA] = useState('#ffb300');
  const [editCorLadoB, setEditCorLadoB] = useState('#3b82f6');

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

  // Sponsor Edit state & slider tempo
  const [showEditSponsorModal, setShowEditSponsorModal] = useState(false);
  const [editSponLinkId, setEditSponLinkId] = useState(null);
  const [editSponNome, setEditSponNome] = useState('');
  const [editSponLogo, setEditSponLogo] = useState('');
  const [editSponLink, setEditSponLink] = useState('');
  const [editSponTipo, setEditSponTipo] = useState('Financeiro');
  const [editSponValor, setEditSponValor] = useState(0);
  const [editSponDesc, setEditSponDesc] = useState('');
  const [tempoSliderSponsors, setTempoSliderSponsors] = useState(5);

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

  // System Users / Dancers list for selection
  const [systemUsers, setSystemUsers] = useState([]);
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all'); // 'all', 'dancer', 'judge', 'dj', 'mc', 'production'
  const [selectedSystemUser, setSelectedSystemUser] = useState(null);
  const [loadingSystemUsers, setLoadingSystemUsers] = useState(false);
  const [cardRoles, setCardRoles] = useState({});

  // Championship Collaborators / Permissions states
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [permissionsList, setPermissionsList] = useState([]);
  const [newPermEmail, setNewPermEmail] = useState('');
  const [loadingPerm, setLoadingPerm] = useState(false);

  // Section tabs state
  const [activeSection, setActiveSection] = useState('solicitacoes');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const fetchPermissions = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/permissions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPermissionsList(Array.isArray(data) ? data : []);
      } else {
        setPermissionsList([]);
      }
    } catch (err) {
      console.error(err);
      setPermissionsList([]);
    }
  };

  const isManager = user?.role === 'superadmin' || user?.role === 'admin' || user?.id === camp?.criador_id || permissionsList.some(p => p.usuario_id === user?.id);


  const handleAddPermission = async (e) => {
    e.preventDefault();
    if (!newPermEmail) return;
    setLoadingPerm(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/permissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email: newPermEmail })
      });
      const data = await res.json();
      if (res.ok) {
        showAlert('SUCESSO', data.message || 'Permissão concedida com sucesso!');
        setNewPermEmail('');
        fetchPermissions();
      } else {
        showAlert('ERRO', data.error || 'Erro ao conceder permissão.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    } finally {
      setLoadingPerm(false);
    }
  };

  const handleRemovePermission = async (userId) => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/permissions/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        showAlert('SUCESSO', data.message || 'Permissão revogada com sucesso!');
        fetchPermissions();
      } else {
        showAlert('ERRO', data.error || 'Erro ao revogar permissão.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    }
  };

  const fetchSystemUsers = async () => {
    if (!token) return;
    setLoadingSystemUsers(true);
    try {
      let res = await fetch(`${getApiBaseUrl()}/api/users/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        res = await fetch(`${getApiBaseUrl()}/api/users/dancers`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      if (res.ok) {
        const data = await res.json();
        setSystemUsers(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Erro ao carregar dançarinos do sistema:', err);
    } finally {
      setLoadingSystemUsers(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchSystemUsers();
    }
  }, [token, showAddParticipant]);

  const handleSelectSystemUser = (u, customRole) => {
    setSelectedSystemUser(u);
    setPartEmail(u.email);
    setPartNomeArtistico(u.nome_artistico || u.nome || '');
    setPartFotoUrl(u.foto_url || '');
    const defaultRole = u.role === 'dancer' || u.role === 'dancarino' ? 'dancarino'
      : u.role === 'judge' || u.role === 'jurado' ? 'jurado'
      : u.role === 'dj' ? 'dj'
      : u.role === 'mc' || u.role === 'apresentador' ? 'mc'
      : 'producao';
    setPartRole(customRole || cardRoles[u.id] || defaultRole);
  };

  const handleQuickAddParticipant = async (u, customRole) => {
    try {
      const defaultRole = u.role === 'dancer' || u.role === 'dancarino' ? 'dancarino'
        : u.role === 'judge' || u.role === 'jurado' ? 'jurado'
        : u.role === 'dj' ? 'dj'
        : u.role === 'mc' || u.role === 'apresentador' ? 'mc'
        : 'producao';
      const targetRole = customRole || cardRoles[u.id] || defaultRole;

      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/participants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          email: u.email,
          role: targetRole,
          sub_role: '',
          cache_valor: 0,
          status_pagamento: 'Pendente',
          nome_artistico: u.nome_artistico || u.nome,
          foto_url: u.foto_url || null
        })
      });

      if (res.ok) {
        showAlert('SUCESSO', `${u.nome_artistico || u.nome} foi adicionado(a) como ${targetRole.toUpperCase()}!`);
        fetchDetails();
      } else {
        const errData = await res.json();
        showAlert('ERRO', errData.error || 'Erro ao adicionar participante');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro na conexão ao adicionar.');
    }
  };

  const handleQuickUpdateRole = async (participantId, newRole) => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/participants/${participantId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });

      if (res.ok) {
        fetchDetails();
      } else {
        const errData = await res.json();
        showAlert('ERRO', errData.error || 'Erro ao alterar função.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro na conexão.');
    }
  };

  const fetchDetails = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCamp(data);
        if (data.tempo_slider_patrocinadores) {
          setTempoSliderSponsors(data.tempo_slider_patrocinadores);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
    fetchPermissions();
  }, [championshipId, token]);

  // Online participants tracking
  const [onlineUserIds, setOnlineUserIds] = useState([]);

  useEffect(() => {
    if (!socket || !championshipId) return;

    socket.emit('join_championship', {
      championshipId,
      userId: user?.id,
      role: user?.role
    });

    socket.on('online_participants_updated', (data) => {
      if (data && String(data.championshipId) === String(championshipId)) {
        setOnlineUserIds((data.onlineUserIds || []).map(String));
      }
    });

    socket.on('participant_updated', () => {
      fetchDetails();
    });

    return () => {
      socket.off('online_participants_updated');
      socket.off('participant_updated');
    };
  }, [socket, championshipId, user]);

  useEffect(() => {
    const handleOpenPermissions = () => {
      setShowPermissionsModal(true);
      fetchPermissions();
    };
    const handleDeleteChampionshipAction = () => {
      handleDeleteChampionship();
    };
    const handleGenerateBracketAction = () => {
      handleGenerateBracket();
    };

    window.addEventListener('fm:open-permissions', handleOpenPermissions);
    window.addEventListener('fm:delete-championship', handleDeleteChampionshipAction);
    window.addEventListener('fm:generate-bracket', handleGenerateBracketAction);

    return () => {
      window.removeEventListener('fm:open-permissions', handleOpenPermissions);
      window.removeEventListener('fm:delete-championship', handleDeleteChampionshipAction);
      window.removeEventListener('fm:generate-bracket', handleGenerateBracketAction);
    };
  }, [championshipId]);

  const toggleBypass = async (participantId) => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/participants/${participantId}/toggle-bypass`, {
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
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/participants`, {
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
    if (!sponNome) {
      showAlert('AVISO', 'Por favor, digite o nome/razão social do apoiador.');
      return;
    }
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/sponsors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome_social: sponNome,
          logo_url: sponLogo || '',
          link_social: sponLink || '',
          tipo_apoio: sponTipo || 'Financeiro',
          valor_apoio: parseFloat(sponValor) || 0,
          descricao_ajuda: sponDesc || ''
        })
      });

      if (res.ok) {
        showAlert('SUCESSO', 'Patrocinador/Apoiador adicionado com sucesso!');
        setSponNome('');
        setSponLogo('');
        setSponLink('');
        setSponValor(0);
        setSponDesc('');
        setShowAddSponsor(false);
        fetchDetails();
      } else {
        const errData = await res.json();
        showAlert('ERRO', errData.error || 'Erro ao adicionar patrocinador');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao adicionar patrocinador.');
    }
  };

  const handleSaveTempoSlider = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          tempo_slider_patrocinadores: parseInt(tempoSliderSponsors) || 5
        })
      });

      if (res.ok) {
        showAlert('SUCESSO', 'Tempo do slider de patrocinadores atualizado com sucesso!');
        fetchDetails();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao atualizar tempo do slider.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    }
  };

  const handleOpenEditSponsor = (pat) => {
    const details = pat.detalhesSponsor || pat;
    setEditSponLinkId(pat.id);
    setEditSponNome(details.nome_social || '');
    setEditSponLogo(details.logo_url || '');
    setEditSponLink(details.link_social || '');
    setEditSponTipo(pat.tipo_apoio || 'Financeiro');
    setEditSponValor(pat.valor_apoio || 0);
    setEditSponDesc(pat.descricao_ajuda || '');
    setShowEditSponsorModal(true);
  };

  const handleUpdateSponsor = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/sponsors/${editSponLinkId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome_social: editSponNome,
          logo_url: editSponLogo,
          link_social: editSponLink,
          tipo_apoio: editSponTipo,
          valor_apoio: parseFloat(editSponValor) || 0,
          descricao_ajuda: editSponDesc
        })
      });

      if (res.ok) {
        showAlert('SUCESSO', 'Patrocinador atualizado com sucesso!');
        setShowEditSponsorModal(false);
        fetchDetails();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao atualizar patrocinador.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    }
  };

  const handleDeleteSponsor = async (linkId) => {
    const confirmed = await showConfirm('REMOVER PATROCINADOR', 'Tem certeza que deseja remover este patrocinador?');
    if (!confirmed) return;

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/sponsors/${linkId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        showAlert('SUCESSO', 'Patrocinador removido com sucesso!');
        fetchDetails();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao remover patrocinador.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    }
  };

  const copyQRLink = (participantLinkId) => {
    const registrationLink = getRegistrationUrl(participantLinkId, camp?.localIp);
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
      const res = await fetch(`${getApiBaseUrl()}/api/participants/${editPartId}`, {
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
      const res = await fetch(`${getApiBaseUrl()}/api/participants/${participantId}`, {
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
      const res = await fetch(`${getApiBaseUrl()}/api/participants/${manPartId}/complete`, {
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
      const res = await fetch(`${getApiBaseUrl()}/api/battles/generate-bracket`, {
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
    setEditTamanhoChaveamento(camp.tamanho_chaveamento || user?.plano_max_chaveamento || 4);
    setEditTaxaRateio(camp.taxa_rateio_organizacao || 0);
    setEditArteUrl(camp.arte_url || '');
    setEditCorLadoA(camp.cor_lado_a || '#ffb300');
    setEditCorLadoB(camp.cor_lado_b || '#3b82f6');
    setShowEditForm(true);
  };

  const handleUpdateChampionship = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}`, {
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
          duracao_horas: parseInt(editDuracao) || 4,
          preco_inscricao: parseFloat(editPrecoInscricao) || 0,
          formato_premiacao: editFormatoPremiacao,
          formato_disputa: editFormatoDisputa,
          tamanho_chaveamento: parseInt(editTamanhoChaveamento) || 4,
          taxa_rateio_organizacao: parseFloat(editTaxaRateio) || 0,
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
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}`, {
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
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-primary, #ffffff)',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🔄</div>
        <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Carregando detalhes do campeonato...</div>
      </div>
    );
  }

  if (!camp) {
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-primary, #ffffff)',
        fontFamily: 'var(--font-mono)',
        gap: '1rem'
      }}>
        <div style={{ fontSize: '2.5rem' }}>⚠️</div>
        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-danger)' }}>Campeonato não encontrado ou sem acesso.</div>
        <button onClick={() => navigateTo('dashboard')} className="btn btn-secondary" style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <ArrowLeft size={16} /> Voltar ao Painel
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Horizontal Section Tabs */}
      <div className="horizontal-tabs-container" style={{ display: 'flex', gap: '0.5rem', borderBottom: '2px solid var(--border-medium)', marginBottom: '1.5rem', overflowX: 'auto', overflowY: 'hidden' }}>
        {[
          { id: 'solicitacoes', label: 'Solicitações e Convites', icon: <Mail size={14} /> },
          { id: 'participantes', label: 'Participantes e Equipe', icon: <Users size={14} /> },
          { id: 'patrocinadores', label: 'Patrocinadores / Apoios', icon: <Heart size={14} /> },
          (isManager) && { id: 'editar', label: 'Editar Campeonato', icon: <Settings size={14} /> }
        ].filter(Boolean).map(tab => (
          <button
            key={tab.id}
            className={activeSection === tab.id ? 'active-tab' : ''}
            onClick={() => {
              setActiveSection(tab.id);
              if (tab.id === 'editar') {
                openEditForm();
              }
            }}
            style={{
              padding: '0.5rem 0.8rem',
              fontSize: '0.75rem',
              fontWeight: activeSection === tab.id ? '600' : '500',
              fontFamily: 'var(--font-mono)',
              background: 'none',
              border: 'none',
              borderBottom: activeSection === tab.id ? '2px solid var(--color-primary)' : '2px solid transparent',
              marginBottom: '-2px',
              color: activeSection === tab.id ? 'var(--color-primary)' : 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              transition: 'color 0.2s, border-color 0.2s',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center' }}>{tab.icon}</span> 
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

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

          <div className="dashboard-header-right" style={{ marginLeft: 'auto' }}>
            <div>
              <button 
                className="mobile-menu-toggle" 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Note: Action buttons moved to Sidebar.jsx */}

      {/* Tab Content */}
      {activeSection === 'editar' && (
        <div className="card" style={{ marginBottom: '2rem', border: '1px solid var(--color-primary)', animation: 'fadeIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem', fontFamily: 'var(--font-mono)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            ⚙️ EDITAR CONFIGURAÇÕES DO CAMPEONATO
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
                <option value="7_to_smoke">7 to Smoke</option>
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
              <label className="form-label">Arte de Fundo / Banner do Campeonato</label>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, setEditArteUrl, 'championships')}
                  style={{ fontSize: '0.85rem' }}
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ou insira URL:</span>
                <input
                  type="text"
                  className="form-input"
                  style={{ flex: 1 }}
                  value={editArteUrl}
                  onChange={(e) => setEditArteUrl(e.target.value)}
                  placeholder="https://exemplo.com/banner-background.jpg"
                />
              </div>
              {editArteUrl && (
                <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <img
                    src={getImgUrl(editArteUrl)}
                    alt="Preview Banner"
                    style={{ height: '60px', width: '120px', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--border-medium)' }}
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>Banner/Arte de fundo carregado com sucesso!</span>
                </div>
              )}
            </div>
            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', justifyContent: 'end', marginTop: '1rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowEditForm(false);
                  setActiveSection('solicitacoes');
                }}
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

      {activeSection === 'solicitacoes' && (
        <ParticipationRequestsSection championshipId={championshipId} token={token} showAlert={showAlert} fetchDetails={fetchDetails} />
      )}

      {activeSection === 'participantes' && (
      <div style={{ width: '100%' }}>
        
        {/* Participants Side */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem' }}>PARTICIPANTES E EQUIPE</h3>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  setShowAddParticipant(!showAddParticipant);
                  fetchSystemUsers();
                }}
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', borderColor: 'var(--color-primary)', color: 'var(--color-primary)', fontWeight: 'bold' }}
              >
                <Users size={14} /> Dançarinos do Sistema ({systemUsers.length})
              </button>
              <button onClick={() => setShowAddParticipant(!showAddParticipant)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                <UserPlus size={14} /> {showAddParticipant ? 'Fechar' : 'Adicionar'}
              </button>
            </div>
          </div>

          {showAddParticipant && (
            <div>
              {/* Painel: Lista com todos os dançarinos cadastrados no sistema */}
              <div style={{
                backgroundColor: 'var(--bg-secondary)',
                padding: '1.25rem',
                borderRadius: '8px',
                border: '1px solid var(--border-medium)',
                marginBottom: '1.5rem',
                boxShadow: '0 4px 16px rgba(0,0,0,0.2)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontFamily: 'var(--font-mono)', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)' }}>
                      <Users size={16} /> DANÇARINOS E USUÁRIOS CADASTRADOS NO SISTEMA
                    </h4>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      Selecione um dançarino na lista abaixo para editar cache/função ou clique em "+ Adicionar Direto" para inclusão instantânea.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={fetchSystemUsers}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}
                  >
                    🔄 Atualizar Lista
                  </button>
                </div>

                {/* Filtros de Categoria */}
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                  {[
                    { id: 'all', label: `Todos (${systemUsers.length})` },
                    { id: 'dancer', label: 'Dançarinos' },
                    { id: 'judge', label: 'Jurados' },
                    { id: 'dj', label: 'DJs' },
                    { id: 'mc', label: 'MCs' },
                    { id: 'production', label: 'Produção' }
                  ].map(tabItem => (
                    <button
                      key={tabItem.id}
                      type="button"
                      onClick={() => setRoleFilter(tabItem.id)}
                      style={{
                        padding: '0.35rem 0.8rem',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        border: roleFilter === tabItem.id ? '1px solid var(--color-primary)' : '1px solid var(--border-light)',
                        backgroundColor: roleFilter === tabItem.id ? 'rgba(255, 179, 0, 0.15)' : 'var(--bg-primary)',
                        color: roleFilter === tabItem.id ? 'var(--color-primary)' : 'var(--text-secondary)',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {tabItem.label}
                    </button>
                  ))}
                </div>

                {/* Input de Busca */}
                <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="🔍 Pesquisar dançarino por nome, nome artístico, e-mail ou crew..."
                    value={searchUserQuery}
                    onChange={(e) => setSearchUserQuery(e.target.value)}
                    style={{ paddingLeft: '2.4rem', fontSize: '0.85rem' }}
                  />
                  <Search size={16} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                </div>

                {/* Grid da Lista de Dançarinos */}
                {loadingSystemUsers ? (
                  <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Carregando lista de dançarinos cadastrados no sistema...
                  </div>
                ) : (
                  (() => {
                    const filteredList = systemUsers.filter(u => {
                      if (roleFilter === 'dancer' && u.role !== 'dancer' && u.role !== 'dancarino' && u.role !== 'user' && u.role) return false;
                      if (roleFilter === 'judge' && u.role !== 'judge') return false;
                      if (roleFilter === 'dj' && u.role !== 'dj') return false;
                      if (roleFilter === 'mc' && u.role !== 'mc') return false;
                      if (roleFilter === 'production' && u.role !== 'production' && u.role !== 'producao') return false;
                      if (!searchUserQuery.trim()) return true;
                      const query = searchUserQuery.toLowerCase();
                      const nome = (u.nome || '').toLowerCase();
                      const artistico = (u.nome_artistico || '').toLowerCase();
                      const email = (u.email || '').toLowerCase();
                      const crew = (u.crew_grupo || '').toLowerCase();
                      return nome.includes(query) || artistico.includes(query) || email.includes(query) || crew.includes(query);
                    });

                    if (filteredList.length === 0) {
                      return (
                        <div style={{ padding: '1.5rem', textAlign: 'center', backgroundColor: 'var(--bg-primary)', borderRadius: '6px', border: '1px dashed var(--border-medium)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          Nenhum dançarino encontrado com este filtro na lista do sistema.
                        </div>
                      );
                    }

                    return (
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
                        gap: '0.85rem',
                        maxHeight: '400px',
                        overflowY: 'auto',
                        paddingRight: '0.3rem'
                      }}>
                        {filteredList.map(u => {
                          const isAlreadyAdded = camp.participantes?.some(p =>
                            p.detalhesUsuario?.email?.toLowerCase() === u.email?.toLowerCase() ||
                            p.email?.toLowerCase() === u.email?.toLowerCase() ||
                            p.usuario_id === u.id
                          );
                          const isSelected = selectedSystemUser?.id === u.id;

                          const roleLabel = {
                            superadmin: 'Super Admin',
                            creator: 'Criador',
                            dancer: 'Dançarino',
                            dancarino: 'Dançarino',
                            judge: 'Jurado',
                            jurado: 'Jurado',
                            dj: 'DJ',
                            mc: 'MC',
                            apresentador: 'MC',
                            production: 'Produção',
                            producao: 'Produção'
                          }[u.role] || u.role || 'Usuário';

                          return (
                            <div
                              key={u.id}
                              style={{
                                backgroundColor: isAlreadyAdded
                                  ? 'rgba(52, 199, 89, 0.08)'
                                  : isSelected
                                  ? 'rgba(255, 179, 0, 0.12)'
                                  : 'rgba(255, 255, 255, 0.03)',
                                border: isAlreadyAdded
                                  ? '1px solid rgba(52, 199, 89, 0.4)'
                                  : isSelected
                                  ? '1px solid var(--color-primary)'
                                  : '1px solid rgba(255, 255, 255, 0.08)',
                                borderRadius: '10px',
                                padding: '0.9rem 1rem',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                gap: '0.75rem',
                                transition: 'all 0.2s ease',
                                boxShadow: isSelected ? '0 0 12px rgba(255, 179, 0, 0.2)' : 'none'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                {u.foto_url ? (
                                  <img
                                    src={getImgUrl(u.foto_url)}
                                    alt=""
                                    style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.1)' }}
                                  />
                                ) : (
                                  <div style={{
                                    width: '42px',
                                    height: '42px',
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #2c2c3e, #1a1a28)',
                                    border: '1px solid rgba(255, 179, 0, 0.3)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--color-primary)',
                                    fontWeight: '800',
                                    fontSize: '0.95rem'
                                  }}>
                                    {(u.nome_artistico || u.nome || 'U').charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <div style={{ overflow: 'hidden', flex: 1 }}>
                                  <div style={{ fontWeight: '700', fontSize: '0.92rem', color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {u.nome_artistico || u.nome}
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.6)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '1px' }}>
                                    {u.email}
                                  </div>
                                  {u.crew_grupo && (
                                    <div style={{ fontSize: '0.7rem', color: 'var(--color-primary)', fontWeight: '600', marginTop: '2px' }}>
                                      Crew: {u.crew_grupo}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '0.65rem', gap: '0.5rem' }}>
                                {(() => {
                                  const defaultRole = u.role === 'dancer' || u.role === 'dancarino' ? 'dancarino'
                                    : u.role === 'judge' || u.role === 'jurado' ? 'jurado'
                                    : u.role === 'dj' ? 'dj'
                                    : u.role === 'mc' || u.role === 'apresentador' ? 'mc'
                                    : u.role === 'production' || u.role === 'producao' ? 'producao'
                                    : 'dancarino';
                                  const currentRole = cardRoles[u.id] || defaultRole;

                                  return (
                                    <select
                                      value={currentRole}
                                      onChange={(e) => {
                                        const newRole = e.target.value;
                                        setCardRoles(prev => ({ ...prev, [u.id]: newRole }));
                                        if (isSelected) setPartRole(newRole);
                                      }}
                                      style={{
                                        fontSize: '0.68rem',
                                        padding: '3px 8px',
                                        borderRadius: '6px',
                                        backgroundColor: 'rgba(255, 179, 0, 0.12)',
                                        color: 'var(--color-primary)',
                                        border: '1px solid rgba(255, 179, 0, 0.3)',
                                        fontWeight: '700',
                                        letterSpacing: '0.03em',
                                        cursor: 'pointer',
                                        outline: 'none'
                                      }}
                                      title="Alterar função antes de adicionar ao campeonato"
                                    >
                                      <option value="dancarino" style={{ background: '#1a1a2e', color: '#fff' }}>DANÇARINO</option>
                                      <option value="jurado" style={{ background: '#1a1a2e', color: '#fff' }}>JURADO</option>
                                      <option value="producao" style={{ background: '#1a1a2e', color: '#fff' }}>PRODUÇÃO</option>
                                      <option value="dj" style={{ background: '#1a1a2e', color: '#fff' }}>DJ</option>
                                      <option value="mc" style={{ background: '#1a1a2e', color: '#fff' }}>MC</option>
                                    </select>
                                  );
                                })()}

                                {isAlreadyAdded ? (
                                  <span style={{
                                    fontSize: '0.75rem',
                                    color: 'var(--color-success)',
                                    fontWeight: '700',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    whiteSpace: 'nowrap'
                                  }}>
                                    ✓ Adicionado
                                  </span>
                                ) : (
                                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexShrink: 0 }}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const defaultRole = u.role === 'dancer' || u.role === 'dancarino' ? 'dancarino'
                                          : u.role === 'judge' || u.role === 'jurado' ? 'jurado'
                                          : u.role === 'dj' ? 'dj'
                                          : u.role === 'mc' || u.role === 'apresentador' ? 'mc'
                                          : 'producao';
                                        handleSelectSystemUser(u, cardRoles[u.id] || defaultRole);
                                      }}
                                      className="btn btn-secondary"
                                      style={{
                                        fontSize: '0.73rem',
                                        padding: '0.35rem 0.65rem',
                                        whiteSpace: 'nowrap',
                                        borderColor: isSelected ? 'var(--color-primary)' : 'rgba(255,255,255,0.15)',
                                        color: isSelected ? 'var(--color-primary)' : 'var(--text-secondary)'
                                      }}
                                      title="Selecionar para editar detalhes"
                                    >
                                      {isSelected ? '✓ Selecionado' : 'Selecionar'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const defaultRole = u.role === 'dancer' || u.role === 'dancarino' ? 'dancarino'
                                          : u.role === 'judge' || u.role === 'jurado' ? 'jurado'
                                          : u.role === 'dj' ? 'dj'
                                          : u.role === 'mc' || u.role === 'apresentador' ? 'mc'
                                          : 'producao';
                                        handleQuickAddParticipant(u, cardRoles[u.id] || defaultRole);
                                      }}
                                      className="btn btn-primary"
                                      style={{
                                        fontSize: '0.73rem',
                                        padding: '0.35rem 0.65rem',
                                        fontWeight: '700',
                                        whiteSpace: 'nowrap',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '3px'
                                      }}
                                      title="Adicionar instantaneamente à competição"
                                    >
                                      + Adicionar
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()
                )}
              </div>

              <form onSubmit={handleAddParticipant} style={{
                backgroundColor: 'var(--bg-secondary)',
                padding: '1.25rem',
                borderRadius: '6px',
                border: '1px solid var(--border-medium)',
                marginBottom: '1.5rem'
              }}>
                <h4 style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>Adicionar ou Personalizar Colaborador / Dançarino</h4>
                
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
                      <img src={getImgUrl(partFotoUrl)} alt="Preview" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-medium)' }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>Imagem carregada!</span>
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
            </div>
          )}


          {/* Participants List Header with Online Counter */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Total: <strong>{camp.participantes?.length || 0}</strong> participantes
            </span>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'rgba(34, 197, 94, 0.12)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              padding: '3px 10px',
              borderRadius: '20px',
              fontSize: '0.75rem',
              fontWeight: '700',
              color: 'var(--color-success)'
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-success)', boxShadow: '0 0 8px var(--color-success)' }} />
              {camp.participantes?.filter(p => onlineUserIds.includes(String(p.usuario_id))).length || 0} ONLINE AGORA
            </div>
          </div>

          {/* Participants List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {camp.participantes?.length === 0 ? (
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Nenhum participante adicionado.</p>
            ) : (
              camp.participantes?.map((p) => {
                const isOnline = onlineUserIds.includes(String(p.usuario_id));
                return (
                <div key={p.id} style={{
                  padding: '1rem',
                  border: `1px solid ${isOnline ? 'rgba(34, 197, 94, 0.3)' : 'var(--border-light)'}`,
                  borderRadius: '6px',
                  backgroundColor: 'var(--bg-secondary)',
                  display: 'flex',
                  justifyContent: 'between',
                  alignItems: 'center',
                  transition: 'border-color 0.3s ease'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ position: 'relative' }}>
                      {p.detalhesUsuario?.foto_url ? (
                        <img
                          src={getImgUrl(p.detalhesUsuario.foto_url)}
                          alt="Avatar"
                          style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: `2px solid ${isOnline ? 'var(--color-success)' : 'var(--border-medium)'}` }}
                        />
                      ) : (
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--border-light)', display: 'flex', justifyContent: 'center', alignItems: 'center', border: `2px solid ${isOnline ? 'var(--color-success)' : 'transparent'}` }}>
                          <User size={18} style={{ color: 'var(--text-secondary)' }} />
                        </div>
                      )}
                      <span style={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: isOnline ? 'var(--color-success)' : '#666',
                        border: '2px solid #121216',
                        boxShadow: isOnline ? '0 0 6px var(--color-success)' : 'none'
                      }} title={isOnline ? 'Participante Online' : 'Participante Offline'} />
                    </div>
                    <div>
                      <h5 style={{ fontSize: '0.95rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', margin: 0 }}>
                        {p.nome_artistico || p.detalhesUsuario?.nome}
                        <span style={{
                          fontSize: '0.65rem',
                          fontWeight: '700',
                          padding: '1px 6px',
                          borderRadius: '10px',
                          backgroundColor: isOnline ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                          color: isOnline ? 'var(--color-success)' : 'var(--text-muted)',
                          border: `1px solid ${isOnline ? 'rgba(34, 197, 94, 0.3)' : 'rgba(255, 255, 255, 0.08)'}`
                        }}>
                          {isOnline ? '● ONLINE' : '○ OFFLINE'}
                        </span>
                        {(p.role === 'dancer' || p.role === 'dancarino') && (
                          <button
                            onClick={() => toggleBypass(p.id)}
                            title={p.is_bypass ? "Bypass Ativo (Vai direto para chaves)" : "Definir Bypass (Vai direto para chaves)"}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: p.is_bypass ? 'var(--color-primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', padding: 0 }}
                          >
                            {p.is_bypass ? <Star size={16} fill="var(--color-primary)" /> : <Star size={16} />}
                          </button>
                        )}
                        {(isManager) ? (
                          <select
                            value={p.role === 'dancer' ? 'dancarino' : p.role === 'judge' ? 'jurado' : p.role === 'presenter' ? 'mc' : p.role === 'production' ? 'producao' : p.role}
                            onChange={(e) => handleQuickUpdateRole(p.id, e.target.value)}
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: '700',
                              backgroundColor: 'rgba(255, 179, 0, 0.12)',
                              color: 'var(--color-primary)',
                              border: '1px solid rgba(255, 179, 0, 0.3)',
                              padding: '2px 6px',
                              borderRadius: '6px',
                              textTransform: 'uppercase',
                              cursor: 'pointer',
                              outline: 'none'
                            }}
                            title="Alterar função do participante neste campeonato"
                          >
                            <option value="dancarino" style={{ background: '#1a1a2e', color: '#fff' }}>DANÇARINO</option>
                            <option value="jurado" style={{ background: '#1a1a2e', color: '#fff' }}>JURADO</option>
                            <option value="producao" style={{ background: '#1a1a2e', color: '#fff' }}>PRODUÇÃO</option>
                            <option value="dj" style={{ background: '#1a1a2e', color: '#fff' }}>DJ</option>
                            <option value="mc" style={{ background: '#1a1a2e', color: '#fff' }}>MC</option>
                          </select>
                        ) : (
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
                        )}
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
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '2px' }}>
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
                          <a
                            href={getRegistrationUrl(p.id, camp?.localIp)}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              color: 'var(--color-primary)',
                              fontSize: '0.75rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '2px',
                              textDecoration: 'underline',
                              fontWeight: '600'
                            }}
                            title="Abrir perfil/cadastro em uma aba separada"
                          >
                            🔗 Abrir Link QR
                          </a>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>|</span>
                          <button
                            onClick={() => handleOpenManualRegistration(p)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--color-primary)',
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
                        color: p.status_pagamento === 'Pago' ? 'var(--color-success)' : 'var(--color-danger)',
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
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-danger)', display: 'flex', alignItems: 'center', padding: '2px' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          </div>
        </div>
      </div>
      )}

      {activeSection === 'patrocinadores' && (
      <div style={{ width: '100%' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem' }}>PATROCINADORES / APOIOS</h3>
            {/* Botão de adicionar patrocinador */}
            {(isManager) && (
              <button onClick={() => setShowAddSponsor(!showAddSponsor)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                <Heart size={14} /> Adicionar
              </button>
            )}
          </div>

          {/* Configuração de tempo do slider */}
          {(user?.role === 'superadmin' || user?.role === 'admin' || user?.id === camp?.criador_id) && (
            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              border: '1px solid var(--border-light)',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap'
            }}>
              <div>
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  ⏱️ Tempo do Slider
                </span>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Intervalo em segundos entre patrocinadores no topo e no telão.
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={tempoSliderSponsors}
                  onChange={(e) => setTempoSliderSponsors(e.target.value)}
                  style={{
                    width: '65px',
                    padding: '0.35rem 0.5rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-medium)',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-primary)',
                    textAlign: 'center',
                    fontWeight: 'bold'
                  }}
                />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>seg</span>
                <button
                  type="button"
                  onClick={handleSaveTempoSlider}
                  className="btn btn-primary"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', height: 'auto' }}
                >
                  Salvar
                </button>
              </div>
            </div>
          )}

          {/* Formulário de adicionar patrocinador */}
          {showAddSponsor && (isManager) && (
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
                    <img src={getImgUrl(sponLogo)} alt="Preview" style={{ width: '40px', height: '40px', objectFit: 'contain', border: '1px solid var(--border-medium)', padding: '2px', borderRadius: '4px', backgroundColor: '#fff' }} />
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>Imagem carregada!</span>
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
            {/* Master Sponsors */}
            {camp.masterSponsors?.map((master) => (
              <div key={`master-${master.id}`} style={{
                padding: '1rem',
                border: '1px solid var(--color-primary)',
                borderRadius: '6px',
                backgroundColor: 'rgba(255, 179, 0, 0.05)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {master.logo_url && (
                    <img
                      src={getImgUrl(master.logo_url)}
                      alt={master.nome_social}
                      style={{ width: '36px', height: '36px', objectFit: 'contain', borderRadius: '4px', backgroundColor: '#fff', padding: '2px' }}
                    />
                  )}
                  <div>
                    <h5 style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      {master.nome_social}
                      <span style={{ fontSize: '0.65rem', backgroundColor: 'var(--color-primary)', color: '#000', padding: '1px 5px', borderRadius: '4px', fontWeight: 'bold' }}>MASTER GLOBAL</span>
                    </h5>
                    {master.link_social && (
                      <a href={master.link_social} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: 'var(--color-primary)', textDecoration: 'underline' }}>
                        Ver link
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {camp.patrocinadoresVinculados?.length === 0 && (!camp.masterSponsors || camp.masterSponsors.length === 0) ? (
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Nenhum patrocinador cadastrado.</p>
            ) : (
              camp.patrocinadoresVinculados?.map((pat) => (
                <div key={pat.id} style={{
                  padding: '1rem',
                  border: '1px solid var(--border-light)',
                  borderRadius: '6px',
                  backgroundColor: 'var(--bg-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {pat.detalhesSponsor?.logo_url && (
                      <img
                        src={getImgUrl(pat.detalhesSponsor.logo_url)}
                        alt={pat.detalhesSponsor.nome_social}
                        style={{ width: '36px', height: '36px', objectFit: 'contain', borderRadius: '4px', backgroundColor: '#fff', padding: '2px' }}
                      />
                    )}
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
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right', fontSize: '0.9rem', fontWeight: '600' }}>
                      {pat.tipo_apoio === 'Financeiro' ? `R$ ${pat.valor_apoio}` : 'Apoio Físico'}
                    </div>

                    {(isManager) && (
                      <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                        <button
                          onClick={() => handleOpenEditSponsor(pat)}
                          title="Editar Patrocinador"
                          style={{
                            background: 'rgba(255, 255, 255, 0.08)',
                            border: '1px solid var(--border-medium)',
                            borderRadius: '4px',
                            color: 'var(--text-primary)',
                            padding: '0.35rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteSponsor(pat.id)}
                          title="Remover Patrocinador"
                          style={{
                            background: 'rgba(255, 69, 58, 0.15)',
                            border: '1px solid rgba(255, 69, 58, 0.4)',
                            borderRadius: '4px',
                            color: 'var(--color-danger)',
                            padding: '0.35rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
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
                <h4 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                  👤 Dados de Perfil / Cadastro
                </h4>
                
                <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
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
                        <img src={getImgUrl(editPartFotoUrl)} alt="Preview" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-medium)' }} />
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>Imagem atualizada!</span>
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
                    <img src={getImgUrl(manFotoUrl)} alt="Preview" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-medium)' }} />
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>Imagem carregada!</span>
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

      {/* Modal Editar Patrocinador */}
      {showEditSponsorModal && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center',
          alignItems: 'center', zIndex: 9999, padding: '1.5rem'
        }}>
          <div style={{
            backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-medium)',
            borderRadius: '10px', padding: '1.75rem', maxWidth: '500px', width: '100%',
            color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', boxShadow: 'var(--shadow-lg)',
            animation: 'modalFadeIn 0.2s ease-out'
          }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', marginBottom: '1.25rem', color: 'var(--color-primary)', textTransform: 'uppercase' }}>
              ✏️ Editar Patrocinador
            </h3>
            <form onSubmit={handleUpdateSponsor} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Nome / Razão Social</label>
                <input
                  type="text"
                  className="form-input"
                  value={editSponNome}
                  onChange={(e) => setEditSponNome(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Link ou Rede Social</label>
                <input
                  type="text"
                  className="form-input"
                  value={editSponLink}
                  onChange={(e) => setEditSponLink(e.target.value)}
                  placeholder="https://instagram.com/marca"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Logo / Imagem do Apoiador</label>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, setEditSponLogo)}
                    style={{ fontSize: '0.85rem' }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    style={{ flex: 1 }}
                    value={editSponLogo}
                    onChange={(e) => setEditSponLogo(e.target.value)}
                    placeholder="Ou insira a URL da logo"
                  />
                </div>
                {editSponLogo && (
                  <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <img src={getImgUrl(editSponLogo)} alt="Preview" style={{ width: '40px', height: '40px', objectFit: 'contain', border: '1px solid var(--border-medium)', padding: '2px', borderRadius: '4px', backgroundColor: '#fff' }} />
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>Logo configurada!</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Tipo de Apoio</label>
                  <select
                    className="form-input"
                    value={editSponTipo}
                    onChange={(e) => setEditSponTipo(e.target.value)}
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
                    value={editSponValor}
                    onChange={(e) => setEditSponValor(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Descrição da Ajuda</label>
                <textarea
                  className="form-input"
                  value={editSponDesc}
                  onChange={(e) => setEditSponDesc(e.target.value)}
                  rows={2}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditSponsorModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Permissões de Colaboradores */}
      {showPermissionsModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 10000,
          backgroundColor: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '1rem'
        }}>
          <div style={{
            backgroundColor: '#16161f',
            border: '1px solid rgba(167, 139, 250, 0.4)',
            borderRadius: '16px',
            padding: '2rem',
            maxWidth: '520px',
            width: '100%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.7)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ color: 'var(--color-accent-purple)', fontFamily: 'var(--font-mono)', fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={20} /> Permissões & Colaboradores
              </h3>
              <button onClick={() => setShowPermissionsModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                ✖ Fechar
              </button>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', lineHeight: '1.5' }}>
              Conceda permissão a outros usuários para que possam gerenciar este campeonato (editar rodadas, participantes, patrocinadores e telão).
            </p>

            <form onSubmit={handleAddPermission} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <input
                type="email"
                className="form-input"
                placeholder="Digite o e-mail do colaborador..."
                value={newPermEmail}
                onChange={e => setNewPermEmail(e.target.value)}
                required
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary" disabled={loadingPerm} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                {loadingPerm ? 'Concedendo...' : 'Dar Permissão'}
              </button>
            </form>

            <h4 style={{ fontSize: '0.85rem', color: 'var(--color-accent-purple)', textTransform: 'uppercase', marginBottom: '0.75rem', fontWeight: '700' }}>
              Colaboradores Autorizados ({(Array.isArray(permissionsList) ? permissionsList : []).length})
            </h4>

            {(!permissionsList || permissionsList.length === 0) ? (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', border: '1px dashed var(--border-medium)', borderRadius: '8px' }}>
                Nenhum colaborador adicional autorizado ainda. O criador e o Super Admin possuem acesso padrão.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '240px', overflowY: 'auto' }}>
                {permissionsList.map(p => (
                  <div key={p.id} style={{
                    padding: '0.75rem 1rem',
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    border: '1px solid var(--border-medium)',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <div style={{ color: '#fff', fontWeight: '600', fontSize: '0.9rem' }}>
                        {p.usuarioPermitido?.nome || 'Usuário'}
                      </div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                        {p.usuarioPermitido?.email}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemovePermission(p.usuario_id)}
                      className="btn btn-danger"
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: 'var(--color-danger-light)' }}
                    >
                      Revogar
                    </button>
                  </div>
                ))}
              </div>
            )}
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
  const [showSystemDancers, setShowSystemDancers] = useState(false);
  const [systemDancersList, setSystemDancersList] = useState([]);
  const [searchDancerQuery, setSearchDancerQuery] = useState('');

  const fetchSystemDancers = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/users/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSystemDancersList(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleInviteDancerCard = async (u) => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/invite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ email: u.email })
      });
      if (res.ok) {
        const data = await res.json();
        showAlert('SUCESSO', `Convite enviado para ${u.nome_artistico || u.nome}!`);
        fetchRequests();
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao convidar.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/participation-requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRequests(Array.isArray(data) ? data : []);
      } else {
        setRequests([]);
      }
    } catch (err) {
      console.error(err);
      setRequests([]);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [championshipId]);

  const handleRespond = async (requestId, status) => {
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
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/invite`, {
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
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${championshipId}/invite-all`, {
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

  const safeRequests = Array.isArray(requests) ? requests : [];
  const pendingRequests = safeRequests.filter(r => r.tipo === 'solicitacao' && r.status === 'pendente');
  const allOther = safeRequests.filter(r => !(r.tipo === 'solicitacao' && r.status === 'pendente'));

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        onClick={() => setShowSection(!showSection)}
      >
        <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          📩 SOLICITAÇÕES E CONVITES
          {pendingRequests.length > 0 && (
            <span style={{
              backgroundColor: 'var(--color-danger)',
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
            <button
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem', whiteSpace: 'nowrap', borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}
              onClick={() => {
                if (!showSystemDancers && systemDancersList.length === 0) fetchSystemDancers();
                setShowSystemDancers(!showSystemDancers);
              }}
            >
              📋 Ver Lista de Dançarinos do Sistema
            </button>
          </div>

          {/* Lista de Dançarinos do Sistema em Convites */}
          {showSystemDancers && (
            <div style={{
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--color-primary)',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>
                  💃 TODOS OS DANÇARINOS CADASTRADOS NO SISTEMA
                </h4>
                <button
                  type="button"
                  onClick={() => setShowSystemDancers(false)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}
                >
                  Fechar Lista
                </button>
              </div>
              <input
                type="text"
                className="form-input"
                placeholder="🔍 Pesquisar por nome ou e-mail..."
                value={searchDancerQuery}
                onChange={(e) => setSearchDancerQuery(e.target.value)}
                style={{ marginBottom: '1rem', fontSize: '0.8rem' }}
              />
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                gap: '0.75rem',
                maxHeight: '280px',
                overflowY: 'auto'
              }}>
                {systemDancersList
                  .filter(u => {
                    if (!searchDancerQuery.trim()) return true;
                    const q = searchDancerQuery.toLowerCase();
                    return (u.nome || '').toLowerCase().includes(q) || (u.nome_artistico || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
                  })
                  .map(u => (
                    <div
                      key={u.id}
                      style={{
                        padding: '0.75rem',
                        backgroundColor: 'var(--bg-secondary)',
                        borderRadius: '6px',
                        border: '1px solid var(--border-medium)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '0.5rem'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>
                          {u.nome_artistico || u.nome}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {u.email}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleInviteDancerCard(u)}
                        className="btn btn-primary"
                        style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem', alignSelf: 'start' }}
                      >
                        ✉️ Convidar
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Pending Requests */}
          {pendingRequests.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--color-primary)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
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
                    border: '1px solid var(--color-primary)',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {req.solicitante?.foto_url ? (
                        <img src={getImgUrl(req.solicitante.foto_url)} alt="" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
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
                      color: req.status === 'aprovado' ? 'var(--color-success)' : req.status === 'rejeitado' ? 'var(--color-danger)' : 'var(--color-primary)',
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
