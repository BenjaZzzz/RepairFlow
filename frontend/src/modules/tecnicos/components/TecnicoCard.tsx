import type { Tecnico } from '../types/tecnico.types';
import {
  FaPhone, FaEnvelope, FaTools, FaEdit,
  FaTrash, FaToggleOn, FaToggleOff,
} from 'react-icons/fa';

interface Props {
  tecnico: Tecnico;
  equiposAsignados: number;
  reparacionesActivas: number;
  reparacionesFinalizadas: number;
  onEditar: () => void;
  onBorrar: () => void;
  onToggle: () => void;
}

const ESPECIALIDAD_COLOR: Record<string, { color: string; bg: string }> = {
  'Reparación general':    { color: '#3b82f6', bg: '#eff6ff' },
  'Pantallas y displays':  { color: '#8b5cf6', bg: '#f5f3ff' },
  'Placas madre':          { color: '#ef4444', bg: '#fef2f2' },
  'Baterías y cargadores': { color: '#f59e0b', bg: '#fffbeb' },
  'Software y SO':         { color: '#10b981', bg: '#ecfdf5' },
  'Redes y conectividad':  { color: '#06b6d4', bg: '#ecfeff' },
  'Hardware avanzado':     { color: '#6366f1', bg: '#eef2ff' },
};

const COLORES_AVATAR = [
  'linear-gradient(135deg, #3b82f6, #6366f1)',
  'linear-gradient(135deg, #10b981, #059669)',
  'linear-gradient(135deg, #f59e0b, #d97706)',
  'linear-gradient(135deg, #8b5cf6, #7c3aed)',
  'linear-gradient(135deg, #ec4899, #db2777)',
  'linear-gradient(135deg, #06b6d4, #0891b2)',
];

export default function TecnicoCard({
  tecnico: t, equiposAsignados, reparacionesActivas,
  reparacionesFinalizadas, onEditar, onBorrar, onToggle,
}: Props) {
  const esp = ESPECIALIDAD_COLOR[t.especialidad] ?? { color: '#64748b', bg: '#f1f5f9' };
  const avatarGrad = COLORES_AVATAR[t.id % COLORES_AVATAR.length];

  const fmt = (iso?: string) => {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  };

  return (
    <div style={{
      backgroundColor: '#ffffff', borderRadius: '14px',
      border: `1px solid ${t.activo ? '#e2e8f0' : '#f1f5f9'}`,
      padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px',
      opacity: t.activo ? 1 : 0.65,
      transition: 'transform 0.15s, box-shadow 0.15s',
    }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: '12px',
            background: t.activo ? avatarGrad : '#e2e8f0',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '20px', fontWeight: 800, color: '#ffffff', flexShrink: 0,
          }}>
            {t.nombre.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>{t.nombre}</div>
            <span style={{
              display: 'inline-block', marginTop: '4px',
              padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600,
              backgroundColor: esp.bg, color: esp.color,
            }}>
              {t.especialidad}
            </span>
          </div>
        </div>

        {/* Badge activo */}
        <span style={{
          padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700,
          backgroundColor: t.activo ? '#ecfdf5' : '#f1f5f9',
          color: t.activo ? '#10b981' : '#94a3b8',
        }}>
          {t.activo ? 'Activo' : 'Inactivo'}
        </span>
      </div>

      {/* Contacto */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {t.telefono && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569' }}>
            <FaPhone size={11} color="#94a3b8" /> {t.telefono}
          </div>
        )}
        {t.correo && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569' }}>
            <FaEnvelope size={11} color="#94a3b8" /> {t.correo}
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#94a3b8' }}>
          <FaTools size={10} color="#cbd5e1" /> Desde {fmt(t.fechaIngreso)}
        </div>
      </div>

      {/* Estadísticas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
        {[
          { label: 'Equipos', valor: equiposAsignados,        color: '#3b82f6', bg: '#eff6ff' },
          { label: 'Activas', valor: reparacionesActivas,     color: '#f59e0b', bg: '#fffbeb' },
          { label: 'Hechas',  valor: reparacionesFinalizadas, color: '#10b981', bg: '#ecfdf5' },
        ].map((s) => (
          <div key={s.label} style={{ backgroundColor: s.bg, borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
            <div style={{ fontSize: '22px', fontWeight: 800, color: s.color, letterSpacing: '-0.5px' }}>{s.valor}</div>
            <div style={{ fontSize: '10px', fontWeight: 600, color: s.color, textTransform: 'uppercase', letterSpacing: '0.3px', marginTop: '2px', opacity: 0.8 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {t.notas && (
        <div style={{ padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '8px', fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>
          "{t.notas}"
        </div>
      )}

      {/* Acciones */}
      <div style={{ display: 'flex', gap: '6px', paddingTop: '4px', borderTop: '1px solid #f1f5f9' }}>
        <button onClick={onToggle}
          style={{ flex: 1, padding: '7px', borderRadius: '8px', border: `1px solid ${t.activo ? '#dcfce7' : '#e2e8f0'}`, backgroundColor: t.activo ? '#ecfdf5' : '#f8fafc', color: t.activo ? '#10b981' : '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '12px', fontWeight: 600 }}>
          {t.activo ? <FaToggleOn size={15} /> : <FaToggleOff size={15} />}
          {t.activo ? 'Desactivar' : 'Activar'}
        </button>
        <button onClick={onEditar}
          style={{ width: '34px', height: '34px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FaEdit size={13} />
        </button>
        <button onClick={onBorrar}
          style={{ width: '34px', height: '34px', borderRadius: '8px', border: '1px solid #fee2e2', backgroundColor: '#fff5f5', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FaTrash size={12} />
        </button>
      </div>
    </div>
  );
}