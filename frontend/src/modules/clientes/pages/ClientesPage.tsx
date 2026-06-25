import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { useClientes } from '../hooks/useClientes';
import ClienteForm from '../components/ClienteForm';
import ClienteTable from '../components/ClienteTable';
import type { Cliente } from '../types/cliente.types';
import { TIPOS_CLIENTE } from '../constants/clientes.constants';
import { FaPlus, FaList, FaUsers, FaBuilding, FaLandmark } from 'react-icons/fa';

type Vista = 'lista' | 'nuevo';

export default function ClientesPage() {
  const { isMobile, isTablet } = useBreakpoint();
  const { clientes, crearCliente, actualizarCliente, eliminarCliente } = useClientes();
  const [vista, setVista] = useState<Vista>('lista');
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const mostrarToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), ok ? 2500 : 4000);
  };

  const handleCrear = async (datos: Omit<Cliente, 'id'>) => {
    try {
      const nuevo = await crearCliente(datos);
      mostrarToast(`Cliente #${nuevo.id} registrado`);
      setVista('lista');
    } catch (err: any) {
      mostrarToast(err.response?.data?.message || 'Error al registrar cliente', false);
    }
  };

  const ICONS: Record<string, React.ElementType> = {
    particular: FaUsers,
    empresa: FaBuilding,
    gobierno: FaLandmark,
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

      {/* Encabezado */}
      <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.5px' }}>
            Clientes
          </h1>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
            {clientes.length} {clientes.length === 1 ? 'cliente registrado' : 'clientes registrados'}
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
            <FaPlus size={12} /> Nuevo cliente
          </button>
        </div>
      </div>

      {/* KPIs por tipo */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : isTablet ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
        <div style={{
          backgroundColor: '#0f172a', borderRadius: '10px', padding: '16px',
          display: 'flex', alignItems: 'center', gap: '12px',
        }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaUsers size={18} color="#3b82f6" />
          </div>
          <div>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', letterSpacing: '-1px' }}>{clientes.length}</div>
            <div style={{ fontSize: '11px', color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Total clientes</div>
          </div>
        </div>

        {TIPOS_CLIENTE.map((t) => {
          const Icon = ICONS[t.id] ?? FaUsers;
          const cant = clientes.filter((c) => c.tipo === t.id).length;
          return (
            <div key={t.id} style={{
              backgroundColor: '#ffffff', borderRadius: '10px',
              border: `1px solid ${cant > 0 ? t.color + '30' : '#e2e8f0'}`,
              padding: '16px', display: 'flex', alignItems: 'center', gap: '12px',
            }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: t.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={18} color={t.color} />
              </div>
              <div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#0f172a', letterSpacing: '-1px' }}>{cant}</div>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{t.label}s</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Contenido */}
      {vista === 'nuevo' ? (
        <ClienteForm onSubmit={handleCrear} onCancelar={() => setVista('lista')} />
      ) : (
        <ClienteTable clientes={clientes} onActualizar={actualizarCliente} onBorrar={eliminarCliente} />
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