import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { useConfiguracion } from '../hooks/useConfiguracion';
import PerfilTab    from '../components/PerfilTab';
import TecnicosTab  from '../components/TecnicosTab';
import EmpresaTab   from '../components/EmpresaTab';
import SistemaTab   from '../components/SistemaTab';
import { FaUser, FaTools, FaBuilding, FaCog } from 'react-icons/fa';
import { useAuthStore, type Rol } from '../../../store/auth.store';

type Tab = 'perfil' | 'tecnicos' | 'empresa' | 'sistema';

const ALL_TABS = [
  { id: 'perfil',    label: 'Mi perfil',    icon: FaUser },
  { id: 'tecnicos',  label: 'Técnicos',     icon: FaTools },
  { id: 'empresa',   label: 'Empresa',      icon: FaBuilding },
  { id: 'sistema',   label: 'Sistema',      icon: FaCog },
] as const;

const TABS_POR_ROL: Record<Rol, Tab[]> = {
  ADMIN:     ['perfil', 'tecnicos', 'empresa', 'sistema'],
  TECNICO:   ['perfil'],
  RECEPCION: ['perfil'],
};

export default function ConfiguracionPage() {
  const { isMobile } = useBreakpoint();
  const usuario = useAuthStore((s) => s.usuario);
  const rol     = usuario?.rol ?? 'TECNICO';

  const [tab, setTab] = useState<Tab>('perfil');
  const { tecnicos, empresa, guardarEmpresa, crearTecnico, actualizarTecnico, toggleTecnico, borrarTecnico } = useConfiguracion();

  const TABS = ALL_TABS.filter((t) => TABS_POR_ROL[rol].includes(t.id as Tab));

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>

      {/* Encabezado */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.5px' }}>Configuración</h1>
        <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>Administra tu perfil, técnicos y ajustes del sistema</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '200px 1fr', gap: '20px', alignItems: 'start' }}>

        {/* Sidebar tabs */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '8px', display: 'flex', flexDirection: isMobile ? 'row' : 'column', flexWrap: 'wrap', gap: '2px' }}>
          {TABS.map(({ id, label, icon: Icon }) => {
            const activo = tab === id;
            return (
              <button key={id} onClick={() => setTab(id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: activo ? 600 : 400,
                  border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s',
                  backgroundColor: activo ? '#eff6ff' : 'transparent',
                  color: activo ? '#3b82f6' : '#64748b',
                }}>
                <Icon size={14} color={activo ? '#3b82f6' : '#94a3b8'} />
                {label}
              </button>
            );
          })}
        </div>

        {/* Contenido */}
        <div>
          {tab === 'perfil'   && <PerfilTab />}
          {tab === 'tecnicos' && (
            <TecnicosTab
              tecnicos={tecnicos}
              onCrear={crearTecnico}
              onActualizar={actualizarTecnico}
              onToggle={toggleTecnico}
              onBorrar={borrarTecnico}
            />
          )}
          {tab === 'empresa'  && <EmpresaTab empresa={empresa} onGuardar={guardarEmpresa} />}
          {tab === 'sistema'  && <SistemaTab />}
        </div>
      </div>
    </div>
  );
}