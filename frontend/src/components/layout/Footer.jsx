import React from 'react';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="fm-footer">
      <div className="fm-footer-content">
        <p>&copy; {currentYear} FlyingManager | Todos os direitos reservados.</p>
        <div className="fm-footer-links">
          <button onClick={() => {}}>Termos</button>
          <span>|</span>
          <button onClick={() => {}}>Privacidade</button>
          <span>|</span>
          <button onClick={() => {}}>Contato</button>
        </div>
      </div>
    </footer>
  );
}
