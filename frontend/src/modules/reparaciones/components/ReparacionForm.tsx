import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import type { Reparacion } from '../types/reparacion.types';
import type { Cliente } from '../../clientes/types/cliente.types';
import { ESTADOS_REPARACION, PRIORIDADES } from '../constants/reparaciones.constants';
import { useClientes } from '../../clientes/hooks/useClientes';
import SelectorCliente from '../../clientes/components/SelectorCliente';
import { FaPlus, FaRedo } from 'react-icons/fa';

const hoy = () => new Date().toISOString().split('T')[0];

const INICIAL: Omit<Reparacion, 'id'> = {
  equipoId: 0,
  equipoDescripcion: '',
  clienteNombre: '',
  clienteTelefono: '',
  tecnico: 'Félix',
  falla: '',
  diagnostico: '',
  solucion: '',
  repuestosUsados: '',
  costo: undefined,
  estado: 'pendiente',
  prioridad: 'media',
  fechaIngreso: hoy(),
  fechaEntregaEstimada: '',
  fechaEntregaReal: '',
  observaciones: '',
};

interface Props {
  onSubmit: (datos: Omit<Reparacion, 'id'>) => void;
  onCancelar: () => void;
}

export default function ReparacionForm({ onSubmit, onCancelar }: Props) {
  const { isMobile } = useBreakpoint();
  const cols = isMobile ? 1 : 4;
  const sp = (n: number): React.CSSProperties => ({ gridColumn: `span ${isMobile ? 1 : n}` });
  const [form, setForm] = useState(INICIAL);
  const [errores, setErrores] = useState<Record<string, boolean>>({});
  const [clienteSeleccionado, setClienteSeleccionado] = useState<Cliente | null>(null);
  const { clientes } = useClientes();

  const set = (k: string, v: unknown) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errores[k]) setErrores((p) => ({ ...p, [k]: false }));
  };

  const handleSeleccionarCliente = (cliente: Cliente | null) => {
    setClienteSeleccionado(cliente);
    if (cliente) {
      set('clienteNombre', cliente.nombre);
      set('clienteTelefono', cliente.telefono || '');
    } else {
      set('clienteNombre', '');
      set('clienteTelefono', '');
    }
  };

  const validar = () => {
    const e: Record<string, boolean> = {};
    if (!form.equipoDescripcion.trim()) e.equipoDescripcion = true;
    if (!form.clienteNombre.trim())     e.clienteNombre = true;
    if (!form.tecnico.trim())           e.tecnico = true;
    if (!form.falla.trim())             e.falla = true;
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const enviar = () => {
    if (!validar()) return;
    onSubmit(form);
    setClienteSeleccionado(null);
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
        <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>Nueva reparación</h2>
        <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Completa los campos requeridos</p>
      </div>

      <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '16px' }}>

        {/* ── SECCIÓN CLIENTE ── */}
        <div style={sp(4)}>
          <div style={{ padding: '16px', borderRadius: '10px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <p style={{ fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>
              Cliente
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px' }}>
              <div style={{ gridColumn: isMobile ? 'span 1' : 'span 2' }}>
                <SelectorCliente
                  clientes={clientes}
                  seleccionado={clienteSeleccionado}
                  onSeleccionar={handleSeleccionarCliente}
                  error={errores.clienteNombre}
                />
              </div>
              {!clienteSeleccionado && (
                <>
                  <Campo label="Nombre del cliente" requerido error={errores.clienteNombre}>
                    <input type="text" value={form.clienteNombre}
                      onChange={(e) => set('clienteNombre', e.target.value)}
                      placeholder="O escribe el nombre directamente"
                      style={inp(errores.clienteNombre)} />
                  </Campo>
                  <Campo label="Teléfono">
                    <input type="tel" value={form.clienteTelefono || ''}
                      onChange={(e) => set('clienteTelefono', e.target.value)}
                      placeholder="809-000-0000" style={inp()} />
                  </Campo>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Equipo */}
        <Campo label="Equipo (marca/modelo)" requerido error={errores.equipoDescripcion} style={sp(2)}>
          <input type="text" value={form.equipoDescripcion}
            onChange={(e) => set('equipoDescripcion', e.target.value)}
            placeholder="Dell Latitude 5590" style={inp(errores.equipoDescripcion)} autoFocus />
        </Campo>

        <Campo label="ID Equipo (opcional)">
          <input type="number" value={form.equipoId || ''}
            onChange={(e) => set('equipoId', Number(e.target.value))}
            placeholder="123" style={inp()} />
        </Campo>

        <Campo label="Fecha de ingreso" requerido>
          <input type="date" value={form.fechaIngreso}
            onChange={(e) => set('fechaIngreso', e.target.value)} style={inp()} />
        </Campo>

        <Campo label="Técnico asignado" requerido error={errores.tecnico} style={sp(2)}>
          <input type="text" value={form.tecnico}
            onChange={(e) => set('tecnico', e.target.value)} style={inp(errores.tecnico)} />
        </Campo>

        <Campo label="Falla reportada" requerido error={errores.falla} style={sp(4)}>
          <input type="text" value={form.falla}
            onChange={(e) => set('falla', e.target.value)}
            placeholder="Describe la falla que reporta el cliente…" style={inp(errores.falla)} />
        </Campo>

        <Campo label="Diagnóstico técnico" style={sp(4)}>
          <textarea rows={2} value={form.diagnostico || ''}
            onChange={(e) => set('diagnostico', e.target.value)}
            placeholder="Diagnóstico del técnico…"
            style={{ ...inp(), height: 'auto', padding: '10px 12px', resize: 'none', lineHeight: '1.5' }} />
        </Campo>

        <Campo label="Prioridad" style={sp(2)}>
          <div style={{ display: 'flex', gap: '6px' }}>
            {PRIORIDADES.map((p) => {
              const activo = form.prioridad === p.id;
              return (
                <button key={p.id} type="button" onClick={() => set('prioridad', p.id)}
                  style={{
                    flex: 1, padding: '6px', borderRadius: '8px', fontSize: '12px', fontWeight: 600,
                    border: `1.5px solid ${activo ? p.color : '#e2e8f0'}`,
                    backgroundColor: activo ? p.color : '#ffffff',
                    color: activo ? '#ffffff' : '#64748b', cursor: 'pointer',
                  }}>
                  {p.label}
                </button>
              );
            })}
          </div>
        </Campo>

        <Campo label="Estado inicial">
          <select value={form.estado} onChange={(e) => set('estado', e.target.value)}
            style={{ ...inp(), cursor: 'pointer' }}>
            {ESTADOS_REPARACION.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
          </select>
        </Campo>

        <Campo label="Costo estimado (RD$)">
          <input type="number" value={form.costo ?? ''}
            onChange={(e) => set('costo', e.target.value ? Number(e.target.value) : undefined)}
            placeholder="0.00" style={inp()} />
        </Campo>

        <Campo label="Repuestos a usar" style={sp(2)}>
          <input type="text" value={form.repuestosUsados || ''}
            onChange={(e) => set('repuestosUsados', e.target.value)}
            placeholder="Batería, pantalla, etc." style={inp()} />
        </Campo>

        <Campo label="Entrega estimada">
          <input type="date" value={form.fechaEntregaEstimada || ''}
            onChange={(e) => set('fechaEntregaEstimada', e.target.value)} style={inp()} />
        </Campo>

        <Campo label="Observaciones" style={sp(4)}>
          <textarea rows={2} value={form.observaciones || ''}
            onChange={(e) => set('observaciones', e.target.value)}
            placeholder="Notas adicionales…"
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
          <button type="button"
            onClick={() => { setForm(INICIAL); setClienteSeleccionado(null); }}
            style={{ ...btnSec, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FaRedo size={11} /> Limpiar
          </button>
          <button type="button" onClick={enviar} style={btnPri}>
            <FaPlus size={12} /> Crear reparación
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