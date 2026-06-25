import { useState, useEffect } from 'react';
import type { Tecnico } from '../types/tecnico.types';
import {
  FaSearch, FaEdit, FaTrash, FaCheck, FaTimes,
  FaInbox, FaToggleOn, FaToggleOff,
} from 'react-icons/fa';

const ESPECIALIDADES = [
  'Reparación general', 'Pantallas y displays', 'Placas madre',
  'Baterías y cargadores', 'Software y SO',
  'Redes y conectividad', 'Hardware avanzado',
];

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

const fmt = (iso?: string) => {
  if (!iso) return '—';
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
};

interface Props {
  tecnicos: Tecnico[];
  statsTecnico: Record<number, { equipos: number; activas: number; finalizadas: number }>;
  onActualizar: (id: number, datos: Partial<Tecnico>) => void;
  onBorrar: (id: number) => void;
  onToggle: (id: number) => void;
}

export default function TecnicoTable({ tecnicos, statsTecnico, onActualizar, onBorrar, onToggle }: Props) {
  const [busqueda, setBusqueda]       = useState('');
  const [filtroEsp, setFiltroEsp]     = useState('todos');
  const [filtroActivo, setFiltroActivo] = useState('todos');
  const [editandoId, setEditandoId]   = useState<number | null>(null);
  const [borrarId, setBorrarId]       = useState<number | null>(null);

  const filtrados = tecnicos.filter((t) => {
    if (filtroActivo === 'activos'   && !t.activo) return false;
    if (filtroActivo === 'inactivos' &&  t.activo) return false;
    if (filtroEsp !== 'todos' && t.especialidad !== filtroEsp) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      return [t.nombre, t.especialidad, t.telefono, t.correo]
        .some((v) => (v || '').toLowerCase().includes(q));
    }
    return true;
  });

  const sel = {
    height: '36px', padding: '0 10px', fontSize: '13px',
    border: '1.5px solid #e2e8f0', borderRadius: '8px',
    backgroundColor: '#ffffff', color: '#475569',
    cursor: 'pointer', outline: 'none',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {/* ── Filtros ── */}
      <div style={{
        backgroundColor: '#ffffff', borderRadius: '12px',
        border: '1px solid #e2e8f0', padding: '12px 16px',
        display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap',
      }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <FaSearch size={12} color="#94a3b8"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, especialidad, correo…"
            style={{
              width: '100%', height: '36px',
              paddingLeft: '34px', paddingRight: '12px',
              fontSize: '13px', border: '1.5px solid #e2e8f0',
              borderRadius: '8px', backgroundColor: '#f8fafc',
              outline: 'none', boxSizing: 'border-box',
            }}
          />
        </div>

        <select value={filtroEsp} onChange={(e) => setFiltroEsp(e.target.value)} style={sel}>
          <option value="todos">Todas las especialidades</option>
          {ESPECIALIDADES.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>

        <select value={filtroActivo} onChange={(e) => setFiltroActivo(e.target.value)} style={sel}>
          <option value="todos">Todos</option>
          <option value="activos">Solo activos</option>
          <option value="inactivos">Solo inactivos</option>
        </select>

        {(busqueda || filtroEsp !== 'todos' || filtroActivo !== 'todos') && (
          <button
            onClick={() => { setBusqueda(''); setFiltroEsp('todos'); setFiltroActivo('todos'); }}
            style={{ ...sel, color: '#64748b' }}>
            Limpiar
          </button>
        )}
      </div>

      {/* ── Contador ── */}
      <div style={{ fontSize: '13px', color: '#94a3b8', paddingLeft: '4px' }}>
        <strong style={{ color: '#0f172a' }}>{filtrados.length}</strong> de {tecnicos.length} técnicos
      </div>

      {/* ── Tabla ── */}
      {filtrados.length === 0 ? (
        <div style={{
          backgroundColor: '#ffffff', borderRadius: '12px',
          border: '1px solid #e2e8f0', padding: '64px', textAlign: 'center',
        }}>
          <FaInbox size={32} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            {tecnicos.length === 0 ? 'No hay técnicos registrados' : 'Ninguno coincide con los filtros'}
          </p>
        </div>
      ) : (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Técnico', 'Especialidad', 'Contacto', 'Equipos', 'Rep. activas', 'Finalizadas', 'Ingreso', 'Estado', ''].map((h) => (
                    <th key={h} style={{
                      padding: '10px 14px', textAlign: 'left',
                      fontSize: '11px', fontWeight: 700, color: '#64748b',
                      textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((t, i) => (
                  <FilaTecnico
                    key={t.id}
                    tecnico={t}
                    zebra={i % 2 === 1}
                    stats={statsTecnico[t.id] ?? { equipos: 0, activas: 0, finalizadas: 0 }}
                    editando={editandoId === t.id}
                    onEditar={() => setEditandoId(t.id)}
                    onGuardar={(d) => { onActualizar(t.id, d); setEditandoId(null); }}
                    onCancelar={() => setEditandoId(null)}
                    onBorrar={() => setBorrarId(t.id)}
                    onToggle={() => onToggle(t.id)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Modal borrar ── */}
      {borrarId !== null && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 50, backgroundColor: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
          onClick={() => setBorrarId(null)}
        >
          <div
            style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '28px', maxWidth: '380px', width: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.15)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <FaTrash size={16} color="#ef4444" />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: '6px' }}>Eliminar técnico</h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>Esta acción es permanente.</p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button onClick={() => setBorrarId(null)}
                style={{ padding: '8px 18px', fontSize: '13px', fontWeight: 500, color: '#64748b', backgroundColor: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                Cancelar
              </button>
              <button onClick={() => { onBorrar(borrarId); setBorrarId(null); }}
                style={{ padding: '8px 18px', fontSize: '13px', fontWeight: 600, color: '#ffffff', backgroundColor: '#ef4444', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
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
  tecnico: Tecnico;
  zebra: boolean;
  stats: { equipos: number; activas: number; finalizadas: number };
  editando: boolean;
  onEditar: () => void;
  onGuardar: (d: Partial<Tecnico>) => void;
  onCancelar: () => void;
  onBorrar: () => void;
  onToggle: () => void;
}

function FilaTecnico({ tecnico: t, zebra, stats, editando, onEditar, onGuardar, onCancelar, onBorrar, onToggle }: FilaProps) {
  const [edit, setEdit] = useState(t);
  useEffect(() => { setEdit(t); }, [t, editando]);

  const cell = { padding: '12px 14px', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' as const };
  const esp  = ESPECIALIDAD_COLOR[t.especialidad] ?? { color: '#64748b', bg: '#f1f5f9' };
  const grad = COLORES_AVATAR[t.id % COLORES_AVATAR.length];

  const miniInp = {
    height: '30px', padding: '0 8px', fontSize: '12px',
    border: '1.5px solid #e2e8f0', borderRadius: '6px',
    backgroundColor: '#ffffff', outline: 'none',
    boxSizing: 'border-box' as const, width: '100%',
  };

  if (editando) {
    return (
      <tr style={{ backgroundColor: '#fffbeb', borderBottom: '1px solid #fde68a' }}>
        <td style={{ padding: '8px 14px' }}>
          <input value={edit.nombre}
            onChange={(e) => setEdit({ ...edit, nombre: e.target.value })}
            style={miniInp} placeholder="Nombre" />
        </td>
        <td style={{ padding: '8px 14px' }}>
          <select value={edit.especialidad}
            onChange={(e) => setEdit({ ...edit, especialidad: e.target.value })}
            style={{ ...miniInp, cursor: 'pointer' }}>
            {ESPECIALIDADES.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </td>
        <td style={{ padding: '8px 14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <input type="tel" value={edit.telefono || ''}
              onChange={(e) => setEdit({ ...edit, telefono: e.target.value })}
              style={miniInp} placeholder="Teléfono" />
            <input type="email" value={edit.correo || ''}
              onChange={(e) => setEdit({ ...edit, correo: e.target.value })}
              style={miniInp} placeholder="Correo" />
          </div>
        </td>
        <td colSpan={3} style={{ padding: '8px 14px', color: '#94a3b8', fontSize: '12px' }}>
          — sin cambios —
        </td>
        <td style={{ padding: '8px 14px' }}>
          <input type="date" value={edit.fechaIngreso}
            onChange={(e) => setEdit({ ...edit, fechaIngreso: e.target.value })}
            style={miniInp} />
        </td>
        <td style={{ padding: '8px 14px' }}>
          <select value={edit.activo ? 'activo' : 'inactivo'}
            onChange={(e) => setEdit({ ...edit, activo: e.target.value === 'activo' })}
            style={{ ...miniInp, cursor: 'pointer' }}>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
        </td>
        <td style={{ padding: '8px 14px' }}>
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

  return (
    <tr
      style={{ backgroundColor: zebra ? '#fafafa' : '#ffffff', opacity: t.activo ? 1 : 0.6 }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f0f9ff')}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = zebra ? '#fafafa' : '#ffffff')}
    >
      {/* Técnico */}
      <td style={cell}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '34px', height: '34px', borderRadius: '8px', flexShrink: 0,
            background: t.activo ? grad : '#e2e8f0',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', fontWeight: 700, color: '#ffffff',
          }}>
            {t.nombre.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '13px' }}>{t.nombre}</div>
            {t.notas && (
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '1px', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {t.notas}
              </div>
            )}
          </div>
        </div>
      </td>

      {/* Especialidad */}
      <td style={cell}>
        <span style={{
          display: 'inline-block', padding: '3px 10px', borderRadius: '20px',
          fontSize: '11px', fontWeight: 600,
          backgroundColor: esp.bg, color: esp.color,
        }}>
          {t.especialidad}
        </span>
      </td>

      {/* Contacto */}
      <td style={cell}>
        {t.telefono && (
          <div style={{ fontSize: '12px', color: '#475569' }}>{t.telefono}</div>
        )}
        {t.correo && (
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>{t.correo}</div>
        )}
        {!t.telefono && !t.correo && (
          <span style={{ color: '#cbd5e1', fontSize: '12px' }}>—</span>
        )}
      </td>

      {/* Equipos */}
      <td style={cell}>
        <span style={{
          display: 'inline-block', padding: '4px 10px', borderRadius: '20px',
          fontSize: '13px', fontWeight: 800,
          backgroundColor: '#eff6ff', color: '#3b82f6',
        }}>
          {stats.equipos}
        </span>
      </td>

      {/* Reps. activas */}
      <td style={cell}>
        <span style={{
          display: 'inline-block', padding: '4px 10px', borderRadius: '20px',
          fontSize: '13px', fontWeight: 800,
          backgroundColor: stats.activas > 0 ? '#fffbeb' : '#f8fafc',
          color: stats.activas > 0 ? '#f59e0b' : '#cbd5e1',
        }}>
          {stats.activas}
        </span>
      </td>

      {/* Finalizadas */}
      <td style={cell}>
        <span style={{
          display: 'inline-block', padding: '4px 10px', borderRadius: '20px',
          fontSize: '13px', fontWeight: 800,
          backgroundColor: stats.finalizadas > 0 ? '#ecfdf5' : '#f8fafc',
          color: stats.finalizadas > 0 ? '#10b981' : '#cbd5e1',
        }}>
          {stats.finalizadas}
        </span>
      </td>

      {/* Ingreso */}
      <td style={{ ...cell, whiteSpace: 'nowrap' as const }}>
        <span style={{ fontSize: '12px', color: '#475569' }}>{fmt(t.fechaIngreso)}</span>
      </td>

      {/* Estado */}
      <td style={cell}>
        <button onClick={onToggle}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600,
            border: 'none', cursor: 'pointer',
            backgroundColor: t.activo ? '#ecfdf5' : '#f1f5f9',
            color: t.activo ? '#10b981' : '#94a3b8',
          }}>
          {t.activo ? <FaToggleOn size={14} /> : <FaToggleOff size={14} />}
          {t.activo ? 'Activo' : 'Inactivo'}
        </button>
      </td>

      {/* Acciones */}
      <td style={cell}>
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