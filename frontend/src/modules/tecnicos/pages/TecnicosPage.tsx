import { useState, useMemo } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { useTecnicos } from '../hooks/useTecnicos';
import { useEquipos } from '../../equipos/hooks/useEquipos';
import { useReparaciones } from '../../reparaciones/hooks/useReparaciones';
import TecnicoForm  from '../components/TecnicoForm';
import TecnicoCard  from '../components/TecnicoCard';
import TecnicoTable from '../components/TecnicoTable';
import type { Tecnico } from '../types/tecnico.types';
import {
  FaPlus, FaUsers, FaTools, FaCheckCircle,
  FaThLarge, FaList, FaCheck,
} from 'react-icons/fa';

type Vista    = 'cards' | 'tabla' | 'nuevo';

export default function TecnicosPage() {
  const { isMobile, isTablet } = useBreakpoint();
  const { tecnicos, crear, actualizar, borrar, toggleActivo } = useTecnicos();
  const { equipos }      = useEquipos();
  const { reparaciones } = useReparaciones();

  const [vista, setVista]               = useState<Vista>('cards');
  const [editandoId, setEditandoId]     = useState<number | null>(null);
  const [borrarId, setBorrarId]         = useState<number | null>(null);
  const [toast, setToast]               = useState<{ msg: string; ok: boolean } | null>(null);

  const mostrarToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), ok ? 2500 : 4000);
  };

  const handleCrear = async (datos: Omit<Tecnico, 'id'>) => {
    try {
      const nuevo = await crear(datos);
      mostrarToast(`Técnico "${nuevo.nombre}" agregado`);
      setVista('cards');
    } catch (err: any) {
      mostrarToast(err.response?.data?.message || 'Error al registrar técnico', false);
    }
  };

  // ── Stats por técnico ──
  const statsTecnico = useMemo(() => {
    const map: Record<number, { equipos: number; activas: number; finalizadas: number }> = {};
    tecnicos.forEach((t) => {
      map[t.id] = {
        equipos:     equipos.filter((e) => e.tecnico === t.nombre).length,
        activas:     reparaciones.filter((r) => r.tecnico === t.nombre && r.estado !== 'finalizada' && r.estado !== 'cancelada').length,
        finalizadas: reparaciones.filter((r) => r.tecnico === t.nombre && r.estado === 'finalizada').length,
      };
    });
    return map;
  }, [tecnicos, equipos, reparaciones]);

  // ── KPIs globales ──
  const totalActivos     = tecnicos.filter((t) => t.activo).length;
  const totalRepsActivas = reparaciones.filter((r) => r.estado !== 'finalizada' && r.estado !== 'cancelada').length;
  const totalFinalizadas = reparaciones.filter((r) => r.estado === 'finalizada').length;

  const tecnicoEditando = editandoId !== null
    ? tecnicos.find((t) => t.id === editandoId)
    : null;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

      {/* ── Encabezado ── */}
      <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.5px' }}>Técnicos</h1>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
            {totalActivos} activos · {tecnicos.length} en total
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {/* Toggle cards / tabla */}
          <div style={{ display: 'flex', backgroundColor: '#f1f5f9', borderRadius: '8px', padding: '3px', gap: '2px' }}>
            <button
              onClick={() => setVista('cards')}
              title="Vista cards"
              style={{
                width: '32px', height: '32px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backgroundColor: vista === 'cards' ? '#ffffff' : 'transparent',
                color: vista === 'cards' ? '#0f172a' : '#94a3b8',
                boxShadow: vista === 'cards' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              }}>
              <FaThLarge size={13} />
            </button>
            <button
              onClick={() => setVista('tabla')}
              title="Vista tabla"
              style={{
                width: '32px', height: '32px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backgroundColor: vista === 'tabla' ? '#ffffff' : 'transparent',
                color: vista === 'tabla' ? '#0f172a' : '#94a3b8',
                boxShadow: vista === 'tabla' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              }}>
              <FaList size={13} />
            </button>
          </div>

          {/* Nuevo técnico */}
          <button
            onClick={() => setVista(vista === 'nuevo' ? 'cards' : 'nuevo')}
            style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              padding: '8px 18px', fontSize: '13px', fontWeight: 600,
              borderRadius: '8px', cursor: 'pointer', border: 'none',
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: '#ffffff',
            }}>
            <FaPlus size={12} /> Nuevo técnico
          </button>
        </div>
      </div>

      {/* ── KPIs ── */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : isTablet ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Total técnicos', valor: tecnicos.length,    icono: FaUsers,       dark: true  },
          { label: 'Activos',        valor: totalActivos,       icono: FaUsers,       color: '#10b981', bg: '#ecfdf5' },
          { label: 'Reps. en curso', valor: totalRepsActivas,   icono: FaTools,       color: '#f59e0b', bg: '#fffbeb' },
          { label: 'Finalizadas',    valor: totalFinalizadas,   icono: FaCheckCircle, color: '#6366f1', bg: '#eef2ff' },
        ].map((k) => {
          const Icon = k.icono;
          return (
            <div key={k.label} style={{
              backgroundColor: k.dark ? '#0f172a' : '#ffffff',
              borderRadius: '10px',
              border: k.dark ? 'none' : '1px solid #e2e8f0',
              padding: '16px',
              display: 'flex', alignItems: 'center', gap: '14px',
            }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0,
                backgroundColor: k.dark ? '#1e293b' : k.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={18} color={k.dark ? '#3b82f6' : k.color} />
              </div>
              <div>
                <div style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-1px', color: k.dark ? '#ffffff' : '#0f172a' }}>
                  {k.valor}
                </div>
                <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', color: k.dark ? '#475569' : '#94a3b8' }}>
                  {k.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Formulario nuevo ── */}
      {vista === 'nuevo' && (
        <div style={{ marginBottom: '20px' }}>
          <TecnicoForm onSubmit={handleCrear} onCancelar={() => setVista('cards')} />
        </div>
      )}

      {/* ── Vista Cards ── */}
      {vista === 'cards' && (
        <>
          {tecnicos.length === 0 ? (
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '64px', textAlign: 'center' }}>
              <FaUsers size={32} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>No hay técnicos registrados</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {tecnicos.map((t) => {
                const s = statsTecnico[t.id] ?? { equipos: 0, activas: 0, finalizadas: 0 };
                return (
                  <TecnicoCard
                    key={t.id}
                    tecnico={t}
                    equiposAsignados={s.equipos}
                    reparacionesActivas={s.activas}
                    reparacionesFinalizadas={s.finalizadas}
                    onEditar={() => setEditandoId(t.id)}
                    onBorrar={() => setBorrarId(t.id)}
                    onToggle={() => {
                      toggleActivo(t.id);
                      mostrarToast(`Técnico "${t.nombre}" ${t.activo ? 'desactivado' : 'activado'}`);
                    }}
                  />
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ── Vista Tabla ── */}
      {vista === 'tabla' && (
        <TecnicoTable
          tecnicos={tecnicos}
          statsTecnico={statsTecnico}
          onActualizar={(id, datos) => {
            actualizar(id, datos);
            mostrarToast('Técnico actualizado');
          }}
          onBorrar={(id) => {
            borrar(id);
            mostrarToast('Técnico eliminado');
          }}
          onToggle={(id) => {
            const t = tecnicos.find((t) => t.id === id);
            toggleActivo(id);
            mostrarToast(`Técnico "${t?.nombre}" ${t?.activo ? 'desactivado' : 'activado'}`);
          }}
        />
      )}

      {/* ── Modal editar ── */}
      {tecnicoEditando && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 50, backgroundColor: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
          onClick={() => setEditandoId(null)}
        >
          <div
            style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '28px', maxWidth: '500px', width: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.15)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', marginBottom: '20px' }}>
              Editar — {tecnicoEditando.nombre}
            </h3>
            <EditarTecnico
              tecnico={tecnicoEditando}
              onGuardar={(datos) => {
                actualizar(tecnicoEditando.id, datos);
                setEditandoId(null);
                mostrarToast('Técnico actualizado');
              }}
              onCancelar={() => setEditandoId(null)}
            />
          </div>
        </div>
      )}

      {/* ── Modal borrar ── */}
      {borrarId !== null && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 50, backgroundColor: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
          onClick={() => setBorrarId(null)}
        >
          <div
            style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '28px', maxWidth: '380px', width: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.15)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <FaUsers size={16} color="#ef4444" />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: '6px' }}>Eliminar técnico</h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>Esta acción es permanente.</p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setBorrarId(null)}
                style={{ padding: '8px 18px', fontSize: '13px', fontWeight: 500, color: '#64748b', backgroundColor: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                Cancelar
              </button>
              <button
                onClick={() => { borrar(borrarId); setBorrarId(null); mostrarToast('Técnico eliminado'); }}
                style={{ padding: '8px 18px', fontSize: '13px', fontWeight: 600, color: '#ffffff', backgroundColor: '#ef4444', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 100, backgroundColor: toast.ok ? '#0f172a' : '#ef4444', color: '#ffffff', padding: '12px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 500, boxShadow: '0 10px 30px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: toast.ok ? '#10b981' : '#ffffff', flexShrink: 0 }} />
          {toast.msg}
        </div>
      )}
    </div>
  );
}

// ─── Editar técnico (modal) ────────────────────────────

function EditarTecnico({ tecnico, onGuardar, onCancelar }: {
  tecnico: Tecnico;
  onGuardar: (datos: Partial<Tecnico>) => void;
  onCancelar: () => void;
}) {
  const { isMobile } = useBreakpoint();
  const [form, setForm] = useState(tecnico);

  const ESPECIALIDADES = [
    'Reparación general', 'Pantallas y displays', 'Placas madre',
    'Baterías y cargadores', 'Software y SO',
    'Redes y conectividad', 'Hardware avanzado',
  ];

  const inp = {
    width: '100%', height: '38px', padding: '0 12px', fontSize: '13px',
    border: '1.5px solid #e2e8f0', borderRadius: '8px',
    backgroundColor: '#ffffff', color: '#0f172a', outline: 'none',
    boxSizing: 'border-box' as const,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px' }}>
        <div>
          <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>Nombre *</label>
          <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} style={inp} />
        </div>
        <div>
          <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>Teléfono</label>
          <input type="tel" value={form.telefono || ''} onChange={(e) => setForm({ ...form, telefono: e.target.value })} style={inp} placeholder="809-000-0000" />
        </div>
        <div>
          <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>Correo</label>
          <input type="email" value={form.correo || ''} onChange={(e) => setForm({ ...form, correo: e.target.value })} style={inp} />
        </div>
        <div>
          <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>Especialidad</label>
          <select value={form.especialidad} onChange={(e) => setForm({ ...form, especialidad: e.target.value })} style={{ ...inp, cursor: 'pointer' }}>
            {ESPECIALIDADES.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>Notas</label>
          <textarea value={form.notas || ''} onChange={(e) => setForm({ ...form, notas: e.target.value })} rows={2}
            style={{ ...inp, height: 'auto', padding: '10px 12px', resize: 'none', lineHeight: '1.5' }} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
        <button onClick={onCancelar}
          style={{ padding: '8px 16px', fontSize: '13px', color: '#64748b', backgroundColor: 'transparent', border: '1.5px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }}>
          Cancelar
        </button>
        <button onClick={() => onGuardar(form)}
          style={{ padding: '8px 20px', fontSize: '13px', fontWeight: 600, color: '#ffffff', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <FaCheck size={12} /> Guardar cambios
        </button>
      </div>
    </div>
  );
}