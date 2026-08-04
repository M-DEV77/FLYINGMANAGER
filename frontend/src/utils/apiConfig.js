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

  if (import.meta.env.DEV || (typeof window !== 'undefined' && window.location.port === '5173')) {
    const protocol = typeof window !== 'undefined' ? window.location.protocol : 'http:';
    const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
    return `${protocol}//${hostname}:5000`;
  }

  return '';
};

export const getApiUrl = (path = '') => {
  const baseUrl = getApiBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};

export const API_URL = getApiUrl('/api');

