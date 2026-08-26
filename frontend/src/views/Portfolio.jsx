import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Calendar, MapPin, Award, LogOut, Edit, Trophy, Users, Send, Check, X, Clock, Star, Layers, Shield, Menu, ChevronLeft, ChevronRight, Image, Upload, Trash2, ZoomIn, QrCode, Tv, Copy, ExternalLink, ShieldAlert, Sparkles } from 'lucide-react';
import { useModal } from '../context/ModalContext';
import { getApiBaseUrl, getRegistrationUrl } from '../utils/apiConfig';
import { getImgUrl } from '../utils/imageUrl';
import AdminPanel from './AdminPanel';
import QRCode from 'qrcode';

function LocalQRCode({ value, size = 130, style }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(value, { width: size, margin: 1 }, (err, url) => {
      if (!err && url) setSrc(url);
    });
  }, [value, size]);
  if (!src) return <div style={{ width: size, height: size, backgroundColor: '#222', borderRadius: '4px' }} />;
  return <img src={src} alt="QR Code" style={{ width: size, height: size, ...style }} />;
}

export default function Portfolio({ navigateTo }) {
  const { user, token, logout, setUser } = useAuth();
  const { showAlert } = useModal();
  const [campeonatos, setCampeonatos] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [portfolioTab, setPortfolioTab] = useState('profile');
  const [activeStatTab, setActiveStatTab] = useState(0);
  
  // QR Codes Modal State
  const [qrModalCamp, setQrModalCamp] = useState(null);
  const [loadingQrCamp, setLoadingQrCamp] = useState(false);
  const [copiedQrId, setCopiedQrId] = useState(null);
  

  // Dancer-specific states
  const [activeTab, setActiveTab] = useState('disponiveis');
  const [allChampionships, setAllChampionships] = useState([]);
  const [myInvites, setMyInvites] = useState([]);
  const [loadingRequest, setLoadingRequest] = useState(null);

  // Photo slider states
  const [sliderIndex, setSliderIndex] = useState(0);
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [conquistaModal, setConquistaModal] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const sliderRef = useRef(null);

  // Creator-specific states
  // Creator-specific states
  const [showCreateForm, setShowCreateForm] = useState(false);

  // League states moved to Leagues.jsx
  const [activeProfileTab, setActiveProfileTab] = useState('bio');
  // Permission modal state
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [creatorRequestMsg, setCreatorRequestMsg] = useState('');
  const [creatorRequestStatus, setCreatorRequestStatus] = useState(null); // null | 'pendente' | 'aprovado' | 'rejeitado'
  const [creatorRequestSending, setCreatorRequestSending] = useState(false);
  const [creatorRequestSent, setCreatorRequestSent] = useState(false);

  // Helper: verifica se o usuário pode criar campeonatos/ligas
  const canCreate = user?.role === 'creator' || user?.role === 'superadmin';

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
    navigateTo('#leagues');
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

  const handleOpenQrModal = async (campId, e) => {
    if (e) e.stopPropagation();
    setLoadingQrCamp(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/championships/${campId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        setQrModalCamp(data);
      } else {
        showAlert('ERRO', 'Não foi possível carregar os dados do evento.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    } finally {
      setLoadingQrCamp(false);
    }
  };

  const copyQrLink = (linkId) => {
    const link = getRegistrationUrl(linkId, qrModalCamp?.localIp);
    navigator.clipboard.writeText(link);
    setCopiedQrId(linkId);
    setTimeout(() => setCopiedQrId(null), 2000);
  };

  const handleOpenChampionshipCard = (camp) => {
    const roleMap = {
      'dancarino': 'dancer',
      'dancer': 'dancer',
      'jurado': 'judge',
      'judge': 'judge',
      'dj': 'dj',
      'mc': 'mc',
      'apresentador': 'presenter',
      'presenter': 'presenter',
      'producao': 'production',
      'production': 'production'
    };

    if (camp.role_participante && roleMap[camp.role_participante]) {
      navigateTo(`${roleMap[camp.role_participante]}/${camp.id}`);
      return;
    }

    if (user?.role && roleMap[user.role]) {
      navigateTo(`${roleMap[user.role]}/${camp.id}`);
      return;
    }

    // Default: Painel do Dançarino (Figura 2)
    navigateTo(`dancer/${camp.id}`);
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

  useEffect(() => {
    fetchCampeonatos();
    if (user?.role !== 'creator' && user?.role !== 'superadmin') {
      fetchAllChampionships();
      fetchMyInvites();
    }
  }, [token]);

  useEffect(() => {
    const handleAction = (e) => {
      if (e.detail === 'edit-profile') handleOpenEditProfile();
      if (e.detail === 'new-championship') handleNovoCampeonato();
      if (e.detail === 'tab-portfolio') setPortfolioTab('profile');
      if (e.detail === 'tab-admin') setPortfolioTab('admin');
    };
    window.addEventListener('fm:action', handleAction);
    return () => window.removeEventListener('fm:action', handleAction);
  }, [user]);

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

  // handleCreate movido para Events.jsx

  // handleCreateLeague movido para Leagues.jsx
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
      aberto: { bg: '#1a3a1a', color: 'var(--color-success)', label: 'Aberto' },
      fechado: { bg: '#3a2a1a', color: 'var(--color-primary)', label: 'Fechado' },
      em_andamento: { bg: '#1a2a3a', color: 'var(--color-info)', label: 'Em Andamento' },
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

  // Photo slider helpers
  const allPhotos = [
    ...(user?.foto_url ? [user.foto_url] : []),
    ...galleryPhotos
  ];

  const handleSliderPrev = () => setSliderIndex(i => (i - 1 + allPhotos.length) % allPhotos.length);
  const handleSliderNext = () => setSliderIndex(i => (i + 1) % allPhotos.length);

  // Sincroniza a galeria local com o perfil salvo assim que o usuário carrega
  useEffect(() => {
    if (user?.id) {
      setGalleryPhotos(Array.isArray(user.galeria_fotos) ? user.galeria_fotos : []);
    }
  }, [user?.id]);

  const persistGallery = async (updatedPhotos) => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/auth/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ galeria_fotos: updatedPhotos })
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.usuario);
        return true;
      }
      showAlert('ERRO', data.error || 'Erro ao salvar galeria.');
      return false;
    } catch {
      showAlert('ERRO', 'Erro de conexão ao salvar galeria.');
      return false;
    }
  };

  const handleGalleryUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingPhoto(true);
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        const updatedPhotos = [...galleryPhotos, data.imageUrl];
        setGalleryPhotos(updatedPhotos);
        setSliderIndex(allPhotos.length); // go to new photo
        const saved = await persistGallery(updatedPhotos);
        if (saved) showAlert('SUCESSO', 'Foto adicionada!');
      } else {
        showAlert('ERRO', data.error || 'Erro no upload.');
      }
    } catch { showAlert('ERRO', 'Erro de conexão.'); }
    finally { setUploadingPhoto(false); }
  };

  const removeGalleryPhoto = (idx) => {
    const updatedPhotos = galleryPhotos.filter((_, i) => i !== idx);
    setGalleryPhotos(updatedPhotos);
    if (sliderIndex >= allPhotos.length - 1) setSliderIndex(0);
    persistGallery(updatedPhotos);
  };

  // ========================
  // DANCER DASHBOARD
  // ========================
  if (user?.role !== 'creator' && user?.role !== 'superadmin') {
    const roleLabel = user?.role === 'superadmin' ? 'SUPER ADMIN' : (user?.role || 'Dançarino').toUpperCase();
    const displayName = user?.nome_artistico || user?.apelido || user?.nome || 'Atleta';

    return (
      <div style={{ fontFamily: 'var(--font-sans)', minHeight: '100vh' }}>

        {/* ====== HERO / SLIDER SECTION ====== */}
        <div style={{
          position: 'relative',
          width: '100%',
          height: '420px',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #0d0d1a 0%, #1a0a2e 50%, #0d1a0d 100%)'
        }}>
          {/* Background Photo Slider */}
          {allPhotos.length > 0 ? (
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: `url(${getImgUrl(allPhotos[sliderIndex])})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              transition: 'all 0.6s ease',
              filter: 'brightness(0.4) blur(2px)',
              transform: 'scale(1.05)'
            }} />
          ) : (
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(135deg, #0d0d1a 0%, #1a0a2e 50%, #0d1a0d 100%)'
            }} />
          )}

          {/* Gradient overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.6) 60%, rgba(0,0,0,0.95) 100%)'
          }} />

          {/* Hero Content */}
          <div className="portfolio-hero-outer" style={{
            position: 'relative', zIndex: 2,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 1.5rem 2rem'
          }}>
            <div className="portfolio-hero-content" style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1.5rem',
              width: '100%',
              justifyContent: 'center',
              flexDirection: 'row',
            }}>
              {/* Force a style block that guarantees the layout */}
              <style>{`
                @media (max-width: 1200px) {
                  .portfolio-hero-content {
                    flex-direction: column !important;
                    align-items: center !important;
                    text-align: center !important;
                  }
                  .portfolio-hero-info {
                    display: flex !important;
                    flex-direction: column !important;
                    align-items: center !important;
                    width: 100% !important;
                  }
                  .portfolio-hero-badges, .portfolio-hero-details {
                    justify-content: center !important;
                    width: 100% !important;
                  }
                  .portfolio-hero-info h1 {
                    text-align: center !important;
                  }
                }
              `}</style>
              
              {/* Avatar */}
              <div style={{ position: 'relative', flexShrink: 0, display: 'flex', justifyContent: 'center' }}>
                {user?.foto_url ? (
                  <img
                    src={getImgUrl(user.foto_url)}
                    alt={displayName}
                    onClick={() => setLightboxPhoto(user.foto_url)}
                    style={{
                      width: '120px', height: '120px', borderRadius: '50%',
                      objectFit: 'cover',
                      border: '3px solid rgba(255,255,255,0.2)',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                      cursor: 'pointer',
                      transition: 'transform 0.2s'
                    }}
                    onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                  />
                ) : (
                  <div style={{
                    width: '120px', height: '120px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--color-accent-purple-dark), var(--color-info))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '3rem', border: '3px solid rgba(255,255,255,0.15)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
                  }}>👤</div>
                )}
                {/* Online dot */}
                <div style={{
                  position: 'absolute', bottom: '6px', right: '6px',
                  width: '16px', height: '16px', borderRadius: '50%',
                  background: 'var(--color-success)', border: '2px solid #000',
                  boxShadow: '0 0 8px var(--color-success)'
                }} />
              </div>

              {/* Name + Info */}
              <div className="portfolio-hero-info" style={{ flex: 1, minWidth: '280px' }}>
                <div className="portfolio-hero-badges">
                  <h1 style={{
                    fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
                    fontWeight: '800',
                    color: '#fff',
                    margin: 0,
                    letterSpacing: '-0.02em',
                    textShadow: '0 2px 12px rgba(0,0,0,0.5)'
                  }}>{displayName}</h1>
                  <span style={{
                    fontSize: '0.65rem', padding: '0.2rem 0.6rem',
                    background: 'rgba(124,58,237,0.8)', color: '#e9d5ff',
                    borderRadius: '20px', fontWeight: '700', letterSpacing: '0.1em',
                    border: '1px solid rgba(167,139,250,0.4)', backdropFilter: 'blur(8px)'
                  }}>{roleLabel}</span>
                  {user?.plano_status && (
                    <span style={{
                      fontSize: '0.65rem', padding: '0.2rem 0.6rem',
                      background: 'rgba(234,179,8,0.2)', color: '#fbbf24',
                      borderRadius: '20px', fontWeight: '700', letterSpacing: '0.1em',
                      border: '1px solid rgba(251,191,36,0.3)', backdropFilter: 'blur(8px)'
                    }}>✦ {user.plano_status}</span>
                  )}
                </div>
                <div className="portfolio-hero-details">
                  {(user?.nome_artistico && user?.nome) && (
                    <span>👤 {user.nome}</span>
                  )}
                  {user?.crew_grupo && <span>🏴 {user.crew_grupo}</span>}
                  {user?.nacionalidade && <span>🌎 {user.nacionalidade}</span>}
                  {user?.email && <span>✉️ {user.email}</span>}
                </div>
              </div>

              {/* Slider Controls */}
              {allPhotos.length > 1 && (
                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  <button onClick={handleSliderPrev} style={{
                    background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '50%', width: '40px', height: '40px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: '#fff', backdropFilter: 'blur(8px)',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                  onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
                    <ChevronLeft size={20} />
                  </button>
                  <button onClick={handleSliderNext} style={{
                    background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '50%', width: '40px', height: '40px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: '#fff', backdropFilter: 'blur(8px)',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                  onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Slider dots */}
          {allPhotos.length > 1 && (
            <div style={{
              position: 'absolute', bottom: '10px', left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex', gap: '6px', zIndex: 3
            }}>
              {allPhotos.map((_, i) => (
                <button key={i} onClick={() => setSliderIndex(i)} style={{
                  width: i === sliderIndex ? '20px' : '6px',
                  height: '6px', borderRadius: '3px',
                  background: i === sliderIndex ? '#fff' : 'rgba(255,255,255,0.4)',
                  border: 'none', cursor: 'pointer',
                  transition: 'all 0.3s'
                }} />
              ))}
            </div>
          )}
        </div>

        {/* ====== GALLERY THUMBNAILS BAR ====== */}
        <div style={{
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          padding: '0.75rem 2rem',
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'center',
          overflowX: 'auto'
        }}>
          {allPhotos.map((photo, i) => (
            <div key={i} style={{ position: 'relative', flexShrink: 0 }}>
              <img
                src={getImgUrl(photo)}
                onClick={() => { setSliderIndex(i); setLightboxPhoto(photo); }}
                style={{
                  width: '52px', height: '52px', borderRadius: '8px',
                  objectFit: 'cover', cursor: 'pointer',
                  border: i === sliderIndex ? '2px solid #fff' : '2px solid transparent',
                  opacity: i === sliderIndex ? 1 : 0.55,
                  transition: 'all 0.2s'
                }}
                onMouseOver={e => { e.currentTarget.style.opacity = '1'; }}
                onMouseOut={e => { e.currentTarget.style.opacity = i === sliderIndex ? '1' : '0.55'; }}
              />
              {i > 0 && (
                <button onClick={() => removeGalleryPhoto(i - 1)} style={{
                  position: 'absolute', top: '-4px', right: '-4px',
                  width: '16px', height: '16px', borderRadius: '50%',
                  background: 'var(--color-danger)', border: 'none', cursor: 'pointer',
                  color: '#fff', fontSize: '10px', display: 'flex',
                  alignItems: 'center', justifyContent: 'center'
                }}>×</button>
              )}
            </div>
          ))}

          {/* Add Photo Button */}
          <label style={{
            width: '52px', height: '52px', borderRadius: '8px',
            border: '2px dashed rgba(255,255,255,0.2)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            cursor: uploadingPhoto ? 'wait' : 'pointer',
            color: 'rgba(255,255,255,0.4)', fontSize: '0.55rem',
            transition: 'all 0.2s', flexShrink: 0,
            background: 'rgba(255,255,255,0.03)'
          }}
          onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)'; e.currentTarget.style.color = 'rgba(255,255,255,0.8)'; }}
          onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleGalleryUpload} disabled={uploadingPhoto} />
            {uploadingPhoto ? '⏳' : <><Upload size={14} /><span style={{ marginTop: '2px' }}>+Foto</span></>}
          </label>
        </div>

        {/* ====== MAIN CONTENT ====== */}
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem' }}>

          {/* Conquistas Slider Horizontal */}
          {user?.conquistas && user.conquistas.length > 0 && (
            <div style={{ marginBottom: '2.5rem', width: '100%', minWidth: 0 }}>
              <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--text-muted)', letterSpacing: '0.12em', marginBottom: '1rem', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Trophy size={16} style={{ color: '#ffb300' }} /> Conquistas e Competições
              </h3>
              <div style={{
                display: 'flex',
                overflowX: 'auto',
                scrollSnapType: 'x mandatory',
                gap: '1rem',
                paddingBottom: '1rem',
                WebkitOverflowScrolling: 'touch',
                scrollbarWidth: 'thin',
                scrollbarColor: 'rgba(255,255,255,0.2) transparent',
                width: '100%',
                minWidth: 0
              }}>
                <style>{`
                  .conquistas-slider-scroll::-webkit-scrollbar { height: 6px; }
                  .conquistas-slider-scroll::-webkit-scrollbar-track { background: transparent; }
                  .conquistas-slider-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
                  .conquistas-slider-scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.4); }
                `}</style>
                {user.conquistas.map(conquista => (
                  <div key={conquista.id} className="conquistas-slider-scroll" onClick={() => setConquistaModal(conquista)} style={{
                    flex: '0 0 auto',
                    width: '280px',
                    height: '180px',
                    scrollSnapAlign: 'start',
                    position: 'relative',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    background: 'var(--bg-element)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.05)',
                    cursor: 'zoom-in'
                  }}>
                    {/* Imagem de Fundo */}
                    {conquista.foto_url ? (
                      <div style={{
                        position: 'absolute', inset: 0,
                        backgroundImage: `url(${getImgUrl(conquista.foto_url)})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        filter: 'brightness(0.8)'
                      }} />
                    ) : (
                      <div style={{
                        position: 'absolute', inset: 0,
                        background: 'linear-gradient(45deg, #1a1a2e, #16213e)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <Trophy size={60} color="rgba(255,255,255,0.05)" />
                      </div>
                    )}
                    
                    {/* Overlay Escuro Inferior */}
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)',
                      display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
                      padding: '1.25rem 1rem 1rem'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                        <Trophy size={14} color="#ffb300" style={{ flexShrink: 0 }} />
                        <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#fff', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {conquista.nome}
                        </h4>
                      </div>
                      {conquista.detalhe && (
                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {conquista.detalhe}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stats Bar */}
          {(() => {
            const stats = [
              { label: 'Campeonatos', value: campeonatos.length, icon: '🏆', color: 'var(--color-primary)' },
              { label: 'Convites', value: myInvites.length, icon: '📨', color: 'var(--color-info)' },
              { label: 'Fotos', value: allPhotos.length, icon: '📸', color: '#8b5cf6' },
              { label: 'Pendentes', value: pendingInvites.length, icon: '⏳', color: 'var(--color-danger)' },
            ];
            return (
              <>
                <div className="portfolio-stats-tabs">
                  {stats.map((stat, i) => (
                    <button key={i} className={`stat-tab ${activeStatTab === i ? 'active' : ''}`} onClick={() => setActiveStatTab(i)}>
                      {stat.icon}
                    </button>
                  ))}
                </div>
                <div className={`portfolio-stats-grid active-stat-${activeStatTab}`}>
                  {stats.map((stat, i) => (
                    <div key={i} className={`stat-card stat-${i}`} style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-medium)',
                      borderRadius: '12px',
                      padding: '1.25rem',
                      textAlign: 'center',
                      position: 'relative',
                      overflow: 'hidden'
                    }}>
                      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: stat.color }} />
                      <div style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>{stat.icon}</div>
                      <div style={{ fontSize: '1.75rem', fontWeight: '800', color: stat.color, lineHeight: 1 }}>{stat.value}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.25rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</div>
                    </div>
                  ))}
                </div>
              </>
            );
          })()}

          {/* Profile Info Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            {/* Bio Card */}
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-medium)',
              borderRadius: '12px',
              padding: '1.5rem'
            }}>
              <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.12em', marginBottom: '1rem', textTransform: 'uppercase' }}>📄 Bio & Resumo</h3>
              {user?.resumo_artistico ? (
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.9rem', fontStyle: 'italic' }}>
                  "{user.resumo_artistico}"
                </p>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>
                  Sem resumo artístico. Edite seu perfil para adicionar uma bio.
                </p>
              )}
              <button
                onClick={() => navigateTo('#profile/edit')}
                style={{
                  marginTop: '1rem', padding: '0.5rem 1rem', borderRadius: '8px',
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                  color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.8rem',
                  display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'all 0.2s'
                }}
                onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}>
                <Edit size={13} /> Editar Perfil
              </button>
            </div>

            {/* Data Atleta Card */}
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-medium)',
              borderRadius: '12px',
              padding: '1.5rem'
            }}>
              <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.12em', marginBottom: '1rem', textTransform: 'uppercase' }}>🥋 Dados do Atleta</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                {[
                  { label: 'Nome', value: user?.nome },
                  { label: 'Apelido', value: user?.apelido },
                  { label: 'Crew / Grupo', value: user?.crew_grupo },
                  { label: 'Origem', value: user?.nacionalidade },
                  { label: 'Idade', value: user?.idade ? `${user.idade} anos` : null },
                  { label: 'Altura', value: user?.altura ? `${user.altura}m` : null },
                  { label: 'Peso', value: user?.peso ? `${user.peso}kg` : null },
                  { label: 'Telefone', value: user?.telefone },
                  { label: 'Email', value: user?.email },
                  { label: 'Endereço', value: user?.endereco },
                ].filter(f => f.value).map((field, i) => (
                  <div key={i} style={{ gridColumn: field.label === 'Email' || field.label === 'Endereço' ? 'span 2' : 'span 1' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.15rem' }}>{field.label}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', wordBreak: 'break-all' }}>{field.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>


          {/* Tabs Navigation */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
            {[
              { key: 'disponiveis', label: 'Campeonatos', icon: <Trophy size={15} />, badge: null },
              { key: 'meus', label: 'Meus Eventos', icon: <Star size={15} />, badge: campeonatos.length || null },
              { key: 'convites', label: 'Convites', icon: <Send size={15} />, badge: pendingInvites.length || null },
              { key: 'ligas', label: 'Ligas', icon: <Layers size={15} />, badge: null },
            ].map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                padding: '0.5rem 1.1rem', borderRadius: '8px',
                border: activeTab === tab.key ? '1px solid rgba(255,255,255,0.15)' : '1px solid transparent',
                background: activeTab === tab.key ? 'rgba(255,255,255,0.08)' : 'transparent',
                color: activeTab === tab.key ? '#fff' : 'var(--text-secondary)',
                cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600',
                textTransform: 'uppercase', letterSpacing: '0.06em',
                transition: 'all 0.2s'
              }}>
                {tab.icon} {tab.label}
                {tab.badge > 0 && (
                  <span style={{
                    background: tab.key === 'convites' ? 'var(--color-danger)' : 'rgba(255,255,255,0.15)',
                    color: '#fff', borderRadius: '10px', padding: '1px 6px',
                    fontSize: '0.65rem', fontWeight: '800'
                  }}>{tab.badge}</span>
                )}
              </button>
            ))}
          </div>

          {/* Tab: Campeonatos Disponíveis */}
          {activeTab === 'disponiveis' && (
            <>
              <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>🏆 TODOS OS CAMPEONATOS</h3>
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
                      onClick={() => handleOpenChampionshipCard(camp)}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '240px',
                        border: '1px solid var(--border-medium)',
                        position: 'relative',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        transition: 'transform 0.2s ease, border-color 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'var(--color-primary)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border-medium)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      {camp.arte_url && (
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '80px', backgroundImage: `url(${getImgUrl(camp.arte_url)})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.15 }} />
                      )}
                      <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                          <h4 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: '600' }}>{camp.nome}</h4>
                          {statusBadge(camp.status)}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}><Calendar size={14} /> {camp.data}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}><MapPin size={14} /> {camp.local}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}><Award size={14} /> {camp.tipo_danca}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}><Users size={14} /> {camp.total_dancarinos} dançarinos | {camp.formato_disputa}</div>
                        {camp.criador && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Organizador: {camp.criador.nome}</div>}
                      </div>
                      <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 1 }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>R$ {camp.preco_inscricao}</span>
                        {camp.ja_participa ? (
                          <button
                            className="btn btn-primary"
                            style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenChampionshipCard(camp);
                            }}
                          >
                            <Check size={14} /> Acessar Painel
                          </button>
                        ) : camp.status_solicitacao === 'pendente' ? (
                          <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={14} /> Aguardando</span>
                        ) : camp.status_solicitacao === 'rejeitado' ? (
                          <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '4px' }}><X size={14} /> Rejeitado</span>
                        ) : camp.status === 'aberto' ? (
                          <button
                            className="btn btn-primary"
                            style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRequestParticipation(camp.id);
                            }}
                            disabled={loadingRequest === camp.id}
                          >
                            {loadingRequest === camp.id ? 'Enviando...' : 'Solicitar Participação'}
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Inscrições encerradas</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Tab: Meus Eventos */}
          {activeTab === 'meus' && (
            <>
              <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>⭐ SEUS EVENTOS E CONTRATOS</h3>
              {campeonatos.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                  Você não está alocado em nenhum campeonato. Solicite participação na aba Campeonatos.
                </div>
              ) : (
                <div className="grid grid-cols-3" style={{ gap: '1.5rem' }}>
                  {campeonatos.map((camp) => (
                    <div key={camp.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '220px', border: '1px solid var(--border-medium)', transition: 'all 0.2s ease', position: 'relative' }}>
                      <div onClick={() => navigateTo(camp.role_participante ? `${camp.role_participante}/${camp.id}` : `championship/${camp.id}`)} style={{ cursor: 'pointer' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                          <h4 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', fontWeight: '700' }}>{camp.nome}</h4>
                          <span style={{ fontSize: '0.7rem', fontWeight: 'bold', backgroundColor: 'rgba(255, 179, 0, 0.12)', color: 'var(--color-primary)', border: '1px solid rgba(255, 179, 0, 0.3)', padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>{camp.role_participante}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}><Calendar size={14} /> {camp.data}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}><MapPin size={14} /> {camp.local}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}><Award size={14} /> {camp.tipo_danca}</div>
                      </div>

                      <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          <span>Cadastro: <strong style={{ color: camp.status_cadastro === 'concluido' ? 'var(--color-success)' : 'var(--color-primary)' }}>{camp.status_cadastro}</strong></span>
                        </div>

                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button
                            onClick={(e) => handleOpenQrModal(camp.id, e)}
                            className="btn"
                            style={{
                              flex: 1,
                              padding: '0.4rem 0.5rem',
                              fontSize: '0.75rem',
                              backgroundColor: 'rgba(255, 255, 255, 0.05)',
                              color: 'var(--text-primary)',
                              border: '1px solid var(--border-medium)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                            title="Ver todos os QR Codes de conexão (Telão)"
                          >
                            <QrCode size={14} color="var(--color-primary)" /> QR Codes (Telão)
                          </button>

                          <button
                            onClick={() => navigateTo(camp.role_participante ? `${camp.role_participante}/${camp.id}` : `championship/${camp.id}`)}
                            className="btn btn-primary"
                            style={{
                              flex: 1,
                              padding: '0.4rem 0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                          >
                            Acessar Painel
                          </button>
                        </div>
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
              <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>📨 CONVITES RECEBIDOS</h3>
              {myInvites.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Nenhum convite recebido.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {myInvites.map((invite) => (
                    <div key={invite.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: invite.status === 'pendente' ? '1px solid var(--color-primary)' : '1px solid var(--border-light)', flexWrap: 'wrap', gap: '1rem' }}>
                      <div>
                        <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{invite.Campeonato?.nome || 'Campeonato'}</h4>
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                          <span><Calendar size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> {invite.Campeonato?.data}</span>
                          <span><MapPin size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> {invite.Campeonato?.local}</span>
                          <span><Award size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> {invite.Campeonato?.tipo_danca}</span>
                        </div>
                        {invite.mensagem && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontStyle: 'italic' }}>"{invite.mensagem}"</p>}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        {invite.status === 'pendente' ? (
                          <>
                            <button className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }} onClick={() => handleRespondInvite(invite.id, 'aprovado')}><Check size={14} /> Aceitar</button>
                            <button className="btn btn-danger" style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }} onClick={() => handleRespondInvite(invite.id, 'rejeitado')}><X size={14} /> Recusar</button>
                          </>
                        ) : (
                          <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: invite.status === 'aprovado' ? 'var(--color-success)' : 'var(--color-danger)' }}>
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
              <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>🔗 LIGAS DISPONÍVEIS</h3>
              <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                Explore as ligas disponíveis na seção <button onClick={() => navigateTo('#leagues')} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.9rem' }}>Ligas</button>.
              </div>
            </>
          )}

        </div>{/* end main content */}

        {/* ====== MODAL DETALHE CONQUISTA ====== */}
        {conquistaModal && (
          <div onClick={() => setConquistaModal(null)} style={{
            position: 'fixed', inset: 0, zIndex: 9998,
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '1rem', cursor: 'zoom-out'
          }}>
            <div onClick={e => e.stopPropagation()} style={{
              background: 'var(--bg-card)',
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: '0 30px 80px rgba(0,0,0,0.7)',
              maxWidth: '520px',
              width: '100%',
              overflow: 'hidden',
              cursor: 'default',
              animation: 'fadeInUp 0.25s ease'
            }}>
              <style>{`@keyframes fadeInUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }`}</style>
              {conquistaModal.foto_url ? (
                <div style={{
                  width: '100%', height: '260px',
                  backgroundImage: `url(${getImgUrl(conquistaModal.foto_url)})`,
                  backgroundSize: 'cover', backgroundPosition: 'center',
                  position: 'relative'
                }}>
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)' }} />
                </div>
              ) : (
                <div style={{
                  width: '100%', height: '180px',
                  background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Trophy size={80} color="rgba(255,179,0,0.15)" />
                </div>
              )}
              <div style={{ padding: '1.5rem 1.75rem 2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                  <Trophy size={20} color="#ffb300" />
                  <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#fff', lineHeight: 1.2 }}>
                    {conquistaModal.nome}
                  </h2>
                </div>
                {conquistaModal.detalhe && (
                  <p style={{ margin: 0, fontSize: '1rem', color: 'rgba(255,255,255,0.72)', lineHeight: 1.7 }}>
                    {conquistaModal.detalhe}
                  </p>
                )}
                <button onClick={() => setConquistaModal(null)} style={{
                  marginTop: '1.5rem',
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#fff', borderRadius: '10px',
                  padding: '0.6rem 1.4rem',
                  cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600
                }}>Fechar</button>
              </div>
            </div>
            <button onClick={() => setConquistaModal(null)} style={{
              position: 'fixed', top: '1.5rem', right: '1.5rem',
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff', borderRadius: '50%', width: '44px', height: '44px',
              fontSize: '1.25rem', cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}>×</button>
          </div>
        )}

        {/* ====== LIGHTBOX ====== */}
        {lightboxPhoto && (
          <div onClick={() => setLightboxPhoto(null)} style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', cursor: 'zoom-out' }}>
            <img src={getImgUrl(lightboxPhoto)} alt="Foto ampliada" style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: '12px', objectFit: 'contain', boxShadow: '0 20px 80px rgba(0,0,0,0.8)' }} />
            <button onClick={() => setLightboxPhoto(null)} style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '50%', width: '44px', height: '44px', fontSize: '1.25rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
          </div>
        )}

        {/* Permission Modal */}
        {showPermissionModal && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', animation: 'fadeIn 0.2s ease' }}>
            <div style={{ background: 'linear-gradient(145deg, #0f172a, #1e1b4b)', border: '1px solid rgba(167,139,250,0.3)', borderRadius: '20px', padding: '2.5rem', maxWidth: '500px', width: '100%', boxShadow: '0 30px 70px rgba(0,0,0,0.7)', textAlign: 'center' }}>
              <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: creatorRequestStatus === 'pendente' ? 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))' : 'linear-gradient(135deg, var(--color-accent-purple), var(--color-accent-purple-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', fontSize: '2rem', boxShadow: '0 0 32px rgba(167,139,250,0.4)' }}>
                {creatorRequestStatus === 'pendente' ? '⏳' : '🏆'}
              </div>
              <h2 style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-accent-purple)', marginBottom: '0.75rem', fontSize: '1.3rem' }}>SOLICITAR PERMISSÃO DE CRIADOR</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.6, fontSize: '0.95rem' }}>Para criar campeonatos e ligas, você precisa da aprovação do administrador.</p>
              <textarea className="form-input" rows={4} placeholder="Explique brevemente..." value={creatorRequestMsg} onChange={e => setCreatorRequestMsg(e.target.value)} style={{ resize: 'none', marginBottom: '1rem', fontSize: '0.9rem' }} />
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => setShowPermissionModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancelar</button>
                <button onClick={handleSendCreatorRequest} disabled={creatorRequestSending} style={{ flex: 2, background: 'linear-gradient(135deg, var(--color-accent-purple), var(--color-accent-purple-dark))', border: 'none', borderRadius: '8px', padding: '0.65rem 1rem', color: '#fff', fontWeight: '700', cursor: 'pointer', fontSize: '0.95rem' }}>
                  {creatorRequestSending ? 'Enviando...' : '📤 Enviar Solicitação'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
  // ========================
  // CREATOR DASHBOARD
  // ========================


  const creatorRoleLabel = user?.role === 'superadmin' ? 'SUPER ADMIN' : 'CRIADOR';
  const creatorDisplayName = user?.nome_artistico || user?.apelido || user?.nome || 'Usuário';

  return (
    <div>

      {user?.role === 'superadmin' && (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: portfolioTab === 'admin' ? '2rem 1.5rem' : '0' }}>
          <AdminPanel navigateTo={navigateTo} isEmbedded={true} isActive={portfolioTab === 'admin'} />
        </div>
      )}

      {portfolioTab === 'profile' && (
        <div style={{ fontFamily: 'var(--font-sans)', minHeight: '100vh' }}>

          {/* ====== HERO / SLIDER SECTION ====== */}
          <div style={{
            position: 'relative',
            width: '100%',
            height: '360px',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #0d0d1a 0%, #1a0a2e 50%, #0d1a0d 100%)'
          }}>
            {allPhotos.length > 0 ? (
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `url(${getImgUrl(allPhotos[sliderIndex])})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                transition: 'all 0.6s ease',
                filter: 'brightness(0.4) blur(2px)',
                transform: 'scale(1.05)'
              }} />
            ) : (
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(135deg, var(--color-accent-purple-dark) 0%, #0d1117 60%, var(--color-primary-dark) 130%)'
              }} />
            )}

            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.6) 60%, rgba(0,0,0,0.95) 100%)'
            }} />

            <div className="portfolio-hero-outer" style={{
              position: 'relative', zIndex: 2,
              height: '100%',
              display: 'flex',
              alignItems: 'flex-end',
              padding: '0 2.5rem 2rem',
              flexWrap: 'wrap'
            }}>
              <div className="portfolio-hero-content">
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  {user?.foto_url ? (
                    <img
                      src={getImgUrl(user.foto_url)}
                      alt={creatorDisplayName}
                      onClick={() => setLightboxPhoto(user.foto_url)}
                      style={{
                        width: '110px', height: '110px', borderRadius: '50%',
                        objectFit: 'cover',
                        border: '3px solid rgba(255,255,255,0.2)',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                        cursor: 'pointer'
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '110px', height: '110px', borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '2.75rem', border: '3px solid rgba(255,255,255,0.15)',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
                    }}>{user?.role === 'superadmin' ? <Shield size={44} color="#fff" /> : '👤'}</div>
                  )}
                  <div style={{
                    position: 'absolute', bottom: '5px', right: '5px',
                    width: '15px', height: '15px', borderRadius: '50%',
                    background: 'var(--color-success)', border: '2px solid #000',
                    boxShadow: '0 0 8px var(--color-success)'
                  }} />
                </div>

                <div className="portfolio-hero-info">
                  <div className="portfolio-hero-badges">
                    <h1 style={{
                      fontSize: 'clamp(1.6rem, 4vw, 2.3rem)',
                      fontWeight: '800',
                      color: '#fff',
                      margin: 0,
                      letterSpacing: '-0.02em',
                      textShadow: '0 2px 12px rgba(0,0,0,0.5)'
                    }}>{creatorDisplayName}</h1>
                    <span style={{
                      fontSize: '0.65rem', padding: '0.2rem 0.6rem',
                      background: 'rgba(255,179,0,0.85)', color: '#1a1200',
                      borderRadius: '20px', fontWeight: '700', letterSpacing: '0.1em',
                      border: '1px solid rgba(255,179,0,0.4)', backdropFilter: 'blur(8px)'
                    }}>{creatorRoleLabel}</span>
                    {user?.plano_status && (
                      <span style={{
                        fontSize: '0.65rem', padding: '0.2rem 0.6rem',
                        background: 'rgba(234,179,8,0.2)', color: '#fbbf24',
                        borderRadius: '20px', fontWeight: '700', letterSpacing: '0.1em',
                        border: '1px solid rgba(251,191,36,0.3)', backdropFilter: 'blur(8px)'
                      }}>✦ {user.plano_status}</span>
                    )}
                  </div>
                  <div className="portfolio-hero-details">
                    {user?.email && <span>✉️ {user.email}</span>}
                    {user?.nacionalidade && <span>🌎 {user.nacionalidade}</span>}
                    {user?.telefone && <span>📞 {user.telefone}</span>}
                  </div>
                </div>

                {allPhotos.length > 1 && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                    <button onClick={handleSliderPrev} style={{
                      background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '50%', width: '38px', height: '38px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', color: '#fff', backdropFilter: 'blur(8px)'
                    }}><ChevronLeft size={18} /></button>
                    <button onClick={handleSliderNext} style={{
                      background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '50%', width: '38px', height: '38px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', color: '#fff', backdropFilter: 'blur(8px)'
                    }}><ChevronRight size={18} /></button>
                  </div>
                )}
              </div>
            </div>

            {allPhotos.length > 1 && (
              <div style={{
                position: 'absolute', bottom: '10px', left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex', gap: '6px', zIndex: 3
              }}>
                {allPhotos.map((_, i) => (
                  <button key={i} onClick={() => setSliderIndex(i)} style={{
                    width: i === sliderIndex ? '20px' : '6px',
                    height: '6px', borderRadius: '3px',
                    background: i === sliderIndex ? '#fff' : 'rgba(255,255,255,0.4)',
                    border: 'none', cursor: 'pointer', transition: 'all 0.3s'
                  }} />
                ))}
              </div>
            )}
          </div>

          {/* ====== GALLERY THUMBNAILS BAR ====== */}
          <div style={{
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
            padding: '0.75rem 2rem',
            display: 'flex', gap: '0.5rem', alignItems: 'center', overflowX: 'auto'
          }}>
            {allPhotos.map((photo, i) => (
              <div key={i} style={{ position: 'relative', flexShrink: 0 }}>
                <img
                  src={getImgUrl(photo)}
                  onClick={() => { setSliderIndex(i); setLightboxPhoto(photo); }}
                  style={{
                    width: '52px', height: '52px', borderRadius: '8px',
                    objectFit: 'cover', cursor: 'pointer',
                    border: i === sliderIndex ? '2px solid #fff' : '2px solid transparent',
                    opacity: i === sliderIndex ? 1 : 0.55, transition: 'all 0.2s'
                  }}
                />
                {i > 0 && (
                  <button onClick={() => removeGalleryPhoto(i - 1)} style={{
                    position: 'absolute', top: '-4px', right: '-4px',
                    width: '16px', height: '16px', borderRadius: '50%',
                    background: 'var(--color-danger)', border: 'none', cursor: 'pointer',
                    color: '#fff', fontSize: '10px', display: 'flex',
                    alignItems: 'center', justifyContent: 'center'
                  }}>×</button>
                )}
              </div>
            ))}

            <label style={{
              width: '52px', height: '52px', borderRadius: '8px',
              border: '2px dashed rgba(255,255,255,0.2)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              cursor: uploadingPhoto ? 'wait' : 'pointer',
              color: 'rgba(255,255,255,0.4)', fontSize: '0.55rem',
              flexShrink: 0, background: 'rgba(255,255,255,0.03)'
            }}>
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleGalleryUpload} disabled={uploadingPhoto} />
              {uploadingPhoto ? '⏳' : <><Upload size={14} /><span style={{ marginTop: '2px' }}>+Foto</span></>}
            </label>
          </div>

          {/* ====== MAIN CONTENT ====== */}
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem' }}>

            {/* Conquistas Slider Horizontal (Public) */}
            {user?.conquistas && user.conquistas.length > 0 && (
              <div style={{ marginBottom: '2.5rem', width: '100%', minWidth: 0 }}>
                <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--text-muted)', letterSpacing: '0.12em', marginBottom: '1rem', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Trophy size={16} style={{ color: '#ffb300' }} /> Conquistas e Competições
                </h3>
                <div style={{
                  display: 'flex',
                  overflowX: 'auto',
                  scrollSnapType: 'x mandatory',
                  gap: '1rem',
                  paddingBottom: '1rem',
                  WebkitOverflowScrolling: 'touch',
                  scrollbarWidth: 'thin',
                  scrollbarColor: 'rgba(255,255,255,0.2) transparent',
                  width: '100%',
                  minWidth: 0
                }}>
                  <style>{`
                    .conquistas-slider-scroll::-webkit-scrollbar { height: 6px; }
                    .conquistas-slider-scroll::-webkit-scrollbar-track { background: transparent; }
                    .conquistas-slider-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
                    .conquistas-slider-scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.4); }
                  `}</style>
                  {user.conquistas.map(conquista => (
                    <div key={conquista.id} className="conquistas-slider-scroll" onClick={() => setConquistaModal(conquista)} style={{
                      flex: '0 0 auto',
                      width: '280px',
                      height: '180px',
                      scrollSnapAlign: 'start',
                      position: 'relative',
                      borderRadius: '16px',
                      overflow: 'hidden',
                      background: 'var(--bg-element)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                      border: '1px solid rgba(255,255,255,0.05)',
                      cursor: 'zoom-in'
                    }}>
                      {/* Imagem de Fundo */}
                      {conquista.foto_url ? (
                        <div style={{
                          position: 'absolute', inset: 0,
                          backgroundImage: `url(${getImgUrl(conquista.foto_url)})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          filter: 'brightness(0.8)'
                        }} />
                      ) : (
                        <div style={{
                          position: 'absolute', inset: 0,
                          background: 'linear-gradient(45deg, #1a1a2e, #16213e)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                          <Trophy size={60} color="rgba(255,255,255,0.05)" />
                        </div>
                      )}
                      
                      {/* Overlay Escuro Inferior */}
                      <div style={{
                        position: 'absolute', inset: 0,
                        background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)',
                        display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
                        padding: '1.25rem 1rem 1rem'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                          <Trophy size={14} color="#ffb300" style={{ flexShrink: 0 }} />
                          <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#fff', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {conquista.nome}
                          </h4>
                        </div>
                        {conquista.detalhe && (
                          <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {conquista.detalhe}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Profile Info Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '1.5rem', marginBottom: '2rem'
            }}>
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '12px', padding: '1.5rem' }}>
                <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.12em', marginBottom: '1rem', textTransform: 'uppercase' }}>📄 Bio & Resumo</h3>
                {user?.resumo_artistico ? (
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.9rem', fontStyle: 'italic' }}>"{user.resumo_artistico}"</p>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>Sem resumo. Edite seu perfil para adicionar uma bio.</p>
                )}
                <button
                  onClick={() => navigateTo('#profile/edit')}
                  style={{
                    marginTop: '1rem', padding: '0.5rem 1rem', borderRadius: '8px',
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                    color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.8rem',
                    display: 'flex', alignItems: 'center', gap: '0.4rem'
                  }}>
                  <Edit size={13} /> Editar Perfil
                </button>
              </div>

              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '12px', padding: '1.5rem' }}>
                <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.12em', marginBottom: '1rem', textTransform: 'uppercase' }}>🗂️ Dados do Organizador</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  {[
                    { label: 'Nome', value: user?.nome },
                    { label: 'Apelido', value: user?.apelido },
                    { label: 'Origem', value: user?.nacionalidade },
                    { label: 'Telefone', value: user?.telefone },
                    { label: 'Email', value: user?.email },
                    { label: 'Endereço', value: user?.endereco },
                  ].filter(f => f.value).map((field, i) => (
                    <div key={i} style={{ gridColumn: field.label === 'Email' || field.label === 'Endereço' ? 'span 2' : 'span 1' }}>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.15rem' }}>{field.label}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', wordBreak: 'break-all' }}>{field.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick access cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
              <button onClick={() => navigateTo('#events')} className="card" style={{
                textAlign: 'left', cursor: 'pointer', border: '1px solid var(--border-medium)',
                display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem'
              }}>
                <Trophy size={28} color="var(--color-primary)" />
                <div>
                  <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.2rem' }}>Gerenciar Campeonatos</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>{campeonatos.length} campeonato(s) cadastrado(s)</p>
                </div>
              </button>
              <button onClick={() => navigateTo('#leagues')} className="card" style={{
                textAlign: 'left', cursor: 'pointer', border: '1px solid var(--border-medium)',
                display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem'
              }}>
                <Layers size={28} color="var(--color-accent-purple)" />
                <div>
                  <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.2rem' }}>Gerenciar Ligas</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>Criar e administrar ligas</p>
                </div>
              </button>
            </div>

            {/* Stats Bar */}
            <div style={{ marginTop: '2rem' }}>
              {(() => {
                const stats = [
                  { label: 'Campeonatos', value: campeonatos.length, icon: '🏆', color: 'var(--color-primary)' },
                  { label: 'Fotos', value: allPhotos.length, icon: '📸', color: 'var(--color-accent-purple)' },
                  { label: 'Chaveamento Máx.', value: user?.plano_max_chaveamento || 4, icon: '📊', color: 'var(--color-info)' },
                ];
                return (
                  <>
                    <div className="portfolio-stats-tabs">
                      {stats.map((stat, i) => (
                        <button key={i} className={`stat-tab ${activeStatTab === i ? 'active' : ''}`} onClick={() => setActiveStatTab(i)}>
                          {stat.icon}
                        </button>
                      ))}
                    </div>
                    <div className={`portfolio-stats-grid active-stat-${activeStatTab}`}>
                      {stats.map((stat, i) => (
                        <div key={i} className={`stat-card stat-${i}`} style={{
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border-medium)',
                          borderRadius: '12px',
                          padding: '1.25rem',
                          textAlign: 'center',
                          position: 'relative',
                          overflow: 'hidden'
                        }}>
                          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: stat.color }} />
                          <div style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>{stat.icon}</div>
                          <div style={{ fontSize: '1.75rem', fontWeight: '800', color: stat.color, lineHeight: 1 }}>{stat.value}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.25rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</div>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* ====== MODAL DETALHE CONQUISTA ====== */}
          {conquistaModal && (
            <div onClick={() => setConquistaModal(null)} style={{
              position: 'fixed', inset: 0, zIndex: 9998,
              background: 'rgba(0,0,0,0.85)',
              backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '1rem', cursor: 'zoom-out'
            }}>
              <div onClick={e => e.stopPropagation()} style={{
                background: 'var(--bg-card)',
                borderRadius: '20px',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 30px 80px rgba(0,0,0,0.7)',
                maxWidth: '520px',
                width: '100%',
                overflow: 'hidden',
                cursor: 'default',
                animation: 'fadeInUp 0.25s ease'
              }}>
                {conquistaModal.foto_url ? (
                  <div style={{
                    width: '100%', height: '260px',
                    backgroundImage: `url(${getImgUrl(conquistaModal.foto_url)})`,
                    backgroundSize: 'cover', backgroundPosition: 'center',
                    position: 'relative'
                  }}>
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)' }} />
                  </div>
                ) : (
                  <div style={{
                    width: '100%', height: '180px',
                    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Trophy size={80} color="rgba(255,179,0,0.15)" />
                  </div>
                )}
                <div style={{ padding: '1.5rem 1.75rem 2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                    <Trophy size={20} color="#ffb300" />
                    <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#fff', lineHeight: 1.2 }}>
                      {conquistaModal.nome}
                    </h2>
                  </div>
                  {conquistaModal.detalhe && (
                    <p style={{ margin: 0, fontSize: '1rem', color: 'rgba(255,255,255,0.72)', lineHeight: 1.7 }}>
                      {conquistaModal.detalhe}
                    </p>
                  )}
                  <button onClick={() => setConquistaModal(null)} style={{
                    marginTop: '1.5rem',
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff', borderRadius: '10px',
                    padding: '0.6rem 1.4rem',
                    cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600
                  }}>Fechar</button>
                </div>
              </div>
              <button onClick={() => setConquistaModal(null)} style={{
                position: 'fixed', top: '1.5rem', right: '1.5rem',
                background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff', borderRadius: '50%', width: '44px', height: '44px',
                fontSize: '1.25rem', cursor: 'pointer', display: 'flex',
                alignItems: 'center', justifyContent: 'center'
              }}>×</button>
            </div>
          )}

          {/* ====== LIGHTBOX ====== */}
          {lightboxPhoto && (
            <div onClick={() => setLightboxPhoto(null)} style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', cursor: 'zoom-out' }}>
              <img src={getImgUrl(lightboxPhoto)} alt="Foto ampliada" style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: '12px', objectFit: 'contain', boxShadow: '0 20px 80px rgba(0,0,0,0.8)' }} />
              <button onClick={() => setLightboxPhoto(null)} style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '50%', width: '44px', height: '44px', fontSize: '1.25rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
            </div>
          )}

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
                ? 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))'
                : creatorRequestStatus === 'rejeitado'
                ? 'linear-gradient(135deg, var(--color-danger), var(--color-danger-dark))'
                : 'linear-gradient(135deg, var(--color-accent-purple), var(--color-accent-purple-dark))',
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
                <h2 style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-primary)', marginBottom: '0.75rem', fontSize: '1.2rem' }}>
                  AGUARDANDO APROVAÇÃO
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.75rem', lineHeight: 1.6 }}>
                  Sua solicitação para se tornar criador já foi enviada e está <strong style={{ color: 'var(--color-primary)' }}>aguardando análise</strong> do administrador.
                  <br /><br />
                  Você será notificado assim que houver uma resposta.
                </p>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <a href="https://wa.me/5541992764459" target="_blank" rel="noopener noreferrer"
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)',
                      borderRadius: '10px', padding: '0.65rem', color: 'var(--color-success)',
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
                <h2 style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-danger-light)', marginBottom: '0.75rem', fontSize: '1.2rem' }}>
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
                      background: 'linear-gradient(135deg, var(--color-accent-purple), var(--color-accent-purple-dark))',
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
                <h2 style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-success)', marginBottom: '0.75rem', fontSize: '1.2rem' }}>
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
                <h2 style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-accent-purple)', marginBottom: '0.75rem', fontSize: '1.3rem', letterSpacing: '0.05em' }}>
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
                      borderRadius: '8px', padding: '0.5rem', color: 'var(--color-info-light)',
                      textDecoration: 'none', fontSize: '0.8rem', fontWeight: '600'
                    }}>
                    📧 E-mail
                  </a>
                  <a href="https://wa.me/5541992764459" target="_blank" rel="noopener noreferrer"
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                      background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)',
                      borderRadius: '8px', padding: '0.5rem', color: 'var(--color-success)',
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
                      background: 'linear-gradient(135deg, var(--color-accent-purple), var(--color-accent-purple-dark))',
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
      )}

      {/* MODAL DE QR CODES DO CAMPEONATO (IGUAL AO TELÃO) */}
      {qrModalCamp && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '1rem'
        }} onClick={() => setQrModalCamp(null)}>
          <div style={{
            backgroundColor: '#121216',
            border: '1px solid var(--border-medium)',
            borderRadius: '12px',
            maxWidth: '1050px',
            width: '100%',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 20px 50px rgba(0,0,0,0.8)'
          }} onClick={e => e.stopPropagation()}>
            
            {/* Header do Modal */}
            <div style={{
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--border-light)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#16161c'
            }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldAlert size={20} color="var(--color-primary)" /> CONECTAR AO SISTEMA (QR CODES)
                </h3>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {qrModalCamp.nome} · Escaneie ou clique no QR Code correspondente para acessar sua tela.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  onClick={() => window.open(`${window.location.origin}${window.location.pathname}#telao/${qrModalCamp.id}`, '_blank')}
                  className="btn"
                  style={{
                    fontSize: '0.8rem',
                    padding: '0.45rem 0.8rem',
                    backgroundColor: 'rgba(255, 179, 0, 0.12)',
                    color: 'var(--color-primary)',
                    border: '1px solid rgba(255, 179, 0, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: 'bold'
                  }}
                >
                  <Tv size={14} /> Abrir no Telão
                </button>
                <button
                  onClick={() => setQrModalCamp(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '4px'
                  }}
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            {/* Conteúdo com os QR Codes dos Participantes */}
            <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1 }}>
              {(!qrModalCamp.participantes || qrModalCamp.participantes.length === 0) ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                  Nenhum participante cadastrado neste campeonato ainda.
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: '1.25rem',
                  justifyContent: 'center'
                }}>
                  {qrModalCamp.participantes.map((p) => {
                    const regLink = getRegistrationUrl(p.id, qrModalCamp?.localIp);
                    const isDancer = p.role === 'dancer' || p.role === 'dancarino';
                    const isJudge = p.role === 'judge' || p.role === 'jurado';
                    const roleLabel = isDancer ? 'Dançarino' : isJudge ? 'Jurado' : p.role === 'dj' ? 'DJ' : p.role === 'mc' ? 'MC' : p.role === 'producao' || p.role === 'production' ? 'Produção' : p.role;

                    return (
                      <div key={p.id} style={{
                        backgroundColor: '#18181f',
                        border: '1px solid var(--border-medium)',
                        borderRadius: '10px',
                        padding: '1rem',
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.65rem',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                        transition: 'transform 0.2s ease'
                      }}>
                        <span style={{
                          fontSize: '0.65rem',
                          fontWeight: 'bold',
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                          color: 'var(--color-primary)',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          textTransform: 'uppercase'
                        }}>
                          {roleLabel}
                        </span>

                        <a
                          href={regLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Clique para abrir em uma nova aba"
                          style={{
                            textDecoration: 'none',
                            color: 'inherit',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer'
                          }}
                        >
                          <div style={{
                            padding: '6px',
                            backgroundColor: '#ffffff',
                            borderRadius: '8px',
                            display: 'inline-block'
                          }}>
                            <LocalQRCode value={regLink} size={130} style={{ display: 'block' }} />
                          </div>

                          <span style={{
                            fontWeight: '700',
                            fontSize: '0.95rem',
                            color: '#ffffff',
                            marginTop: '0.25rem',
                            maxWidth: '180px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                            {p.nome_artistico || p.detalhesUsuario?.nome || `Participante ${p.id}`}
                          </span>
                        </a>

                        <div style={{ display: 'flex', gap: '0.4rem', width: '100%', marginTop: '0.25rem' }}>
                          <button
                            onClick={() => copyQrLink(p.id)}
                            className="btn"
                            style={{
                              flex: 1,
                              padding: '0.35rem 0.5rem',
                              fontSize: '0.72rem',
                              backgroundColor: copiedQrId === p.id ? 'var(--color-success-bg)' : 'rgba(255, 255, 255, 0.05)',
                              color: copiedQrId === p.id ? 'var(--color-success)' : 'var(--text-secondary)',
                              border: '1px solid var(--border-medium)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                          >
                            {copiedQrId === p.id ? <Check size={12} /> : <Copy size={12} />}
                            {copiedQrId === p.id ? 'Copiado!' : 'Copiar Link'}
                          </button>

                          <a
                            href={regLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn"
                            style={{
                              padding: '0.35rem 0.5rem',
                              fontSize: '0.72rem',
                              backgroundColor: 'rgba(255, 179, 0, 0.1)',
                              color: 'var(--color-primary)',
                              border: '1px solid rgba(255, 179, 0, 0.3)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              textDecoration: 'none'
                            }}
                            title="Abrir em nova aba"
                          >
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
