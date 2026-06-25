import { useState } from 'react'
import {
  RiAddLine,
  RiDeleteBinLine,
  RiCpuLine,
  RiSearchLine,
  RiCloseLine,
  RiEditLine,
  RiCheckLine,
  RiFilterLine,
} from 'react-icons/ri'
import type { Marca, Modelo } from '../types/catalogo.types'

interface Props {
  marcas:     Marca[]
  modelos:    Modelo[]
  onCrear:    (nombre: string, marcaId: number) => void
  onEliminar: (id: number) => void
  onEditar?:  (id: number, nombre: string) => void
}

const inputSx: React.CSSProperties = {
  width: '100%', background: 'var(--sf-surface)',
  border: '1px solid var(--sf-border)', borderRadius: 'var(--r-sm)',
  padding: '9px 12px', fontSize: 13, color: 'var(--sf-text)',
  fontFamily: 'var(--font-ui)', outline: 'none', boxSizing: 'border-box',
  transition: 'border-color 0.15s, box-shadow 0.15s',
}

export default function ModelosManager({ marcas, modelos, onCrear, onEliminar, onEditar }: Props) {
  const [nombre,       setNombre]       = useState('')
  const [marcaId,      setMarcaId]      = useState<number>(marcas[0]?.id ?? 0)
  const [search,       setSearch]       = useState('')
  const [filterMarca,  setFilterMarca]  = useState<number | 'todos'>('todos')
  const [error,        setError]        = useState('')
  const [editId,       setEditId]       = useState<number | null>(null)
  const [editVal,      setEditVal]      = useState('')
  const [hoverId,      setHoverId]      = useState<number | null>(null)

  const handleCrear = () => {
    const n = nombre.trim()
    if (!n)       { setError('El nombre es requerido'); return }
    if (!marcaId) { setError('Selecciona una marca'); return }
    if (modelos.some(m => m.nombre.toLowerCase() === n.toLowerCase() && m.marcaId === marcaId)) {
      setError('Ya existe este modelo para esa marca'); return
    }
    onCrear(n, marcaId)
    setNombre('')
    setError('')
  }

  const handleEditar = (id: number) => {
    const n = editVal.trim()
    if (!n) return
    onEditar?.(id, n)
    setEditId(null)
    setEditVal('')
  }

  const startEdit = (m: Modelo) => { setEditId(m.id); setEditVal(m.nombre) }

  const filtrados = modelos.filter(m => {
    const marcaNombre = marcas.find(ma => ma.id === m.marcaId)?.nombre ?? ''
    const matchSearch = (
      m.nombre.toLowerCase().includes(search.toLowerCase()) ||
      marcaNombre.toLowerCase().includes(search.toLowerCase())
    )
    const matchMarca = filterMarca === 'todos' || m.marcaId === filterMarca
    return matchSearch && matchMarca
  })

  // agrupar por marca
  const grouped = marcas
    .map(marca => ({
      marca,
      items: filtrados.filter(m => m.marcaId === marca.id),
    }))
    .filter(g => g.items.length > 0)

  const MARCA_COLORS = [
    '#6366F1','#3B82F6','#10B981','#F59E0B',
    '#8B5CF6','#EF4444','#14B8A6','#F97316',
  ]
  const marcaColor = (id: number) =>
    MARCA_COLORS[Math.abs(id) % MARCA_COLORS.length]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 'var(--r-sm)',
            background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(139,92,246,0.08))',
            border: '1px solid rgba(139,92,246,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <RiCpuLine style={{ color: 'var(--sf-accent3)', fontSize: 16 }} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--sf-text)', lineHeight: 1.2 }}>
              Modelos
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--sf-muted)' }}>
              {modelos.length} registrado{modelos.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
        <span style={{
          background: 'rgba(139,92,246,0.12)', color: 'var(--sf-accent3)',
          border: '1px solid rgba(139,92,246,0.2)',
          borderRadius: 20, padding: '3px 10px',
          fontSize: 12, fontWeight: 700,
        }}>
          {modelos.length}
        </span>
      </div>

      {/* ── Input crear ── */}
      <div style={{
        background: 'rgba(139,92,246,0.04)',
        border: '1px solid rgba(139,92,246,0.15)',
        borderRadius: 'var(--r-md)', padding: 14,
        display: 'flex', flexDirection: 'column', gap: 10,
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--sf-accent3)',
          letterSpacing: 0.8, textTransform: 'uppercase' }}>
          Nuevo modelo
        </div>

        {/* select marca */}
        <select
          value={marcaId}
          onChange={e => { setMarcaId(Number(e.target.value)); setError('') }}
          style={{ ...inputSx, cursor: 'pointer' }}
          onFocus={e => { e.target.style.borderColor = 'var(--sf-accent3)'; e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.12)' }}
          onBlur={e  => { e.target.style.borderColor = 'var(--sf-border)'; e.target.style.boxShadow = 'none' }}
        >
          <option value={0} disabled>Seleccionar marca...</option>
          {marcas.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
        </select>

        {/* input nombre + btn */}
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1 }}>
            <input
              value={nombre}
              onChange={e => { setNombre(e.target.value); setError('') }}
              onKeyDown={e => e.key === 'Enter' && handleCrear()}
              placeholder="Ej: Galaxy S24, iPhone 15..."
              style={{
                ...inputSx,
                borderColor: error ? 'var(--sf-danger)' : 'var(--sf-border)',
              }}
              onFocus={e => {
                e.target.style.borderColor = 'var(--sf-accent3)'
                e.target.style.boxShadow   = '0 0 0 3px rgba(139,92,246,0.12)'
              }}
              onBlur={e => {
                e.target.style.borderColor = error ? 'var(--sf-danger)' : 'var(--sf-border)'
                e.target.style.boxShadow   = 'none'
              }}
            />
            {error && (
              <p style={{ color: 'var(--sf-danger)', fontSize: 11, marginTop: 4 }}>{error}</p>
            )}
          </div>
          <button
            onClick={handleCrear}
            title="Agregar modelo"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 38, height: 38, borderRadius: 'var(--r-sm)', flexShrink: 0,
              background: 'linear-gradient(135deg, #0EA5E9, #06B6D4)',
              border: '1px solid rgba(6,182,212,0.4)',
              color: '#fff', cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(14,165,233,0.45)',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
            onMouseEnter={e => {
              ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'
              ;(e.currentTarget as HTMLElement).style.boxShadow = '0 6px 18px rgba(14,165,233,0.6)'
            }}
            onMouseLeave={e => {
              ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
              ;(e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(14,165,233,0.45)'
            }}
          >
            <RiAddLine style={{ fontSize: 18 }} />
          </button>
        </div>
      </div>

      {/* ── Search + filtro por marca ── */}
      {modelos.length > 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* search */}
          <div style={{ position: 'relative' }}>
            <RiSearchLine style={{
              position: 'absolute', left: 10, top: '50%',
              transform: 'translateY(-50%)', color: 'var(--sf-muted)',
              fontSize: 14, pointerEvents: 'none',
            }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar modelo..."
              style={{ ...inputSx, paddingLeft: 32, paddingRight: search ? 32 : 12, fontSize: 12.5 }}
              onFocus={e => { e.target.style.borderColor = 'var(--sf-accent)' }}
              onBlur={e  => { e.target.style.borderColor = 'var(--sf-border)' }}
            />
            {search && (
              <button onClick={() => setSearch('')} style={{
                position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                background: 'var(--sf-border)', border: 'none', borderRadius: '50%',
                color: 'var(--sf-muted)', cursor: 'pointer', width: 18, height: 18,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11,
              }}>
                <RiCloseLine />
              </button>
            )}
          </div>

          {/* filtro por marca */}
          {marcas.length > 1 && (
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
              <RiFilterLine style={{ color: 'var(--sf-muted)', fontSize: 13, flexShrink: 0 }} />
              {(['todos', ...marcas] as (Marca | 'todos')[]).map(m => {
                const isTodos  = m === 'todos'
                const id       = isTodos ? 'todos' : (m as Marca).id
                const label    = isTodos ? 'Todos' : (m as Marca).nombre
                const active   = filterMarca === id
                const color    = isTodos ? 'var(--sf-accent)' : marcaColor((m as Marca).id)
                return (
                  <button key={String(id)} onClick={() => setFilterMarca(id as number | 'todos')}
                    style={{
                      padding: '4px 10px', borderRadius: 20, fontSize: 11.5,
                      cursor: 'pointer', fontFamily: 'var(--font-ui)',
                      fontWeight: active ? 700 : 500, transition: 'all 0.15s',
                      background: active ? color : 'transparent',
                      border: `1px solid ${active ? color : 'var(--sf-border)'}`,
                      color: active ? '#fff' : 'var(--sf-muted)',
                    }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Lista agrupada ── */}
      <div style={{
        maxHeight: 260, overflowY: 'auto',
        display: 'flex', flexDirection: 'column', gap: 10,
        paddingRight: 2,
      }}>
        {filtrados.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '28px 0',
            color: 'var(--sf-muted)', fontSize: 13,
            background: 'rgba(255,255,255,0.02)',
            borderRadius: 'var(--r-sm)',
            border: '1px dashed var(--sf-border)',
          }}>
            <RiCpuLine style={{ fontSize: 28, display: 'block', margin: '0 auto 8px', opacity: 0.3 }} />
            {search ? 'Sin coincidencias' : 'Sin modelos registrados'}
          </div>
        ) : (
          grouped.map(({ marca, items }) => (
            <div key={marca.id}>
              {/* grupo header */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 7,
                marginBottom: 6,
              }}>
                <span style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: marcaColor(marca.id), flexShrink: 0,
                }} />
                <span style={{
                  fontSize: 11, fontWeight: 700, color: 'var(--sf-muted)',
                  letterSpacing: 0.5, textTransform: 'uppercase',
                }}>
                  {marca.nombre}
                </span>
                <span style={{
                  fontSize: 10.5, color: 'var(--sf-muted)',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--sf-border)',
                  borderRadius: 10, padding: '1px 6px',
                }}>
                  {items.length}
                </span>
              </div>

              {/* items */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, paddingLeft: 15 }}>
                {items.map(m => (
                  <div
                    key={m.id}
                    onMouseEnter={() => setHoverId(m.id)}
                    onMouseLeave={() => setHoverId(null)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 9,
                      padding: '8px 12px', borderRadius: 'var(--r-sm)',
                      background: hoverId === m.id ? `${marcaColor(marca.id)}0A` : 'var(--sf-bg)',
                      border: `1px solid ${hoverId === m.id ? `${marcaColor(marca.id)}30` : 'var(--sf-border)'}`,
                      transition: 'all 0.15s',
                    }}
                  >
                    {/* conectador visual */}
                    <span style={{
                      width: 5, height: 5, borderRadius: '50%',
                      background: marcaColor(marca.id),
                      flexShrink: 0, opacity: 0.6,
                    }} />

                    {/* nombre / edit inline */}
                    {editId === m.id ? (
                      <input
                        value={editVal}
                        onChange={e => setEditVal(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter')  handleEditar(m.id)
                          if (e.key === 'Escape') setEditId(null)
                        }}
                        autoFocus
                        style={{ ...inputSx, flex: 1, padding: '4px 8px', fontSize: 12.5, height: 28 }}
                        onFocus={e => { e.target.style.borderColor = 'var(--sf-accent3)' }}
                        onBlur={e  => { e.target.style.borderColor = 'var(--sf-border)' }}
                      />
                    ) : (
                      <span style={{
                        flex: 1, fontSize: 12.5, fontWeight: 600,
                        color: 'var(--sf-text)',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {m.nombre}
                      </span>
                    )}

                    {/* fecha */}
                    {editId !== m.id && (
                      <span style={{ fontSize: 10.5, color: 'var(--sf-muted)', flexShrink: 0 }}>
                        {new Date(m.fechaCreacion).toLocaleDateString('es-DO', { day: '2-digit', month: 'short' })}
                      </span>
                    )}

                    {/* acciones */}
                    <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                      {editId === m.id ? (
                        <>
                          <button onClick={() => handleEditar(m.id)} style={{
                            width: 24, height: 24, borderRadius: 5, border: 'none',
                            background: 'rgba(16,185,129,0.15)', color: '#34D399',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 12, transition: 'all 0.15s',
                          }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--sf-success)'; (e.currentTarget as HTMLElement).style.color = '#fff' }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(16,185,129,0.15)'; (e.currentTarget as HTMLElement).style.color = '#34D399' }}
                          >
                            <RiCheckLine />
                          </button>
                          <button onClick={() => setEditId(null)} style={{
                            width: 24, height: 24, borderRadius: 5, border: 'none',
                            background: 'rgba(100,116,139,0.12)', color: 'var(--sf-muted)',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 12,
                          }}>
                            <RiCloseLine />
                          </button>
                        </>
                      ) : (
                        <>
                          {onEditar && (
                            <button onClick={() => startEdit(m)} style={{
                              width: 24, height: 24, borderRadius: 5,
                              background: hoverId === m.id ? 'rgba(59,130,246,0.1)' : 'transparent',
                              border: `1px solid ${hoverId === m.id ? 'rgba(59,130,246,0.2)' : 'transparent'}`,
                              color: hoverId === m.id ? 'var(--sf-accent)' : 'transparent',
                              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 12, transition: 'all 0.15s',
                            }}>
                              <RiEditLine />
                            </button>
                          )}
                          <button onClick={() => onEliminar(m.id)} style={{
                            width: 24, height: 24, borderRadius: 5,
                            background: hoverId === m.id ? 'rgba(239,68,68,0.1)' : 'transparent',
                            border: `1px solid ${hoverId === m.id ? 'rgba(239,68,68,0.2)' : 'transparent'}`,
                            color: hoverId === m.id ? 'var(--sf-danger)' : 'transparent',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 12, transition: 'all 0.15s',
                          }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--sf-danger)'; (e.currentTarget as HTMLElement).style.color = '#fff' }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = hoverId === m.id ? 'rgba(239,68,68,0.1)' : 'transparent'; (e.currentTarget as HTMLElement).style.color = hoverId === m.id ? 'var(--sf-danger)' : 'transparent' }}
                          >
                            <RiDeleteBinLine />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* footer */}
      {filtrados.length > 0 && (search || filterMarca !== 'todos') && (
        <div style={{ fontSize: 11.5, color: 'var(--sf-muted)', textAlign: 'center' }}>
          {filtrados.length} de {modelos.length} modelos
        </div>
      )}
    </div>
  )
}