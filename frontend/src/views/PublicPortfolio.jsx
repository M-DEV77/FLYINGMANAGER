import React, { useEffect, useState } from 'react';
import { Trophy, ChevronLeft, ChevronRight, Mail, Phone, Sparkles, ArrowRight } from 'lucide-react';
import { getApiBaseUrl } from '../utils/apiConfig';
import { getImgUrl } from '../utils/imageUrl';

/**
 * Versão pública (somente leitura) do portfólio, acessível via link compartilhado (#p/:id).
 * Mantém exatamente o mesmo layout da versão completa, porém exibindo apenas:
 * fotos do slider, conquistas, links de contato e bio/resumo — mais uma chamada
 * para que o visitante crie o próprio portfólio.
 */
export default function PublicPortfolio({ userId, navigateTo }) {
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);

  const [sliderIndex, setSliderIndex] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [conquistaModal, setConquistaModal] = useState(null);

  useEffect(() => {
    let ativo = true;
    setLoading(true);
    fetch(`${getApiBaseUrl()}/api/public/portfolio/${userId}`)
      .then(async res => {
        const data = await res.json();
        if (!ativo) return;
        if (!res.ok) {
          setErro(data.error || 'Portfólio não encontrado.');
        } else {
          setPerfil(data);
        }
      })
      .catch(() => { if (ativo) setErro('Erro de conexão ao carregar o portfólio.'); })
      .finally(() => { if (ativo) setLoading(false); });
    return () => { ativo = false; };
  }, [userId]);

  const irParaCadastro = () => {
    if (navigateTo) navigateTo('');
    else window.location.hash = '';
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        minHeight: '100vh', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)'
      }}>
        CARREGANDO PORTFÓLIO...
      </div>
    );
  }

  if (erro || !perfil) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', gap: '1.25rem',
        justifyContent: 'center', alignItems: 'center', minHeight: '100vh',
        fontFamily: 'var(--font-sans)', padding: '2rem', textAlign: 'center'
      }}>
        <Trophy size={56} color="rgba(255,179,0,0.25)" />
        <h2 style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontSize: '1.1rem' }}>
          {erro || 'Portfólio não encontrado.'}
        </h2>
        <button onClick={irParaCadastro} className="btn btn-primary">
          Criar meu portfólio
        </button>
      </div>
    );
  }

  const displayName = perfil.nome_artistico || perfil.apelido || perfil.nome || 'Atleta';
  const roleLabel = perfil.role === 'superadmin' ? 'SUPER ADMIN' : (perfil.role || 'Dançarino').toUpperCase();
  const conquistas = Array.isArray(perfil.conquistas) ? perfil.conquistas : [];
  const allPhotos = [
    ...(perfil.foto_url ? [perfil.foto_url] : []),
    ...(Array.isArray(perfil.galeria_fotos) ? perfil.galeria_fotos : [])
  ];
  const fotoAtual = allPhotos[Math.min(sliderIndex, allPhotos.length - 1)];

  const handleSliderPrev = () => setSliderIndex(i => (i - 1 + allPhotos.length) % allPhotos.length);
  const handleSliderNext = () => setSliderIndex(i => (i + 1) % allPhotos.length);

  const telefoneLimpo = (perfil.telefone || '').replace(/\D/g, '');

  const contatos = [
    perfil.email && {
      label: 'E-mail', value: perfil.email, icon: <Mail size={15} />,
      href: `mailto:${perfil.email}`, color: 'var(--color-info)'
    },
    telefoneLimpo && {
      label: 'WhatsApp', value: perfil.telefone, icon: <Phone size={15} />,
      href: `https://wa.me/${telefoneLimpo.length > 11 ? telefoneLimpo : `55${telefoneLimpo}`}`,
      color: 'var(--color-success)'
    }
  ].filter(Boolean);

  return (
    <div style={{ fontFamily: 'var(--font-sans)', minHeight: '100vh', background: 'var(--bg-primary)' }}>

      {/* ====== BARRA PÚBLICA SUPERIOR ====== */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        padding: '0.6rem 1.25rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem'
      }}>
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 800,
          letterSpacing: '0.12em', color: 'var(--color-primary)'
        }}>FLYINGMANAGER</span>
        <button onClick={irParaCadastro} style={{
          display: 'flex', alignItems: 'center', gap: '0.4rem',
          padding: '0.4rem 0.9rem', borderRadius: '8px', cursor: 'pointer',
          fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap',
          background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
          color: '#fff', transition: 'all 0.2s'
        }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
          onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}>
          <Sparkles size={13} /> Criar meu portfólio
        </button>
      </div>

      {/* ====== HERO / SLIDER SECTION ====== */}
      <div style={{
        position: 'relative',
        width: '100%',
        height: '420px',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #0d0d1a 0%, #1a0a2e 50%, #0d1a0d 100%)'
      }}>
        {allPhotos.length > 0 ? (
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `url(${getImgUrl(fotoAtual)})`,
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
              {perfil.foto_url ? (
                <img
                  src={getImgUrl(perfil.foto_url)}
                  alt={displayName}
                  onClick={() => setLightboxPhoto(perfil.foto_url)}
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
                {perfil.plano_status && (
                  <span style={{
                    fontSize: '0.65rem', padding: '0.2rem 0.6rem',
                    background: 'rgba(234,179,8,0.2)', color: '#fbbf24',
                    borderRadius: '20px', fontWeight: '700', letterSpacing: '0.1em',
                    border: '1px solid rgba(251,191,36,0.3)', backdropFilter: 'blur(8px)'
                  }}>✦ {perfil.plano_status}</span>
                )}
              </div>
              <div className="portfolio-hero-details">
                {(perfil.nome_artistico && perfil.nome) && <span>👤 {perfil.nome}</span>}
                {perfil.crew_grupo && <span>🏴 {perfil.crew_grupo}</span>}
                {perfil.nacionalidade && <span>🌎 {perfil.nacionalidade}</span>}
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
      {allPhotos.length > 0 && (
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
            </div>
          ))}
        </div>
      )}

      {/* ====== MAIN CONTENT ====== */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem' }}>

        {/* Conquistas Slider Horizontal */}
        {conquistas.length > 0 && (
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
              {conquistas.map(conquista => (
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

        {/* Profile Info Grid — Bio & Contatos */}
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
            {perfil.resumo_artistico ? (
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.9rem', fontStyle: 'italic' }}>
                "{perfil.resumo_artistico}"
              </p>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>
                Este atleta ainda não publicou um resumo artístico.
              </p>
            )}
          </div>

          {/* Contatos Card */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-medium)',
            borderRadius: '12px',
            padding: '1.5rem'
          }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.12em', marginBottom: '1rem', textTransform: 'uppercase' }}>📬 Contato</h3>
            {contatos.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>
                Nenhum contato público disponível.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {contatos.map((c, i) => (
                  <a key={i} href={c.href} target="_blank" rel="noopener noreferrer" style={{
                    display: 'flex', alignItems: 'center', gap: '0.6rem',
                    padding: '0.65rem 0.85rem', borderRadius: '10px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: c.color, textDecoration: 'none',
                    fontSize: '0.85rem', fontWeight: 600, transition: 'all 0.2s'
                  }}
                    onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.09)'}
                    onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}>
                    {c.icon}
                    <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{c.label}</span>
                      <span style={{ wordBreak: 'break-all' }}>{c.value}</span>
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ====== CHAMADA PARA CRIAR O PRÓPRIO PORTFÓLIO ====== */}
        <div style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '16px',
          border: '1px solid rgba(167,139,250,0.25)',
          background: 'linear-gradient(135deg, rgba(15,23,42,0.95), rgba(30,27,75,0.95))',
          padding: '2.5rem 1.75rem',
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--color-accent-purple), var(--color-accent-purple-dark))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.25rem',
            boxShadow: '0 0 32px rgba(167,139,250,0.35)'
          }}>
            <Sparkles size={28} color="#fff" />
          </div>
          <h2 style={{
            fontFamily: 'var(--font-mono)', color: '#fff',
            fontSize: 'clamp(1.1rem, 3vw, 1.5rem)', fontWeight: 800,
            letterSpacing: '0.04em', marginBottom: '0.75rem'
          }}>
            MONTE O SEU PORTFÓLIO TAMBÉM
          </h2>
          <p style={{
            color: 'var(--text-secondary)', lineHeight: 1.7,
            fontSize: '0.95rem', maxWidth: '540px', margin: '0 auto 1.75rem'
          }}>
            Reúna suas fotos, conquistas e contatos em uma página única e compartilhe
            com organizadores, jurados e patrocinadores. É grátis para começar.
          </p>
          <button onClick={irParaCadastro} style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            background: 'linear-gradient(135deg, var(--color-accent-purple), var(--color-accent-purple-dark))',
            border: 'none', borderRadius: '10px', padding: '0.8rem 1.75rem',
            color: '#fff', fontWeight: 800, cursor: 'pointer',
            fontSize: '0.95rem', transition: 'opacity 0.2s'
          }}
            onMouseOver={e => e.currentTarget.style.opacity = '0.85'}
            onMouseOut={e => e.currentTarget.style.opacity = '1'}>
            Criar meu portfólio grátis <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* ====== RODAPÉ ====== */}
      <footer className="fm-footer">
        <div className="fm-footer-content">
          <p>&copy; {new Date().getFullYear()} FlyingManager | Todos os direitos reservados.</p>
        </div>
      </footer>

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
    </div>
  );
}
