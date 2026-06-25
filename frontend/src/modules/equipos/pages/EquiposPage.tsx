import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { useEquipos } from '../hooks/useEquipos';
import EquipoForm from '../components/EquipoForm';
import EquipoTable from '../components/EquipoTable';
import type { Equipo } from '../types/equipo.types';
import { FaPlus, FaList } from 'react-icons/fa';

type Vista = 'lista' | 'nuevo';

export default function EquiposPage() {
  const { isMobile } = useBreakpoint();
  const { equipos, crearEquipo, actualizarEquipo, eliminarEquipo } = useEquipos();
  const [vista, setVista] = useState<Vista>('lista');
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const mostrarToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), ok ? 2500 : 4000);
  };

  const handleCrear = async (datos: Omit<Equipo, 'id'>) => {
    try {
      const nuevo = await crearEquipo(datos);
      mostrarToast(`Equipo #${nuevo.id} registrado correctamente`);
      setVista('lista');
    } catch (err: any) {
      mostrarToast(err.response?.data?.message || 'Error al registrar equipo', false);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

      {/* Encabezado */}
      <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', gap: '12px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.5px' }}>
            Equipos
          </h1>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
            {equipos.length} {equipos.length === 1 ? 'equipo registrado' : 'equipos registrados'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setVista('lista')}
            style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              padding: '8px 16px', fontSize: '13px', fontWeight: 500,
              borderRadius: '8px', cursor: 'pointer',
              border: `1.5px solid ${vista === 'lista' ? '#3b82f6' : '#e2e8f0'}`,
              backgroundColor: vista === 'lista' ? '#eff6ff' : '#ffffff',
              color: vista === 'lista' ? '#3b82f6' : '#64748b',
            }}>
            <FaList size={12} /> Lista
          </button>
          <button onClick={() => setVista('nuevo')}
            style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              padding: '8px 18px', fontSize: '13px', fontWeight: 600,
              borderRadius: '8px', cursor: 'pointer', border: 'none',
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              color: '#ffffff',
            }}>
            <FaPlus size={12} /> Registrar equipo
          </button>
        </div>
      </div>

      {/* Contenido */}
      {vista === 'nuevo' ? (
        <EquipoForm
          onSubmit={handleCrear}
          onCancelar={() => setVista('lista')}
          ultimosTecnicos={[...new Set(equipos.map((e) => e.tecnico).filter(Boolean))]}
        />
      ) : (
        <EquipoTable
          equipos={equipos}
          onActualizar={actualizarEquipo}
          onBorrar={eliminarEquipo}
        />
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