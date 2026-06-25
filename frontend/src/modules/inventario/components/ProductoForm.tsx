import { useState, useEffect } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import type { Producto } from '../types/inventario.types';
import { CATEGORIAS_PRODUCTO } from '../constants/inventario.constants';
import { FaPlus, FaRedo, FaSyncAlt } from 'react-icons/fa';

const hoy = () => new Date().toISOString().split('T')[0];

// ─── Generador de SKU automático ──────────────────────
const generarSKU = (categoria: string, nombre: string, marca: string): string => {
  const prefijoCat: Record<string, string> = {
    repuesto:    'REP',
    accesorio:   'ACC',
    herramienta: 'HER',
    consumible:  'CON',
    otro:        'OTR',
  };

  const cat  = prefijoCat[categoria] ?? 'PRD';
  const nom  = nombre.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'PROD';
  const mar  = marca.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'GEN';
  const rand = Math.floor(Math.random() * 900 + 100); // 3 dígitos

  return `${cat}-${mar}-${nom}-${rand}`;
};

const INICIAL: Omit<Producto, 'id'> = {
  codigo: '',
  nombre: '',
  categoria: 'repuesto',
  descripcion: '',
  marca: '',
  modelo: '',
  stock: 0,
  stockMinimo: 5,
  precioCompra: 0,
  precioVenta: 0,
  ubicacion: '',
  activo: true,
  fechaRegistro: hoy(),
};

interface Props {
  onSubmit: (datos: Omit<Producto, 'id'>) => void;
  onCancelar: () => void;
}

export default function ProductoForm({ onSubmit, onCancelar }: Props) {
  const { isMobile } = useBreakpoint();
  const cols = isMobile ? 1 : 4;
  const sp = (n: number): React.CSSProperties => ({ gridColumn: `span ${isMobile ? 1 : n}` });
  const [form, setForm]       = useState(INICIAL);
  const [errores, setErrores] = useState<Record<string, boolean>>({});
  const [skuManual, setSkuManual] = useState(false);

  // Generar SKU automático cuando cambian nombre, marca o categoría
  useEffect(() => {
    if (skuManual) return;
    if (form.nombre.trim().length >= 2) {
      const sku = generarSKU(form.categoria, form.nombre, form.marca ?? '');
      setForm((p) => ({ ...p, codigo: sku }));
    }
  }, [form.nombre, form.marca, form.categoria, skuManual]);

  const set = (k: string, v: unknown) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errores[k]) setErrores((p) => ({ ...p, [k]: false }));
  };

  const validar = () => {
    const e: Record<string, boolean> = {};
    if (!form.nombre.trim())    e.nombre = true;
    if (!form.codigo.trim())    e.codigo = true;
    if (form.precioVenta <= 0)  e.precioVenta = true;
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const enviar = () => {
    if (!validar()) return;
    onSubmit(form);
  };

  const regenerarSKU = () => {
    const sku = generarSKU(form.categoria, form.nombre, form.marca ?? '');
    setForm((p) => ({ ...p, codigo: sku }));
    setSkuManual(false);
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
        <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>Nuevo producto</h2>
        <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
          El SKU se genera automáticamente · puedes editarlo manualmente
        </p>
      </div>

      <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '16px' }}>

        {/* Nombre — va primero para alimentar el SKU */}
        <Campo label="Nombre del producto" requerido error={errores.nombre} style={sp(2)}>
          <input type="text" value={form.nombre}
            onChange={(e) => set('nombre', e.target.value)}
            placeholder="Batería Dell 65Wh"
            style={inp(errores.nombre)} autoFocus />
        </Campo>

        {/* Categoría */}
        <Campo label="Categoría">
          <select value={form.categoria}
            onChange={(e) => set('categoria', e.target.value)}
            style={{ ...inp(), cursor: 'pointer' }}>
            {CATEGORIAS_PRODUCTO.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </Campo>

        {/* Marca */}
        <Campo label="Marca">
          <input type="text" value={form.marca || ''}
            onChange={(e) => set('marca', e.target.value)}
            placeholder="Dell, HP, Lenovo…" style={inp()} />
        </Campo>

        {/* SKU — generado automáticamente */}
        <Campo label="Código / SKU" requerido error={errores.codigo} style={sp(2)}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                type="text"
                value={form.codigo}
                onChange={(e) => {
                  set('codigo', e.target.value.toUpperCase());
                  setSkuManual(true);
                }}
                placeholder="Se genera automáticamente…"
                style={{
                  ...inp(errores.codigo),
                  fontFamily: 'monospace',
                  letterSpacing: '0.5px',
                  backgroundColor: skuManual ? '#ffffff' : '#f8fafc',
                  color: skuManual ? '#0f172a' : '#475569',
                }}
              />
              {!skuManual && (
                <span style={{
                  position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                  fontSize: '10px', fontWeight: 600, color: '#10b981',
                  backgroundColor: '#ecfdf5', padding: '2px 6px', borderRadius: '4px',
                }}>
                  AUTO
                </span>
              )}
            </div>
            {/* Botón regenerar */}
            <button
              type="button"
              onClick={regenerarSKU}
              title="Regenerar SKU"
              style={{
                width: '38px', height: '38px', borderRadius: '8px', flexShrink: 0,
                border: '1.5px solid #e2e8f0', backgroundColor: '#f8fafc',
                color: '#64748b', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#eff6ff';
                e.currentTarget.style.borderColor = '#3b82f6';
                e.currentTarget.style.color = '#3b82f6';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.color = '#64748b';
              }}
            >
              <FaSyncAlt size={13} />
            </button>
          </div>
          {skuManual && (
            <p style={{ fontSize: '11px', color: '#f59e0b', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              ✏️ Editado manualmente ·{' '}
              <button onClick={regenerarSKU} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontSize: '11px', fontWeight: 600, padding: 0 }}>
                volver al automático
              </button>
            </p>
          )}
        </Campo>

        {/* Modelo compatible */}
        <Campo label="Modelo compatible" style={sp(2)}>
          <input type="text" value={form.modelo || ''}
            onChange={(e) => set('modelo', e.target.value)}
            placeholder="Latitude 5590, Inspiron 15…" style={inp()} />
        </Campo>

        {/* Ubicación */}
        <Campo label="Ubicación en almacén">
          <input type="text" value={form.ubicacion || ''}
            onChange={(e) => set('ubicacion', e.target.value)}
            placeholder="Estante A-3" style={inp()} />
        </Campo>

        {/* Stock inicial */}
        <Campo label="Stock inicial">
          <input type="number" value={form.stock}
            onChange={(e) => set('stock', Number(e.target.value))}
            min="0" style={inp()} />
        </Campo>

        {/* Stock mínimo */}
        <Campo label="Stock mínimo (alerta)">
          <input type="number" value={form.stockMinimo}
            onChange={(e) => set('stockMinimo', Number(e.target.value))}
            min="0" style={inp()} />
        </Campo>

        {/* Precio compra */}
        <Campo label="Precio de compra (RD$)">
          <input type="number" value={form.precioCompra}
            onChange={(e) => set('precioCompra', Number(e.target.value))}
            min="0" placeholder="0.00" style={inp()} />
        </Campo>

        {/* Precio venta */}
        <Campo label="Precio de venta (RD$)" requerido error={errores.precioVenta}>
          <input type="number" value={form.precioVenta}
            onChange={(e) => set('precioVenta', Number(e.target.value))}
            min="0" placeholder="0.00" style={inp(errores.precioVenta)} />
        </Campo>

        {/* Vista previa margen */}
        {form.precioCompra > 0 && form.precioVenta > 0 && (
          <div style={sp(4)}>
            <div style={{
              padding: '12px 16px', borderRadius: '8px',
              backgroundColor: '#f8fafc', border: '1px solid #e2e8f0',
              display: 'flex', gap: '24px', alignItems: 'center',
            }}>
              {[
                { label: 'Ganancia por unidad', value: `RD$${(form.precioVenta - form.precioCompra).toLocaleString()}`, color: '#10b981' },
                { label: 'Margen de ganancia', value: `${(((form.precioVenta - form.precioCompra) / form.precioCompra) * 100).toFixed(1)}%`, color: '#6366f1' },
                { label: 'Valor total en stock', value: `RD$${(form.precioVenta * form.stock).toLocaleString()}`, color: '#0f172a' },
              ].map((s) => (
                <div key={s.label}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{s.label}</div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: s.color, letterSpacing: '-0.5px', marginTop: '2px' }}>{s.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Descripción */}
        <Campo label="Descripción" style={sp(4)}>
          <textarea rows={2} value={form.descripcion || ''}
            onChange={(e) => set('descripcion', e.target.value)}
            placeholder="Descripción del producto, especificaciones técnicas…"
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
          <button type="button" onClick={() => { setForm(INICIAL); setSkuManual(false); }}
            style={{ ...btnSec, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FaRedo size={11} /> Limpiar
          </button>
          <button type="button" onClick={enviar} style={btnPri}>
            <FaPlus size={12} /> Agregar producto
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