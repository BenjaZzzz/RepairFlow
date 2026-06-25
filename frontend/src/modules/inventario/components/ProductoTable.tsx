import { useState, useEffect } from 'react';
import type { Producto, TipoMovimiento } from '../types/inventario.types';
import { CATEGORIAS_PRODUCTO } from '../constants/inventario.constants';
import {
  FaSearch, FaEdit, FaTrash, FaCheck, FaTimes,
  FaInbox, FaExclamationTriangle, FaExchangeAlt,
} from 'react-icons/fa';
import MovimientoModal from './MovimientoModal';

interface Props {
  productos: Producto[];
  onActualizar: (id: number, datos: Partial<Producto>) => void;
  onBorrar: (id: number) => void;
  onMovimiento: (id: number, tipo: TipoMovimiento, cantidad: number, motivo?: string) => void;
}

const catMeta = (id: string) =>
  CATEGORIAS_PRODUCTO.find((c) => c.id === id) ?? CATEGORIAS_PRODUCTO[CATEGORIAS_PRODUCTO.length - 1];

const fmtRD = (n: number) => `RD$${n.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`;

export default function ProductoTable({ productos, onActualizar, onBorrar, onMovimiento }: Props) {
  const [busqueda, setBusqueda]         = useState('');
  const [filtroCat, setFiltroCat]       = useState('todos');
  const [filtroStock, setFiltroStock]   = useState('todos');
  const [editandoId, setEditandoId]     = useState<number | null>(null);
  const [borrarId, setBorrarId]         = useState<number | null>(null);
  const [movimientoProducto, setMovimientoProducto] = useState<Producto | null>(null);

  const filtrados = productos.filter((p) => {
    if (filtroCat !== 'todos' && p.categoria !== filtroCat) return false;
    if (filtroStock === 'bajo' && p.stock > p.stockMinimo) return false;
    if (filtroStock === 'activo' && !p.activo) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      return [p.nombre, p.codigo, p.marca, p.modelo, p.ubicacion]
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
            placeholder="Buscar por nombre, código, marca…"
            style={{
              width: '100%', height: '36px', paddingLeft: '34px', paddingRight: '12px',
              fontSize: '13px', border: '1.5px solid #e2e8f0', borderRadius: '8px',
              backgroundColor: '#f8fafc', outline: 'none', boxSizing: 'border-box',
            }} />
        </div>
        <select value={filtroCat} onChange={(e) => setFiltroCat(e.target.value)} style={sel}>
          <option value="todos">Todas las categorías</option>
          {CATEGORIAS_PRODUCTO.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <select value={filtroStock} onChange={(e) => setFiltroStock(e.target.value)} style={sel}>
          <option value="todos">Todo el stock</option>
          <option value="bajo">Stock bajo</option>
          <option value="activo">Solo activos</option>
        </select>
        {(busqueda || filtroCat !== 'todos' || filtroStock !== 'todos') && (
          <button onClick={() => { setBusqueda(''); setFiltroCat('todos'); setFiltroStock('todos'); }}
            style={{ ...sel }}>
            Limpiar
          </button>
        )}
      </div>

      {/* Contador */}
      <div style={{ fontSize: '13px', color: '#94a3b8', paddingLeft: '4px' }}>
        <strong style={{ color: '#0f172a' }}>{filtrados.length}</strong> de {productos.length} productos
      </div>

      {/* Tabla */}
      {filtrados.length === 0 ? (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '64px', textAlign: 'center' }}>
          <FaInbox size={32} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            {productos.length === 0 ? 'No hay productos en el inventario' : 'Ningún producto coincide'}
          </p>
        </div>
      ) : (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Código', 'Producto', 'Categoría', 'Stock', 'Precio Compra', 'Precio Venta', 'Margen', 'Ubicación', ''].map((h) => (
                    <th key={h} style={{
                      padding: '10px 14px', textAlign: 'left',
                      fontSize: '11px', fontWeight: 700, color: '#64748b',
                      textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((p, i) => (
                  <FilaProducto
                    key={p.id}
                    producto={p}
                    zebra={i % 2 === 1}
                    editando={editandoId === p.id}
                    onEditar={() => setEditandoId(p.id)}
                    onGuardar={(d) => { onActualizar(p.id, d); setEditandoId(null); }}
                    onCancelar={() => setEditandoId(null)}
                    onBorrar={() => setBorrarId(p.id)}
                    onMovimiento={() => setMovimientoProducto(p)}
                    catMeta={catMeta}
                    fmtRD={fmtRD}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal movimiento */}
      {movimientoProducto && (
        <MovimientoModal
          producto={movimientoProducto}
          onConfirmar={(tipo, cantidad, motivo) => {
            onMovimiento(movimientoProducto.id, tipo, cantidad, motivo);
            setMovimientoProducto(null);
          }}
          onCerrar={() => setMovimientoProducto(null)}
        />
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
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: '6px' }}>Eliminar producto #{borrarId}</h3>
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

// ─── Fila ─────────────────────────────────────────────

interface FilaProps {
  producto: Producto; zebra: boolean; editando: boolean;
  onEditar: () => void; onGuardar: (d: Partial<Producto>) => void;
  onCancelar: () => void; onBorrar: () => void; onMovimiento: () => void;
  catMeta: (id: string) => typeof CATEGORIAS_PRODUCTO[number];
  fmtRD: (n: number) => string;
}

function FilaProducto({ producto: p, zebra, editando, onEditar, onGuardar, onCancelar, onBorrar, onMovimiento, catMeta, fmtRD }: FilaProps) {
  const [edit, setEdit] = useState(p);
  useEffect(() => { setEdit(p); }, [p, editando]);

  const cell = { padding: '12px 14px', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' as const };
  const cat  = catMeta(p.categoria);
  const stockBajo = p.stock <= p.stockMinimo;
  const margen = p.precioCompra > 0
    ? (((p.precioVenta - p.precioCompra) / p.precioCompra) * 100).toFixed(0)
    : '—';

  const miniInp = {
    width: '100%', height: '30px', padding: '0 8px', fontSize: '12px',
    border: '1.5px solid #e2e8f0', borderRadius: '6px',
    backgroundColor: '#ffffff', outline: 'none', boxSizing: 'border-box' as const,
  };

  if (editando) {
    return (
      <tr style={{ backgroundColor: '#fffbeb', borderBottom: '1px solid #fde68a' }}>
        <td style={{ padding: '8px 14px' }}>
          <input value={edit.codigo} onChange={(e) => setEdit({ ...edit, codigo: e.target.value.toUpperCase() })}
            style={{ ...miniInp, fontFamily: 'monospace' }} />
        </td>
        <td style={{ padding: '8px 14px' }}>
          <input value={edit.nombre} onChange={(e) => setEdit({ ...edit, nombre: e.target.value })} style={{ ...miniInp, marginBottom: '4px' }} />
          <input value={edit.marca || ''} onChange={(e) => setEdit({ ...edit, marca: e.target.value })} style={miniInp} placeholder="Marca" />
        </td>
        <td style={{ padding: '8px 14px' }}>
          <select value={edit.categoria} onChange={(e) => setEdit({ ...edit, categoria: e.target.value as Producto['categoria'] })}
            style={{ ...miniInp, cursor: 'pointer' }}>
            {CATEGORIAS_PRODUCTO.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </td>
        <td style={{ padding: '8px 14px' }}>
          <input type="number" value={edit.stock} onChange={(e) => setEdit({ ...edit, stock: Number(e.target.value) })}
            style={{ ...miniInp, marginBottom: '4px' }} />
          <input type="number" value={edit.stockMinimo} onChange={(e) => setEdit({ ...edit, stockMinimo: Number(e.target.value) })}
            style={miniInp} placeholder="Mín." />
        </td>
        <td style={{ padding: '8px 14px' }}>
          <input type="number" value={edit.precioCompra} onChange={(e) => setEdit({ ...edit, precioCompra: Number(e.target.value) })}
            style={miniInp} />
        </td>
        <td style={{ padding: '8px 14px' }}>
          <input type="number" value={edit.precioVenta} onChange={(e) => setEdit({ ...edit, precioVenta: Number(e.target.value) })}
            style={miniInp} />
        </td>
        <td style={{ padding: '8px 14px' }} />
        <td style={{ padding: '8px 14px' }}>
          <input value={edit.ubicacion || ''} onChange={(e) => setEdit({ ...edit, ubicacion: e.target.value })}
            style={miniInp} placeholder="Estante…" />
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
    <tr style={{ backgroundColor: zebra ? '#fafafa' : '#ffffff' }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f0f9ff')}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = zebra ? '#fafafa' : '#ffffff')}>
      <td style={cell}>
        <span style={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 700, color: '#475569', letterSpacing: '0.5px' }}>{p.codigo}</span>
      </td>
      <td style={cell}>
        <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '13px' }}>{p.nombre}</div>
        {p.marca && <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '1px' }}>{p.marca}{p.modelo ? ` · ${p.modelo}` : ''}</div>}
      </td>
      <td style={cell}>
        <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600, backgroundColor: cat.bg, color: cat.color }}>
          {cat.label}
        </span>
      </td>
      <td style={cell}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {stockBajo && <FaExclamationTriangle size={11} color="#f59e0b" />}
          <span style={{ fontSize: '16px', fontWeight: 800, color: stockBajo ? '#ef4444' : '#0f172a', letterSpacing: '-0.5px' }}>{p.stock}</span>
        </div>
        <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '1px' }}>mín: {p.stockMinimo}</div>
      </td>
      <td style={cell}><span style={{ fontSize: '12px', color: '#475569' }}>{fmtRD(p.precioCompra)}</span></td>
      <td style={cell}><span style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a' }}>{fmtRD(p.precioVenta)}</span></td>
      <td style={cell}>
        <span style={{
          fontSize: '12px', fontWeight: 700,
          color: Number(margen) >= 30 ? '#10b981' : Number(margen) >= 10 ? '#f59e0b' : '#ef4444',
        }}>
          {margen !== '—' ? `${margen}%` : '—'}
        </span>
      </td>
      <td style={cell}><span style={{ fontSize: '12px', color: '#475569' }}>{p.ubicacion || '—'}</span></td>
      <td style={cell}>
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <button onClick={onMovimiento}
            title="Registrar movimiento"
            style={{ width: '30px', height: '30px', borderRadius: '6px', border: '1px solid #dbeafe', backgroundColor: '#eff6ff', color: '#3b82f6', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FaExchangeAlt size={11} />
          </button>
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