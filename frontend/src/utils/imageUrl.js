import { getApiBaseUrl } from './apiConfig';

export const getImgUrl = (url) => {
  if (!url) return '';
  if (typeof url !== 'string') return '';
  
  // If it's already an absolute URL or data/blob URI
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  
  // Prepend backend base URL if it's a relative path using dynamic hostname & protocol
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  return `${getApiBaseUrl()}${cleanPath}`;
};
