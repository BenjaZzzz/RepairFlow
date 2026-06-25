import { useMemo } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { useReparaciones } from '../../reparaciones/hooks/useReparaciones';
import { ESTADOS_REPARACION, PRIORIDADES } from '../../reparaciones/constants/reparaciones.constants';
import { exportarExcel } from '../utils/exportar';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid, LineChart, Line,
} from 'recharts';
import { FaDownload } from 'react-icons/fa';

export default function ReporteReparaciones() {
  const { isMobile } = useBreakpoint();
  const { reparaciones } = useReparaciones();

  const stats = useMemo(() => {
    const porEstado = ESTADOS_REPARACION.map((e) => ({
      name: e.label,
      cantidad: reparaciones.filter((r) => r.estado === e.id).length,
      color: e.color,
    }));

    const porPrioridad = PRIORIDADES.map((p) => ({
      name: p.label,
      cantidad: reparaciones.filter((r) => r.prioridad === p.id).length,
      color: p.color,
    }));

    const porTecnico: Record<string, number> = {};
    reparaciones.forEach((r) => {
      const t = r.tecnico || 'Sin asignar';
      porTecnico[t] = (porTecnico[t] || 0) + 1;
    });
    const tecnicoData = Object.entries(porTecnico)
      .map(([name, cantidad]) => ({ name, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);

    // Ingresos por mes
    const ingresosMap: Record<string, number> = {};
    reparaciones.forEach((r) => {
      if (!r.fechaIngreso) return;
      const mes = r.fechaIngreso.slice(0, 7); // YYYY-MM
      ingresosMap[mes] = (ingresosMap[mes] || 0) + (r.costo || 0);
    });
    const ingresosPorMes = Object.entries(ingresosMap)
      .map(([mes, total]) => ({ mes: mes.slice(5) + '/' + mes.slice(0, 4), total }))
      .sort((a, b) => a.mes.localeCompare(b.mes))
      .slice(-6);

    const totalIngresos = reparaciones.reduce((acc, r) => acc + (r.costo || 0), 0);
    const finalizadas   = reparaciones.filter((r) => r.estado === 'finalizada').length;
    const pendientes    = reparaciones.filter((r) => r.estado !== 'finalizada' && r.estado !== 'cancelada').length;

    return { porEstado, porPrioridad, tecnicoData, ingresosPorMes, totalIngresos, finalizadas, pendientes };
  }, [reparaciones]);

  const exportar = () => {
    exportarExcel([
      {
        nombre: 'Reparaciones',
        datos: reparaciones.map((r) => ({
          'ID': r.id,
          'Fecha Ingreso': r.fechaIngreso,
          'Equipo': r.equipoDescripcion,
          'Cliente': r.clienteNombre,
          'Teléfono': r.clienteTelefono || '',
          'Técnico': r.tecnico,
          'Falla': r.falla,
          'Diagnóstico': r.diagnostico || '',
          'Solución': r.solucion || '',
          'Estado': ESTADOS_REPARACION.find((e) => e.id === r.estado)?.label || '',
          'Prioridad': PRIORIDADES.find((p) => p.id === r.prioridad)?.label || '',
          'Costo (RD$)': r.costo || 0,
          'Entrega Estimada': r.fechaEntregaEstimada || '',
          'Entrega Real': r.fechaEntregaReal || '',
        })),
      },
      {
        nombre: 'Por Estado',
        datos: stats.porEstado.map((e) => ({ 'Estado': e.name, 'Cantidad': e.cantidad })),
      },
    ], 'Reporte_Reparaciones');
  };

  const fmtRD = (n: number) => `RD$${n.toLocaleString('es-DO')}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* KPIs rápidos */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: '12px' }}>
        {[
          { label: 'Total órdenes',  value: reparaciones.length,        color: '#0f172a', bg: '#f8fafc' },
          { label: 'Finalizadas',    value: stats.finalizadas,          color: '#10b981', bg: '#ecfdf5' },
          { label: 'En proceso',     value: stats.pendientes,           color: '#f59e0b', bg: '#fffbeb' },
          { label: 'Ingresos total', value: fmtRD(stats.totalIngresos), color: '#6366f1', bg: '#f5f3ff' },
        ].map((k) => (
          <div key={k.label} style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '6px' }}>{k.label}</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: k.color, letterSpacing: '-0.5px' }}>{k.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={exportar} style={btnExport}>
          <FaDownload size={12} /> Exportar Excel
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
        <Tarjeta titulo="Estado de reparaciones">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stats.porEstado.filter((e) => e.cantidad > 0)} dataKey="cantidad" nameKey="name"
                cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}>
                {stats.porEstado.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Tarjeta>

        <Tarjeta titulo="Por prioridad">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.porPrioridad} margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} cursor={{ fill: '#f8fafc' }} />
              <Bar dataKey="cantidad" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {stats.porPrioridad.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Tarjeta>

        {stats.ingresosPorMes.length > 0 && (
          <Tarjeta titulo="Ingresos por mes (RD$)" subtitulo="Últimos 6 meses" style={{ gridColumn: isMobile ? 'span 1' : 'span 2' }}>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={stats.ingresosPorMes} margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
                  formatter={(v) => [`RD$${Number(v).toLocaleString()}`, 'Ingresos']} />
                <Line type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2.5}
                  dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </Tarjeta>
        )}

        <Tarjeta titulo="Carga por técnico" style={{ gridColumn: !isMobile && stats.ingresosPorMes.length > 0 ? 'span 2' : 'span 1' }}>
          {stats.tecnicoData.length === 0 ? <Vacio /> : (
            <div style={{ display: 'grid', gridTemplateColumns: stats.ingresosPorMes.length > 0 && !isMobile ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)', gap: '12px' }}>
              {stats.tecnicoData.map((t, i) => {
                const pct = reparaciones.length > 0 ? (t.cantidad / reparaciones.length) * 100 : 0;
                const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
                return (
                  <div key={t.name} style={{ padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{t.name}</span>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: COLORS[i % COLORS.length] }}>{t.cantidad}</span>
                    </div>
                    <div style={{ height: '5px', backgroundColor: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length], borderRadius: '3px' }} />
                    </div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{pct.toFixed(0)}% del total</div>
                  </div>
                );
              })}
            </div>
          )}
        </Tarjeta>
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