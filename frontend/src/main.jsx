// Intercept fetch requests to resolve backend server on network IP dynamically
const originalFetch = window.fetch;
window.fetch = function (input, init) {
  if (typeof input === 'string' && input.includes('localhost:5000')) {
    if (import.meta.env.DEV || window.location.port === '5173') {
      input = input.replace('localhost:5000', window.location.hostname + ':5000');
    } else {
      // Em produção no Docker atrás do Nginx, remove http://localhost:5000 para usar URL relativa (/api/...)
      input = input.replace('http://localhost:5000', '');
    }
  }
  return originalFetch(input, init);
};

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
