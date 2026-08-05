import { getApiBaseUrl } from './utils/apiConfig';

// Intercept fetch requests to resolve backend server URL dynamically
const originalFetch = window.fetch;
window.fetch = function (input, init) {
  if (typeof input === 'string' && input.includes('localhost:5000')) {
    if (import.meta.env.DEV || window.location.port === '5173') {
      input = input.replace('localhost:5000', window.location.hostname + ':5000');
    } else {
      const apiBase = getApiBaseUrl();
      input = input.replace('http://localhost:5000', apiBase);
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
