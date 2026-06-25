import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { useInventario } from '../hooks/useInventario';
import ProductoForm from '../components/ProductoForm';
import ProductoTable from '../components/ProductoTable';
import type { Producto } from '../types/inventario.types';
import {
  FaPlus, FaList, FaBoxOpen, FaExclamationTriangle,
  FaDollarSign, FaChartLine,
} from 'react-icons/fa';

type Vista = 'lista' | 'nuevo';

export default function InventarioPage() {
  const { isMobile, isTablet } = useBreakpoint();
  const { productos, productosStockBajo, crearProducto, actualizarProducto, borrarProducto, registrarMovimiento } = useInventario();
  const [vista, setVista] = useState<Vista>('lista');
  const [toast, setToast] = useState<string | null>(null);

  const mostrarToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleCrear = async (datos: Omit<Producto, 'id'>) => {
    const nuevo = await crearProducto(datos);
    mostrarToast(`Producto "${nuevo.nombre}" agregado`);
    setVista('lista');
  };

  // Stats
  const valorInventario = productos.reduce((acc, p) => acc + p.precioCompra * p.stock, 0);
  const valorVenta      = productos.reduce((acc, p) => acc + p.precioVenta * p.stock, 0);
  const fmtRD = (n: number) => `RD$${n.toLocaleString('es-DO', { minimumFractionDigits: 0 })}`;

  return (
    <div style={{ maxWidth: '1300px', margin: '0 auto' }}>

      {/* Encabezado */}
      <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.5px' }}>Inventario</h1>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
            {productos.length} productos · {productosStockBajo.length > 0 && (
              <span style={{ color: '#ef4444', fontWeight: 600 }}>{productosStockBajo.length} con stock bajo</span>
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setVista('lista')} style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '8px 16px', fontSize: '13px', fontWeight: 500, borderRadius: '8px', cursor: 'pointer',
            border: `1.5px solid ${vista === 'lista' ? '#3b82f6' : '#e2e8f0'}`,
            backgroundColor: vista === 'lista' ? '#eff6ff' : '#ffffff',
            color: vista === 'lista' ? '#3b82f6' : '#64748b',
          }}>
            <FaList size={12} /> Lista
          </button>
          <button onClick={() => setVista('nuevo')} style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '8px 18px', fontSize: '13px', fontWeight: 600, borderRadius: '8px', cursor: 'pointer',
            border: 'none', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: '#ffffff',
          }}>
            <FaPlus size={12} /> Nuevo producto
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : isTablet ? 'repeat(3, 1fr)' : 'repeat(5, 1fr)', gap: '12px', marginBottom: '20px' }}>
        <div style={{ backgroundColor: '#0f172a', borderRadius: '10px', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <FaBoxOpen size={14} color="#3b82f6" />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Productos</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', letterSpacing: '-1px' }}>{productos.length}</div>
        </div>

        <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <FaExclamationTriangle size={13} color="#f59e0b" />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Stock bajo</span>
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: productosStockBajo.length > 0 ? '#ef4444' : '#0f172a', letterSpacing: '-1px' }}>
            {productosStockBajo.length}
          </div>
        </div>

        <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <FaDollarSign size={14} color="#64748b" />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Valor compra</span>
          </div>
          <div style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>{fmtRD(valorInventario)}</div>
        </div>

        <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <FaChartLine size={13} color="#10b981" />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Valor venta</span>
          </div>
          <div style={{ fontSize: '16px', fontWeight: 800, color: '#10b981' }}>{fmtRD(valorVenta)}</div>
        </div>

        <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <FaChartLine size={13} color="#6366f1" />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Ganancia est.</span>
          </div>
          <div style={{ fontSize: '16px', fontWeight: 800, color: '#6366f1' }}>{fmtRD(valorVenta - valorInventario)}</div>
        </div>
      </div>

      {/* Alerta stock bajo */}
      {productosStockBajo.length > 0 && (
        <div style={{
          backgroundColor: '#fffbeb', border: '1px solid #fde68a',
          borderRadius: '10px', padding: '12px 16px', marginBottom: '16px',
          display: 'flex', alignItems: 'center', gap: '10px',
        }}>
          <FaExclamationTriangle size={14} color="#f59e0b" />
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#92400e' }}>Stock bajo: </span>
            <span style={{ fontSize: '13px', color: '#78350f' }}>
              {productosStockBajo.map((p) => p.nombre).join(', ')}
            </span>
          </div>
        </div>
      )}

      {/* Contenido */}
      {vista === 'nuevo' ? (
        <ProductoForm onSubmit={handleCrear} onCancelar={() => setVista('lista')} />
      ) : (
        <ProductoTable
          productos={productos}
          onActualizar={actualizarProducto}
          onBorrar={borrarProducto}
          onMovimiento={(id, tipo, cantidad, motivo) => registrarMovimiento({ productoId: id, tipo: tipo.toUpperCase() as 'ENTRADA' | 'SALIDA' | 'AJUSTE', cantidad, motivo })}
        />
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 100,
          backgroundColor: '#0f172a', color: '#ffffff',
          padding: '12px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 500,
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', flexShrink: 0 }} />
          {toast}
        </div>
      )}
    </div>
  );
}