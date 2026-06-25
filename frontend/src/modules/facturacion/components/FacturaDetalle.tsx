import type { Factura } from '../types/facturacion.types';
import { ESTADOS_FACTURA, METODOS_PAGO } from '../constants/facturacion.constants';
import { FaTimes, FaDownload, FaCheck, FaBan } from 'react-icons/fa';
import * as XLSX from 'xlsx';

interface Props {
  factura: Factura;
  onCerrar: () => void;
  onCambiarEstado: (estado: Factura['estado']) => void;
}

const fmtRD = (n: number) => `RD$${n.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`;
const fmt   = (iso?: string) => {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

export default function FacturaDetalle({ factura: f, onCerrar, onCambiarEstado }: Props) {
  const est = ESTADOS_FACTURA.find((e) => e.id === f.estado) ?? ESTADOS_FACTURA[0];
  const met = METODOS_PAGO.find((m) => m.id === f.metodoPago)?.label ?? f.metodoPago;

  const exportar = () => {
    const wb = XLSX.utils.book_new();

    const encabezado = [
      ['RepairFlow ERP - Factura'],
      ['Número:', f.numero],
      ['Fecha:', fmt(f.fechaEmision)],
      ['Estado:', est.label],
      [''],
      ['CLIENTE'],
      ['Nombre:', f.clienteNombre],
      ['Teléfono:', f.clienteTelefono || ''],
      ['Cédula/RNC:', f.clienteCedula || ''],
      ['Dirección:', f.clienteDireccion || ''],
      [''],
      ['DETALLE'],
    ];

    const encWs = XLSX.utils.aoa_to_sheet(encabezado);

    const lineas = [
      ['Descripción', 'Cantidad', 'Precio Unit.', 'Desc. %', 'Subtotal'],
      ...f.lineas.map((l) => [l.descripcion, l.cantidad, l.precioUnitario, l.descuento, l.subtotal]),
      [],
      ['', '', '', 'Subtotal:', f.subtotal],
      ['', '', '', 'Descuento:', `-${f.descuentoGlobal}%`],
      ['', '', '', 'ITBIS (18%):', f.itbis],
      ['', '', '', 'TOTAL:', f.total],
    ];

    const linWs = XLSX.utils.aoa_to_sheet(lineas);
    XLSX.utils.book_append_sheet(wb, encWs, 'Encabezado');
    XLSX.utils.book_append_sheet(wb, linWs, 'Detalle');
    XLSX.writeFile(wb, `${f.numero}.xlsx`);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      backgroundColor: 'rgba(15,23,42,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
    }} onClick={onCerrar}>
      <div style={{
        backgroundColor: '#ffffff', borderRadius: '16px',
        maxWidth: '680px', width: '100%', maxHeight: '90vh',
        overflow: 'auto', boxShadow: '0 25px 50px rgba(0,0,0,0.2)',
      }} onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px' }}>{f.numero}</h3>
              <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700, backgroundColor: est.bg, color: est.color }}>
                {est.label}
              </span>
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
              Emitida: {fmt(f.fechaEmision)} · Método: {met}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={exportar} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px', fontSize: '12px', fontWeight: 600, color: '#10b981', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px', cursor: 'pointer' }}>
              <FaDownload size={11} /> Excel
            </button>
            <button onClick={onCerrar} style={{ width: '34px', height: '34px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
              <FaTimes size={13} />
            </button>
          </div>
        </div>

        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Cliente */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '10px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '10px' }}>Cliente</div>
              <div style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a', marginBottom: '4px' }}>{f.clienteNombre}</div>
              {f.clienteTelefono && <div style={{ fontSize: '12px', color: '#64748b' }}>{f.clienteTelefono}</div>}
              {f.clienteCedula && <div style={{ fontSize: '12px', color: '#64748b' }}>Cédula/RNC: {f.clienteCedula}</div>}
              {f.clienteDireccion && <div style={{ fontSize: '12px', color: '#64748b' }}>{f.clienteDireccion}</div>}
            </div>
            <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '10px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '10px' }}>Detalles</div>
              {[
                { label: 'Emisión', value: fmt(f.fechaEmision) },
                { label: 'Vencimiento', value: fmt(f.fechaVencimiento) },
                { label: 'Método de pago', value: met },
              ].map((d) => (
                <div key={d.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>{d.label}</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Líneas */}
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '10px' }}>Productos y servicios</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Descripción', 'Cant.', 'Precio', 'Desc.', 'Subtotal'].map((h) => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: h === 'Subtotal' ? 'right' : 'left', fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {f.lineas.map((l) => (
                  <tr key={l.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 500, color: '#0f172a' }}>{l.descripcion}</td>
                    <td style={{ padding: '10px 12px', color: '#475569' }}>{l.cantidad}</td>
                    <td style={{ padding: '10px 12px', color: '#475569' }}>{fmtRD(l.precioUnitario)}</td>
                    <td style={{ padding: '10px 12px', color: '#64748b' }}>{l.descuento > 0 ? `${l.descuento}%` : '—'}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600, color: '#0f172a' }}>{fmtRD(l.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totales */}
          <div style={{ backgroundColor: '#f8fafc', borderRadius: '10px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { label: 'Subtotal', valor: fmtRD(f.subtotal) },
              { label: `Descuento (${f.descuentoGlobal}%)`, valor: `-${fmtRD(f.subtotal * f.descuentoGlobal / 100)}` },
              { label: 'ITBIS (18%)', valor: fmtRD(f.itbis) },
            ].map((r) => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', color: '#64748b' }}>{r.label}</span>
                <span style={{ fontSize: '13px', color: '#475569' }}>{r.valor}</span>
              </div>
            ))}
            <div style={{ height: '1px', backgroundColor: '#e2e8f0', margin: '4px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>TOTAL</span>
              <span style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px' }}>{fmtRD(f.total)}</span>
            </div>
          </div>

          {f.notas && (
            <div style={{ padding: '12px 16px', backgroundColor: '#fffbeb', borderRadius: '8px', border: '1px solid #fde68a' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#92400e', marginBottom: '4px' }}>NOTAS</div>
              <div style={{ fontSize: '13px', color: '#78350f' }}>{f.notas}</div>
            </div>
          )}

          {/* Acciones de estado */}
          {f.estado !== 'cancelada' && f.estado !== 'pagada' && (
            <div style={{ display: 'flex', gap: '8px' }}>
              {f.estado === 'borrador' && (
                <button onClick={() => { onCambiarEstado('emitida'); onCerrar(); }}
                  style={{ flex: 1, padding: '10px', fontSize: '13px', fontWeight: 600, color: '#ffffff', backgroundColor: '#3b82f6', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  Emitir factura
                </button>
              )}
              {(f.estado === 'emitida' || f.estado === 'borrador') && (
                <button onClick={() => { onCambiarEstado('pagada'); onCerrar(); }}
                  style={{ flex: 1, padding: '10px', fontSize: '13px', fontWeight: 600, color: '#ffffff', backgroundColor: '#10b981', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <FaCheck size={12} /> Marcar como pagada
                </button>
              )}
              <button onClick={() => { onCambiarEstado('cancelada'); onCerrar(); }}
                style={{ padding: '10px 16px', fontSize: '13px', fontWeight: 500, color: '#ef4444', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FaBan size={12} /> Cancelar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}