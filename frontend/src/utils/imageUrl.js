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
  
  // Prepend backend base URL if it's a relative path
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  return `http://localhost:5000${cleanPath}`;
};
