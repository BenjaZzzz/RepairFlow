import { useMemo } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { useClientes } from '../../clientes/hooks/useClientes';
import { TIPOS_CLIENTE } from '../../clientes/constants/clientes.constants';
import { exportarExcel } from '../utils/exportar';
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { FaDownload } from 'react-icons/fa';

export default function ReporteClientes() {
  const { isMobile } = useBreakpoint();
  const { clientes } = useClientes();

  const stats = useMemo(() => {
    const porTipo = TIPOS_CLIENTE.map((t) => ({
      name: t.label,
      cantidad: clientes.filter((c) => c.tipo === t.id).length,
      color: t.color,
    }));

    const ciudadesMap: Record<string, number> = {};
    clientes.forEach((c) => {
      const ciudad = c.ciudad || 'Sin ciudad';
      ciudadesMap[ciudad] = (ciudadesMap[ciudad] || 0) + 1;
    });
    const porCiudad = Object.entries(ciudadesMap)
      .map(([name, cantidad]) => ({ name, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 8);

    const mesesMap: Record<string, number> = {};
    clientes.forEach((c) => {
      if (!c.fechaRegistro) return;
      const mes = c.fechaRegistro.slice(0, 7);
      mesesMap[mes] = (mesesMap[mes] || 0) + 1;
    });
    const porMes = Object.entries(mesesMap)
      .map(([mes, cantidad]) => ({ mes: mes.slice(5) + '/' + mes.slice(2, 4), cantidad }))
      .sort((a, b) => a.mes.localeCompare(b.mes))
      .slice(-6);

    return { porTipo, porCiudad, porMes };
  }, [clientes]);

  const exportar = () => {
    exportarExcel([
      {
        nombre: 'Clientes',
        datos: clientes.map((c) => ({
          'ID': c.id,
          'Nombre': c.nombre,
          'Tipo': TIPOS_CLIENTE.find((t) => t.id === c.tipo)?.label || '',
          'Teléfono': c.telefono,
          'Teléfono 2': c.telefono2 || '',
          'Correo': c.correo || '',
          'Cédula': c.cedula || '',
          'RNC': c.rnc || '',
          'Ciudad': c.ciudad || '',
          'Dirección': c.direccion || '',
          'Fecha Registro': c.fechaRegistro,
          'Notas': c.notas || '',
        })),
      },
    ], 'Reporte_Clientes');
  };

  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#f97316', '#ef4444'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: '12px' }}>
        <div style={{ backgroundColor: '#0f172a', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '6px' }}>Total clientes</div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', letterSpacing: '-1px' }}>{clientes.length}</div>
        </div>
        {TIPOS_CLIENTE.map((t) => (
          <div key={t.id} style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: `1px solid ${t.color}30`, padding: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '6px' }}>{t.label}s</div>
            <div style={{ fontSize: '28px', fontWeight: 800, color: t.color, letterSpacing: '-1px' }}>
              {clientes.filter((c) => c.tipo === t.id).length}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={exportar} style={btnExport}>
          <FaDownload size={12} /> Exportar Excel
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
        <Tarjeta titulo="Clientes por tipo">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stats.porTipo.filter((t) => t.cantidad > 0)} dataKey="cantidad" nameKey="name"
                cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}>
                {stats.porTipo.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Tarjeta>

        <Tarjeta titulo="Clientes por ciudad" subtitulo="Top 8">
          {stats.porCiudad.length === 0 ? <Vacio /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.porCiudad} layout="vertical" margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#475569' }} width={120} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="cantidad" radius={[0, 6, 6, 0]} maxBarSize={18}>
                  {stats.porCiudad.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Tarjeta>

        {stats.porMes.length > 0 && (
          <Tarjeta titulo="Nuevos clientes por mes" subtitulo="Últimos 6 meses" style={{ gridColumn: isMobile ? 'span 1' : 'span 2' }}>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={stats.porMes} margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="cantidad" fill="#3b82f6" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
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