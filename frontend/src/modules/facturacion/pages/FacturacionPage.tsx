import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { useFacturacion } from '../hooks/useFacturacion';
import FacturaForm  from '../components/FacturaForm';
import FacturaTable from '../components/FacturaTable';
import type { Factura } from '../types/facturacion.types';
import { ESTADOS_FACTURA } from '../constants/facturacion.constants';
import { FaPlus, FaList, FaFileInvoiceDollar, FaCheckCircle, FaClock, FaBan } from 'react-icons/fa';

type Vista = 'lista' | 'nuevo';

export default function FacturacionPage() {
  const { isMobile, isTablet } = useBreakpoint();
  const { facturas, crear, cambiarEstado, borrar, totalIngresos, totalPendiente } = useFacturacion();
  const [vista, setVista] = useState<Vista>('lista');
  const [toast, setToast] = useState<string | null>(null);

  const mostrarToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleCrear = async (datos: Omit<Factura, 'id' | 'numero'>) => {
    const nueva = await crear(datos);
    mostrarToast(`Factura ${nueva.numero} creada`);
    setVista('lista');
  };

  const fmtRD = (n: number) => `RD$${n.toLocaleString('es-DO', { minimumFractionDigits: 0 })}`;

  const ICONS: Record<string, React.ElementType> = {
    borrador: FaFileInvoiceDollar,
    emitida:  FaClock,
    pagada:   FaCheckCircle,
    cancelada: FaBan,
  };

  return (
    <div style={{ maxWidth: '1300px', margin: '0 auto' }}>

      {/* Encabezado */}
      <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.5px' }}>Facturación</h1>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
            {facturas.length} facturas · Ingresos cobrados: <strong style={{ color: '#10b981' }}>{fmtRD(totalIngresos)}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setVista('lista')} style={{
            display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 16px', fontSize: '13px', fontWeight: 500, borderRadius: '8px', cursor: 'pointer',
            border: `1.5px solid ${vista === 'lista' ? '#3b82f6' : '#e2e8f0'}`,
            backgroundColor: vista === 'lista' ? '#eff6ff' : '#ffffff',
            color: vista === 'lista' ? '#3b82f6' : '#64748b',
          }}>
            <FaList size={12} /> Lista
          </button>
          <button onClick={() => setVista('nuevo')} style={{
            display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 18px', fontSize: '13px', fontWeight: 600, borderRadius: '8px', cursor: 'pointer',
            border: 'none', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: '#ffffff',
          }}>
            <FaPlus size={12} /> Nueva factura
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : isTablet ? 'repeat(3, 1fr)' : 'repeat(6, 1fr)', gap: '10px', marginBottom: '20px' }}>
        {/* Ingresos */}
        <div style={{ gridColumn: isMobile ? 'span 1' : 'span 2', backgroundColor: '#0f172a', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '6px' }}>Ingresos cobrados</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#10b981', letterSpacing: '-0.5px' }}>{fmtRD(totalIngresos)}</div>
        </div>
        <div style={{ gridColumn: isMobile ? 'span 1' : 'span 2', backgroundColor: '#0f172a', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '6px' }}>Pendiente de cobro</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#f59e0b', letterSpacing: '-0.5px' }}>{fmtRD(totalPendiente)}</div>
        </div>

        {/* Por estado */}
        {ESTADOS_FACTURA.map((e) => {
          const Icon = ICONS[e.id] ?? FaFileInvoiceDollar;
          const cant = facturas.filter((f) => f.estado === e.id).length;
          return (
            <div key={e.id} style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: `1px solid ${cant > 0 ? e.color + '30' : '#e2e8f0'}`, padding: '14px', textAlign: 'center' }}>
              <Icon size={16} color={cant > 0 ? e.color : '#cbd5e1'} style={{ margin: '0 auto 6px' }} />
              <div style={{ fontSize: '22px', fontWeight: 800, color: cant > 0 ? '#0f172a' : '#cbd5e1' }}>{cant}</div>
              <div style={{ fontSize: '10px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.3px', marginTop: '2px' }}>{e.label}</div>
            </div>
          );
        })}
      </div>

      {/* Contenido */}
      {vista === 'nuevo' ? (
        <FacturaForm onSubmit={handleCrear} onCancelar={() => setVista('lista')} />
      ) : (
        <FacturaTable facturas={facturas} onCambiarEstado={cambiarEstado} onBorrar={borrar} />
      )}

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 100, backgroundColor: '#0f172a', color: '#ffffff', padding: '12px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 500, boxShadow: '0 10px 30px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', flexShrink: 0 }} />
          {toast}
        </div>
      )}
    </div>
  );
}