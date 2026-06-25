import { useMemo } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { useEquipos } from '../../equipos/hooks/useEquipos';
import { CATEGORIAS_FALLA, ESTADOS } from '../../equipos/constants/equipos.constants';
import { exportarExcel } from '../utils/exportar';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from 'recharts';
import { FaDownload } from 'react-icons/fa';

export default function ReporteEquipos() {
  const { isMobile } = useBreakpoint();
  const { equipos } = useEquipos();

  const stats = useMemo(() => {
    const porEstado = ESTADOS.map((e) => ({
      name: e.label,
      cantidad: equipos.filter((eq) => eq.estado === e.id).length,
      color: e.id === 'recibido' ? '#3b82f6' : e.id === 'en_taller' ? '#f59e0b' : e.id === 'reparado' ? '#10b981' : '#8b5cf6',
    }));

    const porCategoria = CATEGORIAS_FALLA
      .map((c) => ({
        name: c.label,
        cantidad: equipos.filter((eq) => eq.categoria === c.id).length,
        color: c.color,
      }))
      .filter((c) => c.cantidad > 0)
      .sort((a, b) => b.cantidad - a.cantidad);

    const marcasMap: Record<string, number> = {};
    equipos.forEach((e) => {
      const m = e.marca || 'Sin marca';
      marcasMap[m] = (marcasMap[m] || 0) + 1;
    });
    const porMarca = Object.entries(marcasMap)
      .map(([name, cantidad]) => ({ name, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 8);

    const tecnicosMap: Record<string, number> = {};
    equipos.forEach((e) => {
      const t = e.tecnico || 'Sin asignar';
      tecnicosMap[t] = (tecnicosMap[t] || 0) + 1;
    });
    const porTecnico = Object.entries(tecnicosMap)
      .map(([name, cantidad]) => ({ name, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);

    return { porEstado, porCategoria, porMarca, porTecnico };
  }, [equipos]);

  const equiposHoy = useMemo(() => {
    const ahora = new Date();
    const hoy = [
      ahora.getFullYear(),
      String(ahora.getMonth() + 1).padStart(2, '0'),
      String(ahora.getDate()).padStart(2, '0'),
    ].join('-'); // "YYYY-MM-DD" en hora local
    return equipos.filter((e) => e.fechaRecepcion === hoy);
  }, [equipos]);

  const filaEquipo = (e: (typeof equipos)[0]) => ({
    'ID': e.id,
    'Fecha Recepción': e.fechaRecepcion,
    'Cliente': e.clienteNombre || '',
    'Marca': e.marca,
    'Modelo': e.modelo,
    'Serial': e.serial,
    'Touch': e.touch ? 'Sí' : 'No',
    'Especificaciones': e.especificaciones || '',
    'Categoría': CATEGORIAS_FALLA.find((c) => c.id === e.categoria)?.label || '',
    'Falla': e.descripcion,
    'Estado': ESTADOS.find((s) => s.id === e.estado)?.label || '',
    'Técnico': e.tecnico,
    'Fecha Envío': e.fechaEnvio || '',
    'Observaciones': e.observaciones || '',
  });

  const exportar = () => {
    const modelosMap: Record<string, number> = {};
    equipos.forEach((e) => {
      const clave = [e.marca, e.modelo].filter(Boolean).join(' ') || 'Sin modelo';
      modelosMap[clave] = (modelosMap[clave] || 0) + 1;
    });
    const porModelo = Object.entries(modelosMap)
      .map(([modelo, cantidad]) => ({ 'Modelo': modelo, 'Unidades': cantidad }))
      .sort((a, b) => b['Unidades'] - a['Unidades']);

    exportarExcel([
      { nombre: 'Equipos', datos: equipos.map(filaEquipo) },
      { nombre: 'Por Estado', datos: stats.porEstado.map((e) => ({ 'Estado': e.name, 'Cantidad': e.cantidad })) },
      { nombre: 'Por Categoría', datos: stats.porCategoria.map((c) => ({ 'Categoría': c.name, 'Cantidad': c.cantidad })) },
      { nombre: 'Por Modelo', datos: porModelo },
    ], 'Reporte_Equipos');
  };

  const exportarHoy = () => {
    if (equiposHoy.length === 0) return;

    const porEstadoHoy = ESTADOS
      .map((e) => ({ 'Estado': e.label, 'Cantidad': equiposHoy.filter((eq) => eq.estado === e.id).length }))
      .filter((e) => e['Cantidad'] > 0);

    const porCategoriaHoy = CATEGORIAS_FALLA
      .map((c) => ({ 'Categoría': c.label, 'Cantidad': equiposHoy.filter((eq) => eq.categoria === c.id).length }))
      .filter((c) => c['Cantidad'] > 0)
      .sort((a, b) => b['Cantidad'] - a['Cantidad']);

    const modelosMapHoy: Record<string, number> = {};
    equiposHoy.forEach((e) => {
      const clave = [e.marca, e.modelo].filter(Boolean).join(' ') || 'Sin modelo';
      modelosMapHoy[clave] = (modelosMapHoy[clave] || 0) + 1;
    });
    const porModeloHoy = Object.entries(modelosMapHoy)
      .map(([modelo, cantidad]) => ({ 'Modelo': modelo, 'Unidades': cantidad }))
      .sort((a, b) => b['Unidades'] - a['Unidades']);

    exportarExcel([
      { nombre: 'Equipos de Hoy', datos: equiposHoy.map(filaEquipo) },
      { nombre: 'Por Estado', datos: porEstadoHoy },
      { nombre: 'Por Categoría', datos: porCategoriaHoy },
      { nombre: 'Por Modelo', datos: porModeloHoy },
    ], 'Equipos_Hoy');
  };

  const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#ef4444'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
        <button
          onClick={exportarHoy}
          disabled={equiposHoy.length === 0}
          title={equiposHoy.length === 0 ? 'No hay equipos recibidos hoy' : `Exportar ${equiposHoy.length} equipo(s) de hoy`}
          style={{ ...btnExportHoy, opacity: equiposHoy.length === 0 ? 0.45 : 1, cursor: equiposHoy.length === 0 ? 'not-allowed' : 'pointer' }}
        >
          <FaDownload size={12} /> Equipos de hoy ({equiposHoy.length})
        </button>
        <button onClick={exportar} style={btnExport}>
          <FaDownload size={12} /> Exportar todo
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
        <Tarjeta titulo="Estado de equipos" subtitulo={`${equipos.length} equipos en total`}>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stats.porEstado} dataKey="cantidad" nameKey="name"
                cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}>
                {stats.porEstado.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </Tarjeta>

        <Tarjeta titulo="Fallas más frecuentes" subtitulo="Por categoría">
          {stats.porCategoria.length === 0 ? <Vacio /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.porCategoria} layout="vertical"
                margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#475569' }} width={100} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="cantidad" radius={[0, 6, 6, 0]} maxBarSize={18}>
                  {stats.porCategoria.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Tarjeta>

        <Tarjeta titulo="Equipos por marca" subtitulo="Top 8 marcas">
          {stats.porMarca.length === 0 ? <Vacio /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.porMarca} margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="cantidad" radius={[6, 6, 0, 0]} maxBarSize={36}>
                  {stats.porMarca.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Tarjeta>

        <Tarjeta titulo="Carga por técnico" subtitulo="Equipos asignados">
          {stats.porTecnico.length === 0 ? <Vacio /> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {stats.porTecnico.map((t, i) => {
                const pct = equipos.length > 0 ? (t.cantidad / equipos.length) * 100 : 0;
                return (
                  <div key={t.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{t.name}</span>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>{t.cantidad} ({pct.toFixed(0)}%)</span>
                    </div>
                    <div style={{ height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length], borderRadius: '3px', transition: 'width 0.5s' }} />
                    </div>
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

// Botón exportar todo
const btnExport: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: '7px',
  padding: '8px 18px', fontSize: '13px', fontWeight: 600,
  color: '#ffffff', background: 'linear-gradient(135deg, #10b981, #059669)',
  border: 'none', borderRadius: '8px', cursor: 'pointer',
};

// Botón exportar hoy
const btnExportHoy: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: '7px',
  padding: '8px 18px', fontSize: '13px', fontWeight: 600,
  color: '#ffffff', background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
  border: 'none', borderRadius: '8px',
};