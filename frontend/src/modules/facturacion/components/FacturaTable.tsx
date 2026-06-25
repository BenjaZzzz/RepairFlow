import { useState } from 'react';
import type { Factura } from '../types/facturacion.types';
import { ESTADOS_FACTURA, METODOS_PAGO } from '../constants/facturacion.constants';
import { FaSearch, FaEye, FaTrash, FaInbox, FaChevronDown } from 'react-icons/fa';
import FacturaDetalle from './FacturaDetalle';
import { useRef, useEffect } from 'react';

interface Props {
  facturas: Factura[];
  onCambiarEstado: (id: number, estado: Factura['estado']) => void;
  onBorrar: (id: number) => void;
}

const fmtRD = (n: number) => `RD$${n.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`;
const fmt   = (iso?: string) => {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};
const estMeta = (id: string) => ESTADOS_FACTURA.find((e) => e.id === id) ?? ESTADOS_FACTURA[0];

export default function FacturaTable({ facturas, onCambiarEstado, onBorrar }: Props) {
  const [busqueda, setBusqueda]       = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [detalleFactura, setDetalleFactura] = useState<Factura | null>(null);
  const [borrarId, setBorrarId]       = useState<number | null>(null);

  const filtradas = facturas.filter((f) => {
    if (filtroEstado !== 'todos' && f.estado !== filtroEstado) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      return [f.numero, f.clienteNombre, f.clienteCedula].some((v) => (v || '').toLowerCase().includes(q));
    }
    return true;
  });

  const sel = { height: '36px', padding: '0 10px', fontSize: '13px', border: '1.5px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#ffffff', color: '#475569', cursor: 'pointer', outline: 'none' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {/* Filtros */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '12px 16px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <FaSearch size={12} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input type="text" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por número, cliente, cédula…"
            style={{ width: '100%', height: '36px', paddingLeft: '34px', paddingRight: '12px', fontSize: '13px', border: '1.5px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc', outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} style={sel}>
          <option value="todos">Todos los estados</option>
          {ESTADOS_FACTURA.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
        </select>
      </div>

      <div style={{ fontSize: '13px', color: '#94a3b8', paddingLeft: '4px' }}>
        <strong style={{ color: '#0f172a' }}>{filtradas.length}</strong> de {facturas.length} facturas
      </div>

      {filtradas.length === 0 ? (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '64px', textAlign: 'center' }}>
          <FaInbox size={32} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            {facturas.length === 0 ? 'No hay facturas registradas' : 'Ninguna coincide'}
          </p>
        </div>
      ) : (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Número', 'Cliente', 'Fecha', 'Vence', 'Método', 'Estado', 'Total', ''].map((h) => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtradas.map((f, i) => {
                  const met = METODOS_PAGO.find((m) => m.id === f.metodoPago)?.label ?? f.metodoPago;
                  const cell = { padding: '12px 14px', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' as const };
                  return (
                    <tr key={f.id} style={{ backgroundColor: i % 2 === 1 ? '#fafafa' : '#ffffff' }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f0f9ff')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = i % 2 === 1 ? '#fafafa' : '#ffffff')}>
                      <td style={cell}>
                        <button onClick={() => setDetalleFactura(f)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '13px', color: '#3b82f6', fontFamily: 'monospace', padding: 0 }}>
                          {f.numero}
                        </button>
                      </td>
                      <td style={cell}>
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>{f.clienteNombre}</div>
                        {f.clienteCedula && <div style={{ fontSize: '11px', color: '#94a3b8' }}>{f.clienteCedula}</div>}
                      </td>
                      <td style={{ ...cell, whiteSpace: 'nowrap' }}><span style={{ fontSize: '12px', color: '#475569' }}>{fmt(f.fechaEmision)}</span></td>
                      <td style={{ ...cell, whiteSpace: 'nowrap' }}><span style={{ fontSize: '12px', color: '#475569' }}>{fmt(f.fechaVencimiento)}</span></td>
                      <td style={cell}><span style={{ fontSize: '12px', color: '#475569' }}>{met}</span></td>
                      <td style={cell}>
                        <SelectorEstadoFactura actual={f.estado} onCambiar={(est) => onCambiarEstado(f.id, est as Factura['estado'])} />
                      </td>
                      <td style={cell}>
                        <span style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px' }}>{fmtRD(f.total)}</span>
                      </td>
                      <td style={cell}>
                        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                          <button onClick={() => setDetalleFactura(f)} style={{ width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #dbeafe', backgroundColor: '#eff6ff', color: '#3b82f6', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FaEye size={12} />
                          </button>
                          <button onClick={() => setBorrarId(f.id)} style={{ width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #fee2e2', backgroundColor: '#fff5f5', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FaTrash size={11} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal detalle */}
      {detalleFactura && (
        <FacturaDetalle
          factura={detalleFactura}
          onCerrar={() => setDetalleFactura(null)}
          onCambiarEstado={(est) => { onCambiarEstado(detalleFactura.id, est); setDetalleFactura({ ...detalleFactura, estado: est }); }}
        />
      )}

      {/* Modal borrar */}
      {borrarId !== null && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, backgroundColor: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
          onClick={() => setBorrarId(null)}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '28px', maxWidth: '380px', width: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.15)' }}
            onClick={(e) => e.stopPropagation()}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <FaTrash size={16} color="#ef4444" />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: '6px' }}>Eliminar factura</h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>Esta acción es permanente.</p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button onClick={() => setBorrarId(null)} style={{ padding: '8px 18px', fontSize: '13px', fontWeight: 500, color: '#64748b', backgroundColor: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Cancelar</button>
              <button onClick={() => { onBorrar(borrarId); setBorrarId(null); }} style={{ padding: '8px 18px', fontSize: '13px', fontWeight: 600, color: '#ffffff', backgroundColor: '#ef4444', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SelectorEstadoFactura({ actual, onCambiar }: { actual: string; onCambiar: (e: string) => void }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const est = estMeta(actual);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button onClick={() => setAbierto(!abierto)} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600, backgroundColor: est.bg, color: est.color, border: 'none', cursor: 'pointer' }}>
        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: est.color }} />
        {est.label}
        <FaChevronDown size={8} />
      </button>
      {abierto && (
        <div style={{ position: 'absolute', zIndex: 30, top: 'calc(100% + 4px)', left: 0, width: '150px', backgroundColor: '#ffffff', borderRadius: '10px', boxShadow: '0 10px 30px rgba(0,0,0,0.12)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          {ESTADOS_FACTURA.map((e) => (
            <button key={e.id} onClick={() => { onCambiar(e.id); setAbierto(false); }}
              style={{ width: '100%', padding: '8px 14px', fontSize: '12px', fontWeight: 500, textAlign: 'left', border: 'none', backgroundColor: 'transparent', color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              onMouseEnter={(ev) => (ev.currentTarget.style.backgroundColor = '#f8fafc')}
              onMouseLeave={(ev) => (ev.currentTarget.style.backgroundColor = 'transparent')}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: e.color }} />
              {e.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}