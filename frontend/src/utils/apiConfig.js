/**
 * Central utility to get the Backend API URL dynamically.
 * Priority:
 * 1. Environment variable VITE_API_URL (e.g., "https://api.meudominio.com")
 * 2. If running local Vite dev server (port 5173 or import.meta.env.DEV), fallback to localhost:5000
 * 3. In production (Docker / Nginx behind any port), use relative path '' so Nginx reverse proxy handles /api, /uploads, and /socket.io
 */
export const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim() !== '') {
    return envUrl.endsWith('/') ? envUrl.slice(0, -1) : envUrl;
  }

  if (typeof window !== 'undefined') {
    const isLocal = window.location.hostname === 'localhost' || 
                  window.location.hostname === '127.0.0.1' || 
                  window.location.hostname.startsWith('192.168.') || 
                  window.location.hostname.startsWith('10.') || 
                  window.location.hostname.startsWith('172.');
  
    if (isLocal) return `http://${window.location.hostname}:5000`;
    if (window.location.hostname.includes('ngrok-free.app')) return window.location.origin;
    return 'https://flyingmanager-backend.onrender.com';
  }

  return '';
};

export const getApiUrl = (path = '') => {
  const baseUrl = getApiBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};

export const API_URL = getApiUrl('/api');

/**
 * Helper para determinar a origem correta de links públicos e QRCodes.
 * Em produção/VPS (quando hostname não for localhost/127.0.0.1),
 * SEMPRE usa window.location.origin para que o QRCode funcione em qualquer celular no mundo.
 */
export const getPublicOrigin = (campLocalIp) => {
  if (typeof window === 'undefined') return '';
  const currentHost = window.location.hostname;

  // Em VPS / produção (domínio ou IP público)
  if (currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
    return window.location.origin;
  }

  // Fallback para desenvolvimento local em Wi-Fi
  if (campLocalIp && campLocalIp !== 'localhost' && campLocalIp !== '127.0.0.1') {
    const port = window.location.port ? `:${window.location.port}` : '';
    return `http://${campLocalIp}${port}`;
  }

  return window.location.origin;
};

export const getRegistrationUrl = (participantLinkId, campLocalIp) => {
  if (typeof window === 'undefined') return '';
  const origin = getPublicOrigin(campLocalIp);
  return `${origin}${window.location.pathname}#complete-registration/${participantLinkId}`;
};

