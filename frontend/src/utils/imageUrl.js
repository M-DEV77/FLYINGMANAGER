/**
 * Utility to format image URLs consistently across the frontend.
 * Ensures relative paths like "/uploads/avatars/..." or "uploads/..."
 * are properly prepended with the backend server origin (http://localhost:5000).
 */
export const getImgUrl = (url) => {
  if (!url) return '';
  if (typeof url !== 'string') return '';
  
  // If it's already an absolute URL or data/blob URI
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  
  // Prepend backend base URL if it's a relative path using dynamic hostname & protocol
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  const hostName = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  const protocol = typeof window !== 'undefined' ? window.location.protocol : 'http:';
  return `${protocol}//${hostName}:5000${cleanPath}`;
};
