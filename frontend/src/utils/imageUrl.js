import { getApiBaseUrl } from './apiConfig';

/**
 * Normaliza e resolve qualquer URL de imagem (usuários, fundo do telão, patrocinadores).
 * Suporta caminhos relativos (/uploads/...), caminhos sem barra (uploads/...), subpastas (avatars/...),
 * e remove domínios/IPs legados ou portas fixas (ex: http://localhost:5000/uploads/...)
 * para funcionar 100% perfeitamente tanto em ambiente local quanto em produção / VPS com proxy Nginx.
 */
export const getImgUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  // Se for Data URI ou Blob (preview local de arquivo)
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  // Se a URL contém /uploads/ (mesmo que com prefixo http://localhost:5000 ou IP antigo)
  const uploadsIndex = trimmed.indexOf('/uploads/');
  if (uploadsIndex !== -1) {
    const cleanPath = trimmed.substring(uploadsIndex); // Extrai "/uploads/..."
    const baseUrl = getApiBaseUrl();
    return baseUrl ? `${baseUrl}${cleanPath}` : cleanPath;
  }

  // Se começa com "uploads/" sem barra inicial
  if (trimmed.startsWith('uploads/')) {
    const cleanPath = `/${trimmed}`;
    const baseUrl = getApiBaseUrl();
    return baseUrl ? `${baseUrl}${cleanPath}` : cleanPath;
  }

  // Se for link externo completo (ex: https://ui-avatars.com ou CDN externo sem /uploads/)
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }

  // Se for subpasta direta sem /uploads/ (ex: avatars/xxx.png, championships/xxx.png, leagues/xxx.png, general/xxx.png)
  let cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (!cleanPath.startsWith('/uploads/') && (
    cleanPath.startsWith('/avatars/') || 
    cleanPath.startsWith('/championships/') || 
    cleanPath.startsWith('/leagues/') || 
    cleanPath.startsWith('/general/')
  )) {
    cleanPath = `/uploads${cleanPath}`;
  }

  const baseUrl = getApiBaseUrl();
  return baseUrl ? `${baseUrl}${cleanPath}` : cleanPath;
};

