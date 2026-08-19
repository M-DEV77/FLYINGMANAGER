import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, Server, Shield, Activity, RefreshCw, Trash2, Settings, ShieldAlert, ArrowLeft, Menu, X, Crown, ChevronDown, AlertTriangle, ClipboardList, CheckCircle, XCircle, Download, Upload, Filter, Calendar, Edit, Trophy, Layers } from 'lucide-react';
import { API_URL } from '../utils/apiConfig';

const API = API_URL;

const ROLE_LABELS = {
  superadmin: { label: 'Super Admin', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
  creator: { label: 'Criador', color: '#a78bfa', bg: 'rgba(167,139,250,0.15)' },
  dancer: { label: 'Dançarino', color: '#34d399', bg: 'rgba(52,211,153,0.15)' },
  judge: { label: 'Jurado', color: '#60a5fa', bg: 'rgba(96,165,250,0.15)' },
  dj: { label: 'DJ', color: '#f472b6', bg: 'rgba(244,114,182,0.15)' },
  mc: { label: 'MC', color: '#fb923c', bg: 'rgba(251,146,60,0.15)' },
  production: { label: 'Produção', color: '#94a3b8', bg: 'rgba(148,163,184,0.15)' },
};

function RoleBadge({ role }) {
  const cfg = ROLE_LABELS[role] || { label: role, color: '#8e8e93', bg: 'rgba(142,142,147,0.15)' };
  return (
    <span style={{
      backgroundColor: cfg.bg,
      color: cfg.color,
      border: `1px solid ${cfg.color}44`,
      padding: '2px 8px',
      borderRadius: '20px',
      fontSize: '0.72rem',
      fontWeight: '700',
      letterSpacing: '0.04em',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap'
    }}>
      {cfg.label}
    </span>
  );
}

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
          background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.25rem', fontSize: '1.5rem',
          boxShadow: '0 0 24px rgba(239,68,68,0.4)'
        }}>
          <AlertTriangle size={24} color="#fff" />
        </div>
        <h3 style={{ color: '#f87171', marginBottom: '0.75rem', fontFamily: 'var(--font-mono)' }}>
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
            flex: 1, background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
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

export default function AdminPanel({ navigateTo }) {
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

  useEffect(() => {
    if (tab === 'activity_logs') fetchLogs(1);
    if (tab === 'activity_logs') {
      fetchLogs(1);
    }
  }, [tab, fetchLogs]);

  if (user?.role !== 'superadmin') {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#ef4444', fontFamily: 'var(--font-mono)' }}>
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

  const handleCreateMaster = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/master-sponsors`, {
        method: 'POST', headers, body: JSON.stringify(newMaster)
      });
      const data = await res.json();
      if (res.ok) {
        showFeedback('Patrocinador adicionado!');
        setNewMaster({ nome_social: '', logo_url: '', link_social: '' });
        fetchAll();
      } else showFeedback(data.error || 'Erro', false);
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleUpdateMaster = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/master-sponsors/${editingMaster.id}`, {
        method: 'PUT', headers, body: JSON.stringify(editingMaster)
      });
      const data = await res.json();
      if (res.ok) {
        showFeedback('Patrocinador atualizado!');
        setEditingMaster(null);
        fetchAll();
      } else showFeedback(data.error || 'Erro', false);
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleDeleteMaster = async (id) => {
    try {
      const res = await fetch(`${API}/master-sponsors/${id}`, { method: 'DELETE', headers });
      if (res.ok) {
        showFeedback('Removido com sucesso!');
        fetchAll();
      } else showFeedback('Erro ao remover', false);
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleApproveRequest = async (id) => {
    try {
      const res = await fetch(`${API}/admin/creator-requests/${id}/approve`, { method: 'POST', headers });
      if (res.ok) {
        showFeedback('Aprovado! Usuário agora é criador.');
        fetchAll();
      } else showFeedback('Erro ao aprovar', false);
    } catch {
      showFeedback('Erro de conexão', false);
    }
  };

  const handleRejectRequest = async (id) => {
    try {
      const res = await fetch(`${API}/admin/creator-requests/${id}/reject`, { method: 'POST', headers });
      if (res.ok) {
        showFeedback('Solicitação rejeitada.');
        fetchAll();
      } else showFeedback('Erro ao rejeitar', false);
    } catch {
      showFeedback('Erro de conexão', false);
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      const res = await fetch(`${API}/admin/users/${userId}`, { method: 'DELETE', headers });
      if (res.ok) {
        showFeedback('Usuário excluído permanentemente.');
        fetchAll();
        setConfirm(null);
      } else showFeedback('Erro ao excluir usuário.', false);
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleChangeRole = async (userId) => {
    const newRole = roleChange[userId];
    if (!newRole) return;
    try {
      const res = await fetch(`${API}/admin/users/${userId}/role`, {
        method: 'PUT', headers, body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        showFeedback('Nível de acesso alterado!');
        fetchAll();
        setRoleChange(prev => ({ ...prev, [userId]: '' }));
      } else showFeedback('Erro ao alterar role.', false);
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleChangePlan = async (userId) => {
    const newPlan = planChange[userId];
    if (!newPlan) return;
    try {
      const res = await fetch(`${API}/admin/users/${userId}/plan`, {
        method: 'PUT', headers, body: JSON.stringify({ plan: newPlan })
      });
      if (res.ok) {
        showFeedback('Plano alterado!');
        fetchAll();
        setPlanChange(prev => ({ ...prev, [userId]: '' }));
      } else showFeedback('Erro ao alterar plano.', false);
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleDeleteChamp = async (champId) => {
    try {
      const res = await fetch(`${API}/admin/championships/${champId}`, { method: 'DELETE', headers });
      if (res.ok) {
        showFeedback('Campeonato excluído!');
        fetchAll();
        setConfirm(null);
      } else showFeedback('Erro ao excluir campeonato.', false);
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleDeleteLeague = async (leagueId) => {
    try {
      const res = await fetch(`${API}/admin/leagues/${leagueId}`, { method: 'DELETE', headers });
      if (res.ok) {
        showFeedback('Liga excluída!');
        fetchAll();
        setConfirm(null);
      } else showFeedback('Erro ao excluir liga.', false);
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleDownloadBackup = async () => {
    try {
      const res = await fetch(`${API}/admin/backup/db`, { headers });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `fm_backup_${new Date().toISOString().split('T')[0]}.sqlite`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        showFeedback('Backup do BD baixado!');
      } else {
        showFeedback('Erro ao gerar backup.', false);
      }
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleExportUsers = async () => {
    try {
      const res = await fetch(`${API}/admin/backup/export-users`, { headers });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `fm_users_${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        showFeedback('Planilha de usuários baixada!');
      } else {
        showFeedback('Erro ao gerar Excel.', false);
      }
    } catch {
      showFeedback('Erro de conexão.', false);
    }
  };

  const handleRestoreUpload = async () => {
    if (!restoreFile) {
      showFeedback('Selecione um arquivo .sqlite primeiro.', false);
      return;
    }
    setRestoreLoading(true);
    try {
      const formData = new FormData();
      formData.append('backup', restoreFile);
      const res = await fetch(`${API}/admin/backup/restore`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        showFeedback('Restauração concluída!');
        fetchAll();
      } else showFeedback('Erro na restauração.', false);
    } catch {
      showFeedback('Erro de conexão.', false);
    } finally {
      setRestoreLoading(false);
    }
  };

  const handleClearOldLogs = async () => {
    try {
      const res = await fetch(`${API}/admin/activity-logs?days=30`, { method: 'DELETE', headers });
      if (res.ok) {
        showFeedback('Logs antigos removidos.');
        fetchLogs(1);
      }
    } catch {
      showFeedback('Erro ao limpar logs.', false);
    }
  };

  const pendentes = solicitacoes.filter(s => s.status === 'pendente').length;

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

  return (
    <div style={{
      minHeight: isEmbedded ? 'auto' : '100vh',
      background: isEmbedded ? 'transparent' : 'linear-gradient(135deg, #0a0a14 0%, #0d1117 50%, #0a0f1e 100%)',
      padding: isEmbedded ? '0' : '2rem 1.5rem',
      fontFamily: 'var(--font-body, Inter, sans-serif)'
    }}>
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
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 24px rgba(245,158,11,0.35)'
            }}>
              <Shield size={24} color="#fff" />
            </div>

            <div>
              <h1 style={{
                fontFamily: 'var(--font-mono, monospace)', fontSize: '1.5rem',
                color: '#f59e0b', letterSpacing: '0.05em', margin: 0
              }}>
                PAINEL DO ADMINISTRADOR
              </h1>
            </div>
          </div>
        )}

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
                      color: tab === t.key ? (t.highlight ? '#fb923c' : '#f59e0b') : t.highlight ? '#fb923c' : '#aaa',
                    }}
                  >
                    {t.icon} <span style={{ flex: 1, textAlign: 'left' }}>{t.label}</span>
                    <span style={{
                      background: tab === t.key
                        ? t.highlight ? 'rgba(251,146,60,0.3)' : 'rgba(245,158,11,0.25)'
                        : t.highlight ? 'rgba(251,146,60,0.2)' : 'rgba(255,255,255,0.08)',
                      color: tab === t.key ? (t.highlight ? '#fb923c' : '#f59e0b') : t.highlight ? '#fb923c' : '#666',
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

        {/* Feedback toast */}
        {feedback && (
          <div style={{
            position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 9999,
            background: feedback.ok ? 'linear-gradient(135deg, #064e3b, #065f46)' : 'linear-gradient(135deg, #7f1d1d, #991b1b)',
            border: `1px solid ${feedback.ok ? '#34d399' : '#f87171'}44`,
            color: feedback.ok ? '#34d399' : '#f87171',
            padding: '0.85rem 1.25rem', borderRadius: '12px',
            fontWeight: '600', fontSize: '0.9rem',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            animation: 'fadeIn 0.2s ease'
          }}>
            {feedback.ok ? '✅' : '❌'} {feedback.msg}
          </div>
        )}

        {/* Tabs - Desktop Only */}
        <div className="desktop-only-tabs" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.6rem 1.25rem', borderRadius: '10px', cursor: 'pointer',
                fontSize: '0.9rem', fontWeight: '600', transition: 'all 0.2s',
                background: tab === t.key
                  ? t.highlight
                    ? 'linear-gradient(135deg, rgba(251,146,60,0.2), rgba(234,88,12,0.15))'
                    : 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(217,119,6,0.15))'
                  : 'rgba(255,255,255,0.04)',
                border: tab === t.key
                  ? t.highlight ? '1px solid rgba(251,146,60,0.6)' : '1px solid rgba(245,158,11,0.5)'
                  : t.highlight ? '1px solid rgba(251,146,60,0.35)' : '1px solid rgba(255,255,255,0.08)',
                color: tab === t.key ? (t.highlight ? '#fb923c' : '#f59e0b') : t.highlight ? '#fb923c' : '#aaa',
              }}
            >
              {t.icon} {t.label}
              <span style={{
                background: tab === t.key
                  ? t.highlight ? 'rgba(251,146,60,0.3)' : 'rgba(245,158,11,0.25)'
                  : t.highlight ? 'rgba(251,146,60,0.2)' : 'rgba(255,255,255,0.08)',
                color: tab === t.key ? (t.highlight ? '#fb923c' : '#f59e0b') : t.highlight ? '#fb923c' : '#666',
                padding: '1px 7px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700'
              }}>
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#555', fontFamily: 'monospace' }}>
            Carregando...
          </div>
        ) : (
          <>
            {/* ===== ABA SOLICITAÇÕES ===== */}
            {tab === 'requests' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {solicitacoes.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '3rem', color: '#555' }}>Nenhuma solicitação encontrada.</div>
                )}
                {solicitacoes.map(s => {
                  const u = s.solicitanteCreator;
                  const isPendente = s.status === 'pendente';
                  return (
                    <div key={s.id} style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: isPendente ? '1px solid rgba(251,146,60,0.35)' : '1px solid rgba(255,255,255,0.07)',
                      borderRadius: '14px', padding: '1.5rem',
                      display: 'flex', flexDirection: 'column', gap: '1rem'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <span style={{ color: '#e2e8f0', fontWeight: '700', fontSize: '1rem' }}>{u?.nome || '—'}</span>
                          <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{u?.email}</span>
                          <span style={{ color: '#64748b', fontSize: '0.8rem' }}>Perfil atual: <RoleBadge role={u?.role} /></span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(s.createdAt).toLocaleDateString('pt-BR')}</span>
                          <span style={{
                            padding: '3px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase',
                            background: isPendente ? 'rgba(251,146,60,0.15)' : s.status === 'aprovado' ? 'rgba(52,211,153,0.15)' : 'rgba(239,68,68,0.15)',
                            color: isPendente ? '#fb923c' : s.status === 'aprovado' ? '#34d399' : '#f87171',
                            border: `1px solid ${isPendente ? '#fb923c' : s.status === 'aprovado' ? '#34d399' : '#f87171'}44`
                          }}>
                            {s.status}
                          </span>
                        </div>
                      </div>

                      {s.mensagem && (
                        <div style={{
                          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                          borderRadius: '8px', padding: '0.85rem',
                          color: '#cbd5e1', fontSize: '0.875rem', lineHeight: 1.6,
                          fontStyle: 'italic'
                        }}>
                          “{s.mensagem}”
                        </div>
                      )}

                      {isPendente && (
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                          <button
                            onClick={() => handleRespondRequest(s.id, 'aprovar')}
                            style={{
                              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                              background: 'linear-gradient(135deg, rgba(52,211,153,0.2), rgba(16,185,129,0.15))',
                              border: '1px solid rgba(52,211,153,0.4)', borderRadius: '10px',
                              padding: '0.65rem', color: '#34d399', fontWeight: '700',
                              cursor: 'pointer', fontSize: '0.9rem', transition: 'background 0.2s'
                            }}
                            onMouseOver={e => e.currentTarget.style.background = 'rgba(52,211,153,0.3)'}
                            onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(135deg, rgba(52,211,153,0.2), rgba(16,185,129,0.15))'}
                          >
                            <CheckCircle size={16} /> Aprovar como Criador
                          </button>
                          <button
                            onClick={() => handleRespondRequest(s.id, 'rejeitar')}
                            style={{
                              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                              borderRadius: '10px', padding: '0.65rem', color: '#f87171',
                              fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem', transition: 'background 0.2s'
                            }}
                            onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.22)'}
                            onMouseOut={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                          >
                            <XCircle size={16} /> Rejeitar
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* ===== ABA USUÁRIOS ===== */}
            {tab === 'users' && (
              <div style={{
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '16px', overflow: 'hidden'
              }}>
                {/* View Desktop - Tabela */}
                <div className="desktop-table-container">
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                    <tr style={{ background: 'rgba(245,158,11,0.08)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      {['#', 'Nome', 'E-mail', 'Role', 'Alterar Role', 'Plano Liberado', 'Ação'].map(h => (
                        <th key={h} style={{ padding: '0.9rem 1rem', textAlign: 'left', fontSize: '0.75rem', color: '#f59e0b', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: '700' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.map((u, i) => {
                      const isSelf = u.id === user?.id;
                      const isSuperAdmin = u.role === 'superadmin';
                      const currentMax = planChange[u.id] !== undefined ? planChange[u.id] : (u.plano_max_chaveamento || 4);

                      return (
                        <tr key={u.id} style={{
                          borderBottom: '1px solid rgba(255,255,255,0.05)',
                          background: isSelf ? 'rgba(245,158,11,0.05)' : 'transparent',
                          transition: 'background 0.15s'
                        }}
                          onMouseOver={e => { if (!isSelf) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                          onMouseOut={e => { if (!isSelf) e.currentTarget.style.background = 'transparent'; }}
                        >
                          <td style={{ padding: '0.85rem 1rem', color: '#555', fontSize: '0.8rem' }}>{i + 1}</td>
                          <td style={{ padding: '0.85rem 1rem', color: '#e2e8f0', fontWeight: '600', fontSize: '0.9rem' }}>
                            {isSuperAdmin && <Crown size={12} color="#f59e0b" style={{ marginRight: '4px', verticalAlign: 'middle' }} />}
                            {u.nome}
                            {isSelf && <span style={{ marginLeft: '6px', fontSize: '0.7rem', color: '#f59e0b' }}>(você)</span>}
                          </td>
                          <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{u.email}</td>
                          <td style={{ padding: '0.85rem 1rem' }}><RoleBadge role={u.role} /></td>
                          <td style={{ padding: '0.85rem 1rem' }}>
                            {!isSuperAdmin && !isSelf ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ position: 'relative' }}>
                                  <select
                                    value={roleChange[u.id] || u.role}
                                    onChange={e => setRoleChange(prev => ({ ...prev, [u.id]: e.target.value }))}
                                    style={{
                                      background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
                                      borderRadius: '8px', padding: '0.35rem 2rem 0.35rem 0.6rem',
                                      color: '#e2e8f0', fontSize: '0.8rem', cursor: 'pointer',
                                      appearance: 'none', outline: 'none'
                                    }}
                                  >
                                    {['creator', 'dancer', 'judge', 'dj', 'mc', 'production'].map(r => (
                                      <option key={r} value={r} style={{ background: '#1a1a2e' }}>{ROLE_LABELS[r]?.label || r}</option>
                                    ))}
                                  </select>
                                  <ChevronDown size={12} color="#888" style={{ position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                                </div>
                                {roleChange[u.id] && roleChange[u.id] !== u.role && (
                                  <button
                                    onClick={() => handleChangeRole(u.id, roleChange[u.id])}
                                    style={{
                                      background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.3)',
                                      borderRadius: '6px', padding: '0.3rem 0.75rem', cursor: 'pointer',
                                      color: '#a78bfa', fontSize: '0.78rem', fontWeight: '700',
                                      whiteSpace: 'nowrap', transition: 'background 0.2s'
                                    }}
                                    onMouseOver={e => e.currentTarget.style.background = 'rgba(167,139,250,0.3)'}
                                    onMouseOut={e => e.currentTarget.style.background = 'rgba(167,139,250,0.15)'}
                                  >
                                    Salvar
                                  </button>
                                )}
                              </div>
                            ) : (
                              <span style={{ color: '#555', fontSize: '0.8rem' }}>—</span>
                            )}
                          </td>

                          {/* Seletor de Plano Liberado */}
                          <td style={{ padding: '0.85rem 1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <select
                                value={currentMax}
                                onChange={e => {
                                  const val = parseInt(e.target.value);
                                  setPlanChange(prev => ({ ...prev, [u.id]: val }));
                                  handleUpdatePlan(u.id, val);
                                }}
                                style={{
                                  background: 'rgba(255,179,0,0.1)', border: '1px solid rgba(255,179,0,0.3)',
                                  borderRadius: '8px', padding: '0.35rem 0.6rem',
                                  color: '#ffb300', fontSize: '0.8rem', cursor: 'pointer',
                                  outline: 'none', fontWeight: '600'
                                }}
                              >
                                <option value={4} style={{ background: '#1a1a2e' }}>Grátis (Chaveamento 4)</option>
                                <option value={8} style={{ background: '#1a1a2e' }}>R$ 200 (Chaveamento 8)</option>
                                <option value={16} style={{ background: '#1a1a2e' }}>R$ 450 (Chaveamento 16+)</option>
                                <option value={999} style={{ background: '#1a1a2e' }}>Ilimitado / Total</option>
                              </select>
                            </div>
                          </td>

                          <td style={{ padding: '0.85rem 1rem' }}>
                            {!isSuperAdmin && !isSelf ? (
                              <button
                                onClick={() => setConfirm({ type: 'user', id: u.id, nome: u.nome })}
                                style={{
                                  background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                                  borderRadius: '8px', padding: '0.35rem 0.65rem', cursor: 'pointer',
                                  color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.35rem',
                                  fontSize: '0.8rem', transition: 'background 0.2s'
                                }}
                                onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.22)'}
                                onMouseOut={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                              >
                                <Trash2 size={13} /> Deletar
                              </button>
                            ) : (
                              <span style={{ color: '#444', fontSize: '0.8rem' }}>Protegido</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                </div>

                {/* View Mobile - Accordion */}
                <div className="mobile-accordion-container" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                  {usuarios.map((u, i) => {
                    const isSelf = u.id === user?.id;
                    const isSuperAdmin = u.role === 'superadmin';
                    const currentMax = planChange[u.id] !== undefined ? planChange[u.id] : (u.plano_max_chaveamento || 4);
                    const isExpanded = expandedUserId === u.id;

                    return (
                      <div key={`mob-${u.id}`} style={{
                        background: isSelf ? 'rgba(245,158,11,0.05)' : 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.07)',
                        borderRadius: '12px',
                        overflow: 'hidden'
                      }}>
                        {/* Header (Título) */}
                        <div
                          onClick={() => setExpandedUserId(isExpanded ? null : u.id)}
                          style={{
                            padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            cursor: 'pointer', userSelect: 'none'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ color: '#555', fontSize: '0.8rem' }}>#{i + 1}</span>
                            <span style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '0.95rem' }}>
                              {isSuperAdmin && <Crown size={12} color="#f59e0b" style={{ marginRight: '4px' }} />}
                              {u.nome}
                              {isSelf && <span style={{ marginLeft: '4px', fontSize: '0.7rem', color: '#f59e0b' }}>(você)</span>}
                            </span>
                          </div>
                          <ChevronDown size={18} color="#888" style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                        </div>

                        {/* Body (Detalhes) */}
                        {isExpanded && (
                          <div style={{
                            padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)',
                            display: 'flex', flexDirection: 'column', gap: '1rem',
                            background: 'rgba(0,0,0,0.1)'
                          }}>
                            {/* Email e Role */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                              <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{u.email}</div>
                              <RoleBadge role={u.role} />
                            </div>
                            
                            {/* Ações Administrativas */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                              {!isSuperAdmin && !isSelf ? (
                                <>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                    <label style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Alterar Função</label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                                      <div style={{ position: 'relative', flex: 1 }}>
                                        <select
                                          value={roleChange[u.id] || u.role}
                                          onChange={e => setRoleChange(prev => ({ ...prev, [u.id]: e.target.value }))}
                                          style={{
                                            width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
                                            borderRadius: '8px', padding: '0.45rem 2rem 0.45rem 0.6rem',
                                            color: '#e2e8f0', fontSize: '0.85rem', cursor: 'pointer', appearance: 'none', outline: 'none'
                                          }}
                                        >
                                          {['creator', 'dancer', 'judge', 'dj', 'mc', 'production'].map(r => (
                                            <option key={r} value={r} style={{ background: '#1a1a2e' }}>{ROLE_LABELS[r]?.label || r}</option>
                                          ))}
                                        </select>
                                        <ChevronDown size={14} color="#888" style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                                      </div>
                                      {roleChange[u.id] && roleChange[u.id] !== u.role && (
                                        <button
                                          onClick={() => handleChangeRole(u.id, roleChange[u.id])}
                                          style={{
                                            background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.3)',
                                            borderRadius: '8px', padding: '0.45rem 0.75rem', cursor: 'pointer',
                                            color: '#a78bfa', fontSize: '0.8rem', fontWeight: '700'
                                          }}
                                        >
                                          Salvar
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                    <label style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Plano Liberado</label>
                                    <select
                                      value={currentMax}
                                      onChange={e => {
                                        const val = parseInt(e.target.value);
                                        setPlanChange(prev => ({ ...prev, [u.id]: val }));
                                        handleUpdatePlan(u.id, val);
                                      }}
                                      style={{
                                        width: '100%', background: 'rgba(255,179,0,0.1)', border: '1px solid rgba(255,179,0,0.3)',
                                        borderRadius: '8px', padding: '0.45rem 0.6rem', color: '#ffb300', fontSize: '0.85rem',
                                        cursor: 'pointer', outline: 'none', fontWeight: '600'
                                      }}
                                    >
                                      <option value={4} style={{ background: '#1a1a2e' }}>Grátis (Chaveamento 4)</option>
                                      <option value={8} style={{ background: '#1a1a2e' }}>R$ 200 (Chaveamento 8)</option>
                                      <option value={16} style={{ background: '#1a1a2e' }}>R$ 450 (Chaveamento 16+)</option>
                                      <option value={999} style={{ background: '#1a1a2e' }}>Ilimitado / Total</option>
                                    </select>
                                  </div>

                                  <button
                                    onClick={() => setConfirm({ type: 'user', id: u.id, nome: u.nome })}
                                    style={{
                                      background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                                      borderRadius: '8px', padding: '0.6rem', cursor: 'pointer', color: '#f87171',
                                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                                      fontSize: '0.85rem', fontWeight: '600', marginTop: '0.5rem'
                                    }}
                                  >
                                    <Trash2 size={15} /> Deletar Usuário
                                  </button>
                                </>
                              ) : (
                                <div style={{ fontSize: '0.8rem', color: '#555', textAlign: 'center', padding: '0.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                  — Usuário Protegido —
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {usuarios.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '3rem', color: '#555' }}>Nenhum usuário encontrado.</div>
                )}
              </div>
            )}

            {/* ===== ABA PATROCINADORES MASTER ===== */}
            {tab === 'master_sponsors' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,179,0,0.3)',
                  borderRadius: '16px', padding: '1.5rem'
                }}>
                  <h3 style={{ color: '#ffb300', fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Crown size={18} /> Adicionar Novo Patrocinador Master Global
                  </h3>
                  <form onSubmit={handleCreateMasterSponsor} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                    <div>
                      <label className="form-label" style={{ fontSize: '0.8rem' }}>Nome da Marca / Patrocinador</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Ex: Monster Energy, Nike, RedBull"
                        value={newMaster.nome_social}
                        onChange={e => setNewMaster({ ...newMaster, nome_social: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label" style={{ fontSize: '0.8rem' }}>URL ou Upload do Logo (Imagem)</label>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={e => handleFileUpload(e, (url) => setNewMaster(prev => ({ ...prev, logo_url: url })))}
                          style={{ fontSize: '0.75rem', color: '#ccc', width: '130px' }}
                        />
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Ou insira URL do logo..."
                          value={newMaster.logo_url}
                          onChange={e => setNewMaster({ ...newMaster, logo_url: e.target.value })}
                          style={{ flex: 1 }}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="form-label" style={{ fontSize: '0.8rem' }}>Link Social / Site</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="https://siteoficial.com"
                        value={newMaster.link_social}
                        onChange={e => setNewMaster({ ...newMaster, link_social: e.target.value })}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                      <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.65rem' }}>
                        Cadastrar Patrocinador Master
                      </button>
                    </div>
                  </form>
                </div>

                <div style={{
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: '16px', overflow: 'hidden'
                }}>
                  <div style={{ padding: '1rem 1.5rem', background: 'rgba(255,179,0,0.08)', borderBottom: '1px solid rgba(255,255,255,0.07)', color: '#ffb300', fontWeight: '700', fontSize: '0.9rem' }}>
                    Patrocinadores Master Cadastrados ({masterSponsors.length}) — Exibidos em TODOS os campeonatos
                  </div>
                  {masterSponsors.length === 0 ? (
                    <div style={{ padding: '2.5rem', textAlign: 'center', color: '#666' }}>Nenhum patrocinador Master cadastrado ainda.</div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', padding: '1.25rem' }}>
                      {masterSponsors.map(m => (
                        <div key={m.id} style={{
                          backgroundColor: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,179,0,0.3)',
                          borderRadius: '12px',
                          padding: '1rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '1rem'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                            {m.logo_url ? (
                              <img src={m.logo_url} alt={m.nome_social} style={{ width: '42px', height: '42px', borderRadius: '8px', objectFit: 'contain', backgroundColor: '#fff', padding: '2px' }} />
                            ) : (
                              <div style={{ width: '42px', height: '42px', borderRadius: '8px', backgroundColor: 'rgba(255,179,0,0.2)', color: '#ffb300', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>
                                {m.nome_social.charAt(0)}
                              </div>
                            )}
                            <div>
                              <div style={{ color: '#ffffff', fontWeight: '700', fontSize: '0.95rem' }}>{m.nome_social}</div>
                              <span style={{ fontSize: '0.7rem', color: '#ffb300', fontWeight: '700', textTransform: 'uppercase' }}>Selo Master Global</span>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                            <button
                              onClick={() => setEditingMaster({ ...m })}
                              style={{
                                background: 'rgba(255,255,255,0.08)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                color: '#fff',
                                borderRadius: '8px',
                                padding: '0.4rem 0.6rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center'
                              }}
                              title="Editar Patrocinador Master"
                            >
                              <Edit size={15} />
                            </button>
                            <button
                              onClick={() => handleDeleteMasterSponsor(m.id)}
                              style={{
                                background: 'rgba(239,68,68,0.15)',
                                border: '1px solid rgba(239,68,68,0.3)',
                                color: '#f87171',
                                borderRadius: '8px',
                                padding: '0.4rem 0.6rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center'
                              }}
                              title="Excluir Patrocinador Master"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ===== ABA CAMPEONATOS ===== */}
            {tab === 'championships' && (
              <div style={{
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '16px', overflow: 'hidden'
              }}>
                {/* View Desktop - Tabela */}
                <div className="desktop-table-container">
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                    <tr style={{ background: 'rgba(245,158,11,0.08)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      {['#', 'Nome', 'Criador', 'Tipo de Dança', 'Data', 'Local', 'Ação'].map(h => (
                        <th key={h} style={{ padding: '0.9rem 1rem', textAlign: 'left', fontSize: '0.75rem', color: '#f59e0b', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: '700' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {campeonatos.map((c, i) => (
                      <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.15s' }}
                        onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                        onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '0.85rem 1rem', color: '#555', fontSize: '0.8rem' }}>{i + 1}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#e2e8f0', fontWeight: '600', fontSize: '0.9rem' }}>{c.nome}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>
                          {c.criador?.nome || '—'}<br />
                          <span style={{ fontSize: '0.75rem', color: '#555' }}>{c.criador?.email}</span>
                        </td>
                        <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{c.tipo_danca || '—'}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{formatDate(c.data)}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{c.local || '—'}</td>
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <button
                            onClick={() => setConfirm({ type: 'championship', id: c.id, nome: c.nome })}
                            style={{
                              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                              borderRadius: '8px', padding: '0.35rem 0.65rem', cursor: 'pointer',
                              color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.35rem',
                              fontSize: '0.8rem', transition: 'background 0.2s'
                            }}
                            onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.22)'}
                            onMouseOut={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                          >
                            <Trash2 size={13} /> Deletar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>

                {/* View Mobile - Accordion */}
                <div className="mobile-accordion-container" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                  {campeonatos.map((c, i) => {
                    const isExpanded = expandedChampId === c.id;

                    return (
                      <div key={`mob-c-${c.id}`} style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.07)',
                        borderRadius: '12px',
                        overflow: 'hidden'
                      }}>
                        {/* Header (Título) */}
                        <div
                          onClick={() => setExpandedChampId(isExpanded ? null : c.id)}
                          style={{
                            padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            cursor: 'pointer', userSelect: 'none'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ color: '#555', fontSize: '0.8rem' }}>#{i + 1}</span>
                            <span style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '0.95rem' }}>
                              {c.nome}
                            </span>
                          </div>
                          <ChevronDown size={18} color="#888" style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                        </div>

                        {/* Body (Detalhes) */}
                        {isExpanded && (
                          <div style={{
                            padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)',
                            display: 'flex', flexDirection: 'column', gap: '1rem',
                            background: 'rgba(0,0,0,0.1)'
                          }}>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem' }}>
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Criador</span>
                                <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{c.criador?.nome || '—'}</span>
                                <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{c.criador?.email}</span>
                              </div>
                              
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Tipo de Dança</span>
                                <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{c.tipo_danca || '—'}</span>
                              </div>
                              
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Data</span>
                                <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{formatDate(c.data)}</span>
                              </div>
                              
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Local</span>
                                <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{c.local || '—'}</span>
                              </div>
                            </div>
                            
                            {/* Ações */}
                            <div style={{ display: 'flex', flexDirection: 'column', marginTop: '0.5rem' }}>
                              <button
                                onClick={() => setConfirm({ type: 'championship', id: c.id, nome: c.nome })}
                                style={{
                                  background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                                  borderRadius: '8px', padding: '0.6rem', cursor: 'pointer', color: '#f87171',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                                  fontSize: '0.85rem', fontWeight: '600'
                                }}
                              >
                                <Trash2 size={15} /> Deletar Campeonato
                              </button>
                            </div>

                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {campeonatos.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '3rem', color: '#555' }}>Nenhum campeonato encontrado.</div>
                )}
              </div>
            )}

            {/* ===== ABA LIGAS ===== */}
            {tab === 'leagues' && (
              <div style={{
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '16px', overflow: 'hidden'
              }}>
                {/* View Desktop - Tabela */}
                <div className="desktop-table-container">
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                    <tr style={{ background: 'rgba(245,158,11,0.08)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      {['#', 'Nome', 'Criador', 'Status', 'Campeonatos', 'Início', 'Fim', 'Ação'].map(h => (
                        <th key={h} style={{ padding: '0.9rem 1rem', textAlign: 'left', fontSize: '0.75rem', color: '#f59e0b', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: '700' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ligas.map((l, i) => (
                      <tr key={l.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.15s' }}
                        onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                        onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '0.85rem 1rem', color: '#555', fontSize: '0.8rem' }}>{i + 1}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#e2e8f0', fontWeight: '600', fontSize: '0.9rem' }}>{l.nome}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>
                          {l.criadorLiga?.nome || '—'}<br />
                          <span style={{ fontSize: '0.75rem', color: '#555' }}>{l.criadorLiga?.email}</span>
                        </td>
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <span style={{
                            backgroundColor: l.status === 'ativa' ? '#064e3b' : '#1e293b',
                            color: l.status === 'ativa' ? '#34d399' : '#94a3b8',
                            padding: '2px 8px', borderRadius: '20px',
                            fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase'
                          }}>
                            {l.status || '—'}
                          </span>
                        </td>
                        <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center' }}>
                          {l.campeonatosVinculados?.length || 0}
                        </td>
                        <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{formatDate(l.data_inicio)}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>{formatDate(l.data_fim)}</td>
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <button
                            onClick={() => setConfirm({ type: 'league', id: l.id, nome: l.nome })}
                            style={{
                              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                              borderRadius: '8px', padding: '0.35rem 0.65rem', cursor: 'pointer',
                              color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.35rem',
                              fontSize: '0.8rem', transition: 'background 0.2s'
                            }}
                            onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.22)'}
                            onMouseOut={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                          >
                            <Trash2 size={13} /> Deletar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>

                {/* View Mobile - Accordion */}
                <div className="mobile-accordion-container" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                  {ligas.map((l, i) => {
                    const isExpanded = expandedLeagueId === l.id;

                    return (
                      <div key={`mob-l-${l.id}`} style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.07)',
                        borderRadius: '12px',
                        overflow: 'hidden'
                      }}>
                        {/* Header (Título) */}
                        <div
                          onClick={() => setExpandedLeagueId(isExpanded ? null : l.id)}
                          style={{
                            padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            cursor: 'pointer', userSelect: 'none'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ color: '#555', fontSize: '0.8rem' }}>#{i + 1}</span>
                            <span style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '0.95rem' }}>
                              {l.nome}
                            </span>
                          </div>
                          <ChevronDown size={18} color="#888" style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                        </div>

                        {/* Body (Detalhes) */}
                        {isExpanded && (
                          <div style={{
                            padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)',
                            display: 'flex', flexDirection: 'column', gap: '1rem',
                            background: 'rgba(0,0,0,0.1)'
                          }}>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{
                                    backgroundColor: l.status === 'ativa' ? '#064e3b' : '#1e293b',
                                    color: l.status === 'ativa' ? '#34d399' : '#94a3b8',
                                    padding: '2px 8px', borderRadius: '20px',
                                    fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase'
                                }}>
                                    {l.status || '—'}
                                </span>
                                <span style={{ fontSize: '0.8rem', color: '#888' }}>
                                    Campeonatos: <strong style={{ color: '#e2e8f0' }}>{l.campeonatosVinculados?.length || 0}</strong>
                                </span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem' }}>
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Criador</span>
                                <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{l.criadorLiga?.nome || '—'}</span>
                                <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{l.criadorLiga?.email}</span>
                              </div>
                              
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Início</span>
                                    <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{formatDate(l.data_inicio)}</span>
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>Fim</span>
                                    <span style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>{formatDate(l.data_fim)}</span>
                                  </div>
                              </div>
                            </div>
                            
                            {/* Ações */}
                            <div style={{ display: 'flex', flexDirection: 'column', marginTop: '0.5rem' }}>
                              <button
                                onClick={() => setConfirm({ type: 'league', id: l.id, nome: l.nome })}
                                style={{
                                  background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                                  borderRadius: '8px', padding: '0.6rem', cursor: 'pointer', color: '#f87171',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem',
                                  fontSize: '0.85rem', fontWeight: '600'
                                }}
                              >
                                <Trash2 size={15} /> Deletar Liga
                              </button>
                            </div>

                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {ligas.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '3rem', color: '#555' }}>Nenhuma liga encontrada.</div>
                )}
              </div>
            )}
            {/* ===== ABA REGISTRO DE ATIVIDADES ===== */}
            {tab === 'activity_logs' && (
              <div>
                {/* Stats cards */}
                {logStats && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1rem 1.25rem' }}>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total de Ações</div>
                      <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#f59e0b', marginTop: '0.2rem' }}>{logStats.total}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1rem 1.25rem' }}>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Ações Hoje</div>
                      <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#34d399', marginTop: '0.2rem' }}>{logStats.hoje}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1rem 1.25rem', gridColumn: 'span 2' }}>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>Top Usuários Ativos</div>
                      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        {logStats.top_users?.map((u, idx) => (
                          <span key={idx} style={{ fontSize: '0.78rem', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '6px', color: '#cbd5e1' }}>
                            {u.usuario_nome} ({u.total})
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Filtros */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1rem', marginBottom: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    type="text" placeholder="Filtrar ação (ex: LOGIN)..."
                    value={logFilterAction} onChange={e => setLogFilterAction(e.target.value)}
                    style={{ background: '#1e293b', border: '1px solid #334155', color: '#fff', padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem', flex: 1, minWidth: '150px' }}
                  />
                  <input
                    type="text" placeholder="Filtrar usuário..."
                    value={logFilterUser} onChange={e => setLogFilterUser(e.target.value)}
                    style={{ background: '#1e293b', border: '1px solid #334155', color: '#fff', padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem', flex: 1, minWidth: '150px' }}
                  />
                  <input
                    type="date" value={logFilterDateFrom} onChange={e => setLogFilterDateFrom(e.target.value)}
                    style={{ background: '#1e293b', border: '1px solid #334155', color: '#fff', padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem' }}
                  />
                  <input
                    type="date" value={logFilterDateTo} onChange={e => setLogFilterDateTo(e.target.value)}
                    style={{ background: '#1e293b', border: '1px solid #334155', color: '#fff', padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.82rem' }}
                  />
                  <button onClick={() => fetchLogs(1)} style={{ background: '#f59e0b', color: '#000', border: 'none', borderRadius: '8px', padding: '0.4rem 0.85rem', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer' }}>
                    <Filter size={13} style={{ display: 'inline', marginRight: '4px' }} /> Filtrar
                  </button>
                  <button onClick={handleClearOldLogs} style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '0.4rem 0.85rem', fontWeight: '600', fontSize: '0.82rem', cursor: 'pointer', marginLeft: 'auto' }}>
                    Limpar Logs antigos (&gt;30d)
                  </button>
                </div>

                {/* Tabela de logs */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', overflow: 'hidden' }}>
                  {/* View Desktop - Tabela */}
                  <div className="desktop-table-container">
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                      <tr style={{ background: 'rgba(245,158,11,0.08)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                        {['Data / Hora', 'Usuário', 'Role', 'Ação', 'Entidade', 'IP'].map(h => (
                          <th key={h} style={{ padding: '0.8rem 1rem', textAlign: 'left', fontSize: '0.75rem', color: '#f59e0b', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: '700' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((lg) => (
                        <tr key={lg.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                          <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                            {new Date(lg.created_at).toLocaleString('pt-BR')}
                          </td>
                          <td style={{ padding: '0.75rem 1rem', color: '#e2e8f0', fontWeight: '600', fontSize: '0.85rem' }}>
                            {lg.usuario_nome || 'Anônimo'}
                          </td>
                          <td style={{ padding: '0.75rem 1rem' }}>
                            {lg.usuario_role ? <RoleBadge role={lg.usuario_role} /> : <span style={{ color: '#555', fontSize: '0.75rem' }}>—</span>}
                          </td>
                          <td style={{ padding: '0.75rem 1rem' }}>
                            <span style={{ background: 'rgba(245,158,11,0.12)', color: '#ffb300', border: '1px solid rgba(245,158,11,0.3)', padding: '2px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>
                              {lg.action}
                            </span>
                          </td>
                          <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.8rem' }}>
                            {lg.entity_type ? `${lg.entity_type} ${lg.entity_id ? `#${lg.entity_id}` : ''}` : '—'}
                          </td>
                          <td style={{ padding: '0.75rem 1rem', color: '#64748b', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                            {lg.ip || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>

                  {/* View Mobile - Accordion */}
                  <div className="mobile-accordion-container" style={{ padding: '0.75rem', gap: '0.75rem' }}>
                    {logs.map((lg) => {
                      const isExpanded = expandedLogId === lg.id;

                      return (
                        <div key={`mob-lg-${lg.id}`} style={{
                          background: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(255,255,255,0.07)',
                          borderRadius: '12px',
                          overflow: 'hidden'
                        }}>
                          {/* Header (Título) */}
                          <div
                            onClick={() => setExpandedLogId(isExpanded ? null : lg.id)}
                            style={{
                              padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                              cursor: 'pointer', userSelect: 'none'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span style={{ background: 'rgba(245,158,11,0.12)', color: '#ffb300', border: '1px solid rgba(245,158,11,0.3)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>
                                {lg.action}
                              </span>
                              <span style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '0.85rem' }}>
                                {lg.usuario_nome || 'Anônimo'}
                              </span>
                            </div>
                            <ChevronDown size={18} color="#888" style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                          </div>

                          {/* Body (Detalhes) */}
                          {isExpanded && (
                            <div style={{
                              padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)',
                              display: 'flex', flexDirection: 'column', gap: '0.85rem',
                              background: 'rgba(0,0,0,0.1)'
                            }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                {lg.usuario_role ? <RoleBadge role={lg.usuario_role} /> : <span style={{ color: '#555', fontSize: '0.75rem' }}>—</span>}
                                <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{new Date(lg.created_at).toLocaleString('pt-BR')}</span>
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '8px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <span style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase' }}>Entidade</span>
                                  <span style={{ color: '#e2e8f0', fontSize: '0.8rem' }}>{lg.entity_type ? `${lg.entity_type} ${lg.entity_id ? `#${lg.entity_id}` : ''}` : '—'}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <span style={{ fontSize: '0.7rem', color: '#888', textTransform: 'uppercase' }}>IP</span>
                                  <span style={{ color: '#64748b', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>{lg.ip || '—'}</span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {logs.length === 0 && !logsLoading && (
                    <div style={{ textAlign: 'center', padding: '3rem', color: '#555' }}>Nenhum log de atividade encontrado.</div>
                  )}
                </div>

                {/* Paginação */}
                {logsPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.25rem' }}>
                    {Array.from({ length: logsPages }, (_, idx) => idx + 1).map(p => (
                      <button
                        key={p} onClick={() => fetchLogs(p)}
                        style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', border: p === logsPage ? '1px solid #f59e0b' : '1px solid #334155', background: p === logsPage ? '#f59e0b' : '#1e293b', color: p === logsPage ? '#000' : '#fff', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer' }}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ===== ABA BACKUP & EXCEL ===== */}
            {tab === 'backup' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {/* Download Card */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '2rem' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(52,211,153,0.15)', border: '1px solid rgba(52,211,153,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                    <Download size={24} color="#34d399" />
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
                    <Upload size={24} color="#f87171" />
                  </div>
                  <h3 style={{ color: '#f87171', fontSize: '1.2rem', marginBottom: '0.5rem', fontFamily: 'var(--font-mono)' }}>Restaurar do Excel</h3>
                  <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: '1.6', marginBottom: '1.25rem' }}>
                    Selecione um arquivo de backup <strong>.xlsx</strong> anteriormente exportado para reimportar todos os dados no banco de dados.
                  </p>
                  <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '8px', padding: '0.75rem', marginBottom: '1.25rem', fontSize: '0.78rem', color: '#fca5a5' }}>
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
                      style={{ background: restoreFile ? 'linear-gradient(135deg, #ef4444, #b91c1c)' : '#334155', color: '#fff', border: 'none', borderRadius: '10px', padding: '0.75rem 1.5rem', fontWeight: '700', fontSize: '0.9rem', cursor: restoreFile ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}
                    >
                      <Upload size={18} /> {restoreLoading ? 'Restaurando...' : 'Restaurar Dados'}
                    </button>
                  </form>
                </div>
              </div>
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
            <h3 style={{ color: '#ffb300', marginBottom: '1.25rem', fontFamily: 'var(--font-mono)' }}>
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
