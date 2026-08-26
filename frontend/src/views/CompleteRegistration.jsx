import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';
import { getImgUrl } from '../utils/imageUrl';
import { getApiUrl } from '../utils/apiConfig';
import { Trophy, LayoutDashboard, Tv, ArrowLeft, CheckCircle2, User, Sparkles } from 'lucide-react';

export default function CompleteRegistration({ participantLinkId, navigateTo }) {
  const { setToken } = useAuth();
  const { showAlert } = useModal();
  const [senha, setSenha] = useState('');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [endereco, setEndereco] = useState('');
  const [apelido, setApelido] = useState('');
  const [nomeArtistico, setNomeArtistico] = useState('');
  const [crewGrupo, setCrewGrupo] = useState('');
  const [idade, setIdade] = useState('');
  const [resumoArtistico, setResumoArtistico] = useState('');
  const [altura, setAltura] = useState('');
  const [peso, setPeso] = useState('');
  const [nacionalidade, setNacionalidade] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [profilePreFilled, setProfilePreFilled] = useState(false);
  const [participantInfo, setParticipantInfo] = useState(null);
  const [campeonatoInfo, setCampeonatoInfo] = useState(null);

  // Buscar perfil global do usuário para pré-preencher campos
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(getApiUrl(`/api/participants/${participantLinkId}/profile`));
        if (res.ok) {
          const data = await res.json();
          const u = data.usuario;
          const p = data.participant;
          const camp = data.campeonato;
          
          setParticipantInfo(p);
          setCampeonatoInfo(camp);
          
          const roleMap = {
            'dancarino': 'dancer',
            'jurado': 'judge',
            'dj': 'dj',
            'mc': 'mc',
            'apresentador': 'presenter',
            'producao': 'production'
          };

          if (p && p.status_cadastro === 'concluido' && data.token) {
            localStorage.setItem('flyingmanager_token', data.token);
            setToken(data.token);
            const routePath = roleMap[p.role] || p.role;
            navigateTo(`${routePath}/${p.campeonato_id}`);
            return; // Exit early to avoid rendering the form
          }

          if (u) {
            if (u.nome) setNome(u.nome);
            if (u.telefone) setTelefone(u.telefone);
            if (u.endereco) setEndereco(u.endereco);
            if (u.apelido) setApelido(u.apelido);
            if (u.nome_artistico) setNomeArtistico(u.nome_artistico);
            if (u.crew_grupo) setCrewGrupo(u.crew_grupo);
            if (u.idade) setIdade(String(u.idade));
            if (u.resumo_artistico) setResumoArtistico(u.resumo_artistico);
            if (u.altura) setAltura(String(u.altura));
            if (u.peso) setPeso(String(u.peso));
            if (u.nacionalidade) setNacionalidade(u.nacionalidade);
            if (u.foto_url) setFotoUrl(u.foto_url);
            // Verificar se perfil já tem dados artísticos preenchidos
            const hasProfile = u.nome_artistico || u.apelido || u.crew_grupo || u.nacionalidade;
            setProfilePreFilled(!!hasProfile);
          }
        }
      } catch (err) {
        console.error('Erro ao buscar perfil:', err);
      } finally {
        setLoadingProfile(false);
      }
    };

    if (participantLinkId) {
      fetchProfile();
    } else {
      setLoadingProfile(false);
    }
  }, [participantLinkId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(getApiUrl(`/api/participants/${participantLinkId}/complete`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senha,
          nome,
          telefone,
          endereco,
          apelido,
          nome_artistico: nomeArtistico,
          crew_grupo: crewGrupo,
          idade: idade ? parseInt(idade) : null,
          resumo_artistico: resumoArtistico,
          altura: altura ? parseFloat(altura) : null,
          peso: peso ? parseFloat(peso) : null,
          nacionalidade,
          foto_url: fotoUrl
        })
      });

      if (res.ok) {
        const data = await res.json();
        setSuccess(true);
        setTimeout(() => {
          localStorage.setItem('flyingmanager_token', data.token);
          setToken(data.token);
          const role = data.participant.role;
          const champId = data.participant.campeonato_id;
          const roleMap = {
            'dancarino': 'dancer',
            'jurado': 'judge',
            'dj': 'dj',
            'mc': 'mc',
            'apresentador': 'presenter',
            'producao': 'production'
          };
          const routePath = roleMap[role] || role;
          navigateTo(`${routePath}/${champId}`);
        }, 1500);
      } else {
        const errData = await res.json();
        setError(errData.error || 'Erro ao concluir cadastro');
      }
    } catch (err) {
      console.error(err);
      setError('Erro de conexão com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    formData.append('type', 'avatars');

    try {
      const res = await fetch(getApiUrl('/api/upload?type=avatars'), {
        method: 'POST',
        headers: {
          'x-upload-type': 'avatars'
        },
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setFotoUrl(data.imageUrl);
      } else {
        showAlert('ERRO', 'Erro ao fazer upload da imagem.');
      }
    } catch (err) {
      console.error(err);
      showAlert('ERRO', 'Erro de conexão ao fazer upload.');
    }
  };

  if (success) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '1.5rem' }}>
        <div className="card" style={{ maxWidth: '450px', width: '100%', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-success)', marginBottom: '1rem' }}>CADASTRO CONCLUÍDO!</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Suas credenciais foram registradas. Você está sendo redirecionado para a tela de espera...
          </p>
        </div>
      </div>
    );
  }

  if (loadingProfile) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '1.5rem' }}>
        <div className="card" style={{ maxWidth: '450px', width: '100%', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Carregando perfil...</p>
        </div>
      </div>
    );
  }

  const roleLabelMap = {
    'dancarino': 'Dançarino',
    'dancer': 'Dançarino',
    'jurado': 'Jurado',
    'judge': 'Jurado',
    'dj': 'DJ',
    'mc': 'MC',
    'apresentador': 'Apresentador (MC)',
    'presenter': 'Apresentador (MC)',
    'producao': 'Produção',
    'production': 'Produção'
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-primary)' }}>
      {/* Top Header / Menu for QR Screen */}
      <header style={{
        backgroundColor: '#121216',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '0.75rem 1.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => navigateTo('portfolio')}>
          <Trophy size={26} color="var(--color-primary)" />
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '1rem', color: '#fff' }}>
              FLYING<span style={{ color: 'var(--color-primary)' }}>MANAGER</span>
            </div>
            {campeonatoInfo?.nome && (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {campeonatoInfo.nome}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          {participantInfo?.role && (
            <span style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              backgroundColor: 'rgba(255, 179, 0, 0.12)',
              color: 'var(--color-primary)',
              border: '1px solid rgba(255, 179, 0, 0.3)',
              padding: '4px 10px',
              borderRadius: '20px',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <Sparkles size={12} /> {roleLabelMap[participantInfo.role] || participantInfo.role}
            </span>
          )}

          {campeonatoInfo?.id && (
            <button
              onClick={() => navigateTo(`telao/${campeonatoInfo.id}`)}
              className="btn"
              style={{
                fontSize: '0.75rem',
                padding: '0.45rem 0.8rem',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-medium)',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
              title="Abrir o Telão do Evento"
            >
              <Tv size={14} /> Ver Telão
            </button>
          )}

          <button
            onClick={() => navigateTo('portfolio')}
            className="btn"
            style={{
              fontSize: '0.75rem',
              padding: '0.45rem 0.8rem',
              backgroundColor: 'rgba(255, 179, 0, 0.1)',
              color: 'var(--color-primary)',
              border: '1px solid var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontWeight: 700
            }}
          >
            <LayoutDashboard size={14} /> Portfólio
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2rem 1rem' }}>
        <div className="card" style={{ maxWidth: '560px', width: '100%', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.4rem', letterSpacing: '0.02em', margin: 0 }}>
              CONCLUIR CADASTRO
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              Complete suas informações de perfil para o campeonato <strong>{campeonatoInfo?.nome || ''}</strong>.
            </p>
          {profilePreFilled && (
            <div style={{
              backgroundColor: 'rgba(52, 199, 89, 0.1)',
              border: '1px solid rgba(52, 199, 89, 0.3)',
              color: 'var(--color-success)',
              padding: '0.5rem 0.75rem',
              borderRadius: '6px',
              marginTop: '0.75rem',
              fontSize: '0.8rem'
            }}>
              ✅ Seus dados de perfil foram carregados automaticamente. Revise e confirme!
            </div>
          )}
        </div>

        {error && (
          <div style={{ backgroundColor: '#3a1a1a', border: '1px solid var(--color-danger)', color: 'var(--color-danger)', padding: '0.75rem', borderRadius: '6px', marginBottom: '1.25rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-2" style={{ gap: '1.25rem' }}>
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Nome Completo</label>
            <input type="text" className="form-input" value={nome} onChange={(e) => setNome(e.target.value)} required />
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Escolha sua Senha de Acesso</label>
            <input type="password" className="form-input" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Mínimo 6 caracteres" required />
          </div>

          <div className="form-group">
            <label className="form-label">Nome Artístico</label>
            <input type="text" className="form-input" value={nomeArtistico} onChange={(e) => setNomeArtistico(e.target.value)} placeholder="Ex: B-Boy Style" />
          </div>

          <div className="form-group">
            <label className="form-label">Apelido (Código de Chamada)</label>
            <input type="text" className="form-input" value={apelido} onChange={(e) => setApelido(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Grupo / Crew</label>
            <input type="text" className="form-input" value={crewGrupo} onChange={(e) => setCrewGrupo(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Idade</label>
            <input type="number" className="form-input" value={idade} onChange={(e) => setIdade(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Altura (metros)</label>
            <input type="number" step="0.01" className="form-input" value={altura} onChange={(e) => setAltura(e.target.value)} placeholder="Ex: 1.75" />
          </div>

          <div className="form-group">
            <label className="form-label">Peso (kg)</label>
            <input type="number" step="0.1" className="form-input" value={peso} onChange={(e) => setPeso(e.target.value)} placeholder="Ex: 70" />
          </div>

          <div className="form-group">
            <label className="form-label">Nacionalidade</label>
            <input type="text" className="form-input" value={nacionalidade} onChange={(e) => setNacionalidade(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Telefone</label>
            <input type="text" className="form-input" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Endereço</label>
            <input type="text" className="form-input" value={endereco} onChange={(e) => setEndereco(e.target.value)} />
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Foto / Avatar de Perfil</label>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                style={{ fontSize: '0.85rem' }}
              />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>ou insira URL:</span>
              <input
                type="text"
                className="form-input"
                style={{ flex: 1 }}
                value={fotoUrl}
                onChange={(e) => setFotoUrl(e.target.value)}
                placeholder="https://exemplo.com/sua-foto.jpg"
              />
            </div>
            {fotoUrl && (
              <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <img src={getImgUrl(fotoUrl)} alt="Preview" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-medium)' }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>Imagem carregada com sucesso!</span>
              </div>
            )}
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Resumo Artístico / Mini Bio</label>
            <textarea className="form-input" value={resumoArtistico} onChange={(e) => setResumoArtistico(e.target.value)} rows={3} />
          </div>

          <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', justifyContent: 'end', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Processando...' : 'Finalizar Cadastro'}
            </button>
          </div>
        </form>
      </div>
    </div>
    </div>
  );
}
