import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';
import { getApiBaseUrl } from '../utils/apiConfig';
import { getImgUrl } from '../utils/imageUrl';
import { Settings, ArrowLeft, Trophy, Trash2, Plus } from 'lucide-react';

export default function ProfileEdit({ navigateTo }) {
  const { user, setUser, token } = useAuth();
  const { showAlert } = useModal();

  const [profileNome, setProfileNome] = useState('');
  const [conquistaModal, setConquistaModal] = useState(null);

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

  const [newConquistaNome, setNewConquistaNome] = useState('');
  const [newConquistaDetalhe, setNewConquistaDetalhe] = useState('');
  const [newConquistaFotoUrl, setNewConquistaFotoUrl] = useState('');
  const [addingConquista, setAddingConquista] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileNome(user.nome || '');
      setProfileFotoUrl(user.foto_url || '');
      setProfileTelefone(user.telefone || '');
      setProfileEndereco(user.endereco || '');
      setProfileApelido(user.apelido || '');
      setProfileNomeArtistico(user.nome_artistico || '');
      setProfileCrewGrupo(user.crew_grupo || '');
      setProfileIdade(user.idade ? String(user.idade) : '');
      setProfileResumoArtistico(user.resumo_artistico || '');
      setProfileAltura(user.altura ? String(user.altura) : '');
      setProfilePeso(user.peso ? String(user.peso) : '');
      setProfileNacionalidade(user.nacionalidade || '');
    }
  }, [user]);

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
        navigateTo('#portfolio');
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

  const handleFileUpload = async (e, setUrl) => {
    const file = e.target.files[0];
    if (!file) return;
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
        setUrl(data.imageUrl);
        showAlert('SUCESSO', 'Imagem enviada com sucesso!');
      } else {
        showAlert('ERRO', data.error || 'Erro no upload da imagem.');
      }
    } catch {
      showAlert('ERRO', 'Erro de conexão ao enviar imagem.');
    }
  };

  const handleAddConquista = async (e) => {
    e.preventDefault();
    if (!newConquistaNome) {
      return showAlert('ERRO', 'O nome da conquista é obrigatório.');
    }
    setAddingConquista(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/auth/conquistas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome: newConquistaNome,
          detalhe: newConquistaDetalhe,
          foto_url: newConquistaFotoUrl
        })
      });
      if (res.ok) {
        const data = await res.json();
        setUser({ ...user, conquistas: [...(user.conquistas || []), data.conquista] });
        setNewConquistaNome('');
        setNewConquistaDetalhe('');
        setNewConquistaFotoUrl('');
        showAlert('SUCESSO', 'Conquista adicionada!');
      } else {
        const err = await res.json();
        showAlert('ERRO', err.error || 'Erro ao adicionar conquista.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    } finally {
      setAddingConquista(false);
    }
  };

  const handleDeleteConquista = async (id) => {
    if (!window.confirm('Tem certeza que deseja remover esta conquista?')) return;
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/auth/conquistas/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setUser({ ...user, conquistas: (user.conquistas || []).filter(c => c.id !== id) });
        showAlert('SUCESSO', 'Conquista removida.');
      } else {
        showAlert('ERRO', 'Erro ao remover conquista.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão.');
    }
  };

  return (
    <>
    <div style={{ padding: '2rem 1.5rem', maxWidth: '850px', margin: '0 auto', fontFamily: 'var(--font-sans)' }}>
      <button onClick={() => navigateTo('#portfolio')} className="btn btn-secondary" style={{ marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#ccc', borderRadius: '8px', padding: '0.5rem 1rem', cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'} onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}>
        <ArrowLeft size={16} /> Voltar ao Portfólio
      </button>

      <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '12px', padding: '2.5rem', boxShadow: 'var(--shadow-lg)' }}>
        <h3 style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '1.25rem',
          color: 'var(--text-primary)',
          marginBottom: '2rem',
          letterSpacing: '0.02em',
          textTransform: 'uppercase',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          borderBottom: '1px solid var(--border-light)',
          paddingBottom: '1rem'
        }}>
          <Settings size={22} style={{ color: 'var(--primary-color)' }} /> Editar Seu Perfil
        </h3>

        <form id="profile-edit-form" onSubmit={handleUpdateProfile} className="grid grid-cols-2" style={{ gap: '1.5rem' }}>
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
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, setProfileFotoUrl)}
                style={{ fontSize: '0.85rem' }}
              />
              <input
                type="text"
                className="form-input"
                style={{ flex: 1, minWidth: '250px' }}
                value={profileFotoUrl}
                onChange={(e) => setProfileFotoUrl(e.target.value)}
                placeholder="Ou insira URL da imagem"
              />
            </div>
            {profileFotoUrl && (
              <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(52,199,89,0.1)', padding: '0.5rem', borderRadius: '8px', border: '1px solid rgba(52,199,89,0.2)' }}>
                <img src={getImgUrl(profileFotoUrl)} alt="Preview" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-success)' }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--color-success)', fontWeight: '600' }}>Imagem carregada com sucesso!</span>
              </div>
            )}
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Resumo Artístico / Mini Bio</label>
            <textarea
              className="form-input"
              value={profileResumoArtistico}
              onChange={(e) => setProfileResumoArtistico(e.target.value)}
              rows={4}
              placeholder="Conte um pouco sobre sua trajetória artística..."
              style={{ resize: 'vertical' }}
            />
          </div>
        </form>
      </div>

      <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '12px', padding: '2.5rem', boxShadow: 'var(--shadow-lg)', marginTop: '2rem' }}>
        <h3 style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '1.25rem',
          color: 'var(--text-primary)',
          marginBottom: '2rem',
          letterSpacing: '0.02em',
          textTransform: 'uppercase',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          borderBottom: '1px solid var(--border-light)',
          paddingBottom: '1rem'
        }}>
          <Trophy size={22} style={{ color: '#ffb300' }} /> Conquistas e Competições
        </h3>

        {user?.conquistas && user.conquistas.length > 0 && (
          <div style={{ marginBottom: '2.5rem', width: '100%', minWidth: 0 }}>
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
                  {/* Delete Button */}
                  <button 
                    onClick={() => handleDeleteConquista(conquista.id)}
                    style={{
                      position: 'absolute', top: '10px', right: '10px', zIndex: 10,
                      background: 'rgba(255, 59, 48, 0.9)', color: '#fff', border: 'none',
                      width: '32px', height: '32px', borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                  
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
                    padding: '1.25rem 1rem 1rem', pointerEvents: 'none'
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

        <form onSubmit={handleAddConquista} className="grid grid-cols-2" style={{ gap: '1.5rem', background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '12px', border: '1px dashed var(--border-medium)' }}>
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Adicionar Nova Conquista</label>
            <input
              type="text"
              className="form-input"
              value={newConquistaNome}
              onChange={(e) => setNewConquistaNome(e.target.value)}
              placeholder="Nome da competição ou título conquistado"
              required
            />
          </div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Detalhes (Opcional)</label>
            <textarea
              className="form-input"
              value={newConquistaDetalhe}
              onChange={(e) => setNewConquistaDetalhe(e.target.value)}
              rows={2}
              placeholder="Descreva a categoria, o ano ou outro detalhe relevante..."
            />
          </div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Foto Comprovante / Título (URL)</label>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, setNewConquistaFotoUrl)}
                style={{ fontSize: '0.85rem' }}
              />
              <input
                type="text"
                className="form-input"
                style={{ flex: 1, minWidth: '250px' }}
                value={newConquistaFotoUrl}
                onChange={(e) => setNewConquistaFotoUrl(e.target.value)}
                placeholder="Ou insira URL da imagem"
              />
            </div>
            {newConquistaFotoUrl && (
              <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img src={getImgUrl(newConquistaFotoUrl)} alt="Preview" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
              </div>
            )}
          </div>
          <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={addingConquista}
              style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.6rem 1.25rem' }}
            >
              <Plus size={18} /> {addingConquista ? 'Adicionando...' : 'Adicionar Conquista'}
            </button>
          </div>
        </form>
      </div>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigateTo('#portfolio')}
              disabled={profileUpdating}
              style={{ padding: '0.75rem 1.5rem' }}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={profileUpdating}
              style={{ padding: '0.75rem 2rem', fontWeight: 'bold' }}
              onClick={() => document.getElementById('profile-edit-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))}
            >
              {profileUpdating ? 'Salvando...' : 'Salvar Alterações'}
            </button>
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
    </>
  );
}
