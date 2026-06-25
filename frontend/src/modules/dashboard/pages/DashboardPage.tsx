import { useMemo, useEffect, useState, useCallback } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { reportesService } from '../../reportes/services/reportes.service';
import { CATEGORIAS_FALLA, ESTADOS } from '../../equipos/constants/equipos.constants';
import {
  FaLaptop, FaTools, FaCheckCircle, FaPaperPlane,
  FaBoxOpen, FaExclamationTriangle,
} from 'react-icons/fa';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from 'recharts';

export default function DashboardPage() {
  const { isMobile, isTablet } = useBreakpoint();
  const [equipos, setEquipos]   = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setCargando(true);
      const data = await reportesService.reporteEquipos();
      setEquipos(data.equipos ?? []);
    } finally {
      if (!silencioso) setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
    const id = setInterval(() => {
      if (document.visibilityState !== 'hidden') cargar(true);
    }, 10_000);
    return () => clearInterval(id);
  }, [cargar]);

  const stats = useMemo(() => {
    const total = equipos.length;

    const porEstado = ESTADOS.map((es) => ({
      ...es,
      cantidad: equipos.filter((e) => e.estado === es.id.toUpperCase()).length,
    }));

    const porCategoria = CATEGORIAS_FALLA
      .map((c) => ({
        name: c.label,
        cantidad: equipos.filter((e) => e.categoria === c.id.toUpperCase()).length,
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
      .map(([marca, cantidad]) => ({ marca, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 6);

    const modelosMap: Record<string, number> = {};
    equipos.forEach((e) => {
      const k = `${e.marca || '?'} ${e.modelo || '?'}`.trim();
      modelosMap[k] = (modelosMap[k] || 0) + 1;
    });
    const porModelo = Object.entries(modelosMap)
      .map(([modelo, cantidad]) => ({ modelo, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 8);

    const recientes = [...equipos]
      .sort((a, b) => b.id - a.id)
      .slice(0, 5);

    return { total, porEstado, porCategoria, porMarca, porModelo, recientes };
  }, [equipos]);

  const ESTADO_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
    recibido:  { icon: FaBoxOpen,       color: '#3b82f6', bg: '#eff6ff' },
    en_taller: { icon: FaTools,         color: '#f59e0b', bg: '#fffbeb' },
    reparado:  { icon: FaCheckCircle,   color: '#10b981', bg: '#ecfdf5' },
    devuelto:  { icon: FaPaperPlane,    color: '#8b5cf6', bg: '#f5f3ff' },
  };

  const CAT_COLORS = ['#3b82f6','#f59e0b','#10b981','#ef4444','#8b5cf6','#ec4899','#06b6d4','#f97316'];

  const fmt = (iso?: string) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString('es-DO');
  };

  if (cargando) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '400px' }}>
        <p style={{ color: '#94a3b8', fontSize: '14px' }}>Cargando dashboard…</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

      {/* Encabezado */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.5px' }}>
          Dashboard
        </h1>
        <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
          Resumen en tiempo real · {stats.total} equipos registrados
        </p>
      </div>

      {/* KPIs principales */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : isTablet ? 'repeat(3, 1fr)' : 'repeat(5, 1fr)', gap: '14px', marginBottom: '20px' }}>
        <div style={{
          backgroundColor: '#0f172a', borderRadius: '12px', padding: '20px',
          display: 'flex', flexDirection: 'column', gap: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Total
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FaLaptop size={14} color="#3b82f6" />
            </div>
          </div>
          <div style={{ fontSize: '36px', fontWeight: 800, color: '#ffffff', letterSpacing: '-1px' }}>
            {stats.total}
          </div>
          <div style={{ fontSize: '11px', color: '#475569' }}>equipos en el sistema</div>
        </div>

        {stats.porEstado.map((es) => {
          const cfg = ESTADO_CONFIG[es.id];
          const Icon = cfg.icon;
          const pct = stats.total > 0 ? Math.round((es.cantidad / stats.total) * 100) : 0;
          return (
            <div key={es.id} style={{
              backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0',
              padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {es.label}
                </span>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={14} color={cfg.color} />
                </div>
              </div>
              <div style={{ fontSize: '32px', fontWeight: 800, color: '#0f172a', letterSpacing: '-1px' }}>
                {es.cantidad}
              </div>
              <div>
                <div style={{ height: '4px', backgroundColor: '#f1f5f9', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, backgroundColor: cfg.color, borderRadius: '2px', transition: 'width 0.5s' }} />
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{pct}% del total</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sin datos */}
      {stats.total === 0 ? (
        <div style={{
          backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0',
          padding: '64px', textAlign: 'center',
        }}>
          <FaExclamationTriangle size={28} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: '#94a3b8', fontSize: '14px', fontWeight: 500 }}>
            Registra equipos para ver las estadísticas
          </p>
        </div>
      ) : (
        <>
          {/* Fila 2: Gráficas */}
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <Tarjeta titulo="Fallas más frecuentes" subtitulo="Por categoría">
              {stats.porCategoria.length === 0 ? <Vacio /> : (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={stats.porCategoria} layout="vertical"
                    margin={{ left: 0, right: 16, top: 4, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#475569' }} width={100} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }} cursor={{ fill: '#f8fafc' }} />
                    <Bar dataKey="cantidad" radius={[0, 6, 6, 0]} maxBarSize={20}>
                      {stats.porCategoria.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Tarjeta>

            <Tarjeta titulo="Equipos por marca" subtitulo={`${stats.porMarca.length} marcas distintas`}>
              {stats.porMarca.length === 0 ? <Vacio /> : (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={stats.porMarca} dataKey="cantidad" nameKey="marca"
                      cx="50%" cy="50%" innerRadius={60} outerRadius={95} paddingAngle={3}>
                      {stats.porMarca.map((_, i) => (
                        <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                    <Legend wrapperStyle={{ fontSize: 11, color: '#475569' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Tarjeta>
          </div>

          {/* Fila 3: Tabla modelos + Recientes */}
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
            <Tarjeta titulo="Modelos con más incidencias" subtitulo="Top 8">
              {stats.porModelo.length === 0 ? <Vacio /> : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr>
                      {['#', 'Modelo', 'Total', 'Freq.'].map((h) => (
                        <th key={h} style={{ padding: '6px 8px', textAlign: h === 'Total' || h === 'Freq.' ? 'right' : 'left', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.porModelo.map((m, i) => {
                      const pct = stats.total > 0 ? (m.cantidad / stats.total) * 100 : 0;
                      return (
                        <tr key={m.modelo} style={{ borderTop: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 8px', color: '#94a3b8', fontSize: '12px' }}>{i + 1}</td>
                          <td style={{ padding: '10px 8px', fontWeight: 600, color: '#0f172a' }}>{m.modelo}</td>
                          <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>{m.cantidad}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end' }}>
                              <div style={{ width: '60px', height: '4px', backgroundColor: '#f1f5f9', borderRadius: '2px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${pct}%`, backgroundColor: '#3b82f6', borderRadius: '2px' }} />
                              </div>
                              <span style={{ fontSize: '11px', color: '#94a3b8', minWidth: '28px', textAlign: 'right' }}>{pct.toFixed(0)}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </Tarjeta>

            <Tarjeta titulo="Registros recientes" subtitulo="Últimos 5 equipos">
              {stats.recientes.length === 0 ? <Vacio /> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0px' }}>
                  {stats.recientes.map((e, i) => {
                    const cat = CATEGORIAS_FALLA.find((c) => c.id === e.categoria?.toLowerCase()) ?? CATEGORIAS_FALLA[CATEGORIAS_FALLA.length - 1];
                    const ESTADO_DOT: Record<string, string> = {
                      recibido: '#3b82f6', en_taller: '#f59e0b', reparado: '#10b981', devuelto: '#8b5cf6',
                    };
                    const estadoKey = e.estado?.toLowerCase();
                    return (
                      <div key={e.id} style={{
                        display: 'flex', alignItems: 'center', gap: '12px',
                        padding: '10px 0',
                        borderTop: i > 0 ? '1px solid #f1f5f9' : 'none',
                      }}>
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '8px', flexShrink: 0,
                          backgroundColor: '#f8fafc', border: '1px solid #e2e8f0',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <FaLaptop size={14} color="#94a3b8" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '13px', color: '#0f172a' }}>
                            {e.marca} {e.modelo}
                          </div>
                          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '1px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontFamily: 'monospace' }}>{e.serial}</span>
                            <span>·</span>
                            <span style={{
                              display: 'inline-block', padding: '1px 7px', borderRadius: '10px',
                              fontSize: '10px', fontWeight: 600, color: '#fff',
                              backgroundColor: cat.color,
                            }}>{cat.label}</span>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: ESTADO_DOT[estadoKey] ?? '#94a3b8' }} />
                            <span style={{ fontSize: '11px', fontWeight: 600, color: '#475569' }}>
                              {ESTADOS.find((es) => es.id === estadoKey)?.label}
                            </span>
                          </div>
                          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>{fmt(e.fechaRecepcion)}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Tarjeta>
          </div>
        </>
      )}
    </div>
  );
}

function Tarjeta({ titulo, subtitulo, children }: {
  titulo: string; subtitulo?: string; children: React.ReactNode;
}) {
  return (
    <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>{titulo}</h3>
        {subtitulo && <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{subtitulo}</p>}
      </div>
      {children}
    </div>
  );
}

function Vacio() {
  return (
    <div style={{ padding: '32px', textAlign: 'center', color: '#cbd5e1', fontSize: '13px' }}>
      Sin datos aún
    </div>
  );
}
