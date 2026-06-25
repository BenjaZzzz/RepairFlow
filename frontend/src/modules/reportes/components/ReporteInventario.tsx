import { useMemo } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { useInventario } from '../../inventario/hooks/useInventario';
import { CATEGORIAS_PRODUCTO } from '../../inventario/constants/inventario.constants';
import { exportarExcel } from '../utils/exportar';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from 'recharts';
import { FaDownload, FaExclamationTriangle } from 'react-icons/fa';

export default function ReporteInventario() {
  const { isMobile } = useBreakpoint();
  const { productos, movimientos, productosStockBajo } = useInventario();

  const stats = useMemo(() => {
    const porCategoria = CATEGORIAS_PRODUCTO.map((c) => ({
      name: c.label,
      cantidad: productos.filter((p) => p.categoria === c.id).length,
      valor: productos.filter((p) => p.categoria === c.id).reduce((a, p) => a + p.precioVenta * p.stock, 0),
      color: c.color,
    })).filter((c) => c.cantidad > 0);

    const valorCompra  = productos.reduce((a, p) => a + p.precioCompra * p.stock, 0);
    const valorVenta   = productos.reduce((a, p) => a + p.precioVenta * p.stock, 0);
    const gananciaEst  = valorVenta - valorCompra;

    const topValor = [...productos]
      .sort((a, b) => (b.precioVenta * b.stock) - (a.precioVenta * a.stock))
      .slice(0, 8)
      .map((p) => ({ name: p.nombre, valor: p.precioVenta * p.stock }));

    const ultMovimientos = [...movimientos]
      .sort((a, b) => b.id - a.id)
      .slice(0, 10);

    return { porCategoria, valorCompra, valorVenta, gananciaEst, topValor, ultMovimientos };
  }, [productos, movimientos]);

  const fmtRD = (n: number) => `RD$${n.toLocaleString('es-DO')}`;

  const exportar = () => {
    exportarExcel([
      {
        nombre: 'Inventario',
        datos: productos.map((p) => ({
          'Código': p.codigo,
          'Nombre': p.nombre,
          'Categoría': CATEGORIAS_PRODUCTO.find((c) => c.id === p.categoria)?.label || '',
          'Marca': p.marca || '',
          'Stock': p.stock,
          'Stock Mínimo': p.stockMinimo,
          'Precio Compra': p.precioCompra,
          'Precio Venta': p.precioVenta,
          'Valor en Stock': p.precioVenta * p.stock,
          'Ubicación': p.ubicacion || '',
        })),
      },
      {
        nombre: 'Stock Bajo',
        datos: productosStockBajo.map((p) => ({
          'Código': p.codigo,
          'Nombre': p.nombre,
          'Stock Actual': p.stock,
          'Stock Mínimo': p.stockMinimo,
          'Diferencia': p.stock - p.stockMinimo,
        })),
      },
      {
        nombre: 'Movimientos',
        datos: movimientos.map((m) => ({
          'Fecha': m.fecha,
          'Producto': m.productoNombre,
          'Tipo': m.tipo,
          'Cantidad': m.cantidad,
          'Stock Anterior': m.stockAnterior,
          'Stock Nuevo': m.stockNuevo,
          'Motivo': m.motivo || '',
        })),
      },
    ], 'Reporte_Inventario');
  };

  const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#64748b'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: '12px' }}>
        {[
          { label: 'Productos',     value: productos.length,          color: '#0f172a' },
          { label: 'Stock bajo',    value: productosStockBajo.length, color: productosStockBajo.length > 0 ? '#ef4444' : '#10b981' },
          { label: 'Valor compra',  value: fmtRD(stats.valorCompra),  color: '#475569' },
          { label: 'Ganancia est.', value: fmtRD(stats.gananciaEst),  color: '#6366f1' },
        ].map((k) => (
          <div key={k.label} style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '6px' }}>{k.label}</div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: k.color, letterSpacing: '-0.5px' }}>{k.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={exportar} style={btnExport}>
          <FaDownload size={12} /> Exportar Excel
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
        <Tarjeta titulo="Productos por categoría">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stats.porCategoria} dataKey="cantidad" nameKey="name"
                cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}>
                {stats.porCategoria.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Tarjeta>

        <Tarjeta titulo="Top productos por valor en stock">
          {stats.topValor.length === 0 ? <Vacio /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.topValor} layout="vertical" margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                  tickFormatter={(v) => `RD$${(v / 1000).toFixed(0)}k`} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#475569' }} width={100} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
                  formatter={(v) => [fmtRD(Number(v)), 'Valor']} />
                <Bar dataKey="valor" radius={[0, 6, 6, 0]} maxBarSize={16}>
                  {stats.topValor.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Tarjeta>

        {/* Stock bajo */}
        {productosStockBajo.length > 0 && (
          <Tarjeta titulo="Productos con stock bajo" subtitulo="Requieren reposición" style={{ gridColumn: isMobile ? 'span 1' : 'span 2' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  {['Código', 'Producto', 'Stock actual', 'Mínimo', 'Déficit'].map((h) => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {productosStockBajo.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                    <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontSize: '11px', color: '#475569' }}>{p.codigo}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: '#0f172a' }}>{p.nombre}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#ef4444' }}>{p.stock}</span>
                    </td>
                    <td style={{ padding: '10px 12px', color: '#64748b' }}>{p.stockMinimo}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 8px', borderRadius: '20px', backgroundColor: '#fef2f2', color: '#ef4444', fontSize: '12px', fontWeight: 700 }}>
                        <FaExclamationTriangle size={9} /> -{p.stockMinimo - p.stock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Tarjeta>
        )}

        {/* Últimos movimientos */}
        {stats.ultMovimientos.length > 0 && (
          <Tarjeta titulo="Últimos movimientos" subtitulo="Top 10 recientes" style={{ gridColumn: isMobile ? 'span 1' : 'span 2' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  {['Fecha', 'Producto', 'Tipo', 'Cantidad', 'Stock anterior', 'Stock nuevo', 'Motivo'].map((h) => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.ultMovimientos.map((m) => {
                  const TIPO_COLOR = { entrada: '#10b981', salida: '#ef4444', ajuste: '#f59e0b' };
                  const TIPO_BG    = { entrada: '#ecfdf5', salida: '#fef2f2', ajuste: '#fffbeb' };
                  return (
                    <tr key={m.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                      <td style={{ padding: '10px 12px', fontSize: '12px', color: '#475569' }}>{m.fecha}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: '#0f172a' }}>{m.productoNombre}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span style={{
                          padding: '2px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: 700,
                          backgroundColor: TIPO_BG[m.tipo], color: TIPO_COLOR[m.tipo],
                          textTransform: 'capitalize',
                        }}>{m.tipo}</span>
                      </td>
                      <td style={{ padding: '10px 12px', fontWeight: 700, color: '#0f172a' }}>{m.cantidad}</td>
                      <td style={{ padding: '10px 12px', color: '#64748b' }}>{m.stockAnterior}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: '#0f172a' }}>{m.stockNuevo}</td>
                      <td style={{ padding: '10px 12px', color: '#94a3b8', fontSize: '12px' }}>{m.motivo || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Tarjeta>
        )}
      </div>
    </div>
  );
}

// Tarjeta contenedor
function Tarjeta({ titulo, subtitulo, children, style }: {
  titulo: string; subtitulo?: string;
  children: React.ReactNode; style?: React.CSSProperties;
}) {
  return (
    <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px', ...style }}>
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>{titulo}</h3>
        {subtitulo && <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{subtitulo}</p>}
      </div>
      {children}
    </div>
  );
}

// Sin datos
function Vacio() {
  return (
    <div style={{ padding: '32px', textAlign: 'center', color: '#cbd5e1', fontSize: '13px' }}>
      Sin datos suficientes
    </div>
  );
}

// Botón exportar
const btnExport: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: '7px',
  padding: '8px 18px', fontSize: '13px', fontWeight: 600,
  color: '#ffffff', background: 'linear-gradient(135deg, #10b981, #059669)',
  border: 'none', borderRadius: '8px', cursor: 'pointer',
};