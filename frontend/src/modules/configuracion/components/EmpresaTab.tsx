import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import type { Empresa } from '../types/configuracion.types';
import { FaSave, FaBuilding } from 'react-icons/fa';

const CIUDADES = ['Santo Domingo', 'Santiago', 'San Pedro de Macorís', 'La Romana', 'Puerto Plata', 'La Vega', 'San Francisco de Macorís'];

interface Props {
  empresa: Empresa;
  onGuardar: (datos: Empresa) => void;
}

export default function EmpresaTab({ empresa, onGuardar }: Props) {
  const { isMobile } = useBreakpoint();
  const [form, setForm]     = useState(empresa);
  const [guardado, setGuardado] = useState(false);

  const set = (k: string, v: unknown) => setForm((p) => ({ ...p, [k]: v }));

  const guardar = () => {
    onGuardar(form);
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2000);
  };

  const inp = {
    width: '100%', height: '38px', padding: '0 12px', fontSize: '13px',
    border: '1.5px solid #e2e8f0', borderRadius: '8px',
    backgroundColor: '#ffffff', color: '#0f172a', outline: 'none',
    boxSizing: 'border-box' as const,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* Avatar empresa */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{
          width: '64px', height: '64px', borderRadius: '14px',
          background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <FaBuilding size={28} color="white" />
        </div>
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>{form.nombre || 'Mi empresa'}</h3>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>Información de la empresa</p>
        </div>
      </div>

      <Seccion titulo="Información básica">
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '14px' }}>
          <Campo label="Nombre de la empresa">
            <input type="text" value={form.nombre} onChange={(e) => set('nombre', e.target.value)} style={inp} />
          </Campo>
          <Campo label="RNC">
            <input type="text" value={form.rnc || ''} onChange={(e) => set('rnc', e.target.value)} placeholder="000-00000-0" style={inp} />
          </Campo>
          <Campo label="Teléfono">
            <input type="tel" value={form.telefono || ''} onChange={(e) => set('telefono', e.target.value)} placeholder="809-000-0000" style={inp} />
          </Campo>
          <Campo label="Correo electrónico">
            <input type="email" value={form.correo || ''} onChange={(e) => set('correo', e.target.value)} placeholder="info@empresa.com" style={inp} />
          </Campo>
          <Campo label="Ciudad">
            <select value={form.ciudad || ''} onChange={(e) => set('ciudad', e.target.value)} style={{ ...inp, cursor: 'pointer' }}>
              {CIUDADES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Campo>
          <Campo label="Dirección">
            <input type="text" value={form.direccion || ''} onChange={(e) => set('direccion', e.target.value)} placeholder="Calle, número, sector…" style={inp} />
          </Campo>
        </div>
      </Seccion>

      <Seccion titulo="Configuración fiscal">
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '14px' }}>
          <Campo label="Moneda">
            <select value={form.moneda} onChange={(e) => set('moneda', e.target.value)} style={{ ...inp, cursor: 'pointer' }}>
              <option value="RD$">RD$ — Peso Dominicano</option>
              <option value="US$">US$ — Dólar Americano</option>
            </select>
          </Campo>
          <Campo label="ITBIS (%)">
            <input type="number" value={form.itbis} onChange={(e) => set('itbis', Number(e.target.value))} min="0" max="100" style={inp} />
          </Campo>
        </div>
      </Seccion>

      <button onClick={guardar} style={{
        display: 'flex', alignItems: 'center', gap: '8px', alignSelf: 'flex-start',
        padding: '10px 24px', fontSize: '14px', fontWeight: 600,
        color: '#ffffff', background: guardado ? '#10b981' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
        border: 'none', borderRadius: '10px', cursor: 'pointer', transition: 'background 0.3s',
      }}>
        <FaSave size={14} />
        {guardado ? '¡Guardado!' : 'Guardar cambios'}
      </button>
    </div>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
      <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '14px', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9' }}>
        {titulo}
      </div>
      {children}
    </div>
  );
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>{label}</label>
      {children}
    </div>
  );
}