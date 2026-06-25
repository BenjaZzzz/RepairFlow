import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import { useAuthStore } from '../store/auth.store';
import api from '../services/api';
import { useBreakpoint } from '../hooks/useBreakpoint';

export default function MainLayout() {
  const { token, usuario, setUsuario } = useAuthStore();
  const { isMobile, isTablet } = useBreakpoint();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (token && !usuario) {
      api.get('/auth/me').then((res) => setUsuario(res.data)).catch(() => {});
    }
  }, [token]);

  // Cierra el sidebar al pasar a desktop
  useEffect(() => {
    if (!isMobile && !isTablet) setSidebarOpen(false);
  }, [isMobile, isTablet]);

  const isMobileLayout = isMobile || isTablet;

  return (
    <div style={{ display: 'flex', width: '100vw', minHeight: '100vh' }}>

      {/* Overlay oscuro en mobile cuando sidebar está abierto */}
      {isMobileLayout && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 40,
            backgroundColor: 'rgba(15,23,42,0.5)',
            backdropFilter: 'blur(2px)',
          }}
        />
      )}

      <Sidebar
        isMobileLayout={isMobileLayout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        minHeight: '100vh',
        marginLeft: isMobileLayout ? 0 : undefined,
      }}>
        <Header
          isMobileLayout={isMobileLayout}
          onMenuClick={() => setSidebarOpen((v) => !v)}
        />
        <main style={{
          flex: 1,
          padding: isMobile ? '12px' : '24px',
          background: '#f8fafc',
          overflowY: 'auto',
          overflowX: 'hidden',
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
