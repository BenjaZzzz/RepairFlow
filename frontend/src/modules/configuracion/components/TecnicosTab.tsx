import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import type { Tecnico } from '../types/configuracion.types';
import { ESPECIALIDADES } from '../constants/configuracion.constants';
import { FaPlus, FaEdit, FaTrash, FaCheck, FaTimes, FaTools, FaToggleOn, FaToggleOff } from 'react-icons/fa';

interface Props {
  tecnicos: Tecnico[];
  onCrear: (datos: Omit<Tecnico, 'id'>) => void;
  onActualizar: (id: number, datos: Partial<Tecnico>) => void;
  onToggle: (id: number) => void;
  onBorrar: (id: number) => void;
}

const hoy = () => new Date().toISOString().split('T')[0];

const INICIAL: Omit<Tecnico, 'id'> = {
  nombre: '', telefono: '', correo: '',
  especialidad: 'Reparación general',
  activo: true, fechaIngreso: hoy(),
};

export default function TecnicosTab({ tecnicos, onCrear, onActualizar, onToggle, onBorrar }: Props) {
  const { isMobile } = useBreakpoint();
  const [form, setForm]         = useState(INICIAL);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId]   = useState<number | null>(null);
  const [borrarId, setBorrarId]       = useState<number | null>(null);
  const [errores, setErrores]         = useState<Record<string, boolean>>({});

  const set = (k: string, v: unknown) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errores[k]) setErrores((p) => ({ ...p, [k]: false }));
  };

  const validar = () => {
    const e: Record<string, boolean> = {};
    if (!form.nombre.trim()) e.nombre = true;
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const enviar = () => {
    if (!validar()) return;
    onCrear(form);
    setForm(INICIAL);
    setMostrarForm(false);
  };

  const inp = (error = false) => ({
    width: '100%', height: '36px', padding: '0 10px', fontSize: '13px',
    border: `1.5px solid ${error ? '#fca5a5' : '#e2e8f0'}`,
    borderRadius: '8px', backgroundColor: error ? '#fff5f5' : '#ffffff',
    color: '#0f172a', outline: 'none', boxSizing: 'border-box' as const,
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>Técnicos</h3>
          <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
            {tecnicos.filter((t) => t.activo).length} activos · {tecnicos.length} en total
          </p>
        </div>
        <button onClick={() => setMostrarForm(!mostrarForm)} style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          padding: '8px 16px', fontSize: '13px', fontWeight: 600,
          color: '#ffffff', background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
          border: 'none', borderRadius: '8px', cursor: 'pointer',
        }}>
          <FaPlus size={12} /> Nuevo técnico
        </button>
      </div>

      {/* Formulario */}
      {mostrarForm && (
        <div style={{ backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
          <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', marginBottom: '14px' }}>Nuevo técnico</h4>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${isMobile ? 1 : 3}, 1fr)`, gap: '12px', marginBottom: '14px' }}>
            <Campo label="Nombre" requerido error={errores.nombre}>
              <input type="text" value={form.nombre} onChange={(e) => set('nombre', e.target.value)}
                placeholder="Nombre completo" style={inp(errores.nombre)} autoFocus />
            </Campo>
            <Campo label="Teléfono">
              <input type="tel" value={form.telefono || ''} onChange={(e) => set('telefono', e.target.value)}
                placeholder="809-000-0000" style={inp()} />
            </Campo>
            <Campo label="Correo">
              <input type="email" value={form.correo || ''} onChange={(e) => set('correo', e.target.value)}
                placeholder="tecnico@email.com" style={inp()} />
            </Campo>
            <Campo label="Especialidad" style={{ gridColumn: isMobile ? 'span 1' : 'span 2' }}>
              <select value={form.especialidad || ''} onChange={(e) => set('especialidad', e.target.value)}
                style={{ ...inp(), cursor: 'pointer' }}>
                {ESPECIALIDADES.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
            </Campo>
            <Campo label="Fecha de ingreso">
              <input type="date" value={form.fechaIngreso} onChange={(e) => set('fechaIngreso', e.target.value)} style={inp()} />
            </Campo>
          </div>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button onClick={() => { setMostrarForm(false); setForm(INICIAL); }} style={{ padding: '8px 16px', fontSize: '13px', color: '#64748b', backgroundColor: 'transparent', border: '1.5px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}>
              Cancelar
            </button>
            <button onClick={enviar} style={{ padding: '8px 20px', fontSize: '13px', fontWeight: 600, color: '#ffffff', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FaPlus size={12} /> Agregar
            </button>
          </div>
        </div>
      )}

      {/* Lista técnicos */}
      {tecnicos.length === 0 ? (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '48px', textAlign: 'center' }}>
          <FaTools size={28} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>No hay técnicos registrados</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {tecnicos.map((t) => (
            <FilaTecnico
              key={t.id}
              tecnico={t}
              editando={editandoId === t.id}
              onEditar={() => setEditandoId(t.id)}
              onGuardar={(datos) => { onActualizar(t.id, datos); setEditandoId(null); }}
              onCancelar={() => setEditandoId(null)}
              onToggle={() => onToggle(t.id)}
              onBorrar={() => setBorrarId(t.id)}
            />
          ))}
        </div>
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
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: '6px' }}>Eliminar técnico</h3>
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

function FilaTecnico({ tecnico: t, editando, onEditar, onGuardar, onCancelar, onToggle, onBorrar }: {
  tecnico: Tecnico; editando: boolean;
  onEditar: () => void; onGuardar: (d: Partial<Tecnico>) => void;
  onCancelar: () => void; onToggle: () => void; onBorrar: () => void;
}) {
  const { isMobile } = useBreakpoint();
  const [edit, setEdit] = useState(t);

  const miniInp = { height: '30px', padding: '0 8px', fontSize: '12px', border: '1.5px solid #e2e8f0', borderRadius: '6px', backgroundColor: '#ffffff', outline: 'none', boxSizing: 'border-box' as const };

  if (editando) {
    return (
      <div style={{ backgroundColor: '#fffbeb', borderRadius: '10px', border: '1px solid #fde68a', padding: '14px', display: 'grid', gridTemplateColumns: `repeat(${isMobile ? 2 : 4}, 1fr)`, gap: '8px', alignItems: 'end' }}>
        <div>
          <label style={{ fontSize: '11px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>Nombre</label>
          <input value={edit.nombre} onChange={(e) => setEdit({ ...edit, nombre: e.target.value })} style={{ ...miniInp, width: '100%' }} />
        </div>
        <div>
          <label style={{ fontSize: '11px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>Teléfono</label>
          <input value={edit.telefono || ''} onChange={(e) => setEdit({ ...edit, telefono: e.target.value })} style={{ ...miniInp, width: '100%' }} />
        </div>
        <div>
          <label style={{ fontSize: '11px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>Especialidad</label>
          <select value={edit.especialidad || ''} onChange={(e) => setEdit({ ...edit, especialidad: e.target.value })} style={{ ...miniInp, width: '100%', cursor: 'pointer' }}>
            {ESPECIALIDADES.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <button onClick={() => onGuardar(edit)} style={{ width: '30px', height: '30px', borderRadius: '6px', border: 'none', backgroundColor: '#dcfce7', color: '#16a34a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaCheck size={12} />
          </button>
          <button onClick={onCancelar} style={{ width: '30px', height: '30px', borderRadius: '6px', border: 'none', backgroundColor: '#f1f5f9', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaTimes size={12} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '14px', opacity: t.activo ? 1 : 0.6 }}>
      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: t.activo ? 'linear-gradient(135deg, #3b82f6, #6366f1)' : '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 700, color: '#ffffff', flexShrink: 0 }}>
        {t.nombre.charAt(0).toUpperCase()}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>{t.nombre}</span>
          {!t.activo && <span style={{ fontSize: '10px', fontWeight: 700, color: '#94a3b8', backgroundColor: '#f1f5f9', padding: '2px 8px', borderRadius: '20px' }}>INACTIVO</span>}
        </div>
        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
          {t.especialidad}{t.telefono ? ` · ${t.telefono}` : ''}{t.correo ? ` · ${t.correo}` : ''}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '4px', alignItems: 'center', flexShrink: 0 }}>
        <button onClick={onToggle} title={t.activo ? 'Desactivar' : 'Activar'}
          style={{ width: '30px', height: '30px', borderRadius: '6px', border: 'none', backgroundColor: t.activo ? '#ecfdf5' : '#f1f5f9', color: t.activo ? '#10b981' : '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {t.activo ? <FaToggleOn size={16} /> : <FaToggleOff size={16} />}
        </button>
        <button onClick={onEditar} style={{ width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FaEdit size={12} />
        </button>
        <button onClick={onBorrar} style={{ width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #fee2e2', backgroundColor: '#fff5f5', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FaTrash size={11} />
        </button>
      </div>
    </div>
  );
}

function Campo({ label, requerido, error, children, style }: { label: string; requerido?: boolean; error?: boolean; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={style}>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
        {label} {requerido && <span style={{ color: '#ef4444' }}>*</span>}
      </label>
      {children}
      {error && <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '4px' }}>Requerido</p>}
    </div>
  );
}