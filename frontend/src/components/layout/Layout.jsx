import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';

export default function Layout({ children, currentPath, navigateTo }) {
  // Mobile check
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  // Default open on desktop, closed on mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="fm-layout-wrapper">
      <Sidebar 
        isOpen={isSidebarOpen} 
        toggleSidebar={toggleSidebar} 
        navigateTo={navigateTo} 
        currentPath={currentPath} 
      />
      
      <div className={`fm-main-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <Header toggleSidebar={toggleSidebar} currentPath={currentPath} />
        
        <main className="fm-main-content">
          {children}
        </main>
        
        <Footer />
      </div>

      {/* Mobile overlay */}
      {isMobile && isSidebarOpen && (
        <div className="fm-sidebar-overlay" onClick={toggleSidebar}></div>
      )}
    </div>
  );
}
