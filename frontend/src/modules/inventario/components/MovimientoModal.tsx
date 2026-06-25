import { useState } from 'react';
import type { Producto, TipoMovimiento } from '../types/inventario.types';
import { FaTimes, FaArrowUp, FaArrowDown, FaSlidersH } from 'react-icons/fa';

interface Props {
  producto: Producto;
  onConfirmar: (tipo: TipoMovimiento, cantidad: number, motivo?: string) => void;
  onCerrar: () => void;
}

export default function MovimientoModal({ producto, onConfirmar, onCerrar }: Props) {
  const [tipo, setTipo]       = useState<TipoMovimiento>('entrada');
  const [cantidad, setCantidad] = useState('');
  const [motivo, setMotivo]   = useState('');
  const [error, setError]     = useState('');

  const TIPOS = [
    { id: 'entrada', label: 'Entrada',  icon: FaArrowUp,    color: '#10b981', bg: '#ecfdf5' },
    { id: 'salida',  label: 'Salida',   icon: FaArrowDown,  color: '#ef4444', bg: '#fef2f2' },
    { id: 'ajuste',  label: 'Ajuste',   icon: FaSlidersH,   color: '#f59e0b', bg: '#fffbeb' },
  ] as const;

  const tipoActual = TIPOS.find((t) => t.id === tipo)!;

  const stockResultante = () => {
    const cant = Number(cantidad);
    if (isNaN(cant) || cant < 0) return producto.stock;
    if (tipo === 'entrada') return producto.stock + cant;
    if (tipo === 'salida')  return Math.max(0, producto.stock - cant);
    if (tipo === 'ajuste')  return cant;
    return producto.stock;
  };

  const confirmar = () => {
    const cant = Number(cantidad);
    if (!cantidad || isNaN(cant) || cant < 0) {
      setError('Ingresa una cantidad válida');
      return;
    }
    if (tipo === 'salida' && cant > producto.stock) {
      setError(`Stock insuficiente (disponible: ${producto.stock})`);
      return;
    }
    onConfirmar(tipo, cant, motivo || undefined);
    onCerrar();
  };

  const nuevo = stockResultante();
  const diff  = nuevo - producto.stock;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      backgroundColor: 'rgba(15,23,42,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
    }} onClick={onCerrar}>
      <div style={{
        backgroundColor: '#ffffff', borderRadius: '16px', padding: '28px',
        maxWidth: '440px', width: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.15)',
      }} onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Movimiento de stock</h3>
            <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{producto.nombre}</p>
          </div>
          <button onClick={onCerrar} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
            <FaTimes size={13} />
          </button>
        </div>

        {/* Stock actual */}
        <div style={{ padding: '14px', backgroundColor: '#f8fafc', borderRadius: '10px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Stock actual</div>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#0f172a', letterSpacing: '-1px' }}>{producto.stock}</div>
          </div>
          {cantidad && !isNaN(Number(cantidad)) && (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Resultante</div>
              <div style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-1px', color: nuevo < producto.stockMinimo ? '#ef4444' : '#10b981' }}>
                {nuevo}
              </div>
              {diff !== 0 && (
                <div style={{ fontSize: '12px', fontWeight: 600, color: diff > 0 ? '#10b981' : '#ef4444' }}>
                  {diff > 0 ? `+${diff}` : diff}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tipo */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Tipo de movimiento</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {TIPOS.map((t) => {
              const activo = tipo === t.id;
              const Icon = t.icon;
              return (
                <button key={t.id} onClick={() => { setTipo(t.id); setError(''); }}
                  style={{
                    flex: 1, padding: '10px 8px', borderRadius: '8px', fontSize: '12px', fontWeight: 600,
                    border: `1.5px solid ${activo ? t.color : '#e2e8f0'}`,
                    backgroundColor: activo ? t.bg : '#ffffff',
                    color: activo ? t.color : '#64748b', cursor: 'pointer',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                  }}>
                  <Icon size={14} />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cantidad */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
            {tipo === 'ajuste' ? 'Nuevo stock' : 'Cantidad'}
          </label>
          <input
            type="number"
            value={cantidad}
            onChange={(e) => { setCantidad(e.target.value); setError(''); }}
            placeholder={tipo === 'ajuste' ? 'Nuevo valor de stock' : 'Ej: 5'}
            min="0"
            autoFocus
            style={{
              width: '100%', height: '42px', padding: '0 12px', fontSize: '16px', fontWeight: 600,
              border: `1.5px solid ${error ? '#fca5a5' : tipoActual.color}`,
              borderRadius: '8px', backgroundColor: error ? '#fff5f5' : tipoActual.bg,
              color: '#0f172a', outline: 'none', boxSizing: 'border-box',
            }}
          />
          {error && <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '4px' }}>{error}</p>}
        </div>

        {/* Motivo */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
            Motivo <span style={{ color: '#94a3b8', fontWeight: 400 }}>(opcional)</span>
          </label>
          <input
            type="text"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Compra, uso en reparación, pérdida…"
            style={{
              width: '100%', height: '38px', padding: '0 12px', fontSize: '13px',
              border: '1.5px solid #e2e8f0', borderRadius: '8px',
              backgroundColor: '#ffffff', color: '#0f172a', outline: 'none', boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Botones */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={onCerrar} style={{
            flex: 1, padding: '10px', fontSize: '13px', fontWeight: 500,
            color: '#64748b', backgroundColor: '#f1f5f9',
            border: 'none', borderRadius: '8px', cursor: 'pointer',
          }}>
            Cancelar
          </button>
          <button onClick={confirmar} style={{
            flex: 2, padding: '10px', fontSize: '13px', fontWeight: 700,
            color: '#ffffff', backgroundColor: tipoActual.color,
            border: 'none', borderRadius: '8px', cursor: 'pointer',
          }}>
            Confirmar {tipoActual.label}
          </button>
        </div>
      </div>
    </div>
  );
}