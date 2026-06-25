import { useState } from 'react';
import type { Cliente } from '../types/cliente.types';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { TIPOS_CLIENTE, CIUDADES_RD } from '../constants/clientes.constants';
import { FaPlus, FaRedo } from 'react-icons/fa';

const hoy = () => new Date().toISOString().split('T')[0];

const INICIAL: Omit<Cliente, 'id'> = {
  nombre: '',
  tipo: 'particular',
  telefono: '',
  telefono2: '',
  correo: '',
  cedula: '',
  rnc: '',
  direccion: '',
  ciudad: 'Santo Domingo',
  notas: '',
  fechaRegistro: hoy(),
};

interface Props {
  onSubmit: (datos: Omit<Cliente, 'id'>) => void;
  onCancelar: () => void;
}

export default function ClienteForm({ onSubmit, onCancelar }: Props) {
  const { isMobile } = useBreakpoint();
  const cols = isMobile ? 1 : 4;
  const sp = (n: number) => ({ gridColumn: `span ${isMobile ? 1 : n}` });
  const [form, setForm] = useState(INICIAL);
  const [errores, setErrores] = useState<Record<string, boolean>>({});

  const set = (k: string, v: unknown) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errores[k]) setErrores((p) => ({ ...p, [k]: false }));
  };

  const validar = () => {
    const e: Record<string, boolean> = {};
    if (!form.nombre.trim())   e.nombre = true;
    if (!form.telefono.trim()) e.telefono = true;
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

      {/* Header */}
      <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>Nuevo cliente</h2>
        <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Completa los campos requeridos</p>
      </div>

      <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '16px' }}>

        {/* Nombre */}
        <Campo label="Nombre completo / Razón social" requerido error={errores.nombre} style={sp(2)}>
          <input type="text" value={form.nombre}
            onChange={(e) => set('nombre', e.target.value)}
            placeholder="Juan Pérez / Empresa S.R.L."
            style={inp(errores.nombre)} autoFocus />
        </Campo>

        {/* Tipo */}
        <Campo label="Tipo de cliente" style={sp(2)}>
          <div style={{ display: 'flex', gap: '8px' }}>
            {TIPOS_CLIENTE.map((t) => {
              const activo = form.tipo === t.id;
              return (
                <button key={t.id} type="button" onClick={() => set('tipo', t.id)}
                  style={{
                    flex: 1, height: '38px', borderRadius: '8px', fontSize: '13px', fontWeight: 500,
                    border: `1.5px solid ${activo ? t.color : '#e2e8f0'}`,
                    backgroundColor: activo ? t.bg : '#ffffff',
                    color: activo ? t.color : '#64748b', cursor: 'pointer',
                  }}>
                  {t.label}
                </button>
              );
            })}
          </div>
        </Campo>

        {/* Teléfono principal */}
        <Campo label="Teléfono principal" requerido error={errores.telefono}>
          <input type="tel" value={form.telefono}
            onChange={(e) => set('telefono', e.target.value)}
            placeholder="809-000-0000" style={inp(errores.telefono)} />
        </Campo>

        {/* Teléfono 2 */}
        <Campo label="Teléfono secundario">
          <input type="tel" value={form.telefono2 || ''}
            onChange={(e) => set('telefono2', e.target.value)}
            placeholder="829-000-0000" style={inp()} />
        </Campo>

        {/* Correo */}
        <Campo label="Correo electrónico" style={sp(2)}>
          <input type="email" value={form.correo || ''}
            onChange={(e) => set('correo', e.target.value)}
            placeholder="cliente@email.com" style={inp()} />
        </Campo>

        {/* Cédula */}
        <Campo label={form.tipo === 'particular' ? 'Cédula' : 'Cédula del representante'}>
          <input type="text" value={form.cedula || ''}
            onChange={(e) => set('cedula', e.target.value)}
            placeholder="000-0000000-0" style={inp()} />
        </Campo>

        {/* RNC */}
        <Campo label="RNC (empresas)">
          <input type="text" value={form.rnc || ''}
            onChange={(e) => set('rnc', e.target.value)}
            placeholder="000-00000-0" style={inp()}
            disabled={form.tipo === 'particular'} />
        </Campo>

        {/* Ciudad */}
        <Campo label="Ciudad">
          <select value={form.ciudad || ''}
            onChange={(e) => set('ciudad', e.target.value)}
            style={{ ...inp(), cursor: 'pointer' }}>
            <option value="">Seleccionar…</option>
            {CIUDADES_RD.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Campo>

        {/* Dirección */}
        <Campo label="Dirección" style={sp(3)}>
          <input type="text" value={form.direccion || ''}
            onChange={(e) => set('direccion', e.target.value)}
            placeholder="Calle, número, sector…" style={inp()} />
        </Campo>

        {/* Fecha registro */}
        <Campo label="Fecha de registro" requerido>
          <input type="date" value={form.fechaRegistro}
            onChange={(e) => set('fechaRegistro', e.target.value)} style={inp()} />
        </Campo>

        {/* Notas */}
        <Campo label="Notas" style={sp(4)}>
          <textarea rows={2} value={form.notas || ''}
            onChange={(e) => set('notas', e.target.value)}
            placeholder="Información adicional del cliente…"
            style={{ ...inp(), height: 'auto', padding: '10px 12px', resize: 'none', lineHeight: '1.5' }} />
        </Campo>
      </div>

      {/* Footer */}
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
            <FaPlus size={12} /> Registrar cliente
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