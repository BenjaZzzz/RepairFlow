import { useState, useEffect } from 'react';
import type { Cliente } from '../types/cliente.types';
import { TIPOS_CLIENTE, CIUDADES_RD } from '../constants/clientes.constants';
import { FaSearch, FaEdit, FaTrash, FaCheck, FaTimes, FaInbox, FaPhone, FaEnvelope } from 'react-icons/fa';

interface Props {
  clientes: Cliente[];
  onActualizar: (id: number, datos: Partial<Cliente>) => void;
  onBorrar: (id: number) => void;
}

const tipoMeta = (id: string) =>
  TIPOS_CLIENTE.find((t) => t.id === id) ?? TIPOS_CLIENTE[0];

const fmt = (iso?: string) => {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

export default function ClienteTable({ clientes, onActualizar, onBorrar }: Props) {
  const [busqueda, setBusqueda]     = useState('');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [borrarId, setBorrarId]     = useState<number | null>(null);
  const [detalleId, setDetalleId]   = useState<number | null>(null);

  const filtrados = clientes.filter((c) => {
    if (filtroTipo !== 'todos' && c.tipo !== filtroTipo) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      return [c.nombre, c.telefono, c.correo, c.cedula, c.ciudad, String(c.id)]
        .some((v) => (v || '').toLowerCase().includes(q));
    }
    return true;
  });

  const sel = {
    height: '36px', padding: '0 10px', fontSize: '13px',
    border: '1.5px solid #e2e8f0', borderRadius: '8px',
    backgroundColor: '#ffffff', color: '#475569', cursor: 'pointer', outline: 'none',
  };

  const detalle = detalleId !== null ? clientes.find((c) => c.id === detalleId) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {/* Filtros */}
      <div style={{
        backgroundColor: '#ffffff', borderRadius: '12px',
        border: '1px solid #e2e8f0', padding: '12px 16px',
        display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap',
      }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <FaSearch size={12} color="#94a3b8"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input type="text" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, teléfono, cédula, ciudad…"
            style={{
              width: '100%', height: '36px', paddingLeft: '34px', paddingRight: '12px',
              fontSize: '13px', border: '1.5px solid #e2e8f0', borderRadius: '8px',
              backgroundColor: '#f8fafc', outline: 'none', boxSizing: 'border-box',
            }} />
        </div>
        <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)} style={sel}>
          <option value="todos">Todos los tipos</option>
          {TIPOS_CLIENTE.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
        {(busqueda || filtroTipo !== 'todos') && (
          <button onClick={() => { setBusqueda(''); setFiltroTipo('todos'); }}
            style={{ ...sel, border: '1.5px solid #e2e8f0' }}>
            Limpiar
          </button>
        )}
      </div>

      {/* Contador */}
      <div style={{ fontSize: '13px', color: '#94a3b8', paddingLeft: '4px' }}>
        <strong style={{ color: '#0f172a' }}>{filtrados.length}</strong> de {clientes.length} clientes
      </div>

      {/* Tabla */}
      {filtrados.length === 0 ? (
        <div style={{
          backgroundColor: '#ffffff', borderRadius: '12px',
          border: '1px solid #e2e8f0', padding: '64px', textAlign: 'center',
        }}>
          <FaInbox size={32} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            {clientes.length === 0 ? 'No hay clientes registrados' : 'Ninguno coincide con los filtros'}
          </p>
        </div>
      ) : (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['#', 'Cliente', 'Tipo', 'Contacto', 'Ciudad', 'Cédula / RNC', 'Registro', ''].map((h) => (
                    <th key={h} style={{
                      padding: '10px 14px', textAlign: 'left',
                      fontSize: '11px', fontWeight: 700, color: '#64748b',
                      textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((c, i) => (
                  <FilaCliente
                    key={c.id}
                    cliente={c}
                    zebra={i % 2 === 1}
                    editando={editandoId === c.id}
                    onEditar={() => setEditandoId(c.id)}
                    onGuardar={(d) => { onActualizar(c.id, d); setEditandoId(null); }}
                    onCancelar={() => setEditandoId(null)}
                    onBorrar={() => setBorrarId(c.id)}
                    onDetalle={() => setDetalleId(c.id)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal detalle */}
      {detalle && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50, backgroundColor: 'rgba(15,23,42,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
        }} onClick={() => setDetalleId(null)}>
          <div style={{
            backgroundColor: '#ffffff', borderRadius: '16px', padding: '28px',
            maxWidth: '480px', width: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.15)',
          }} onClick={(e) => e.stopPropagation()}>
            {/* Header detalle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '12px', flexShrink: 0,
                background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '20px', fontWeight: 800, color: '#ffffff',
              }}>
                {detalle.nombre.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>{detalle.nombre}</h3>
                <span style={{
                  display: 'inline-block', padding: '2px 10px', borderRadius: '20px', marginTop: '4px',
                  fontSize: '11px', fontWeight: 600,
                  backgroundColor: tipoMeta(detalle.tipo).bg,
                  color: tipoMeta(detalle.tipo).color,
                }}>
                  {tipoMeta(detalle.tipo).label}
                </span>
              </div>
            </div>

            {/* Datos */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              {[
                { label: 'Teléfono', value: detalle.telefono },
                { label: 'Teléfono 2', value: detalle.telefono2 },
                { label: 'Correo', value: detalle.correo },
                { label: 'Ciudad', value: detalle.ciudad },
                { label: 'Cédula', value: detalle.cedula },
                { label: 'RNC', value: detalle.rnc },
                { label: 'Dirección', value: detalle.direccion },
                { label: 'Registro', value: fmt(detalle.fechaRegistro) },
              ].filter((f) => f.value).map((f) => (
                <div key={f.label}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '3px' }}>{f.label}</div>
                  <div style={{ fontSize: '13px', color: '#0f172a', fontWeight: 500 }}>{f.value}</div>
                </div>
              ))}
            </div>

            {detalle.notas && (
              <div style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px', marginBottom: '20px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>NOTAS</div>
                <div style={{ fontSize: '13px', color: '#475569' }}>{detalle.notas}</div>
              </div>
            )}

            <button onClick={() => setDetalleId(null)} style={{
              width: '100%', padding: '10px', fontSize: '13px', fontWeight: 600,
              color: '#64748b', backgroundColor: '#f1f5f9',
              border: 'none', borderRadius: '8px', cursor: 'pointer',
            }}>
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Modal borrar */}
      {borrarId !== null && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50, backgroundColor: 'rgba(15,23,42,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
        }} onClick={() => setBorrarId(null)}>
          <div style={{
            backgroundColor: '#ffffff', borderRadius: '16px', padding: '28px',
            maxWidth: '380px', width: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.15)',
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#fef2f2',
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px',
            }}>
              <FaTrash size={16} color="#ef4444" />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: '6px' }}>
              Eliminar cliente #{borrarId}
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>
              Esta acción es permanente y no se puede deshacer.
            </p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button onClick={() => setBorrarId(null)} style={{
                padding: '8px 18px', fontSize: '13px', fontWeight: 500,
                color: '#64748b', backgroundColor: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer',
              }}>Cancelar</button>
              <button onClick={() => { onBorrar(borrarId); setBorrarId(null); }} style={{
                padding: '8px 18px', fontSize: '13px', fontWeight: 600,
                color: '#ffffff', backgroundColor: '#ef4444', border: 'none', borderRadius: '8px', cursor: 'pointer',
              }}>Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Fila ─────────────────────────────────────────────

interface FilaProps {
  cliente: Cliente; zebra: boolean; editando: boolean;
  onEditar: () => void; onGuardar: (d: Partial<Cliente>) => void;
  onCancelar: () => void; onBorrar: () => void; onDetalle: () => void;
}

function FilaCliente({ cliente: c, zebra, editando, onEditar, onGuardar, onCancelar, onBorrar, onDetalle }: FilaProps) {
  const [edit, setEdit] = useState(c);
  useEffect(() => { setEdit(c); }, [c, editando]);

  const cell = { padding: '12px 14px', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' as const };
  const tipo = tipoMeta(c.tipo);

  const miniInp = {
    width: '100%', height: '30px', padding: '0 8px', fontSize: '12px',
    border: '1.5px solid #e2e8f0', borderRadius: '6px',
    backgroundColor: '#ffffff', outline: 'none', boxSizing: 'border-box' as const,
  };

  if (editando) {
    return (
      <tr style={{ backgroundColor: '#fffbeb', borderBottom: '1px solid #fde68a' }}>
        <td style={{ padding: '8px 14px' }}><span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }}>#{c.id}</span></td>
        <td style={{ padding: '8px 14px' }}>
          <input value={edit.nombre} onChange={(e) => setEdit({ ...edit, nombre: e.target.value })} style={miniInp} placeholder="Nombre" />
        </td>
        <td style={{ padding: '8px 14px' }}>
          <select value={edit.tipo} onChange={(e) => setEdit({ ...edit, tipo: e.target.value as Cliente['tipo'] })} style={{ ...miniInp, cursor: 'pointer' }}>
            {TIPOS_CLIENTE.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </td>
        <td style={{ padding: '8px 14px' }}>
          <input value={edit.telefono} onChange={(e) => setEdit({ ...edit, telefono: e.target.value })} style={{ ...miniInp, marginBottom: '4px' }} placeholder="Teléfono" />
          <input value={edit.correo || ''} onChange={(e) => setEdit({ ...edit, correo: e.target.value })} style={miniInp} placeholder="Correo" />
        </td>
        <td style={{ padding: '8px 14px' }}>
          <select value={edit.ciudad || ''} onChange={(e) => setEdit({ ...edit, ciudad: e.target.value })} style={{ ...miniInp, cursor: 'pointer' }}>
            {CIUDADES_RD.map((cd) => <option key={cd} value={cd}>{cd}</option>)}
          </select>
        </td>
        <td style={{ padding: '8px 14px' }}>
          <input value={edit.cedula || ''} onChange={(e) => setEdit({ ...edit, cedula: e.target.value })} style={miniInp} placeholder="Cédula / RNC" />
        </td>
        <td style={{ padding: '8px 14px' }}>
          <input type="date" value={edit.fechaRegistro} onChange={(e) => setEdit({ ...edit, fechaRegistro: e.target.value })} style={miniInp} />
        </td>
        <td style={{ padding: '8px 14px' }}>
          <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
            <button onClick={() => onGuardar(edit)} style={{ width: '28px', height: '28px', borderRadius: '6px', border: 'none', backgroundColor: '#dcfce7', color: '#16a34a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FaCheck size={11} />
            </button>
            <button onClick={onCancelar} style={{ width: '28px', height: '28px', borderRadius: '6px', border: 'none', backgroundColor: '#f1f5f9', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FaTimes size={11} />
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr style={{ backgroundColor: zebra ? '#fafafa' : '#ffffff', cursor: 'default' }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f0f9ff')}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = zebra ? '#fafafa' : '#ffffff')}>
      <td style={cell}><span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace', fontWeight: 600 }}>#{c.id}</span></td>
      <td style={cell}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '34px', height: '34px', borderRadius: '8px', flexShrink: 0,
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', fontWeight: 700, color: '#ffffff',
          }}>
            {c.nombre.charAt(0).toUpperCase()}
          </div>
          <div>
            <button onClick={onDetalle} style={{
              fontWeight: 600, color: '#0f172a', fontSize: '13px',
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              textAlign: 'left',
            }}>
              {c.nombre}
            </button>
            {c.notas && <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '1px', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.notas}</div>}
          </div>
        </div>
      </td>
      <td style={cell}>
        <span style={{
          display: 'inline-block', padding: '3px 10px', borderRadius: '20px',
          fontSize: '11px', fontWeight: 600,
          backgroundColor: tipo.bg, color: tipo.color,
        }}>{tipo.label}</span>
      </td>
      <td style={cell}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#475569' }}>
          <FaPhone size={10} color="#94a3b8" /> {c.telefono}
        </div>
        {c.correo && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#94a3b8', marginTop: '3px' }}>
            <FaEnvelope size={10} /> {c.correo}
          </div>
        )}
      </td>
      <td style={cell}><span style={{ fontSize: '12px', color: '#475569' }}>{c.ciudad || '—'}</span></td>
      <td style={cell}><span style={{ fontSize: '12px', color: '#475569', fontFamily: 'monospace' }}>{c.cedula || c.rnc || '—'}</span></td>
      <td style={{ ...cell, whiteSpace: 'nowrap' as const }}><span style={{ fontSize: '12px', color: '#475569' }}>{fmt(c.fechaRegistro)}</span></td>
      <td style={cell}>
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <button onClick={onEditar} style={{ width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaEdit size={12} />
          </button>
          <button onClick={onBorrar} style={{ width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #fee2e2', backgroundColor: '#fff5f5', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaTrash size={11} />
          </button>
        </div>
      </td>
    </tr>
  );
}