import { useState } from 'react'
import { useBreakpoint } from '../../../hooks/useBreakpoint'
import * as XLSX from 'xlsx'
import {
  RiDatabaseLine,
  RiDownloadLine,
  RiDeleteBinLine,
  RiAlertLine,
  RiShieldLine,
  RiRefreshLine,
  RiFileListLine,
  RiHardDriveLine,
  RiCheckLine,
  RiCloseLine,
  RiPriceTag3Line,
  RiCpuLine,
} from 'react-icons/ri'
import { useCatalogos } from '../hooks/useCatalogos'
import MarcasManager    from './MarcasManager'
import ModelosManager   from './ModelosManager'

// ── tipos ──────────────────────────────────────────────────────────────────
interface Modulo {
  key: string
  label: string
  icon: React.ReactNode
}

// ── constantes ─────────────────────────────────────────────────────────────
const MODULOS: Modulo[] = [
  { key: 'supplyflow_pedidos',    label: 'Pedidos',     icon: <RiFileListLine />  },
  { key: 'supplyflow_proveedores',label: 'Proveedores', icon: <RiDatabaseLine />  },
  { key: 'supplyflow_solicitudes',label: 'Solicitudes', icon: <RiFileListLine />  },
  { key: 'supplyflow_inventario', label: 'Inventario',  icon: <RiHardDriveLine /> },
  { key: 'supplyflow_usuarios',   label: 'Usuarios',    icon: <RiShieldLine />    },
  { key: 'supplyflow_marcas',     label: 'Marcas',      icon: <RiPriceTag3Line /> },
  { key: 'supplyflow_modelos',    label: 'Modelos',     icon: <RiCpuLine />       },
]

// ── helpers ────────────────────────────────────────────────────────────────
function calcularTamano(key: string): string {
  const data = localStorage.getItem(key)
  if (!data) return '0 B'
  const bytes = new Blob([data]).size
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`
}

function contarRegistros(key: string): number {
  try {
    const data = localStorage.getItem(key)
    if (!data) return 0
    const parsed = JSON.parse(data)
    return Array.isArray(parsed) ? parsed.length : 0
  } catch { return 0 }
}

function calcularTotalStorage(): string {
  let total = 0
  MODULOS.forEach(({ key }) => {
    const data = localStorage.getItem(key)
    if (data) total += new Blob([data]).size
  })
  return total < 1024 ? `${total} B` : `${(total / 1024).toFixed(1)} KB`
}

const totalRegistros = () => MODULOS.reduce((acc, m) => acc + contarRegistros(m.key), 0)

// ── estilos compartidos ────────────────────────────────────────────────────
const sectionSx: React.CSSProperties = {
  background: 'var(--sf-card)',
  border: '1px solid var(--sf-border)',
  borderRadius: 'var(--r-lg)',
  overflow: 'hidden',
}

const sectionHeaderSx: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '16px 22px',
  borderBottom: '1px solid var(--sf-border)',
  background: 'rgba(0,0,0,0.15)',
}

const btnBaseSx: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '10px 20px',
  borderRadius: 'var(--r-sm)',
  border: 'none',
  cursor: 'pointer',
  fontFamily: 'var(--font-ui)',
  fontSize: 13.5,
  fontWeight: 600,
  transition: 'all 0.15s',
}

// ── componente principal ───────────────────────────────────────────────────
export default function SistemaTab() {
  const { isMobile } = useBreakpoint()
  const {
    marcas, modelos,
    crearMarca, eliminarMarca, editarMarca,
    crearModelo, eliminarModelo, editarModelo,
  } = useCatalogos()

  const [confirmAction, setConfirmAction] = useState<null | 'modulo' | 'todo'>(null)
  const [confirmKey,    setConfirmKey]    = useState<string | null>(null)
  const [toast,         setToast]         = useState<{ msg: string; type: 'ok' | 'err' } | null>(null)

  const showToast = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  // ── exportar backup ──
  const exportarTodo = () => {
    const wb = XLSX.utils.book_new()
    let hasData = false
    MODULOS.forEach(({ key, label }) => {
      const data = localStorage.getItem(key)
      if (!data) return
      try {
        const parsed = JSON.parse(data)
        if (Array.isArray(parsed) && parsed.length > 0) {
          XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsed), label)
          hasData = true
        }
      } catch { /* skip */ }
    })
    if (!hasData) { showToast('No hay datos para exportar', 'err'); return }
    XLSX.writeFile(wb, `SupplyFlow_Backup_${new Date().toISOString().slice(0, 10)}.xlsx`)
    showToast('Backup exportado exitosamente')
  }

  // ── limpiar modulo ──
  const confirmarLimpiarModulo = (key: string) => {
    setConfirmKey(key)
    setConfirmAction('modulo')
  }

  const limpiarModulo = () => {
    if (!confirmKey) return
    localStorage.removeItem(confirmKey)
    setConfirmAction(null)
    setConfirmKey(null)
    showToast('Modulo limpiado correctamente', 'err')
    setTimeout(() => window.location.reload(), 800)
  }

  // ── limpiar todo ──
  const limpiarTodo = () => {
    MODULOS.forEach(({ key }) => localStorage.removeItem(key))
    setConfirmAction(null)
    showToast('Todos los datos eliminados', 'err')
    setTimeout(() => window.location.reload(), 800)
  }

  const moduloLabel = MODULOS.find(m => m.key === confirmKey)?.label ?? ''

  return (
    <>
      {/* ── Animaciones ── */}
      <style>{`
        @keyframes slideIn { from{opacity:0;transform:translateX(16px)} to{opacity:1;transform:translateX(0)} }
        @keyframes popIn   { from{opacity:0;transform:scale(0.94)} to{opacity:1;transform:scale(1)} }
      `}</style>

      {/* ── Toast ── */}
      {toast && (
        <div style={{
          position: 'fixed', top: 24, right: 28, zIndex: 9999,
          display: 'flex', alignItems: 'center', gap: 10,
          background: toast.type === 'err' ? '#1A0A0A' : '#0A1A12',
          border: `1px solid ${toast.type === 'err' ? 'rgba(239,68,68,0.4)' : 'rgba(16,185,129,0.4)'}`,
          color: toast.type === 'err' ? '#F87171' : '#34D399',
          padding: '12px 18px', borderRadius: 'var(--r-md)', fontSize: 13.5,
          fontWeight: 600, boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          animation: 'slideIn 0.25s ease', minWidth: 240,
        }}>
          <div style={{
            width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
            background: toast.type === 'err' ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {toast.type === 'err'
              ? <RiCloseLine style={{ fontSize: 14 }} />
              : <RiCheckLine style={{ fontSize: 14 }} />}
          </div>
          {toast.msg}
        </div>
      )}

      {/* ── Confirm Dialog ── */}
      {confirmAction && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9000,
          background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        }}>
          <div style={{
            background: 'var(--sf-card)', border: '1px solid var(--sf-border)',
            borderRadius: 'var(--r-lg)', padding: '32px 28px',
            width: '100%', maxWidth: 380,
            boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
            animation: 'popIn 0.2s ease',
          }}>
            <div style={{
              width: 54, height: 54, borderRadius: 'var(--r-md)',
              background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 18px',
            }}>
              <RiAlertLine style={{ color: 'var(--sf-danger)', fontSize: 26 }} />
            </div>
            <p style={{
              textAlign: 'center', fontWeight: 800, fontSize: 16,
              color: 'var(--sf-text)', marginBottom: 8, fontFamily: 'var(--font-brand)',
            }}>
              {confirmAction === 'todo' ? 'Eliminar todos los datos' : 'Limpiar modulo'}
            </p>
            <p style={{
              textAlign: 'center', fontSize: 13.5, color: 'var(--sf-muted)',
              marginBottom: 28, lineHeight: 1.6,
            }}>
              {confirmAction === 'todo'
                ? 'Se eliminaran TODOS los datos del sistema. Esta accion no se puede deshacer.'
                : `Se eliminaran todos los registros del modulo "${moduloLabel}". Esta accion no se puede deshacer.`}
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => { setConfirmAction(null); setConfirmKey(null) }}
                style={{ ...btnBaseSx, flex: 1, background: 'var(--sf-surface)',
                  border: '1px solid var(--sf-border)', color: 'var(--sf-muted)' }}
              >
                Cancelar
              </button>
              <button
                onClick={confirmAction === 'todo' ? limpiarTodo : limpiarModulo}
                style={{ ...btnBaseSx, flex: 1, background: 'var(--sf-danger)',
                  color: '#fff', boxShadow: '0 4px 14px rgba(239,68,68,0.35)' }}
              >
                <RiDeleteBinLine /> Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CONTENIDO ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* ── KPIs rápidos ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
          {[
            { icon: <RiDatabaseLine />, label: 'Total registros', value: totalRegistros(),       color: 'var(--sf-accent)'  },
            { icon: <RiHardDriveLine />,label: 'Almacenamiento',  value: calcularTotalStorage(), color: 'var(--sf-accent2)' },
            { icon: <RiFileListLine />, label: 'Modulos activos', value: MODULOS.length,         color: 'var(--sf-success)' },
            { icon: <RiShieldLine />,   label: 'Version',         value: 'v1.0.0',               color: 'var(--sf-warning)' },
          ].map((k) => (
            <div key={k.label} style={{
              background: 'var(--sf-card)', border: '1px solid var(--sf-border)',
              borderRadius: 'var(--r-md)', padding: '18px 16px',
            }}>
              <div style={{ color: k.color, fontSize: 20, marginBottom: 10 }}>{k.icon}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--sf-text)',
                fontFamily: 'var(--font-brand)', lineHeight: 1 }}>
                {k.value}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--sf-muted)', marginTop: 4 }}>{k.label}</div>
            </div>
          ))}
        </div>

        {/* ── Catalogos ── */}
        <div style={sectionSx}>
          <div style={sectionHeaderSx}>
            <div style={{
              width: 32, height: 32, borderRadius: 'var(--r-sm)',
              background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <RiDatabaseLine style={{ color: 'var(--sf-accent2)', fontSize: 16 }} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--sf-text)' }}>
                Catalogos del sistema
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--sf-muted)', marginTop: 1 }}>
                Administra marcas y modelos de equipos y productos
              </div>
            </div>
          </div>
          <div style={{
            padding: '20px 22px',
            display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 20,
          }}>
            <div style={{
              background: 'var(--sf-bg)', border: '1px solid var(--sf-border)',
              borderRadius: 'var(--r-md)', padding: '16px',
            }}>
              <MarcasManager
                marcas={marcas}
                onCrear={crearMarca}
                onEliminar={eliminarMarca}
                onEditar={editarMarca}
              />
            </div>
            <div style={{
              background: 'var(--sf-bg)', border: '1px solid var(--sf-border)',
              borderRadius: 'var(--r-md)', padding: '16px',
            }}>
              <ModelosManager
                marcas={marcas}
                modelos={modelos}
                onCrear={crearModelo}
                onEliminar={eliminarModelo}
                onEditar={editarModelo}
              />
            </div>
          </div>
        </div>

        {/* ── Estado del sistema ── */}
        <div style={sectionSx}>
          <div style={sectionHeaderSx}>
            <div style={{
              width: 32, height: 32, borderRadius: 'var(--r-sm)',
              background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <RiDatabaseLine style={{ color: 'var(--sf-accent)', fontSize: 16 }} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--sf-text)' }}>
                Estado del sistema
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--sf-muted)', marginTop: 1 }}>
                Datos almacenados en localStorage por modulo
              </div>
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--sf-border)', background: 'rgba(0,0,0,0.2)' }}>
                  {['Modulo', 'Registros', 'Tamano', 'Estado', 'Accion'].map((h) => (
                    <th key={h} style={{
                      padding: '11px 18px', textAlign: 'left', fontSize: 11,
                      color: 'var(--sf-muted)', fontWeight: 700,
                      letterSpacing: 0.8, textTransform: 'uppercase',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MODULOS.map((m) => {
                  const count  = contarRegistros(m.key)
                  const size   = calcularTamano(m.key)
                  const active = count > 0
                  return (
                    <tr
                      key={m.key}
                      style={{ borderBottom: '1px solid var(--sf-border)', transition: 'background 0.1s' }}
                      onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                    >
                      <td style={{ padding: '13px 18px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 30, height: 30, borderRadius: 8,
                            background: active ? 'rgba(59,130,246,0.12)' : 'rgba(100,116,139,0.08)',
                            border: `1px solid ${active ? 'rgba(59,130,246,0.2)' : 'var(--sf-border)'}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: active ? 'var(--sf-accent)' : 'var(--sf-muted)', fontSize: 14,
                          }}>
                            {m.icon}
                          </div>
                          <span style={{ fontWeight: 600, color: 'var(--sf-text)', fontSize: 13.5 }}>
                            {m.label}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '13px 18px' }}>
                        <span style={{
                          fontWeight: 700, fontSize: 14,
                          color: active ? 'var(--sf-text)' : 'var(--sf-border)',
                          fontFamily: 'var(--font-brand)',
                        }}>
                          {count}
                        </span>
                        <span style={{ color: 'var(--sf-muted)', fontSize: 12, marginLeft: 4 }}>
                          {count === 1 ? 'registro' : 'registros'}
                        </span>
                      </td>
                      <td style={{ padding: '13px 18px' }}>
                        <span style={{
                          fontFamily: 'var(--font-mono)', fontSize: 12,
                          color: active ? 'var(--sf-muted)' : 'var(--sf-border)',
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid var(--sf-border)',
                          borderRadius: 4, padding: '2px 8px',
                        }}>
                          {size}
                        </span>
                      </td>
                      <td style={{ padding: '13px 18px' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          padding: '3px 10px', borderRadius: 20, fontSize: 11.5, fontWeight: 700,
                          background: active ? 'rgba(16,185,129,0.12)' : 'rgba(100,116,139,0.08)',
                          border: `1px solid ${active ? 'rgba(16,185,129,0.3)' : 'var(--sf-border)'}`,
                          color: active ? '#34D399' : 'var(--sf-muted)',
                        }}>
                          <span style={{
                            width: 5, height: 5, borderRadius: '50%',
                            background: active ? '#10B981' : 'var(--sf-muted)',
                          }} />
                          {active ? 'Con datos' : 'Vacio'}
                        </span>
                      </td>
                      <td style={{ padding: '13px 18px' }}>
                        <button
                          onClick={() => confirmarLimpiarModulo(m.key)}
                          disabled={!active}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 5,
                            padding: '5px 12px', borderRadius: 'var(--r-xs)',
                            background: active ? 'rgba(239,68,68,0.08)' : 'transparent',
                            border: `1px solid ${active ? 'rgba(239,68,68,0.2)' : 'var(--sf-border)'}`,
                            color: active ? 'var(--sf-danger)' : 'var(--sf-border)',
                            cursor: active ? 'pointer' : 'not-allowed',
                            fontFamily: 'var(--font-ui)', fontSize: 12.5, fontWeight: 600,
                            transition: 'all 0.15s',
                          }}
                        >
                          <RiRefreshLine style={{ fontSize: 13 }} />
                          Limpiar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Backup ── */}
        <div style={sectionSx}>
          <div style={sectionHeaderSx}>
            <div style={{
              width: 32, height: 32, borderRadius: 'var(--r-sm)',
              background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <RiDownloadLine style={{ color: 'var(--sf-success)', fontSize: 16 }} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--sf-text)' }}>
                Respaldo de datos
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--sf-muted)', marginTop: 1 }}>
                Exporta todos los datos del sistema en formato Excel
              </div>
            </div>
          </div>
          <div style={{
            padding: '20px 22px', display: 'flex',
            alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 16,
          }}>
            <p style={{ fontSize: 13.5, color: 'var(--sf-muted)', lineHeight: 1.6 }}>
              Se exportara un archivo{' '}
              <span style={{ color: 'var(--sf-text)', fontWeight: 600 }}>.xlsx</span>{' '}
              con una hoja por modulo. Incluye todos los registros actuales del sistema.
            </p>
            <button
              onClick={exportarTodo}
              style={{
                ...btnBaseSx,
                background: 'rgba(16,185,129,0.12)',
                border: '1px solid rgba(16,185,129,0.3)',
                color: '#34D399', padding: '11px 22px',
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLElement).style.background = 'var(--sf-success)'
                ;(e.currentTarget as HTMLElement).style.color = '#fff'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLElement).style.background = 'rgba(16,185,129,0.12)'
                ;(e.currentTarget as HTMLElement).style.color = '#34D399'
              }}
            >
              <RiDownloadLine style={{ fontSize: 16 }} />
              Exportar backup completo
            </button>
          </div>
        </div>

        {/* ── Zona de peligro ── */}
        <div style={{
          background: 'rgba(239,68,68,0.04)',
          border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: 'var(--r-lg)', overflow: 'hidden',
        }}>
          <div style={{
            ...sectionHeaderSx,
            background: 'rgba(239,68,68,0.08)',
            borderBottomColor: 'rgba(239,68,68,0.2)',
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: 'var(--r-sm)',
              background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <RiAlertLine style={{ color: 'var(--sf-danger)', fontSize: 16 }} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--sf-danger)' }}>
                Zona de peligro
              </div>
              <div style={{ fontSize: 11.5, color: 'rgba(239,68,68,0.6)', marginTop: 1 }}>
                Acciones irreversibles sobre los datos del sistema
              </div>
            </div>
          </div>
          <div style={{
            padding: '20px 22px', display: 'flex',
            alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 16,
          }}>
            <p style={{ fontSize: 13, color: 'rgba(239,68,68,0.7)', lineHeight: 1.6 }}>
              Esta accion eliminara{' '}
              <strong style={{ color: 'var(--sf-danger)' }}>permanentemente</strong>{' '}
              todos los datos de todos los modulos del sistema. No se puede deshacer.
            </p>
            <button
              onClick={() => setConfirmAction('todo')}
              style={{
                ...btnBaseSx,
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.3)',
                color: 'var(--sf-danger)', padding: '11px 22px',
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLElement).style.background = 'var(--sf-danger)'
                ;(e.currentTarget as HTMLElement).style.color = '#fff'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.1)'
                ;(e.currentTarget as HTMLElement).style.color = 'var(--sf-danger)'
              }}
            >
              <RiDeleteBinLine style={{ fontSize: 15 }} />
              Eliminar todos los datos
            </button>
          </div>
        </div>

      </div>
    </>
  )
}