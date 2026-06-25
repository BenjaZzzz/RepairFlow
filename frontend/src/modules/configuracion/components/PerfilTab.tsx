import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import { FaSave, FaLock, FaUser } from 'react-icons/fa';
import { useAuthStore, type Rol } from '../../../store/auth.store';
import api from '../../../services/api';

const ROL_LABEL: Record<Rol, string> = {
  ADMIN:     'Administrador',
  TECNICO:   'Técnico',
  RECEPCION: 'Recepción',
};

export default function PerfilTab() {
  const { isMobile } = useBreakpoint();
  const { usuario, setUsuario } = useAuthStore();

  const [perfil, setPerfil] = useState({
    nombre: usuario?.nombre ?? '',
    correo: usuario?.email  ?? '',
  });
  const [pass, setPass] = useState({ actual: '', nuevo: '', confirmar: '' });

  const [guardando,    setGuardando]    = useState(false);
  const [guardado,     setGuardado]     = useState(false);
  const [errorPerfil,  setErrorPerfil]  = useState('');
  const [cambiandoPass, setCambiandoPass] = useState(false);
  const [passGuardado, setPassGuardado] = useState(false);
  const [errorPass,    setErrorPass]    = useState('');

  const rolLabel = ROL_LABEL[usuario?.rol ?? 'TECNICO'];
  const inicial  = (usuario?.nombre ?? 'U').charAt(0).toUpperCase();

  const inp = {
    width: '100%', height: '38px', padding: '0 12px', fontSize: '13px',
    border: '1.5px solid #e2e8f0', borderRadius: '8px',
    backgroundColor: '#ffffff', color: '#0f172a', outline: 'none',
    boxSizing: 'border-box' as const,
  };

  const guardarPerfil = async () => {
    try {
      setGuardando(true);
      setErrorPerfil('');
      const res = await api.put('/auth/profile', { nombre: perfil.nombre, email: perfil.correo });
      setUsuario(res.data);
      setGuardado(true);
      setTimeout(() => setGuardado(false), 2500);
    } catch (err: any) {
      setErrorPerfil(err.response?.data?.message ?? 'Error al guardar');
    } finally {
      setGuardando(false);
    }
  };

  const cambiarPassword = async () => {
    if (!pass.actual) { setErrorPass('Ingresa tu contraseña actual'); return; }
    if (pass.nuevo.length < 6) { setErrorPass('La nueva contraseña debe tener al menos 6 caracteres'); return; }
    if (pass.nuevo !== pass.confirmar) { setErrorPass('Las contraseñas no coinciden'); return; }

    try {
      setCambiandoPass(true);
      setErrorPass('');
      await api.put('/auth/password', { actual: pass.actual, nuevo: pass.nuevo });
      setPass({ actual: '', nuevo: '', confirmar: '' });
      setPassGuardado(true);
      setTimeout(() => setPassGuardado(false), 2500);
    } catch (err: any) {
      setErrorPass(err.response?.data?.message ?? 'Error al cambiar contraseña');
    } finally {
      setCambiandoPass(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* Avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', fontWeight: 800, color: '#ffffff' }}>
          {inicial}
        </div>
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>{usuario?.nombre ?? '…'}</h3>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>{rolLabel}</p>
        </div>
      </div>

      {/* Datos personales */}
      <Seccion titulo="Datos personales" icon={<FaUser size={13} color="#3b82f6" />}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '14px' }}>
          <Campo label="Nombre completo">
            <input type="text" value={perfil.nombre} onChange={(e) => setPerfil({ ...perfil, nombre: e.target.value })} style={inp} />
          </Campo>
          <Campo label="Correo electrónico">
            <input type="email" value={perfil.correo} onChange={(e) => setPerfil({ ...perfil, correo: e.target.value })} style={inp} />
          </Campo>
          <Campo label="Rol">
            <input type="text" value={rolLabel} disabled style={{ ...inp, backgroundColor: '#f8fafc', color: '#94a3b8' }} />
          </Campo>
        </div>
        {errorPerfil && <p style={{ fontSize: '12px', color: '#ef4444', marginTop: '6px' }}>⚠ {errorPerfil}</p>}
        <button
          onClick={guardarPerfil}
          disabled={guardando}
          style={{ display: 'flex', alignItems: 'center', gap: '7px', marginTop: '14px', padding: '9px 20px', fontSize: '13px', fontWeight: 600, color: '#ffffff', background: guardado ? '#10b981' : 'linear-gradient(135deg, #3b82f6, #6366f1)', border: 'none', borderRadius: '8px', cursor: guardando ? 'not-allowed' : 'pointer', opacity: guardando ? 0.7 : 1 }}
        >
          <FaSave size={13} /> {guardado ? '¡Guardado!' : guardando ? 'Guardando…' : 'Guardar perfil'}
        </button>
      </Seccion>

      {/* Cambiar contraseña */}
      <Seccion titulo="Cambiar contraseña" icon={<FaLock size={13} color="#8b5cf6" />}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 1fr', gap: '14px' }}>
          <Campo label="Contraseña actual">
            <input type="password" value={pass.actual} onChange={(e) => setPass({ ...pass, actual: e.target.value })} placeholder="••••••" style={inp} />
          </Campo>
          <Campo label="Nueva contraseña">
            <input type="password" value={pass.nuevo} onChange={(e) => setPass({ ...pass, nuevo: e.target.value })} placeholder="••••••" style={inp} />
          </Campo>
          <Campo label="Confirmar contraseña">
            <input type="password" value={pass.confirmar} onChange={(e) => setPass({ ...pass, confirmar: e.target.value })} placeholder="••••••" style={inp} />
          </Campo>
        </div>
        {errorPass    && <p style={{ fontSize: '12px', color: '#ef4444', marginTop: '6px' }}>⚠ {errorPass}</p>}
        {passGuardado && <p style={{ fontSize: '12px', color: '#10b981', marginTop: '6px' }}>✓ Contraseña actualizada</p>}
        <button
          onClick={cambiarPassword}
          disabled={cambiandoPass}
          style={{ display: 'flex', alignItems: 'center', gap: '7px', marginTop: '14px', padding: '9px 20px', fontSize: '13px', fontWeight: 600, color: '#ffffff', backgroundColor: '#8b5cf6', border: 'none', borderRadius: '8px', cursor: cambiandoPass ? 'not-allowed' : 'pointer', opacity: cambiandoPass ? 0.7 : 1 }}
        >
          <FaLock size={13} /> {cambiandoPass ? 'Cambiando…' : 'Cambiar contraseña'}
        </button>
      </Seccion>
    </div>
  );
}

function Seccion({ titulo, icon, children }: { titulo: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
        {icon}
        <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>{titulo}</h4>
      </div>
      {children}
    </div>
  );
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>{label}</label>
      {children}
    </div>
  );
}