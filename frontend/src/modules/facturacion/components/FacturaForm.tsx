import { useState } from 'react';
import { useBreakpoint } from '../../../hooks/useBreakpoint';
import type { Factura, LineaFactura } from '../types/facturacion.types';
import type { Cliente } from '../../clientes/types/cliente.types';
import { ESTADOS_FACTURA, METODOS_PAGO, ITBIS_RATE } from '../constants/facturacion.constants';
import { useClientes } from '../../clientes/hooks/useClientes';
import { useInventario } from '../../inventario/hooks/useInventario';
import SelectorCliente from '../../clientes/components/SelectorCliente';
import { FaPlus, FaTrash } from 'react-icons/fa';

const hoy = () => new Date().toISOString().split('T')[0];

const LINEA_VACIA: Omit<LineaFactura, 'id'> = {
  descripcion: '',
  cantidad: 1,
  precioUnitario: 0,
  descuento: 0,
  subtotal: 0,
};

const calcularLinea = (l: Omit<LineaFactura, 'id'>): number => {
  const bruto = l.cantidad * l.precioUnitario;
  return bruto - (bruto * (l.descuento / 100));
};

interface Props {
  onSubmit: (datos: Omit<Factura, 'id' | 'numero'>) => void;
  onCancelar: () => void;
}

export default function FacturaForm({ onSubmit, onCancelar }: Props) {
  const { isMobile } = useBreakpoint();
  const cols = isMobile ? 1 : 4;
  const sp = (n: number): React.CSSProperties => ({ gridColumn: `span ${isMobile ? 1 : n}` });
  const { clientes }  = useClientes();
  const { productos } = useInventario();

  const [clienteSeleccionado, setClienteSeleccionado] = useState<Cliente | null>(null);
  const [clienteNombre, setClienteNombre]   = useState('');
  const [clienteTel, setClienteTel]         = useState('');
  const [clienteCedula, setClienteCedula]   = useState('');
  const [clienteDir, setClienteDir]         = useState('');
  const [lineas, setLineas]                 = useState<LineaFactura[]>([{ id: 1, ...LINEA_VACIA }]);
  const [descuentoGlobal, setDescuentoGlobal] = useState(0);
  const [aplicarITBIS, setAplicarITBIS]     = useState(true);
  const [metodoPago, setMetodoPago]         = useState<Factura['metodoPago']>('efectivo');
  const [estado, setEstado]                 = useState<Factura['estado']>('emitida');
  const [fechaEmision, setFechaEmision]     = useState(hoy());
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [notas, setNotas]                   = useState('');
  const [errores, setErrores]               = useState<Record<string, boolean>>({});

  // Totales
  const subtotalLineas = lineas.reduce((acc, l) => acc + calcularLinea(l), 0);
  const descuentoAmt   = subtotalLineas * (descuentoGlobal / 100);
  const baseImponible  = subtotalLineas - descuentoAmt;
  const itbisAmt       = aplicarITBIS ? baseImponible * ITBIS_RATE : 0;
  const total          = baseImponible + itbisAmt;

  const handleSeleccionarCliente = (c: Cliente | null) => {
    setClienteSeleccionado(c);
    if (c) {
      setClienteNombre(c.nombre);
      setClienteTel(c.telefono || '');
      setClienteCedula(c.cedula || c.rnc || '');
      setClienteDir(c.direccion || '');
    } else {
      setClienteNombre('');
      setClienteTel('');
      setClienteCedula('');
      setClienteDir('');
    }
  };

  const agregarLinea = () => {
    const nuevoId = Math.max(...lineas.map((l) => l.id)) + 1;
    setLineas([...lineas, { id: nuevoId, ...LINEA_VACIA }]);
  };

  const actualizarLinea = (id: number, campo: string, valor: unknown) => {
    setLineas(lineas.map((l) => {
      if (l.id !== id) return l;
      const actualizada = { ...l, [campo]: valor };
      return { ...actualizada, subtotal: calcularLinea(actualizada) };
    }));
  };

  const eliminarLinea = (id: number) => {
    if (lineas.length === 1) return;
    setLineas(lineas.filter((l) => l.id !== id));
  };

  const cargarProducto = (lineaId: number, productoId: string) => {
    const prod = productos.find((p) => String(p.id) === productoId);
    if (!prod) return;
    setLineas(lineas.map((l) => {
      if (l.id !== lineaId) return l;
      const actualizada = { ...l, descripcion: prod.nombre, precioUnitario: prod.precioVenta };
      return { ...actualizada, subtotal: calcularLinea(actualizada) };
    }));
  };

  const validar = () => {
    const e: Record<string, boolean> = {};
    if (!clienteNombre.trim()) e.clienteNombre = true;
    if (lineas.every((l) => !l.descripcion.trim())) e.lineas = true;
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const enviar = () => {
    if (!validar()) return;
    onSubmit({
      clienteId: clienteSeleccionado?.id,
      clienteNombre,
      clienteTelefono: clienteTel,
      clienteCedula,
      clienteDireccion: clienteDir,
      lineas: lineas.map((l) => ({ ...l, subtotal: calcularLinea(l) })),
      subtotal: subtotalLineas,
      descuentoGlobal,
      itbis: itbisAmt,
      total,
      metodoPago,
      estado,
      fechaEmision,
      fechaVencimiento: fechaVencimiento || undefined,
      notas: notas || undefined,
    });
  };

  const inp = (error = false) => ({
    width: '100%', height: '36px', padding: '0 10px', fontSize: '13px',
    border: `1.5px solid ${error ? '#fca5a5' : '#e2e8f0'}`,
    borderRadius: '8px', backgroundColor: error ? '#fff5f5' : '#ffffff',
    color: '#0f172a', outline: 'none', boxSizing: 'border-box' as const,
  });

  const fmtRD = (n: number) => `RD$${n.toLocaleString('es-DO', { minimumFractionDigits: 2 })}`;

  return (
    <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>

      {/* Header */}
      <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>Nueva factura</h2>
          <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>El número se genera automáticamente</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <select value={estado} onChange={(e) => setEstado(e.target.value as Factura['estado'])}
            style={{ ...inp(), width: 'auto', cursor: 'pointer' }}>
            {ESTADOS_FACTURA.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
          </select>
        </div>
      </div>

      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Sección cliente */}
        <Seccion titulo="Cliente">
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px' }}>
            <div style={{ gridColumn: isMobile ? 'span 1' : 'span 2' }}>
              <SelectorCliente
                clientes={clientes}
                seleccionado={clienteSeleccionado}
                onSeleccionar={handleSeleccionarCliente}
                error={errores.clienteNombre}
              />
            </div>
            {!clienteSeleccionado && (
              <>
                <Campo label="Nombre / Razón social" requerido error={errores.clienteNombre}>
                  <input type="text" value={clienteNombre}
                    onChange={(e) => setClienteNombre(e.target.value)}
                    placeholder="Cliente" style={inp(errores.clienteNombre)} />
                </Campo>
                <Campo label="Teléfono">
                  <input type="tel" value={clienteTel}
                    onChange={(e) => setClienteTel(e.target.value)}
                    placeholder="809-000-0000" style={inp()} />
                </Campo>
              </>
            )}
            <Campo label="Cédula / RNC">
              <input type="text" value={clienteCedula}
                onChange={(e) => setClienteCedula(e.target.value)}
                placeholder="000-0000000-0" style={inp()} />
            </Campo>
            <Campo label="Dirección">
              <input type="text" value={clienteDir}
                onChange={(e) => setClienteDir(e.target.value)}
                placeholder="Dirección del cliente" style={inp()} />
            </Campo>
          </div>
        </Seccion>

        {/* Sección fechas y pago */}
        <Seccion titulo="Información de pago">
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '12px' }}>
            <Campo label="Fecha de emisión">
              <input type="date" value={fechaEmision}
                onChange={(e) => setFechaEmision(e.target.value)} style={inp()} />
            </Campo>
            <Campo label="Fecha de vencimiento">
              <input type="date" value={fechaVencimiento}
                onChange={(e) => setFechaVencimiento(e.target.value)} style={inp()} />
            </Campo>
            <Campo label="Método de pago" style={sp(2)}>
              <div style={{ display: 'flex', gap: '6px' }}>
                {METODOS_PAGO.map((m) => {
                  const activo = metodoPago === m.id;
                  return (
                    <button key={m.id} type="button" onClick={() => setMetodoPago(m.id as Factura['metodoPago'])}
                      style={{
                        flex: 1, height: '36px', borderRadius: '8px', fontSize: '12px', fontWeight: 500,
                        border: `1.5px solid ${activo ? '#3b82f6' : '#e2e8f0'}`,
                        backgroundColor: activo ? '#eff6ff' : '#ffffff',
                        color: activo ? '#3b82f6' : '#64748b', cursor: 'pointer',
                      }}>
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </Campo>
          </div>
        </Seccion>

        {/* Líneas de factura */}
        <Seccion titulo="Productos y servicios">
          {errores.lineas && (
            <p style={{ fontSize: '12px', color: '#ef4444', marginBottom: '8px' }}>⚠ Agrega al menos un producto o servicio</p>
          )}

          {/* Header tabla */}
          <div style={{ overflowX: isMobile ? 'auto' : 'visible' }}>
          <div style={{ minWidth: isMobile ? '560px' : 'unset' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 32px', gap: '8px', marginBottom: '6px' }}>
            {['Descripción', 'Cantidad', 'Precio unit.', 'Desc. %', 'Subtotal', ''].map((h) => (
              <div key={h} style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{h}</div>
            ))}
          </div>

          {/* Líneas */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {lineas.map((l) => (
              <div key={l.id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 32px', gap: '8px', alignItems: 'center' }}>

                {/* Descripción con selector de producto */}
                <div style={{ display: 'flex', gap: '4px' }}>
                  <input
                    type="text"
                    value={l.descripcion}
                    onChange={(e) => actualizarLinea(l.id, 'descripcion', e.target.value)}
                    placeholder="Servicio o producto…"
                    style={{ ...inp(), flex: 1 }}
                  />
                  <select
                    onChange={(e) => cargarProducto(l.id, e.target.value)}
                    defaultValue=""
                    style={{ height: '36px', padding: '0 6px', fontSize: '11px', border: '1.5px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc', color: '#475569', cursor: 'pointer', outline: 'none', maxWidth: '100px' }}
                  >
                    <option value="">Del inv.</option>
                    {productos.map((p) => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                  </select>
                </div>

                <input type="number" value={l.cantidad} min="1"
                  onChange={(e) => actualizarLinea(l.id, 'cantidad', Number(e.target.value))}
                  style={inp()} />

                <input type="number" value={l.precioUnitario} min="0"
                  onChange={(e) => actualizarLinea(l.id, 'precioUnitario', Number(e.target.value))}
                  style={inp()} />

                <input type="number" value={l.descuento} min="0" max="100"
                  onChange={(e) => actualizarLinea(l.id, 'descuento', Number(e.target.value))}
                  style={inp()} />

                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a', textAlign: 'right' }}>
                  {fmtRD(calcularLinea(l))}
                </div>

                <button onClick={() => eliminarLinea(l.id)}
                  style={{ width: '32px', height: '32px', borderRadius: '6px', border: '1px solid #fee2e2', backgroundColor: '#fff5f5', color: '#ef4444', cursor: lineas.length === 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: lineas.length === 1 ? 0.4 : 1 }}>
                  <FaTrash size={11} />
                </button>
              </div>
            ))}
          </div>

          <button onClick={agregarLinea} style={{
            marginTop: '10px', display: 'flex', alignItems: 'center', gap: '6px',
            padding: '7px 14px', fontSize: '12px', fontWeight: 600,
            color: '#3b82f6', backgroundColor: '#eff6ff',
            border: '1.5px dashed #93c5fd', borderRadius: '8px', cursor: 'pointer',
          }}>
            <FaPlus size={11} /> Agregar línea
          </button>
          </div>
          </div>
        </Seccion>

        {/* Totales */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>

          {/* Notas */}
          <Campo label="Notas">
            <textarea rows={3} value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Condiciones, términos, observaciones…"
              style={{ ...inp(), height: 'auto', padding: '10px', resize: 'none', lineHeight: '1.5' }} />
          </Campo>

          {/* Resumen totales */}
          <div style={{ backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <FilaTotal label="Subtotal" valor={fmtRD(subtotalLineas)} />

            {/* Descuento global */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', color: '#475569' }}>Descuento global (%)</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input type="number" value={descuentoGlobal} min="0" max="100"
                  onChange={(e) => setDescuentoGlobal(Number(e.target.value))}
                  style={{ width: '60px', height: '30px', padding: '0 8px', fontSize: '12px', border: '1.5px solid #e2e8f0', borderRadius: '6px', outline: 'none', textAlign: 'center' }} />
                <span style={{ fontSize: '13px', color: '#ef4444', fontWeight: 600 }}>-{fmtRD(descuentoAmt)}</span>
              </div>
            </div>

            {descuentoGlobal > 0 && <FilaTotal label="Base imponible" valor={fmtRD(baseImponible)} />}

            {/* ITBIS */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => setAplicarITBIS(!aplicarITBIS)}
                  style={{
                    width: '36px', height: '20px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                    backgroundColor: aplicarITBIS ? '#3b82f6' : '#cbd5e1', position: 'relative', transition: 'all 0.2s',
                  }}>
                  <span style={{
                    position: 'absolute', top: '2px', left: aplicarITBIS ? '18px' : '2px',
                    width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#ffffff',
                    transition: 'left 0.2s',
                  }} />
                </button>
                <span style={{ fontSize: '13px', color: '#475569' }}>ITBIS (18%)</span>
              </div>
              <span style={{ fontSize: '13px', color: '#475569' }}>{fmtRD(itbisAmt)}</span>
            </div>

            <div style={{ height: '1px', backgroundColor: '#e2e8f0' }} />

            {/* Total */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>TOTAL</span>
              <span style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px' }}>{fmtRD(total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        padding: '16px 24px', borderTop: '1px solid #f1f5f9', backgroundColor: '#f8fafc',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <p style={{ fontSize: '12px', color: '#ef4444', fontWeight: 500 }}>
          {Object.keys(errores).length > 0 && '⚠ Completa los campos requeridos'}
        </p>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" onClick={onCancelar} style={btnSec}>Cancelar</button>
          <button type="button" onClick={enviar} style={btnPri}>
            <FaPlus size={12} /> Crear factura
          </button>
        </div>
      </div>
    </div>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
        {titulo}
      </div>
      {children}
    </div>
  );
}

function Campo({ label, requerido, error, children, style }: {
  label: string; requerido?: boolean; error?: boolean;
  children: React.ReactNode; style?: React.CSSProperties;
}) {
  return (
    <div style={style}>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
        {label} {requerido && <span style={{ color: '#ef4444' }}>*</span>}
      </label>
      {children}
      {error && <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '4px' }}>Requerido</p>}
    </div>
  );
}

function FilaTotal({ label, valor }: { label: string; valor: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span style={{ fontSize: '13px', color: '#475569' }}>{label}</span>
      <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{valor}</span>
    </div>
  );
}

const btnSec: React.CSSProperties = {
  padding: '8px 16px', fontSize: '13px', fontWeight: 500,
  color: '#64748b', backgroundColor: 'transparent',
  border: '1.5px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer',
};

const btnPri: React.CSSProperties = {
  padding: '8px 20px', fontSize: '13px', fontWeight: 600,
  color: '#ffffff', background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
  border: 'none', borderRadius: '8px', cursor: 'pointer',
  display: 'flex', alignItems: 'center', gap: '6px',
};