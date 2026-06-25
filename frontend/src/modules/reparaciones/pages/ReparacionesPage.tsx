import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { useReparaciones } from '../hooks/useReparaciones';
import ReparacionForm from '../components/ReparacionForm';
import ReparacionTable from '../components/ReparacionTable';
import type { Reparacion } from '../types/reparacion.types';
import { ESTADOS_REPARACION } from '../constants/reparaciones.constants';
import { FaPlus, FaList, FaTools, FaCheckCircle, FaClock, FaExclamationCircle } from 'react-icons/fa';

type Vista = 'lista' | 'nuevo';

export default function ReparacionesPage() {
  const { isMobile, isTablet } = useBreakpoint();
  const { reparaciones, crearReparacion, actualizarReparacion, eliminarReparacion } = useReparaciones();
  const [vista, setVista] = useState<Vista>('lista');
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const mostrarToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), ok ? 2500 : 4000);
  };

  const handleCrear = async (datos: Omit<Reparacion, 'id'>) => {
    try {
      const nueva = await crearReparacion(datos);
      mostrarToast(`Reparación #${nueva.id} creada`);
      setVista('lista');
    } catch (err: any) {
      mostrarToast(err.response?.data?.message || 'Error al crear reparación', false);
    }
  };

  // Mini KPIs
  const stats = ESTADOS_REPARACION.map((e) => ({
    ...e,
    cantidad: reparaciones.filter((r) => r.estado === e.id).length,
  }));

  const ICONS: Record<string, React.ElementType> = {
    pendiente: FaClock, diagnostico: FaTools, en_reparacion: FaTools,
    esperando_repuesto: FaExclamationCircle, finalizada: FaCheckCircle, cancelada: FaExclamationCircle,
  };

  return (
    <div style={{ maxWidth: '1300px', margin: '0 auto' }}>

      {/* Encabezado */}
      <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.5px' }}>
            Reparaciones
          </h1>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
            {reparaciones.length} {reparaciones.length === 1 ? 'orden registrada' : 'órdenes registradas'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setVista('lista')} style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '8px 16px', fontSize: '13px', fontWeight: 500, borderRadius: '8px', cursor: 'pointer',
            border: `1.5px solid ${vista === 'lista' ? '#3b82f6' : '#e2e8f0'}`,
            backgroundColor: vista === 'lista' ? '#eff6ff' : '#ffffff',
            color: vista === 'lista' ? '#3b82f6' : '#64748b',
          }}>
            <FaList size={12} /> Lista
          </button>
          <button onClick={() => setVista('nuevo')} style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '8px 18px', fontSize: '13px', fontWeight: 600, borderRadius: '8px', cursor: 'pointer',
            border: 'none', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: '#ffffff',
          }}>
            <FaPlus size={12} /> Nueva reparación
          </button>
        </div>
      </div>

      {/* KPIs estados */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : isTablet ? 'repeat(3, 1fr)' : 'repeat(6, 1fr)', gap: '10px', marginBottom: '20px' }}>
        {stats.map((e) => {
          const Icon = ICONS[e.id] ?? FaTools;
          return (
            <div key={e.id} style={{
              backgroundColor: '#ffffff', borderRadius: '10px',
              border: `1px solid ${e.cantidad > 0 ? e.color + '40' : '#e2e8f0'}`,
              padding: '14px', textAlign: 'center',
            }}>
              <Icon size={16} color={e.cantidad > 0 ? e.color : '#cbd5e1'} style={{ margin: '0 auto 6px' }} />
              <div style={{ fontSize: '22px', fontWeight: 800, color: e.cantidad > 0 ? '#0f172a' : '#cbd5e1' }}>
                {e.cantidad}
              </div>
              <div style={{ fontSize: '10px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.3px', marginTop: '2px' }}>
                {e.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Contenido */}
      {vista === 'nuevo' ? (
        <ReparacionForm onSubmit={handleCrear} onCancelar={() => setVista('lista')} />
      ) : (
        <ReparacionTable reparaciones={reparaciones} onActualizar={actualizarReparacion} onBorrar={eliminarReparacion} />
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 100,
          backgroundColor: toast.ok ? '#0f172a' : '#ef4444', color: '#ffffff',
          padding: '12px 20px', borderRadius: '10px',
          fontSize: '13px', fontWeight: 500,
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: toast.ok ? '#10b981' : '#ffffff', flexShrink: 0 }} />
          {toast.msg}
        </div>
      )}
    </div>
  );
}