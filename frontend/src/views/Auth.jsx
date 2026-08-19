import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Trophy, Users, Tv, DollarSign, Award, ArrowDown, ChevronRight, Sparkles, Shield, Zap } from 'lucide-react';
import heroBreakdancerImg from '../assets/hero-breakdancer.png';
import loginSideImg from '../assets/login-side.jpg';
import registerSideImg from '../assets/register-side.jpg';

export default function Auth({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [nome, setNome] = useState('');
  const [role, setRole] = useState('dancer');
  const [telefone, setTelefone] = useState('');
  const [endereco, setEndereco] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, senha);
      } else {
        await register(nome, email, senha, role, telefone, endereco);
      }
      onAuthSuccess();
    } catch (err) {
      setError(err.message || 'Erro ao autenticar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Imagem ilustrativa de batalhas de dança / eventos (enviada pelo usuário)
  const heroImage = heroBreakdancerImg;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0c', color: '#ffffff', scrollBehavior: 'smooth' }}>
      
      {/* 🟢 TOP NAV BAR */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'rgba(10, 10, 12, 0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Trophy size={28} color="var(--color-primary)" />
          <span style={{ fontFamily: 'var(--font-mono, monospace)', fontWeight: '800', fontSize: '1.4rem', letterSpacing: '0.08em', color: '#ffffff' }}>
            FLYING<span style={{ color: 'var(--color-primary)' }}>MANAGER</span>
          </span>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => scrollToSection('passo-a-passo')}
            className="btn btn-secondary"
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
          >
            Como Funciona
          </button>
          <button
            onClick={() => scrollToSection('login-form')}
            className="btn btn-primary"
            style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem', fontWeight: '700' }}
          >
            Entrar / Cadastrar
          </button>
        </div>
      </header>

      {/* 🟢 HERO SECTION */}
      <section style={{
        padding: '4rem 2rem 5rem 2rem',
        maxWidth: '1200px',
        margin: '0 auto',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          backgroundColor: 'rgba(255, 179, 0, 0.12)',
          border: '1px solid rgba(255, 179, 0, 0.3)',
          color: 'var(--color-primary)',
          padding: '0.4rem 1rem',
          borderRadius: '20px',
          fontSize: '0.85rem',
          fontWeight: '600',
          marginBottom: '1.5rem'
        }}>
          <Sparkles size={16} /> Plataforma 100% em Tempo Real para Batalhas de Dança
        </div>

        <h1 style={{
          fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
          fontWeight: '900',
          lineHeight: '1.15',
          maxWidth: '900px',
          marginBottom: '1.5rem',
          background: 'linear-gradient(135deg, #ffffff 0%, #a0a0b0 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Gerencie Seus Campeonatos e Ligas com Precisão e Telão ao Vivo
        </h1>

        <p style={{
          fontSize: '1.15rem',
          color: '#a0a0b0',
          maxWidth: '750px',
          lineHeight: '1.6',
          marginBottom: '2.5rem'
        }}>
          Do onboarding por QR Code à votação móvel dos jurados via Wi-Fi, cronômetro dinâmico e relatórios financeiros completos com patrocínios Master.
        </p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={() => scrollToSection('passo-a-passo')}
            className="btn btn-primary"
            style={{ padding: '0.85rem 2rem', fontSize: '1rem', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
          >
            Ver Passo a Passo <ArrowDown size={18} />
          </button>
          <button
            onClick={() => scrollToSection('login-form')}
            className="btn btn-secondary"
            style={{ padding: '0.85rem 2rem', fontSize: '1rem', fontWeight: '600' }}
          >
            Acessar Formulário de Login
          </button>
        </div>

        {/* Banner Ilustrativo */}
        <div style={{
          marginTop: '3.5rem',
          width: '100%',
          maxWidth: '1000px',
          borderRadius: '16px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
          position: 'relative'
        }}>
          <img
            src={heroImage}
            alt="Ilustração Batalha de Dança FlyingManager"
            style={{ width: '100%', maxHeight: '480px', objectFit: 'cover', display: 'block' }}
          />
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(10,10,12,0.95) 0%, transparent 60%)',
            display: 'flex',
            alignItems: 'flex-end',
            padding: '2rem'
          }}>
            <div style={{ textAlign: 'left' }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#ffffff' }}>Experiência Imersiva em Palco e Telão</h3>
              <p style={{ color: '#c0c0d0', fontSize: '0.95rem', marginTop: '0.25rem' }}>Operação de alta performance sincronizada via WebSockets locais.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 🟢 SEÇÃO PASSO A PASSO (SCROLL) */}
      <section id="passo-a-passo" style={{
        padding: '5rem 2rem',
        backgroundColor: '#121216',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        borderBottom: '1px solid rgba(255,255,255,0.06)'
      }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--color-primary)' }}>
              Como Usar o FlyingManager em 4 Passos
            </h2>
            <p style={{ color: '#9090a0', marginTop: '0.5rem', fontSize: '1.05rem' }}>
              Conheça o fluxo simplificado para organizadores, jurados, DJs, MCs e competidores.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
            
            {/* Passo 1 */}
            <div style={{
              backgroundColor: '#1a1a22',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '14px',
              padding: '2rem',
              position: 'relative'
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 179, 0, 0.15)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
                fontWeight: '800',
                fontSize: '1.2rem'
              }}>
                01
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={20} color="var(--color-primary)" /> Cadastro & Perfil
              </h3>
              <p style={{ color: '#a0a0b0', fontSize: '0.95rem', lineHeight: '1.5' }}>
                Crie sua conta escolhendo seu papel inicial (Dançarino, Jurado, DJ, MC ou Produção). Preencha seu perfil artístico unificado uma única vez.
              </p>
            </div>

            {/* Passo 2 */}
            <div style={{
              backgroundColor: '#1a1a22',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '14px',
              padding: '2rem',
              position: 'relative'
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'rgba(0, 122, 255, 0.15)',
                color: 'var(--color-info)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
                fontWeight: '800',
                fontSize: '1.2rem'
              }}>
                02
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Trophy size={20} color="var(--color-info)" /> Chaveamento & Planos
              </h3>
              <p style={{ color: '#a0a0b0', fontSize: '0.95rem', lineHeight: '1.5' }}>
                Criadores configuram eventos selecionando o tamanho do chaveamento (4, 8, 16+). Gerencie colaboradores e convide competidores por QR Code.
              </p>
            </div>

            {/* Passo 3 */}
            <div style={{
              backgroundColor: '#1a1a22',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '14px',
              padding: '2rem',
              position: 'relative'
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'rgba(52, 199, 89, 0.15)',
                color: 'var(--color-success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
                fontWeight: '800',
                fontSize: '1.2rem'
              }}>
                03
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Tv size={20} color="var(--color-success)" /> Votação & Telão Vivo
              </h3>
              <p style={{ color: '#a0a0b0', fontSize: '0.95rem', lineHeight: '1.5' }}>
                Jurados atribuem notas de Corpo, Mente e Alma no celular via Wi-Fi local. O placar e retângulos de cores são exibidos instantaneamente no Telão.
              </p>
            </div>

            {/* Passo 4 */}
            <div style={{
              backgroundColor: '#1a1a22',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '14px',
              padding: '2rem',
              position: 'relative'
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 45, 85, 0.15)',
                color: 'var(--color-danger)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
                fontWeight: '800',
                fontSize: '1.2rem'
              }}>
                04
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <DollarSign size={20} color="var(--color-danger)" /> Finanças & Patrocínios
              </h3>
              <p style={{ color: '#a0a0b0', fontSize: '0.95rem', lineHeight: '1.5' }}>
                Acompanhe o balanço financeiro do torneio e exiba os patrocinadores Master e patrocinadores locais com carrossel dinâmico de alta fidelidade.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 🟢 SEÇÃO FORMULÁRIO DE LOGIN E CADASTRO */}
      <section id="login-form" style={{
        padding: '5rem 1.5rem',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div className={`auth-split-container ${isLogin ? 'auth-login' : 'auth-register'}`}>
          
          {/* Formulário Side */}
          <div className="auth-form-side">
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{ display: 'inline-flex', padding: '0.6rem', borderRadius: '50%', backgroundColor: 'rgba(255, 179, 0, 0.15)', color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
                <Shield size={28} />
              </div>
              <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.8rem', letterSpacing: '0.05em', color: '#ffffff' }}>
                FLYINGMANAGER
              </h2>
              <p style={{ marginTop: '0.5rem', color: '#a0a0b0', fontSize: '0.95rem' }}>
                {isLogin ? 'Faça login para gerenciar ou participar dos eventos' : 'Crie sua conta na plataforma'}
              </p>
            </div>

            {error && (
              <div style={{
                backgroundColor: '#3a1a1a',
                border: '1px solid var(--color-danger)',
                color: 'var(--color-danger)',
                padding: '0.75rem',
                borderRadius: '6px',
                fontSize: '0.9rem',
                marginBottom: '1.25rem'
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {!isLogin && (
                <div className="form-group">
                  <label className="form-label">Nome Completo</label>
                  <input
                    type="text"
                    className="form-input"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Seu nome completo"
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">E-mail</label>
                <input
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Senha</label>
                <input
                  type="password"
                  className="form-input"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              {!isLogin && (
                <>
                  <div className="form-group">
                    <label className="form-label">Papel / Função Inicial</label>
                    <select
                      className="form-input"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                    >
                      <option value="dancer">Dançarino(a) / Participante</option>
                      <option value="judge">Jurado(a)</option>
                      <option value="dj">DJ</option>
                      <option value="mc">MC / Apresentador</option>
                      <option value="production">Equipe de Produção / Staff</option>
                    </select>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem', display: 'block' }}>
                      ℹ️ Permissão para criar campeonatos e ligas é concedida pelo Super Admin ou mediante solicitação.
                    </span>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Telefone (opcional)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="(00) 00000-0000"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Endereço / Cidade (opcional)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={endereco}
                      onChange={(e) => setEndereco(e.target.value)}
                      placeholder="Cidade - UF"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '1.25rem', padding: '0.85rem', fontSize: '1rem', fontWeight: '700' }}
                disabled={loading}
              >
                {loading ? 'Processando...' : isLogin ? 'Entrar no Sistema' : 'Criar Minha Conta'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>
                {isLogin ? 'Não possui uma conta? ' : 'Já possui uma conta? '}
              </span>
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-primary)',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  fontWeight: '700',
                  marginLeft: '0.25rem'
                }}
              >
                {isLogin ? 'Cadastre-se' : 'Faça Login'}
              </button>
            </div>
          </div>

          {/* Imagem Side */}
          <div className="auth-image-side">
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to bottom, transparent, rgba(10,10,12,0.6))',
              zIndex: 2,
              pointerEvents: 'none'
            }}></div>
            <img 
              src={loginSideImg} 
              alt="Login Side" 
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover', 
                objectPosition: 'center',
                position: 'absolute',
                top: 0,
                left: 0,
                opacity: isLogin ? 1 : 0,
                transition: 'opacity 0.6s ease-in-out',
                zIndex: 1
              }} 
            />
            <img 
              src={registerSideImg} 
              alt="Register Side" 
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover', 
                objectPosition: 'center',
                position: 'absolute',
                top: 0,
                left: 0,
                opacity: isLogin ? 0 : 1,
                transition: 'opacity 0.6s ease-in-out',
                zIndex: 1
              }} 
            />
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer style={{
        padding: '2rem',
        textAlign: 'center',
        backgroundColor: '#0a0a0c',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        color: '#606070',
        fontSize: '0.85rem'
      }}>
        FlyingManager ver 0.08 — Sistema de Gestão e Operação de Campeonatos de Dança
      </footer>

    </div>
  );
}
