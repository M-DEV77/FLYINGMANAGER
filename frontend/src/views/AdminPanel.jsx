import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { Users, Server, Shield, Activity, RefreshCw, Trash2, Settings, ShieldAlert, ArrowLeft, Menu, X, Crown, ChevronDown, AlertTriangle, ClipboardList, CheckCircle, XCircle, Download, Upload, Filter, Calendar, Edit, Trophy, Layers } from 'lucide-react';
import { API_URL } from '../utils/apiConfig';
import ActivityLogsTab from './admin/ActivityLogsTab';
import BackupTab from './admin/BackupTab';
import RequestsTab from './admin/RequestsTab';
import UsersTab from './admin/UsersTab';
import MasterSponsorsTab from './admin/MasterSponsorsTab';
import ChampionshipsTab from './admin/ChampionshipsTab';
import LeaguesTab from './admin/LeaguesTab';
import RoleBadge, { ROLE_LABELS } from './admin/RoleBadge';

const API = API_URL;



function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 10000,
      backgroundColor: 'rgba(0,0,0,0.8)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem', animation: 'fadeIn 0.15s ease'
    }}>
      <div style={{
        background: 'linear-gradient(145deg, #1c1c2e, #16213e)',
        border: '1px solid rgba(239,68,68,0.4)',
        borderRadius: '16px',
        padding: '2rem',
        maxWidth: '420px',
        width: '100%',
        textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,0.6)'
      }}>
        <div style={{
          width: '56px', height: '56px', borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--color-danger), var(--color-danger-dark))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.25rem', fontSize: '1.5rem',
          boxShadow: '0 0 24px rgba(239,68,68,0.4)'
        }}>
          <AlertTriangle size={24} color="#fff" />
        </div>
        <h3 style={{ color: 'var(--color-danger-light)', marginBottom: '0.75rem', fontFamily: 'var(--font-mono)' }}>
          CONFIRMAR EXCLUSÃO
        </h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.75rem', lineHeight: 1.6 }}>
          {message}
        </p>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={onCancel} className="btn btn-secondary" style={{ flex: 1 }}>
            Cancelar
          </button>
          <button onClick={onConfirm} style={{
            flex: 1, background: 'linear-gradient(135deg, var(--color-danger), var(--color-danger-dark))',
            color: '#fff', border: 'none', borderRadius: '8px',
            padding: '0.6rem 1rem', cursor: 'pointer', fontWeight: '700',
            fontSize: '0.9rem', transition: 'opacity 0.2s'
          }}
            onMouseOver={e => e.currentTarget.style.opacity = '0.85'}
            onMouseOut={e => e.currentTarget.style.opacity = '1'}
          >
            Sim, Deletar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminPanel({ navigateTo, isEmbedded, isActive = true }) {
  const { token, user } = useAuth();
  const [tab, setTab] = useState('users');
  const [usuarios, setUsuarios] = useState([]);
  const [campeonatos, setCampeonatos] = useState([]);
  const [ligas, setLigas] = useState([]);
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [masterSponsors, setMasterSponsors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isEventsDropdownOpen, setIsEventsDropdownOpen] = useState(false);
  const [isConfigDropdownOpen, setIsConfigDropdownOpen] = useState(false);
  const [roleChange, setRoleChange] = useState({});
  const [planChange, setPlanChange] = useState({});
  const [newMaster, setNewMaster] = useState({ nome_social: '', logo_url: '', link_social: '' });
  const [editingMaster, setEditingMaster] = useState(null); // { id, nome_social, logo_url, link_social }
  const [expandedUserId, setExpandedUserId] = useState(null);
  const [expandedChampId, setExpandedChampId] = useState(null);
  const [expandedLeagueId, setExpandedLeagueId] = useState(null);
  const [expandedLogId, setExpandedLogId] = useState(null);

  // Activity logs & backup states
  const [logs, setLogs] = useState([]);
  const [logsTotal, setLogsTotal] = useState(0);
  const [logsPage, setLogsPage] = useState(1);
  const [logsPages, setLogsPages] = useState(1);
  const [logFilterAction, setLogFilterAction] = useState('');
  const [logFilterUser, setLogFilterUser] = useState('');
  const [logFilterDateFrom, setLogFilterDateFrom] = useState('');
  const [logFilterDateTo, setLogFilterDateTo] = useState('');
  const [logStats, setLogStats] = useState(null);
  const [logsLoading, setLogsLoading] = useState(false);
  const [restoreFile, setRestoreFile] = useState(null);
  const [restoreLoading, setRestoreLoading] = useState(false);

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const showFeedback = (msg, ok = true) => {
    setFeedback({ msg, ok });
    setTimeout(() => setFeedback(null), 3500);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, cRes, lRes, sRes, mRes] = await Promise.all([
        fetch(`${API}/admin/users`, { headers }),
        fetch(`${API}/championships`, { headers }),
        fetch(`${API}/leagues`, { headers }),
        fetch(`${API}/admin/creator-requests`, { headers }),
        fetch(`${API}/sponsors/master`, { headers }),
      ]);

      if (uRes.ok) setUsuarios(await uRes.json());
      if (cRes.ok) setCampeonatos(await cRes.json());
      if (lRes.ok) setLigas(await lRes.json());
      if (sRes.ok) setSolicitacoes(await sRes.json());
      if (mRes.ok) setMasterSponsors(await mRes.json());
    } catch (err) {
      console.error('Erro de rede no AdminPanel:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleDelete = async () => {
    const { type, id } = confirm;
    setConfirm(null);
    try {
      let url = '';
      if (type === 'user') url = `${API}/admin/users/${id}`;
      if (type === 'championship') url = `${API}/championships/${id}`;
      if (type === 'league') url = `${API}/leagues/${id}`;

      const res = await fetch(url, { method: 'DELETE', headers });
      const data = await res.json();
      if (res.ok) {
        showFeedback(data.message || 'Deletado com sucesso!');
        fetchAll();
      } else {
        showFeedback(data.error || 'Erro ao deletar.', false);
      }
    } catch (err) {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleChangeRole = async (id, role) => {
    try {
      const res = await fetch(`${API}/admin/users/${id}/role`, {
        method: 'PUT', headers,
        body: JSON.stringify({ role })
      });
      const data = await res.json();
      if (res.ok) {
        showFeedback(data.message);
        fetchAll();
      } else {
        showFeedback(data.error || 'Erro ao alterar role.', false);
      }
    } catch (err) {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleRespondRequest = async (id, acao) => {
    try {
      const res = await fetch(`${API}/admin/creator-requests/${id}/respond`, {
        method: 'PUT', headers,
        body: JSON.stringify({ acao })
      });
      const data = await res.json();
      if (res.ok) {
        showFeedback(data.message);
        fetchAll();
      } else {
        showFeedback(data.error || 'Erro ao processar.', false);
      }
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleUpdatePlan = async (id, maxChaveamento) => {
    try {
      const res = await fetch(`${API}/admin/users/${id}/plan`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          plano_max_chaveamento: parseInt(maxChaveamento),
          plano_status: maxChaveamento >= 16 ? 'chaveamento_16' : maxChaveamento >= 8 ? 'chaveamento_8' : 'gratis'
        })
      });
      const data = await res.json();
      if (res.ok) {
        showFeedback(data.message);
        fetchAll();
      } else {
        showFeedback(data.error || 'Erro ao atualizar plano.', false);
      }
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleCreateMasterSponsor = async (e) => {
    e.preventDefault();
    if (!newMaster.nome_social) {
      showFeedback('Nome do patrocinador é obrigatório.', false);
      return;
    }
    try {
      const res = await fetch(`${API}/sponsors/master`, {
        method: 'POST',
        headers,
        body: JSON.stringify(newMaster)
      });
      const data = await res.json();
      if (res.ok) {
        showFeedback(data.message);
        setNewMaster({ nome_social: '', logo_url: '', link_social: '' });
        fetchAll();
      } else {
        showFeedback(data.error || 'Erro ao criar patrocinador Master.', false);
      }
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleDeleteMasterSponsor = async (id) => {
    try {
      const res = await fetch(`${API}/sponsors/master/${id}`, {
        method: 'DELETE',
        headers
      });
      const data = await res.json();
      if (res.ok) {
        showFeedback(data.message);
        fetchAll();
      } else {
        showFeedback(data.error || 'Erro ao excluir patrocinador Master.', false);
      }
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleUpdateMasterSponsor = async (e) => {
    e.preventDefault();
    if (!editingMaster || !editingMaster.nome_social) {
      showFeedback('Nome do patrocinador é obrigatório.', false);
      return;
    }
    try {
      const res = await fetch(`${API}/sponsors/master/${editingMaster.id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(editingMaster)
      });
      const data = await res.json();
      if (res.ok) {
        showFeedback(data.message || 'Patrocinador atualizado!');
        setEditingMaster(null);
        fetchAll();
      } else {
        showFeedback(data.error || 'Erro ao atualizar patrocinador Master.', false);
      }
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleFileUpload = async (e, callback) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch(`${API}/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        callback(data.imageUrl);
        showFeedback('Imagem enviada com sucesso!');
      } else {
        showFeedback(data.error || 'Erro no upload da imagem.', false);
      }
    } catch {
      showFeedback('Erro ao enviar imagem.', false);
    }
  };

  const pendentes = solicitacoes.filter(s => s.status === 'pendente').length;

  const fetchLogs = useCallback(async (p = 1) => {
    setLogsLoading(true);
    try {
      const q = new URLSearchParams({
        page: p,
        limit: 30,
        ...(logFilterAction && { action: logFilterAction }),
        ...(logFilterUser && { usuario_nome: logFilterUser }),
        ...(logFilterDateFrom && { date_from: logFilterDateFrom }),
        ...(logFilterDateTo && { date_to: logFilterDateTo }),
      });
      const [lRes, sRes] = await Promise.all([
        fetch(`${API}/admin/activity-logs?${q}`, { headers }),
        fetch(`${API}/admin/activity-logs/stats`, { headers })
      ]);
      if (lRes.ok) {
        const data = await lRes.json();
        setLogs(data.logs || []);
        setLogsTotal(data.total || 0);
        setLogsPage(data.page || 1);
        setLogsPages(data.pages || 1);
      }
      if (sRes.ok) setLogStats(await sRes.json());
    } catch (err) {
      console.error('Erro ao buscar logs:', err);
    } finally {
      setLogsLoading(false);
    }
  }, [token, logFilterAction, logFilterUser, logFilterDateFrom, logFilterDateTo]);

  const handleClearOldLogs = async () => {
    try {
      const res = await fetch(`${API}/admin/activity-logs/clear-old`, { method: 'DELETE', headers });
      const data = await res.json();
      if (res.ok) {
        showFeedback(data.message || 'Logs antigos apagados.');
        fetchLogs(1);
      } else {
        showFeedback(data.error || 'Erro ao apagar logs.', false);
      }
    } catch {
      showFeedback('Erro de conexão ao apagar logs.', false);
    }
  };

  const handleDownloadBackup = async () => {
    try {
      const res = await fetch(`${API}/admin/backup/excel`, { headers });
      if (!res.ok) throw new Error('Erro ao gerar backup');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_db_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      showFeedback('Erro ao baixar o backup.', false);
    }
  };

  const handleRestoreBackup = async (e) => {
    e.preventDefault();
    if (!restoreFile) return;
    setRestoreLoading(true);
    const formData = new FormData();
    formData.append('backup', restoreFile);
    
    try {
      const uploadHeaders = { Authorization: `Bearer ${token}` }; // sem Content-Type para FormData
      const res = await fetch(`${API}/admin/backup/restore`, {
        method: 'POST',
        headers: uploadHeaders,
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        showFeedback(data.message || 'Backup restaurado com sucesso!');
        setRestoreFile(null);
        fetchAll();
      } else {
        showFeedback(data.error || 'Erro ao restaurar backup.', false);
      }
    } catch {
      showFeedback('Erro de conexão durante restauração.', false);
    } finally {
      setRestoreLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'activity_logs') fetchLogs(1);
    if (tab === 'activity_logs') {
      fetchLogs(1);
    }
  }, [tab, fetchLogs]);

  if (user?.role !== 'superadmin') {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-danger)', fontFamily: 'var(--font-mono)' }}>
        <ShieldAlert size={48} style={{ margin: '0 auto 1rem' }} />
        <h2>ACESSO NEGADO</h2>
        <p>Você não tem permissão para acessar o painel administrativo.</p>
        {!isEmbedded && (
          <button onClick={() => navigateTo('#portfolio')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Voltar ao Portfólio
          </button>
        )}
      </div>
    );
  }



  const tabs = [
    { key: 'requests', label: 'Solicitações', icon: <ClipboardList size={16} />, count: pendentes, highlight: pendentes > 0 },
    { key: 'users', label: 'Usuários & Planos', icon: <Users size={16} />, count: usuarios.length },
    { key: 'master_sponsors', label: 'Patrocinadores Master', icon: <Crown size={16} />, count: masterSponsors.length },
    { key: 'championships', label: 'Campeonatos', icon: <Trophy size={16} />, count: campeonatos.length },
    { key: 'leagues', label: 'Ligas', icon: <Layers size={16} />, count: ligas.length },
    { key: 'activity_logs', label: 'Atividades', icon: <Activity size={16} />, count: logsTotal },
    { key: 'backup', label: 'Backup & Excel', icon: <Download size={16} /> },
  ];

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('pt-BR') : '—';

  const eventKeys = ['championships', 'leagues', 'master_sponsors', 'users'];
  const eventTabs = tabs.filter(t => eventKeys.includes(t.key));
  
  const configKeys = ['requests', 'activity_logs', 'backup'];
  const configTabs = tabs.filter(t => configKeys.includes(t.key));

  const adminTabsContent = (
      <div className="admin-topbar-tabs" style={{
        display: 'flex',
        gap: '0.5rem',
        alignItems: 'center',
        marginLeft: '1rem'
      }}>
        {/* Dropdown Eventos */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setIsEventsDropdownOpen(!isEventsDropdownOpen)}
            onBlur={() => setTimeout(() => setIsEventsDropdownOpen(false), 200)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.35rem 0.75rem', borderRadius: '8px', cursor: 'pointer',
              fontSize: '0.75rem', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap',
              background: eventKeys.includes(tab) && isActive ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.04)',
              border: eventKeys.includes(tab) && isActive ? '1px solid rgba(245,158,11,0.5)' : '1px solid rgba(255,255,255,0.08)',
              color: eventKeys.includes(tab) && isActive ? 'var(--color-primary)' : '#aaa',
            }}
          >
            <Calendar size={14} /> <span className="btn-label">Eventos</span> <ChevronDown size={14} />
          </button>
          
          {isEventsDropdownOpen && (
            <div style={{
              position: 'absolute', top: '110%', left: 0,
              background: 'rgba(20, 20, 26, 0.95)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              display: 'flex', flexDirection: 'column', gap: '0.25rem',
              padding: '0.5rem',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              backdropFilter: 'blur(12px)',
              zIndex: 1000,
              minWidth: '200px'
            }}>
              {eventTabs.map(t => (
                <button
                  key={t.key}
                  onClick={() => {
                    setTab(t.key);
                    setIsEventsDropdownOpen(false);
                    window.dispatchEvent(new CustomEvent('fm:action', { detail: 'tab-admin' }));
                  }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'space-between',
                    padding: '0.5rem', borderRadius: '6px', cursor: 'pointer',
                    fontSize: '0.75rem', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap',
                    background: tab === t.key && isActive ? 'rgba(245,158,11,0.1)' : 'transparent',
                    border: 'none',
                    color: tab === t.key && isActive ? 'var(--color-primary)' : '#ccc',
                    textAlign: 'left'
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                  onMouseOut={e => e.currentTarget.style.background = tab === t.key && isActive ? 'rgba(245,158,11,0.1)' : 'transparent'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {React.cloneElement(t.icon, { size: 14 })} {t.label}
                  </div>
                  <span style={{
                    background: tab === t.key && isActive
                      ? t.highlight ? 'rgba(251,146,60,0.3)' : 'rgba(245,158,11,0.25)'
                      : t.highlight ? 'rgba(251,146,60,0.2)' : 'rgba(255,255,255,0.08)',
                    color: tab === t.key && isActive ? (t.highlight ? 'var(--color-primary)' : 'var(--color-primary)') : t.highlight ? 'var(--color-primary)' : '#666',
                    padding: '1px 6px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '700'
                  }}>
                    {t.count}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dropdown Configuração */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setIsConfigDropdownOpen(!isConfigDropdownOpen)}
            onBlur={() => setTimeout(() => setIsConfigDropdownOpen(false), 200)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.35rem 0.75rem', borderRadius: '8px', cursor: 'pointer',
              fontSize: '0.75rem', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap',
              background: configKeys.includes(tab) && isActive ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.04)',
              border: configKeys.includes(tab) && isActive ? '1px solid rgba(245,158,11,0.5)' : '1px solid rgba(255,255,255,0.08)',
              color: configKeys.includes(tab) && isActive ? 'var(--color-primary)' : '#aaa',
            }}
          >
            <Settings size={14} /> <span className="btn-label">Configuração</span> <ChevronDown size={14} />
          </button>
          
          {isConfigDropdownOpen && (
            <div style={{
              position: 'absolute', top: '110%', left: 0,
              background: 'rgba(20, 20, 26, 0.95)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              display: 'flex', flexDirection: 'column', gap: '0.25rem',
              padding: '0.5rem',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              backdropFilter: 'blur(12px)',
              zIndex: 1000,
              minWidth: '200px'
            }}>
              {configTabs.map(t => (
                <button
                  key={t.key}
                  onClick={() => {
                    setTab(t.key);
                    setIsConfigDropdownOpen(false);
                    window.dispatchEvent(new CustomEvent('fm:action', { detail: 'tab-admin' }));
                  }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'space-between',
                    padding: '0.5rem', borderRadius: '6px', cursor: 'pointer',
                    fontSize: '0.75rem', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap',
                    background: tab === t.key && isActive ? 'rgba(245,158,11,0.1)' : 'transparent',
                    border: 'none',
                    color: tab === t.key && isActive ? 'var(--color-primary)' : '#ccc',
                    textAlign: 'left'
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                  onMouseOut={e => e.currentTarget.style.background = tab === t.key && isActive ? 'rgba(245,158,11,0.1)' : 'transparent'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {React.cloneElement(t.icon, { size: 14 })} {t.label}
                  </div>
                  {t.count !== undefined && (
                    <span style={{
                      background: tab === t.key && isActive
                        ? t.highlight ? 'rgba(251,146,60,0.3)' : 'rgba(245,158,11,0.25)'
                        : t.highlight ? 'rgba(251,146,60,0.2)' : 'rgba(255,255,255,0.08)',
                      color: tab === t.key && isActive ? (t.highlight ? 'var(--color-primary)' : 'var(--color-primary)') : t.highlight ? 'var(--color-primary)' : '#666',
                      padding: '1px 6px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: '700'
                    }}>
                      {t.count}
                    </span>
                  )}
                </button>
              ))}
              
              <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '0.25rem 0' }}></div>
              <button
                onClick={() => {
                  setIsConfigDropdownOpen(false);
                  window.location.hash = '#profile/edit';
                }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-start',
                  padding: '0.5rem', borderRadius: '6px', cursor: 'pointer',
                  fontSize: '0.75rem', fontWeight: '600', transition: 'all 0.2s', whiteSpace: 'nowrap',
                  background: 'transparent', border: 'none', color: '#ccc', textAlign: 'left'
                }}
                onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                onMouseOut={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Settings size={14} /> Editar Perfil
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
  );

  const adminPortalTabs = isEmbedded && document.getElementById('admin-tabs-portal')
    ? createPortal(adminTabsContent, document.getElementById('admin-tabs-portal'))
    : null;

  const adminPortalTabsMobile = isEmbedded && document.getElementById('admin-tabs-portal-mobile')
    ? createPortal(adminTabsContent, document.getElementById('admin-tabs-portal-mobile'))
    : null;

  if (isEmbedded && !isActive) {
    return <>{adminPortalTabs}{adminPortalTabsMobile}</>;
  }

  return (
    <div style={{
      minHeight: isEmbedded ? 'auto' : '100vh',
      background: isEmbedded ? 'transparent' : 'linear-gradient(135deg, #0a0a14 0%, #0d1117 50%, #0a0f1e 100%)',
      padding: isEmbedded ? '2rem 0' : '2rem 1.5rem',
      fontFamily: 'var(--font-body, Inter, sans-serif)'
    }}>
      {adminPortalTabs}
      {adminPortalTabsMobile}
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

        {!isEmbedded && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
            <button
              onClick={() => navigateTo('#portfolio')}
              style={{
                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px', padding: '0.5rem', cursor: 'pointer', color: '#ccc',
                display: 'flex', alignItems: 'center', transition: 'background 0.2s'
              }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
              onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
            >
              <ArrowLeft size={20} />
            </button>

            <div style={{
              width: '48px', height: '48px', borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 24px rgba(245,158,11,0.35)'
            }}>
              <Shield size={24} color="#fff" />
            </div>

            <div>
              <h1 style={{
                fontFamily: 'var(--font-mono, monospace)', fontSize: '1.5rem',
                color: 'var(--color-primary)', letterSpacing: '0.05em', margin: 0
              }}>
                PAINEL DO ADMINISTRADOR
              </h1>
            </div>
          </div>
        )}

        {!isEmbedded && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div className="dashboard-header-right" style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <div>
              <button
                className="mobile-menu-toggle"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                style={{ padding: '0.4rem', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#ccc', cursor: 'pointer' }}
              >
                {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
            <div className={`action-buttons ${isMobileMenuOpen ? 'open' : ''}`}>
              <button
                onClick={fetchAll}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
                  padding: '0.5rem 1rem', cursor: 'pointer', color: '#ccc',
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  fontSize: '0.85rem', transition: 'background 0.2s'
                }}
                onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
                onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
              >
                <RefreshCw size={14} /> Atualizar
              </button>

              <div className="mobile-only-tabs" style={{ flexDirection: 'column', gap: '0.5rem', width: '100%', marginTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                {tabs.map(t => (
                  <button
                    key={`mobile-${t.key}`}
                    onClick={() => { setTab(t.key); setIsMobileMenuOpen(false); }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.5rem',
                      padding: '0.75rem 1rem', borderRadius: '8px', cursor: 'pointer',
                      fontSize: '0.9rem', fontWeight: '600', transition: 'all 0.2s', width: '100%',
                      background: tab === t.key
                        ? t.highlight
                          ? 'linear-gradient(135deg, rgba(251,146,60,0.2), rgba(234,88,12,0.15))'
                          : 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(217,119,6,0.15))'
                        : 'rgba(255,255,255,0.04)',
                      border: tab === t.key
                        ? t.highlight ? '1px solid rgba(251,146,60,0.6)' : '1px solid rgba(245,158,11,0.5)'
                        : t.highlight ? '1px solid rgba(251,146,60,0.35)' : '1px solid rgba(255,255,255,0.08)',
                      color: tab === t.key ? (t.highlight ? 'var(--color-primary)' : 'var(--color-primary)') : t.highlight ? 'var(--color-primary)' : '#aaa',
                    }}
                  >
                    {t.icon} <span style={{ flex: 1, textAlign: 'left' }}>{t.label}</span>
                    <span style={{
                      background: tab === t.key
                        ? t.highlight ? 'rgba(251,146,60,0.3)' : 'rgba(245,158,11,0.25)'
                        : t.highlight ? 'rgba(251,146,60,0.2)' : 'rgba(255,255,255,0.08)',
                      color: tab === t.key ? (t.highlight ? 'var(--color-primary)' : 'var(--color-primary)') : t.highlight ? 'var(--color-primary)' : '#666',
                      padding: '1px 7px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700'
                    }}>
                      {t.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Feedback toast */}
        {feedback && (
          <div style={{
            position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 9999,
            background: feedback.ok ? 'linear-gradient(135deg, #064e3b, #065f46)' : 'linear-gradient(135deg, #7f1d1d, #991b1b)',
            border: `1px solid ${feedback.ok ? 'var(--color-success)' : 'var(--color-danger-light)'}44`,
            color: feedback.ok ? 'var(--color-success)' : 'var(--color-danger-light)',
            padding: '0.85rem 1.25rem', borderRadius: '12px',
            fontWeight: '600', fontSize: '0.9rem',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            animation: 'fadeIn 0.2s ease'
          }}>
            {feedback.ok ? '✅' : '❌'} {feedback.msg}
          </div>
        )}



        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#555', fontFamily: 'monospace' }}>
            Carregando...
          </div>
        ) : (
          <>
            {/* ===== ABA SOLICITAÇÕES ===== */}
            {tab === 'requests' && (
              <RequestsTab
                solicitacoes={solicitacoes}
                handleRespondRequest={handleRespondRequest}
                RoleBadge={RoleBadge}
              />
            )}

            {/* ===== ABA USUÁRIOS ===== */}
            {tab === 'users' && (
              <UsersTab
                usuarios={usuarios}
                user={user}
                planChange={planChange}
                setPlanChange={setPlanChange}
                roleChange={roleChange}
                setRoleChange={setRoleChange}
                handleChangeRole={handleChangeRole}
                handleUpdatePlan={handleUpdatePlan}
                setConfirm={setConfirm}
                expandedUserId={expandedUserId}
                setExpandedUserId={setExpandedUserId}
                RoleBadge={RoleBadge}
                ROLE_LABELS={ROLE_LABELS}
              />
            )}

            {/* ===== ABA PATROCINADORES MASTER ===== */}
            {tab === 'master_sponsors' && (
              <MasterSponsorsTab
                masterSponsors={masterSponsors}
                newMaster={newMaster}
                setNewMaster={setNewMaster}
                handleCreateMasterSponsor={handleCreateMasterSponsor}
                handleDeleteMasterSponsor={handleDeleteMasterSponsor}
                setEditingMaster={setEditingMaster}
                handleFileUpload={handleFileUpload}
              />
            )}

            {/* ===== ABA CAMPEONATOS ===== */}
            {tab === 'championships' && (
              <ChampionshipsTab
                campeonatos={campeonatos}
                expandedChampId={expandedChampId}
                setExpandedChampId={setExpandedChampId}
                setConfirm={setConfirm}
                formatDate={formatDate}
              />
            )}

            {/* ===== ABA LIGAS ===== */}
            {tab === 'leagues' && (
              <LeaguesTab
                ligas={ligas}
                expandedLeagueId={expandedLeagueId}
                setExpandedLeagueId={setExpandedLeagueId}
                setConfirm={setConfirm}
                formatDate={formatDate}
              />
            )}
            {/* ===== ABA REGISTRO DE ATIVIDADES ===== */}
            {tab === 'activity_logs' && (
              <ActivityLogsTab
                logStats={logStats}
                logs={logs}
                logsLoading={logsLoading}
                logsTotal={logsTotal}
                logsPage={logsPage}
                logsPages={logsPages}
                logFilterAction={logFilterAction}
                setLogFilterAction={setLogFilterAction}
                logFilterUser={logFilterUser}
                setLogFilterUser={setLogFilterUser}
                logFilterDateFrom={logFilterDateFrom}
                setLogFilterDateFrom={setLogFilterDateFrom}
                logFilterDateTo={logFilterDateTo}
                setLogFilterDateTo={setLogFilterDateTo}
                fetchLogs={fetchLogs}
                handleClearOldLogs={handleClearOldLogs}
                expandedLogId={expandedLogId}
                setExpandedLogId={setExpandedLogId}
              />
            )}

            {/* ===== ABA BACKUP & EXCEL ===== */}
            {tab === 'backup' && (
              <BackupTab
                handleDownloadBackup={handleDownloadBackup}
                handleRestoreBackup={handleRestoreBackup}
                restoreFile={restoreFile}
                setRestoreFile={setRestoreFile}
                restoreLoading={restoreLoading}
              />
            )}
          </>
        )}
      </div>

      {/* Dialog de confirmação */}
      {confirm && (
        <ConfirmDialog
          message={`Tem certeza que deseja deletar "${confirm.nome}"? Esta ação não pode ser desfeita.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirm(null)}
        />
      )}

      {/* Modal de Edição de Patrocinador Master */}
      {editingMaster && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '1rem'
        }}>
          <div style={{
            backgroundColor: '#1a1a2e',
            border: '1px solid rgba(255,179,0,0.3)',
            borderRadius: '16px',
            padding: '2rem',
            maxWidth: '500px',
            width: '100%',
            color: '#fff'
          }}>
            <h3 style={{ color: 'var(--color-primary)', marginBottom: '1.25rem', fontFamily: 'var(--font-mono)' }}>
              ✏️ Editar Patrocinador Master Global
            </h3>
            <form onSubmit={handleUpdateMasterSponsor} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label">Nome da Marca / Patrocinador</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingMaster.nome_social || ''}
                  onChange={e => setEditingMaster({ ...editingMaster, nome_social: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="form-label">URL ou Upload do Logo (Imagem)</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => handleFileUpload(e, (url) => setEditingMaster(prev => ({ ...prev, logo_url: url })))}
                    style={{ fontSize: '0.75rem', color: '#ccc', width: '130px' }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    value={editingMaster.logo_url || ''}
                    onChange={e => setEditingMaster({ ...editingMaster, logo_url: e.target.value })}
                    placeholder="URL da logo"
                    style={{ flex: 1 }}
                  />
                </div>
              </div>
              <div>
                <label className="form-label">Link Social / Site</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingMaster.link_social || ''}
                  onChange={e => setEditingMaster({ ...editingMaster, link_social: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingMaster(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
