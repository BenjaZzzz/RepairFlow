import { useState, useRef, useEffect } from 'react';
import type { Equipo } from '../types/equipo.types';
import { CATEGORIAS_FALLA, ESTADOS } from '../constants/equipos.constants';
import { FaSearch, FaEdit, FaTrash, FaCheck, FaTimes, FaChevronDown, FaInbox } from 'react-icons/fa';

interface Props {
  equipos: Equipo[];
  onActualizar: (id: number, datos: Partial<Equipo>) => void;
  onBorrar: (id: number) => void;
}

const fmt = (iso?: string) => {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

const catMeta = (id: string) =>
  CATEGORIAS_FALLA.find((c) => c.id === id) ?? CATEGORIAS_FALLA[CATEGORIAS_FALLA.length - 1];

const estMeta = (id: string) =>
  ESTADOS.find((e) => e.id === id) ?? ESTADOS[0];

export default function EquipoTable({ equipos, onActualizar, onBorrar }: Props) {
  const [busqueda, setBusqueda]         = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroCat, setFiltroCat]       = useState('todos');
  const [editandoId, setEditandoId]     = useState<number | null>(null);
  const [borrarId, setBorrarId]         = useState<number | null>(null);

  const filtrados = equipos.filter((e) => {
    if (filtroEstado !== 'todos' && e.estado !== filtroEstado) return false;
    if (filtroCat !== 'todos' && e.categoria !== filtroCat) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      return [e.marca, e.modelo, e.serial, e.tecnico, e.descripcion, String(e.id)]
        .some((v) => (v || '').toLowerCase().includes(q));
    }
    return true;
  });

  const sel = {
    height: '36px', padding: '0 10px', fontSize: '13px',
    border: '1.5px solid #e2e8f0', borderRadius: '8px',
    backgroundColor: '#ffffff', color: '#475569', cursor: 'pointer', outline: 'none',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {/* Barra filtros */}
      <div style={{
        backgroundColor: '#ffffff', borderRadius: '12px',
        border: '1px solid #e2e8f0', padding: '12px 16px',
        display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap',
      }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <FaSearch size={12} color="#94a3b8"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input type="text" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por marca, modelo, serial, técnico…"
            style={{
              width: '100%', height: '36px', paddingLeft: '34px', paddingRight: '12px',
              fontSize: '13px', border: '1.5px solid #e2e8f0', borderRadius: '8px',
              backgroundColor: '#f8fafc', color: '#0f172a', outline: 'none', boxSizing: 'border-box',
            }} />
        </div>
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} style={sel}>
          <option value="todos">Todos los estados</option>
          {ESTADOS.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
        </select>
        <select value={filtroCat} onChange={(e) => setFiltroCat(e.target.value)} style={sel}>
          <option value="todos">Todas las fallas</option>
          {CATEGORIAS_FALLA.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        {(busqueda || filtroEstado !== 'todos' || filtroCat !== 'todos') && (
          <button onClick={() => { setBusqueda(''); setFiltroEstado('todos'); setFiltroCat('todos'); }}
            style={{
              padding: '0 12px', height: '36px', fontSize: '12px', fontWeight: 500,
              color: '#64748b', backgroundColor: 'transparent',
              border: '1.5px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer',
            }}>
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Contador */}
      <div style={{ fontSize: '13px', color: '#94a3b8', paddingLeft: '4px' }}>
        <strong style={{ color: '#0f172a' }}>{filtrados.length}</strong> de {equipos.length} equipos
      </div>

      {/* Tabla o vacío */}
      {filtrados.length === 0 ? (
        <div style={{
          backgroundColor: '#ffffff', borderRadius: '12px',
          border: '1px solid #e2e8f0', padding: '64px',
          textAlign: 'center',
        }}>
          <FaInbox size={32} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            {equipos.length === 0 ? 'Aún no hay equipos registrados' : 'Ningún equipo coincide con los filtros'}
          </p>
        </div>
      ) : (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['#', 'Recepción', 'Equipo', 'Serial', 'Falla', 'Estado', 'Envío', 'Técnico', ''].map((h) => (
                    <th key={h} style={{
                      padding: '10px 14px', textAlign: 'left',
                      fontSize: '11px', fontWeight: 700,
                      color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px',
                      whiteSpace: 'nowrap',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((e, i) => (
                  <FilaEquipo
                    key={e.id}
                    equipo={e}
                    editando={editandoId === e.id}
                    zebra={i % 2 === 1}
                    onEditar={() => setEditandoId(e.id)}
                    onGuardar={(d) => { onActualizar(e.id, d); setEditandoId(null); }}
                    onCancelar={() => setEditandoId(null)}
                    onBorrar={() => setBorrarId(e.id)}
                    onCambiarEstado={(est) => onActualizar(e.id, { estado: est as Equipo['estado'] })}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal confirmar */}
      {borrarId !== null && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50,
          backgroundColor: 'rgba(15,23,42,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
        }} onClick={() => setBorrarId(null)}>
          <div style={{
            backgroundColor: '#ffffff', borderRadius: '16px',
            padding: '28px', maxWidth: '380px', width: '100%',
            boxShadow: '0 25px 50px rgba(0,0,0,0.15)',
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px',
              backgroundColor: '#fef2f2', display: 'flex', alignItems: 'center',
              justifyContent: 'center', marginBottom: '16px',
            }}>
              <FaTrash size={16} color="#ef4444" />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: '6px' }}>
              Eliminar equipo #{borrarId}
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>
              Esta acción es permanente y no se puede deshacer.
            </p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button onClick={() => setBorrarId(null)}
                style={{
                  padding: '8px 18px', fontSize: '13px', fontWeight: 500,
                  color: '#64748b', backgroundColor: '#f1f5f9',
                  border: 'none', borderRadius: '8px', cursor: 'pointer',
                }}>
                Cancelar
              </button>
              <button onClick={() => { onBorrar(borrarId); setBorrarId(null); }}
                style={{
                  padding: '8px 18px', fontSize: '13px', fontWeight: 600,
                  color: '#ffffff', backgroundColor: '#ef4444',
                  border: 'none', borderRadius: '8px', cursor: 'pointer',
                }}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Fila ─────────────────────────────────────────────

interface FilaProps {
  equipo: Equipo; editando: boolean; zebra: boolean;
  onEditar: () => void; onGuardar: (d: Partial<Equipo>) => void;
  onCancelar: () => void; onBorrar: () => void;
  onCambiarEstado: (e: string) => void;
}

function FilaEquipo({ equipo, editando, zebra, onEditar, onGuardar, onCancelar, onBorrar, onCambiarEstado }: FilaProps) {
  const [edit, setEdit] = useState(equipo);
  useEffect(() => { setEdit(equipo); }, [equipo, editando]);

  const cellEdit = { padding: '8px 14px', verticalAlign: 'top' as const };
  const miniInp = {
    width: '100%', height: '32px', padding: '0 8px', fontSize: '12px',
    border: '1.5px solid #e2e8f0', borderRadius: '6px',
    backgroundColor: '#ffffff', color: '#0f172a', outline: 'none', boxSizing: 'border-box' as const,
  };

  if (editando) {
    return (
      <tr style={{ backgroundColor: '#fffbeb', borderBottom: '1px solid #fde68a' }}>
        <td style={cellEdit}><span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }}>#{equipo.id}</span></td>
        <td style={cellEdit}>
          <input type="date" value={edit.fechaRecepcion}
            onChange={(e) => setEdit({ ...edit, fechaRecepcion: e.target.value })} style={miniInp} />
        </td>
        <td style={cellEdit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <input value={edit.marca} onChange={(e) => setEdit({ ...edit, marca: e.target.value })}
              style={miniInp} placeholder="Marca" />
            <input value={edit.modelo} onChange={(e) => setEdit({ ...edit, modelo: e.target.value })}
              style={miniInp} placeholder="Modelo" />
          </div>
        </td>
        <td style={cellEdit}>
          <input value={edit.serial} onChange={(e) => setEdit({ ...edit, serial: e.target.value.toUpperCase() })}
            style={{ ...miniInp, fontFamily: 'monospace' }} />
        </td>
        <td style={cellEdit}>
          <select value={edit.categoria}
            onChange={(e) => setEdit({ ...edit, categoria: e.target.value as Equipo['categoria'] })}
            style={{ ...miniInp, marginBottom: '4px' }}>
            {CATEGORIAS_FALLA.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          <input value={edit.descripcion} onChange={(e) => setEdit({ ...edit, descripcion: e.target.value })}
            style={miniInp} placeholder="Descripción" />
        </td>
        <td style={cellEdit}>
          <select value={edit.estado}
            onChange={(e) => setEdit({ ...edit, estado: e.target.value as Equipo['estado'] })}
            style={miniInp}>
            {ESTADOS.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
          </select>
        </td>
        <td style={cellEdit}>
          <input type="date" value={edit.fechaEnvio || ''}
            onChange={(e) => setEdit({ ...edit, fechaEnvio: e.target.value })} style={miniInp} />
        </td>
        <td style={cellEdit}>
          <input value={edit.tecnico} onChange={(e) => setEdit({ ...edit, tecnico: e.target.value })}
            style={miniInp} />
        </td>
        <td style={{ ...cellEdit, whiteSpace: 'nowrap' as const }}>
          <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
            <button onClick={() => onGuardar(edit)}
              style={{ width: '28px', height: '28px', borderRadius: '6px', border: 'none', backgroundColor: '#dcfce7', color: '#16a34a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FaCheck size={11} />
            </button>
            <button onClick={onCancelar}
              style={{ width: '28px', height: '28px', borderRadius: '6px', border: 'none', backgroundColor: '#f1f5f9', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FaTimes size={11} />
            </button>
          </div>
        </td>
      </tr>
    );
  }

  const cat = catMeta(equipo.categoria);
  const cell = { padding: '12px 14px', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' as const };

  return (
    <tr style={{ backgroundColor: zebra ? '#fafafa' : '#ffffff' }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f0f9ff')}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = zebra ? '#fafafa' : '#ffffff')}>
      <td style={cell}>
        <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace', fontWeight: 600 }}>#{equipo.id}</span>
      </td>
      <td style={{ ...cell, whiteSpace: 'nowrap' as const }}>
        <span style={{ fontSize: '12px', color: '#475569' }}>{fmt(equipo.fechaRecepcion)}</span>
      </td>
      <td style={cell}>
        <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '13px' }}>{equipo.marca} {equipo.modelo}</div>
        {equipo.especificaciones && (
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
            {equipo.especificaciones}{equipo.touch ? ' · Touch' : ''}
          </div>
        )}
      </td>
      <td style={cell}>
        <span style={{ fontSize: '12px', fontFamily: 'monospace', color: '#475569', letterSpacing: '0.3px' }}>
          {equipo.serial}
        </span>
      </td>
      <td style={cell}>
        <span style={{
          display: 'inline-block', padding: '3px 10px', borderRadius: '20px',
          fontSize: '11px', fontWeight: 600, color: '#ffffff',
          backgroundColor: cat.color,
        }}>
          {cat.label}
        </span>
        {equipo.descripcion && (
          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {equipo.descripcion}
          </div>
        )}
      </td>
      <td style={cell}>
        <SelectorEstado actual={equipo.estado} onCambiar={onCambiarEstado} />
      </td>
      <td style={{ ...cell, whiteSpace: 'nowrap' as const }}>
        <span style={{ fontSize: '12px', color: '#475569' }}>{fmt(equipo.fechaEnvio)}</span>
      </td>
      <td style={cell}>
        <span style={{ fontSize: '12px', color: '#475569' }}>{equipo.tecnico}</span>
      </td>
      <td style={{ ...cell, whiteSpace: 'nowrap' as const }}>
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <button onClick={onEditar}
            style={{ width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaEdit size={12} />
          </button>
          <button onClick={onBorrar}
            style={{ width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #fee2e2', backgroundColor: '#fff5f5', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaTrash size={11} />
          </button>
        </div>
      </td>
    </tr>
  );
}

// ─── Selector estado ──────────────────────────────────

function SelectorEstado({ actual, onCambiar }: { actual: string; onCambiar: (e: string) => void }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const est = estMeta(actual);

  const COLORES: Record<string, { bg: string; color: string; dot: string }> = {
    recibido:  { bg: '#eff6ff', color: '#3b82f6', dot: '#3b82f6' },
    en_taller: { bg: '#fffbeb', color: '#f59e0b', dot: '#f59e0b' },
    reparado:  { bg: '#ecfdf5', color: '#10b981', dot: '#10b981' },
    devuelto:  { bg: '#f1f5f9', color: '#64748b', dot: '#94a3b8' },
  };

  const c = COLORES[actual] ?? COLORES.recibido;

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button onClick={() => setAbierto(!abierto)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600,
          backgroundColor: c.bg, color: c.color,
          border: `1.5px solid ${c.bg}`, cursor: 'pointer',
        }}>
        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: c.dot, flexShrink: 0 }} />
        {est.label}
        <FaChevronDown size={9} />
      </button>
      {abierto && (
        <div style={{
          position: 'absolute', zIndex: 30, top: 'calc(100% + 4px)', left: 0,
          backgroundColor: '#ffffff', borderRadius: '10px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.12)', border: '1px solid #e2e8f0',
          minWidth: '140px', overflow: 'hidden',
        }}>
          {ESTADOS.map((e) => {
            const ec = COLORES[e.id] ?? COLORES.recibido;
            return (
              <button key={e.id} onClick={() => { onCambiar(e.id); setAbierto(false); }}
                style={{
                  width: '100%', padding: '8px 14px', fontSize: '12px', fontWeight: 500,
                  textAlign: 'left', border: 'none', backgroundColor: 'transparent',
                  color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
                }}
                onMouseEnter={(ev) => (ev.currentTarget.style.backgroundColor = '#f8fafc')}
                onMouseLeave={(ev) => (ev.currentTarget.style.backgroundColor = 'transparent')}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: ec.dot, flexShrink: 0 }} />
                {e.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}