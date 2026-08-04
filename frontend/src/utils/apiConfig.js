/**
 * Central utility to get the Backend API URL dynamically.
 * Priority:
 * 1. Environment variable VITE_API_URL (e.g., "http://2.25.140.87:5000")
 * 2. Dynamic browser hostname fallback (e.g., "http://2.25.140.87:5000" or "http://localhost:5000")
 */
export const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim() !== '') {
    return envUrl.endsWith('/') ? envUrl.slice(0, -1) : envUrl;
  }

  const protocol = typeof window !== 'undefined' ? window.location.protocol : 'http:';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  const port = typeof window !== 'undefined' ? window.location.port : '';

  // Em produção no Docker atrás do Nginx (porta padrão 80, 443 ou vazia), usar URL relativa '' para proxy reverso automático (/api/...)
  if (port === '' || port === '80' || port === '443') {
    return '';
  }
  
  return `${protocol}//${hostname}:5000`;
};

export const getApiUrl = (path = '') => {
  const baseUrl = getApiBaseUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};

export const API_URL = getApiUrl('/api');
