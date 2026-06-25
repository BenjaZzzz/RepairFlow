import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import type { Tecnico } from '../types/tecnico.types';
import { FaPlus, FaRedo } from 'react-icons/fa';

const ESPECIALIDADES = [
  'Reparación general', 'Pantallas y displays', 'Placas madre',
  'Baterías y cargadores', 'Software y SO',
  'Redes y conectividad', 'Hardware avanzado',
];

const hoy = () => new Date().toISOString().split('T')[0];

const INICIAL: Omit<Tecnico, 'id'> = {
  nombre: '', telefono: '', correo: '',
  especialidad: 'Reparación general',
  activo: true, fechaIngreso: hoy(), notas: '',
};

interface Props {
  onSubmit: (datos: Omit<Tecnico, 'id'>) => void;
  onCancelar: () => void;
}

export default function TecnicoForm({ onSubmit, onCancelar }: Props) {
  const { isMobile } = useBreakpoint();
  const cols = isMobile ? 1 : 3;
  const sp = (n: number): React.CSSProperties => ({ gridColumn: `span ${isMobile ? 1 : n}` });
  const [form, setForm]     = useState(INICIAL);
  const [errores, setErrores] = useState<Record<string, boolean>>({});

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
    onSubmit(form);
  };

  const inp = (error = false) => ({
    width: '100%', height: '38px', padding: '0 12px', fontSize: '13px',
    border: `1.5px solid ${error ? '#fca5a5' : '#e2e8f0'}`,
    borderRadius: '8px', backgroundColor: error ? '#fff5f5' : '#ffffff',
    color: '#0f172a', outline: 'none', boxSizing: 'border-box' as const,
  });

  return (
    <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>

      <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>Nuevo técnico</h2>
        <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Completa los campos requeridos</p>
      </div>

      <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '16px' }}>

        <Campo label="Nombre completo" requerido error={errores.nombre} style={sp(2)}>
          <input type="text" value={form.nombre}
            onChange={(e) => set('nombre', e.target.value)}
            placeholder="Nombre del técnico"
            style={inp(errores.nombre)} autoFocus />
        </Campo>

        <Campo label="Fecha de ingreso">
          <input type="date" value={form.fechaIngreso}
            onChange={(e) => set('fechaIngreso', e.target.value)} style={inp()} />
        </Campo>

        <Campo label="Teléfono">
          <input type="tel" value={form.telefono || ''}
            onChange={(e) => set('telefono', e.target.value)}
            placeholder="809-000-0000" style={inp()} />
        </Campo>

        <Campo label="Correo electrónico">
          <input type="email" value={form.correo || ''}
            onChange={(e) => set('correo', e.target.value)}
            placeholder="tecnico@email.com" style={inp()} />
        </Campo>

        <Campo label="Especialidad">
          <select value={form.especialidad}
            onChange={(e) => set('especialidad', e.target.value)}
            style={{ ...inp(), cursor: 'pointer' }}>
            {ESPECIALIDADES.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </Campo>

        <Campo label="Estado inicial" style={{ gridColumn: 'span 1' }}>
          <div style={{ display: 'flex', gap: '8px', height: '38px' }}>
            {[{ v: true, l: 'Activo' }, { v: false, l: 'Inactivo' }].map(({ v, l }) => {
              const activo = form.activo === v;
              return (
                <button key={l} type="button" onClick={() => set('activo', v)}
                  style={{
                    flex: 1, borderRadius: '8px', fontSize: '13px', fontWeight: 500,
                    border: `1.5px solid ${activo ? (v ? '#10b981' : '#ef4444') : '#e2e8f0'}`,
                    backgroundColor: activo ? (v ? '#ecfdf5' : '#fef2f2') : '#ffffff',
                    color: activo ? (v ? '#10b981' : '#ef4444') : '#64748b',
                    cursor: 'pointer',
                  }}>
                  {l}
                </button>
              );
            })}
          </div>
        </Campo>

        <Campo label="Notas" style={sp(3)}>
          <textarea rows={2} value={form.notas || ''}
            onChange={(e) => set('notas', e.target.value)}
            placeholder="Observaciones, habilidades adicionales…"
            style={{ ...inp(), height: 'auto', padding: '10px 12px', resize: 'none', lineHeight: '1.5' }} />
        </Campo>
      </div>

      <div style={{
        padding: '16px 24px', borderTop: '1px solid #f1f5f9', backgroundColor: '#f8fafc',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <p style={{ fontSize: '12px', color: '#ef4444', fontWeight: 500 }}>
          {Object.keys(errores).length > 0 && '⚠ Completa los campos requeridos'}
        </p>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" onClick={onCancelar} style={btnSec}>Cancelar</button>
          <button type="button" onClick={() => setForm(INICIAL)}
            style={{ ...btnSec, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FaRedo size={11} /> Limpiar
          </button>
          <button type="button" onClick={enviar} style={btnPri}>
            <FaPlus size={12} /> Agregar técnico
          </button>
        </div>
      </div>
    </div>
  );
}

function Campo({ label, requerido, error, children, style }: {
  label: string; requerido?: boolean; error?: boolean;
  children: React.ReactNode; style?: React.CSSProperties;
}) {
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

const btnSec: React.CSSProperties = {
  padding: '8px 16px', fontSize: '13px', fontWeight: 500,
  color: '#64748b', backgroundColor: 'transparent',
  border: '1.5px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer',
};

const btnPri: React.CSSProperties = {
  padding: '8px 20px', fontSize: '13px', fontWeight: 600,
  color: '#ffffff', background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
  border: 'none', borderRadius: '8px', cursor: 'pointer',
  display: 'flex', alignItems: 'center', gap: '6px',
};