import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ModalProvider } from './context/ModalContext';
import Auth from './views/Auth';
import Dashboard from './views/Dashboard';
import ChampionshipDetails from './views/ChampionshipDetails';
import Finance from './views/Finance';
import Judge from './views/Judge';
import Presenter from './views/Presenter';
import Telao from './views/Telao';
import CompleteRegistration from './views/CompleteRegistration';
import Dancer from './views/Dancer';
import Mc from './views/Mc';
import Dj from './views/Dj';
import Production from './views/Production';
import LeagueDetails from './views/LeagueDetails';
import AdminPanel from './views/AdminPanel';
import VersionBadge from './components/VersionBadge';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPath, setCurrentPath] = useState(window.location.hash || '#dashboard');

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPath(window.location.hash || '#dashboard');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (path) => {
    window.location.hash = path;
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontFamily: 'var(--font-mono)'
      }}>
        CARREGANDO...
      </div>
    );
  }

  // Handle public QR Code complete registration URL
  if (currentPath.startsWith('#complete-registration/')) {
    const participantLinkId = currentPath.split('/')[1];
    return <CompleteRegistration participantLinkId={participantLinkId} navigateTo={navigateTo} />;
  }

  // If not authenticated, force Auth page
  if (!user) {
    return <Auth onAuthSuccess={() => navigateTo('dashboard')} />;
  }

  // Routing parsing
  if (currentPath === '#dashboard' || currentPath === '') {
    return <Dashboard navigateTo={navigateTo} />;
  }

  if (currentPath.startsWith('#championship/') || currentPath.startsWith('#campeonato/')) {
    const id = currentPath.split('/')[1];
    return <ChampionshipDetails championshipId={id} navigateTo={navigateTo} />;
  }

  if (currentPath.startsWith('#finance/')) {
    const id = currentPath.split('/')[1];
    return <Finance championshipId={id} navigateTo={navigateTo} />;
  }

  if (currentPath.startsWith('#judge/') || currentPath.startsWith('#jurado/')) {
    const id = currentPath.split('/')[1];
    return <Judge championshipId={id} />;
  }

  if (currentPath.startsWith('#presenter/') || currentPath.startsWith('#apresentador/')) {
    const id = currentPath.split('/')[1];
    return <Presenter championshipId={id} navigateTo={navigateTo} />;
  }

  if (currentPath.startsWith('#telao/')) {
    const id = currentPath.split('/')[1];
    return <Telao championshipId={id} />;
  }

  if (currentPath.startsWith('#dancer/') || currentPath.startsWith('#dancarino/')) {
    const id = currentPath.split('/')[1];
    return <Dancer championshipId={id} />;
  }

  if (currentPath.startsWith('#mc/')) {
    const id = currentPath.split('/')[1];
    return <Mc championshipId={id} navigateTo={navigateTo} />;
  }

  if (currentPath.startsWith('#dj/')) {
    const id = currentPath.split('/')[1];
    return <Dj championshipId={id} />;
  }

  if (currentPath.startsWith('#production/') || currentPath.startsWith('#producao/')) {
    const id = currentPath.split('/')[1];
    return <Production championshipId={id} />;
  }

  if (currentPath.startsWith('#league/')) {
    const id = currentPath.split('/')[1];
    return <LeagueDetails leagueId={id} navigateTo={navigateTo} />;
  }

  // Painel Admin (apenas superadmin)
  if (currentPath === '#admin') {
    if (user?.role !== 'superadmin') {
      return <Dashboard navigateTo={navigateTo} />;
    }
    return <AdminPanel navigateTo={navigateTo} />;
  }

  // Fallback to dashboard
  return <Dashboard navigateTo={navigateTo} />;
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <ModalProvider>
          <AppContent />
          <VersionBadge />
        </ModalProvider>
      </SocketProvider>
    </AuthProvider>
  );
}
