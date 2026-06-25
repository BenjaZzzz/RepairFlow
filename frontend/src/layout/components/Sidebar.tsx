import { NavLink } from 'react-router-dom';
import { MdDashboard, MdSettings, MdReceipt } from 'react-icons/md';
import { FaLaptop, FaTools, FaBoxOpen, FaUsers, FaChartBar, FaUserFriends, FaTimes } from 'react-icons/fa';
import { useAuthStore, type Rol } from '../../store/auth.store';

type NavItem = {
  path: string;
  label: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
  roles: Rol[];
};

const NAV_ITEMS: NavItem[] = [
  { path: '/dashboard',     label: 'Dashboard',     icon: MdDashboard,   roles: ['ADMIN', 'TECNICO', 'RECEPCION'] },
  { path: '/equipos',       label: 'Equipos',       icon: FaLaptop,      roles: ['ADMIN', 'TECNICO', 'RECEPCION'] },
  { path: '/clientes',      label: 'Clientes',      icon: FaUserFriends, roles: ['ADMIN', 'RECEPCION'] },
  { path: '/reparaciones',  label: 'Reparaciones',  icon: FaTools,       roles: ['ADMIN', 'TECNICO', 'RECEPCION'] },
  { path: '/inventario',    label: 'Inventario',    icon: FaBoxOpen,     roles: ['ADMIN', 'TECNICO'] },
  { path: '/tecnicos',      label: 'Técnicos',      icon: FaUsers,       roles: ['ADMIN'] },
  { path: '/facturacion',   label: 'Facturación',   icon: MdReceipt,     roles: ['ADMIN', 'RECEPCION'] },
  { path: '/reportes',      label: 'Reportes',      icon: FaChartBar,    roles: ['ADMIN'] },
  { path: '/configuracion', label: 'Configuración', icon: MdSettings,    roles: ['ADMIN', 'TECNICO', 'RECEPCION'] },
];

const ROL_LABEL: Record<Rol, string> = {
  ADMIN:     'Administrador',
  TECNICO:   'Técnico',
  RECEPCION: 'Recepción',
};

interface SidebarProps {
  isMobileLayout: boolean;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isMobileLayout, isOpen, onClose }: SidebarProps) {
  const usuario = useAuthStore((s) => s.usuario);
  const rol     = usuario?.rol ?? 'TECNICO';
  const inicial = (usuario?.nombre ?? 'U').charAt(0).toUpperCase();
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(rol));

  return (
    <aside style={{
      width: '240px',
      minWidth: '240px',
      minHeight: '100vh',
      backgroundColor: '#0f172a',
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid #1e293b',
      // En mobile: posición fija, deslizable
      ...(isMobileLayout ? {
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 50,
        transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.25s ease',
        boxShadow: isOpen ? '4px 0 20px rgba(0,0,0,0.3)' : 'none',
      } : {}),
    }}>
      {/* Logo */}
      <div style={{
        padding: '20px 20px 16px',
        borderBottom: '1px solid #1e293b',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}>
        <img src="/descarga.svg" alt="RepairFlow" style={{ width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '15px', letterSpacing: '-0.3px' }}>
            RepairFlow
          </div>
          <div style={{ color: '#475569', fontSize: '11px', marginTop: '1px' }}>ERP v1.0</div>
        </div>
        {/* Botón cerrar en mobile */}
        {isMobileLayout && (
          <button
            onClick={onClose}
            style={{
              width: '28px', height: '28px', borderRadius: '6px',
              border: 'none', backgroundColor: '#1e293b', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FaTimes size={12} color="#64748b" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {visibleItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            onClick={isMobileLayout ? onClose : undefined}
            style={({ isActive }: { isActive: boolean }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 12px',
              borderRadius: '8px',
              fontSize: '13.5px',
              fontWeight: isActive ? 600 : 400,
              textDecoration: 'none',
              color: isActive ? '#f1f5f9' : '#64748b',
              backgroundColor: isActive ? '#1e293b' : 'transparent',
              transition: 'all 0.15s',
            })}
          >
            {({ isActive }: { isActive: boolean }) => (
              <>
                <Icon size={15} color={isActive ? '#3b82f6' : '#475569'} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Usuario */}
      <div style={{
        padding: '16px',
        borderTop: '1px solid #1e293b',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}>
        <div style={{
          width: '32px', height: '32px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontSize: '13px', fontWeight: 700, flexShrink: 0,
        }}>
          {inicial}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {usuario?.nombre ?? '…'}
          </div>
          <div style={{ color: '#475569', fontSize: '11px' }}>{ROL_LABEL[rol]}</div>
        </div>
      </div>
    </aside>
  );
}
