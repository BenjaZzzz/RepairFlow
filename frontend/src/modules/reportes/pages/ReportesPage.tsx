import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import ReporteEquipos      from '../components/ReporteEquipos';
import ReporteReparaciones from '../components/ReporteReparaciones';
import ReporteInventario   from '../components/ReporteInventario';
import ReporteClientes     from '../components/ReporteClientes';
import { FaLaptop, FaTools, FaBoxOpen, FaUserFriends } from 'react-icons/fa';

type TabReporte = 'equipos' | 'reparaciones' | 'inventario' | 'clientes';

const TABS = [
  { id: 'equipos',       label: 'Equipos',       icon: FaLaptop },
  { id: 'reparaciones',  label: 'Reparaciones',  icon: FaTools },
  { id: 'inventario',    label: 'Inventario',    icon: FaBoxOpen },
  { id: 'clientes',      label: 'Clientes',      icon: FaUserFriends },
] as const;

export default function ReportesPage() {
  const { isMobile } = useBreakpoint();
  const [tab, setTab] = useState<TabReporte>('equipos');

  return (
    <div style={{ maxWidth: '1300px', margin: '0 auto' }}>

      {/* Encabezado */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.5px' }}>Reportes</h1>
        <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
          Análisis y estadísticas · exporta a Excel con un clic
        </p>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '4px', backgroundColor: '#f1f5f9',
        borderRadius: '10px', padding: '4px', marginBottom: '20px',
        width: isMobile ? '100%' : 'fit-content',
      }}>
        {TABS.map(({ id, label, icon: Icon }) => {
          const activo = tab === id;
          return (
            <button key={id} onClick={() => setTab(id as TabReporte)}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '8px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 500,
                border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                flex: isMobile ? '1 1 calc(50% - 4px)' : 'none',
                justifyContent: isMobile ? 'center' : 'flex-start',
                backgroundColor: activo ? '#ffffff' : 'transparent',
                color: activo ? '#0f172a' : '#64748b',
                boxShadow: activo ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              }}>
              <Icon size={13} color={activo ? '#3b82f6' : '#94a3b8'} />
              {label}
            </button>
          );
        })}
      </div>

      {/* Contenido */}
      {tab === 'equipos'      && <ReporteEquipos />}
      {tab === 'reparaciones' && <ReporteReparaciones />}
      {tab === 'inventario'   && <ReporteInventario />}
      {tab === 'clientes'     && <ReporteClientes />}
    </div>
  );
}