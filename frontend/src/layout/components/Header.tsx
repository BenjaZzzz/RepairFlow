import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, type Rol } from '../../store/auth.store';
import { FaBars } from 'react-icons/fa';

const ROL_LABEL: Record<Rol, string> = {
  ADMIN:     'Administrador',
  TECNICO:   'Técnico',
  RECEPCION: 'Recepción',
};
import { useEquipos } from '../../modules/equipos/hooks/useEquipos';
import { useClientes } from '../../modules/clientes/hooks/useClientes';
import { useReparaciones } from '../../modules/reparaciones/hooks/useReparaciones';
import {
  FaSearch, FaBell, FaLaptop, FaUserFriends,
  FaTools, FaSignOutAlt, FaUser, FaCog,
  FaTimes, FaChevronRight,
} from 'react-icons/fa';

// ─── Búsqueda global ──────────────────────────────────

type ResultadoBusqueda = {
  id: string;
  tipo: 'equipo' | 'cliente' | 'reparacion';
  titulo: string;
  subtitulo: string;
  ruta: string;
};

function useBusquedaGlobal(query: string) {
  const { equipos }      = useEquipos();
  const { clientes }     = useClientes();
  const { reparaciones } = useReparaciones();

  if (!query.trim() || query.length < 2) return [];

  const q = query.toLowerCase();
  const resultados: ResultadoBusqueda[] = [];

  // Equipos
  equipos
    .filter((e) =>
      [e.marca, e.modelo, e.serial, e.clienteNombre, String(e.id)]
        .some((v) => (v || '').toLowerCase().includes(q))
    )
    .slice(0, 3)
    .forEach((e) =>
      resultados.push({
        id: `eq-${e.id}`,
        tipo: 'equipo',
        titulo: `${e.marca} ${e.modelo}`,
        subtitulo: `Serial: ${e.serial}${e.clienteNombre ? ` · ${e.clienteNombre}` : ''}`,
        ruta: '/equipos',
      })
    );

  // Clientes
  clientes
    .filter((c) =>
      [c.nombre, c.telefono, c.cedula, c.correo]
        .some((v) => (v || '').toLowerCase().includes(q))
    )
    .slice(0, 3)
    .forEach((c) =>
      resultados.push({
        id: `cl-${c.id}`,
        tipo: 'cliente',
        titulo: c.nombre,
        subtitulo: `${c.telefono}${c.ciudad ? ` · ${c.ciudad}` : ''}`,
        ruta: '/clientes',
      })
    );

  // Reparaciones
  reparaciones
    .filter((r) =>
      [r.equipoDescripcion, r.clienteNombre, r.falla, String(r.id)]
        .some((v) => (v || '').toLowerCase().includes(q))
    )
    .slice(0, 3)
    .forEach((r) =>
      resultados.push({
        id: `rep-${r.id}`,
        tipo: 'reparacion',
        titulo: `#${r.id} · ${r.equipoDescripcion}`,
        subtitulo: `${r.clienteNombre} · ${r.falla}`,
        ruta: '/reparaciones',
      })
    );

  return resultados;
}

// ─── Notificaciones ───────────────────────────────────

function useNotificaciones() {
  const { equipos }      = useEquipos();
  const { reparaciones } = useReparaciones();

  const notifs = [];

  // Equipos sin técnico asignado
  const sinTecnico = equipos.filter((e) => !e.tecnico || e.tecnico.trim() === '');
  if (sinTecnico.length > 0) {
    notifs.push({
      id: 'sin-tecnico',
      tipo: 'warning' as const,
      titulo: 'Equipos sin técnico',
      descripcion: `${sinTecnico.length} equipo${sinTecnico.length > 1 ? 's' : ''} sin técnico asignado`,
      ruta: '/equipos',
    });
  }

  // Reparaciones urgentes pendientes
  const urgentes = reparaciones.filter(
    (r) => r.prioridad === 'urgente' && r.estado !== 'finalizada' && r.estado !== 'cancelada'
  );
  if (urgentes.length > 0) {
    notifs.push({
      id: 'urgentes',
      tipo: 'error' as const,
      titulo: 'Reparaciones urgentes',
      descripcion: `${urgentes.length} reparación${urgentes.length > 1 ? 'es' : ''} marcada${urgentes.length > 1 ? 's' : ''} como urgente`,
      ruta: '/reparaciones',
    });
  }

  // Reparaciones esperando repuesto
  const esperando = reparaciones.filter((r) => r.estado === 'esperando_repuesto');
  if (esperando.length > 0) {
    notifs.push({
      id: 'esperando',
      tipo: 'info' as const,
      titulo: 'Esperando repuestos',
      descripcion: `${esperando.length} reparación${esperando.length > 1 ? 'es' : ''} en espera de repuesto`,
      ruta: '/reparaciones',
    });
  }

  // Equipos recibidos sin enviar al taller
  const recibidos = equipos.filter((e) => e.estado === 'recibido');
  if (recibidos.length > 0) {
    notifs.push({
      id: 'recibidos',
      tipo: 'info' as const,
      titulo: 'Equipos recibidos',
      descripcion: `${recibidos.length} equipo${recibidos.length > 1 ? 's' : ''} pendiente${recibidos.length > 1 ? 's' : ''} de enviar al taller`,
      ruta: '/equipos',
    });
  }

  return notifs;
}

// ─── Header principal ─────────────────────────────────

interface HeaderProps {
  isMobileLayout: boolean;
  onMenuClick: () => void;
}

export default function Header({ isMobileLayout, onMenuClick }: HeaderProps) {
  const logout   = useAuthStore((s) => s.logout);
  const usuario  = useAuthStore((s) => s.usuario);
  const navigate = useNavigate();

  const inicial    = (usuario?.nombre ?? 'U').charAt(0).toUpperCase();
  const rolLabel   = ROL_LABEL[usuario?.rol ?? 'TECNICO'] ?? '';

  const [query, setQuery]             = useState('');
  const [busquedaAbierta, setBusquedaAbierta] = useState(false);
  const [notifAbierta, setNotifAbierta]       = useState(false);
  const [perfilAbierto, setPerfilAbierto]     = useState(false);

  const busquedaRef = useRef<HTMLDivElement>(null);
  const notifRef    = useRef<HTMLDivElement>(null);
  const perfilRef   = useRef<HTMLDivElement>(null);

  const resultados     = useBusquedaGlobal(query);
  const notificaciones = useNotificaciones();

  // Cerrar dropdowns al hacer click fuera
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (busquedaRef.current && !busquedaRef.current.contains(e.target as Node)) setBusquedaAbierta(false);
      if (notifRef.current    && !notifRef.current.contains(e.target as Node))    setNotifAbierta(false);
      if (perfilRef.current   && !perfilRef.current.contains(e.target as Node))   setPerfilAbierto(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const irA = (ruta: string) => {
    navigate(ruta);
    setBusquedaAbierta(false);
    setNotifAbierta(false);
    setQuery('');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const TIPO_ICON = {
    equipo:     <FaLaptop size={12} color="#3b82f6" />,
    cliente:    <FaUserFriends size={12} color="#8b5cf6" />,
    reparacion: <FaTools size={12} color="#f59e0b" />,
  };

  const TIPO_LABEL = {
    equipo: 'Equipo', cliente: 'Cliente', reparacion: 'Reparación',
  };

  const TIPO_COLOR = {
    equipo: { bg: '#eff6ff', color: '#3b82f6' },
    cliente: { bg: '#f5f3ff', color: '#8b5cf6' },
    reparacion: { bg: '#fffbeb', color: '#f59e0b' },
  };

  const NOTIF_COLOR = {
    warning: { bg: '#fffbeb', color: '#f59e0b', dot: '#f59e0b' },
    error:   { bg: '#fef2f2', color: '#ef4444', dot: '#ef4444' },
    info:    { bg: '#eff6ff', color: '#3b82f6', dot: '#3b82f6' },
  };

  return (
    <header style={{
      height: '56px', backgroundColor: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between',
      padding: isMobileLayout ? '0 12px' : '0 24px',
      position: 'sticky', top: 0, zIndex: 20, flexShrink: 0,
      gap: '8px',
    }}>

      {/* ── Hamburger en mobile ── */}
      {isMobileLayout && (
        <button
          onClick={onMenuClick}
          style={{
            width: '36px', height: '36px', borderRadius: '8px', flexShrink: 0,
            border: '1px solid #e2e8f0', backgroundColor: 'transparent',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#64748b',
          }}
        >
          <FaBars size={15} />
        </button>
      )}

      {/* ── Búsqueda global ── */}
      <div ref={busquedaRef} style={{ position: 'relative', flex: 1, maxWidth: isMobileLayout ? '100%' : '320px' }}>
        <FaSearch size={12} color="#94a3b8"
          style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setBusquedaAbierta(true); }}
          onFocus={() => setBusquedaAbierta(true)}
          placeholder="Buscar equipos, clientes, reparaciones…"
          style={{
            width: '100%', height: '36px', paddingLeft: '34px',
            paddingRight: query ? '32px' : '12px',
            fontSize: '13px', border: '1.5px solid #e2e8f0',
            borderRadius: '8px', backgroundColor: '#f8fafc',
            color: '#0f172a', outline: 'none', boxSizing: 'border-box',
            transition: 'border-color 0.15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#cbd5e1')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#e2e8f0')}
        />
        {query && (
          <button onClick={() => { setQuery(''); setBusquedaAbierta(false); }}
            style={{
              position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '4px',
            }}>
            <FaTimes size={11} />
          </button>
        )}

        {/* Dropdown búsqueda */}
        {busquedaAbierta && query.length >= 2 && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
            backgroundColor: '#ffffff', borderRadius: '12px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.12)', border: '1px solid #e2e8f0',
            overflow: 'hidden', zIndex: 50,
          }}>
            {resultados.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                Sin resultados para "{query}"
              </div>
            ) : (
              <>
                {resultados.map((r) => {
                  const tc = TIPO_COLOR[r.tipo];
                  return (
                    <button key={r.id} onClick={() => irA(r.ruta)}
                      style={{
                        width: '100%', padding: '10px 14px', border: 'none',
                        backgroundColor: 'transparent', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: '10px',
                        borderBottom: '1px solid #f8fafc', textAlign: 'left',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <div style={{
                        width: '30px', height: '30px', borderRadius: '8px', flexShrink: 0,
                        backgroundColor: tc.bg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {TIPO_ICON[r.tipo]}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{r.titulo}</div>
                        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '1px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.subtitulo}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                        <span style={{
                          padding: '2px 8px', borderRadius: '20px', fontSize: '10px', fontWeight: 600,
                          backgroundColor: tc.bg, color: tc.color,
                        }}>
                          {TIPO_LABEL[r.tipo]}
                        </span>
                        <FaChevronRight size={9} color="#cbd5e1" />
                      </div>
                    </button>
                  );
                })}
                <div style={{ padding: '8px 14px', fontSize: '11px', color: '#94a3b8', backgroundColor: '#f8fafc', borderTop: '1px solid #f1f5f9' }}>
                  {resultados.length} resultado{resultados.length !== 1 ? 's' : ''} · presiona Enter para ir
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* ── Acciones derecha ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>

        {/* Notificaciones */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button onClick={() => { setNotifAbierta(!notifAbierta); setPerfilAbierto(false); }}
            style={{
              position: 'relative', width: '36px', height: '36px', borderRadius: '8px',
              border: `1px solid ${notifAbierta ? '#3b82f6' : '#e2e8f0'}`,
              backgroundColor: notifAbierta ? '#eff6ff' : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: notifAbierta ? '#3b82f6' : '#64748b',
            }}>
            <FaBell size={15} />
            {notificaciones.length > 0 && (
              <span style={{
                position: 'absolute', top: '6px', right: '6px',
                width: '8px', height: '8px',
                backgroundColor: '#ef4444', borderRadius: '50%',
                border: '1.5px solid #ffffff',
              }} />
            )}
          </button>

          {/* Dropdown notificaciones */}
          {notifAbierta && (
            <div style={{
              position: 'fixed', top: '62px', right: isMobileLayout ? '8px' : '0',
              width: isMobileLayout ? 'calc(100vw - 16px)' : '320px',
              maxWidth: '320px',
              backgroundColor: '#ffffff', borderRadius: '12px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.12)', border: '1px solid #e2e8f0',
              overflow: 'hidden', zIndex: 50,
            }}>
              <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>Notificaciones</span>
                {notificaciones.length > 0 && (
                  <span style={{
                    padding: '2px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: 700,
                    backgroundColor: '#fef2f2', color: '#ef4444',
                  }}>
                    {notificaciones.length} nueva{notificaciones.length !== 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {notificaciones.length === 0 ? (
                <div style={{ padding: '32px', textAlign: 'center' }}>
                  <FaBell size={24} color="#cbd5e1" style={{ margin: '0 auto 8px' }} />
                  <p style={{ fontSize: '13px', color: '#94a3b8' }}>Todo en orden</p>
                </div>
              ) : (
                notificaciones.map((n) => {
                  const nc = NOTIF_COLOR[n.tipo];
                  return (
                    <button key={n.id} onClick={() => irA(n.ruta)}
                      style={{
                        width: '100%', padding: '12px 16px', border: 'none',
                        backgroundColor: 'transparent', cursor: 'pointer',
                        display: 'flex', alignItems: 'flex-start', gap: '10px',
                        borderBottom: '1px solid #f8fafc', textAlign: 'left',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <div style={{ paddingTop: '3px', flexShrink: 0 }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: nc.dot, display: 'block' }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{n.titulo}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{n.descripcion}</div>
                      </div>
                      <FaChevronRight size={10} color="#cbd5e1" style={{ marginTop: '3px', flexShrink: 0 }} />
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Separador */}
        <div style={{ width: '1px', height: '24px', backgroundColor: '#e2e8f0', margin: '0 4px' }} />

        {/* Perfil */}
        <div ref={perfilRef} style={{ position: 'relative' }}>
          <button onClick={() => { setPerfilAbierto(!perfilAbierto); setNotifAbierta(false); }}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '4px 8px 4px 4px', borderRadius: '8px',
              border: `1px solid ${perfilAbierto ? '#3b82f6' : '#e2e8f0'}`,
              backgroundColor: perfilAbierto ? '#eff6ff' : 'transparent',
              cursor: 'pointer',
            }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '6px',
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '13px', fontWeight: 700, color: '#ffffff', flexShrink: 0,
            }}>
              {inicial}
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a', lineHeight: 1.2 }}>{usuario?.nombre ?? '…'}</div>
              <div style={{ fontSize: '10px', color: '#94a3b8', lineHeight: 1.2 }}>{rolLabel}</div>
            </div>
          </button>

          {/* Dropdown perfil */}
          {perfilAbierto && (
            <div style={{
              position: 'fixed', top: '62px', right: isMobileLayout ? '8px' : '0',
              width: '220px', backgroundColor: '#ffffff', borderRadius: '12px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.12)', border: '1px solid #e2e8f0',
              overflow: 'hidden', zIndex: 50,
            }}>
              {/* Info usuario */}
              <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '8px',
                    background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '16px', fontWeight: 700, color: '#ffffff',
                  }}>
                    {inicial}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{usuario?.nombre ?? '…'}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{usuario?.email ?? ''}</div>
                  </div>
                </div>
              </div>

              {/* Opciones */}
              {[
                { icon: FaUser,      label: 'Mi perfil',      ruta: '/configuracion' },
                { icon: FaCog,       label: 'Configuración',  ruta: '/configuracion' },
              ].map(({ icon: Icon, label, ruta }) => (
                <button key={label} onClick={() => { irA(ruta); setPerfilAbierto(false); }}
                  style={{
                    width: '100%', padding: '10px 16px', border: 'none',
                    backgroundColor: 'transparent', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '10px',
                    borderBottom: '1px solid #f8fafc', textAlign: 'left',
                    fontSize: '13px', color: '#475569',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <Icon size={13} color="#94a3b8" />
                  {label}
                </button>
              ))}

              {/* Cerrar sesión */}
              <button onClick={handleLogout}
                style={{
                  width: '100%', padding: '10px 16px', border: 'none',
                  backgroundColor: 'transparent', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '10px',
                  textAlign: 'left', fontSize: '13px', color: '#ef4444',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fef2f2')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <FaSignOutAlt size={13} color="#ef4444" />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}