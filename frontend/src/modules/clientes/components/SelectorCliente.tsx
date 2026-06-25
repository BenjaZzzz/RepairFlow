import { useState, useRef, useEffect } from 'react';
import type { Cliente } from '../types/cliente.types';
import { FaSearch, FaUser, FaPlus, FaTimes } from 'react-icons/fa';

interface Props {
  clientes: Cliente[];
  seleccionado: Cliente | null;
  onSeleccionar: (cliente: Cliente | null) => void;
  error?: boolean;
}

export default function SelectorCliente({ clientes, seleccionado, onSeleccionar, error }: Props) {
  const [busqueda, setBusqueda] = useState('');
  const [abierto, setAbierto]   = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const filtrados = clientes.filter((c) => {
    const q = busqueda.toLowerCase();
    return [c.nombre, c.telefono, c.cedula, c.correo]
      .some((v) => (v || '').toLowerCase().includes(q));
  }).slice(0, 6);

  const limpiar = () => {
    onSeleccionar(null);
    setBusqueda('');
  };

  // Si hay cliente seleccionado, mostrar resumen
  if (seleccionado) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        padding: '8px 12px', borderRadius: '8px',
        border: '1.5px solid #3b82f6', backgroundColor: '#eff6ff',
      }}>
        <div style={{
          width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
          background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '14px', fontWeight: 700, color: '#ffffff',
        }}>
          {seleccionado.nombre.charAt(0).toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: '13px', color: '#1d4ed8' }}>{seleccionado.nombre}</div>
          <div style={{ fontSize: '11px', color: '#3b82f6', marginTop: '1px' }}>
            {seleccionado.telefono}{seleccionado.correo ? ` · ${seleccionado.correo}` : ''}
          </div>
        </div>
        <button onClick={limpiar} style={{
          width: '24px', height: '24px', borderRadius: '6px', border: 'none',
          backgroundColor: '#dbeafe', color: '#3b82f6', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <FaTimes size={10} />
        </button>
      </div>
    );
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        <FaSearch size={12} color="#94a3b8"
          style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => { setBusqueda(e.target.value); setAbierto(true); }}
          onFocus={() => setAbierto(true)}
          placeholder="Buscar cliente por nombre, teléfono, cédula…"
          style={{
            width: '100%', height: '38px', paddingLeft: '34px', paddingRight: '12px',
            fontSize: '13px', border: `1.5px solid ${error ? '#fca5a5' : '#e2e8f0'}`,
            borderRadius: '8px', backgroundColor: error ? '#fff5f5' : '#ffffff',
            color: '#0f172a', outline: 'none', boxSizing: 'border-box',
          }}
        />
      </div>

      {abierto && (
        <div style={{
          position: 'absolute', zIndex: 40, top: 'calc(100% + 4px)', left: 0, right: 0,
          backgroundColor: '#ffffff', borderRadius: '10px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.12)', border: '1px solid #e2e8f0',
          overflow: 'hidden',
        }}>
          {/* Sin resultados */}
          {filtrados.length === 0 && (
            <div style={{ padding: '16px', textAlign: 'center' }}>
              <FaUser size={20} color="#cbd5e1" style={{ margin: '0 auto 6px' }} />
              <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '10px' }}>
                {busqueda ? 'No se encontró ningún cliente' : 'Escribe para buscar clientes'}
              </p>
            </div>
          )}

          {/* Resultados */}
          {filtrados.map((c) => (
            <button key={c.id}
              onClick={() => { onSeleccionar(c); setAbierto(false); setBusqueda(''); }}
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
                width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
                background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '13px', fontWeight: 700, color: '#ffffff',
              }}>
                {c.nombre.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '13px', color: '#0f172a' }}>{c.nombre}</div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '1px' }}>
                  {c.telefono}{c.cedula ? ` · ${c.cedula}` : ''}{c.ciudad ? ` · ${c.ciudad}` : ''}
                </div>
              </div>
              <FaPlus size={11} color="#94a3b8" />
            </button>
          ))}

          {/* Hint total */}
          {clientes.length > 6 && busqueda === '' && (
            <div style={{ padding: '8px 14px', fontSize: '11px', color: '#94a3b8', borderTop: '1px solid #f1f5f9' }}>
              {clientes.length} clientes en total · escribe para filtrar
            </div>
          )}
        </div>
      )}
    </div>
  );
}
