import { useState } from 'react'
import {
  RiAddLine,
  RiDeleteBinLine,
  RiPriceTag3Line,
  RiSearchLine,
  RiCloseLine,
  RiEditLine,
  RiCheckLine,
} from 'react-icons/ri'
import type { Marca } from '../types/catalogo.types'

interface Props {
  marcas: Marca[]
  onCrear: (nombre: string) => void
  onEliminar: (id: number) => void
  onEditar?: (id: number, nombre: string) => void
}

const inputSx: React.CSSProperties = {
  width: '100%', background: 'var(--sf-surface)',
  border: '1px solid var(--sf-border)', borderRadius: 'var(--r-sm)',
  padding: '9px 12px', fontSize: 13, color: 'var(--sf-text)',
  fontFamily: 'var(--font-ui)', outline: 'none', boxSizing: 'border-box',
  transition: 'border-color 0.15s, box-shadow 0.15s',
}

export default function MarcasManager({ marcas, onCrear, onEliminar, onEditar }: Props) {
  const [input,    setInput]    = useState('')
  const [search,   setSearch]   = useState('')
  const [error,    setError]    = useState('')
  const [editId,   setEditId]   = useState<number | null>(null)
  const [editVal,  setEditVal]  = useState('')
  const [hoverId,  setHoverId]  = useState<number | null>(null)

  const handleCrear = () => {
    const nombre = input.trim()
    if (!nombre) { setError('El nombre es requerido'); return }
    if (marcas.some(m => m.nombre.toLowerCase() === nombre.toLowerCase())) {
      setError('Ya existe esta marca'); return
    }
    onCrear(nombre)
    setInput('')
    setError('')
  }

  const handleEditar = (id: number) => {
    const nombre = editVal.trim()
    if (!nombre) return
    if (marcas.some(m => m.nombre.toLowerCase() === nombre.toLowerCase() && m.id !== id)) return
    onEditar?.(id, nombre)
    setEditId(null)
    setEditVal('')
  }

  const startEdit = (m: Marca) => {
    setEditId(m.id)
    setEditVal(m.nombre)
  }

  const filtradas = marcas.filter(m =>
    m.nombre.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 'var(--r-sm)',
            background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(99,102,241,0.08))',
            border: '1px solid rgba(99,102,241,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <RiPriceTag3Line style={{ color: 'var(--sf-accent2)', fontSize: 16 }} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--sf-text)', lineHeight: 1.2 }}>
              Marcas
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--sf-muted)' }}>
              {marcas.length} registrada{marcas.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
        {/* contador badge */}
        <span style={{
          background: 'rgba(99,102,241,0.12)', color: 'var(--sf-accent2)',
          border: '1px solid rgba(99,102,241,0.2)',
          borderRadius: 20, padding: '3px 10px',
          fontSize: 12, fontWeight: 700,
        }}>
          {marcas.length}
        </span>
      </div>

      {/* ── Input crear ── */}
      <div style={{
        background: 'rgba(99,102,241,0.04)',
        border: '1px solid rgba(99,102,241,0.15)',
        borderRadius: 'var(--r-md)', padding: 14,
        display: 'flex', flexDirection: 'column', gap: 10,
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--sf-accent2)',
          letterSpacing: 0.8, textTransform: 'uppercase' }}>
          Nueva marca
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1 }}>
            <input
              value={input}
              onChange={e => { setInput(e.target.value); setError('') }}
              onKeyDown={e => e.key === 'Enter' && handleCrear()}
              placeholder="Ej: Samsung, Apple, Dell..."
              style={{
                ...inputSx,
                borderColor: error ? 'var(--sf-danger)' : 'var(--sf-border)',
              }}
              onFocus={e => {
                e.target.style.borderColor = 'var(--sf-accent2)'
                e.target.style.boxShadow   = '0 0 0 3px rgba(99,102,241,0.12)'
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
            title="Agregar marca"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 38, height: 38, borderRadius: 'var(--r-sm)', flexShrink: 0,
              background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
              border: '1px solid rgba(139,92,246,0.4)',
              color: '#fff', cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(99,102,241,0.45)',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
            onMouseEnter={e => {
              ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'
              ;(e.currentTarget as HTMLElement).style.boxShadow = '0 6px 18px rgba(99,102,241,0.6)'
            }}
            onMouseLeave={e => {
              ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
              ;(e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(99,102,241,0.45)'
            }}
          >
            <RiAddLine style={{ fontSize: 18 }} />
          </button>
        </div>
      </div>

      {/* ── Search ── */}
      {marcas.length > 3 && (
        <div style={{ position: 'relative' }}>
          <RiSearchLine style={{
            position: 'absolute', left: 10, top: '50%',
            transform: 'translateY(-50%)', color: 'var(--sf-muted)',
            fontSize: 14, pointerEvents: 'none',
          }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar marca..."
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
      )}

      {/* ── Lista ── */}
      <div style={{
        maxHeight: 240, overflowY: 'auto',
        display: 'flex', flexDirection: 'column', gap: 6,
        paddingRight: 2,
      }}>
        {filtradas.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '28px 0',
            color: 'var(--sf-muted)', fontSize: 13,
            background: 'rgba(255,255,255,0.02)',
            borderRadius: 'var(--r-sm)',
            border: '1px dashed var(--sf-border)',
          }}>
            <RiPriceTag3Line style={{ fontSize: 28, marginBottom: 6, opacity: 0.3, display: 'block', margin: '0 auto 8px' }} />
            {search ? 'Sin coincidencias' : 'Sin marcas registradas'}
          </div>
        ) : (
          filtradas.map(m => (
            <div
              key={m.id}
              onMouseEnter={() => setHoverId(m.id)}
              onMouseLeave={() => setHoverId(null)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 12px', borderRadius: 'var(--r-sm)',
                background: hoverId === m.id ? 'rgba(99,102,241,0.06)' : 'var(--sf-bg)',
                border: `1px solid ${hoverId === m.id ? 'rgba(99,102,241,0.2)' : 'var(--sf-border)'}`,
                transition: 'all 0.15s',
              }}
            >
              {/* dot */}
              <span style={{
                width: 7, height: 7, borderRadius: '50%',
                background: 'var(--sf-accent2)', flexShrink: 0,
                opacity: hoverId === m.id ? 1 : 0.5,
                transition: 'opacity 0.15s',
              }} />

              {/* nombre / edit inline */}
              {editId === m.id ? (
                <input
                  value={editVal}
                  onChange={e => setEditVal(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleEditar(m.id); if (e.key === 'Escape') setEditId(null) }}
                  autoFocus
                  style={{ ...inputSx, flex: 1, padding: '5px 8px', fontSize: 12.5, height: 28 }}
                  onFocus={e => { e.target.style.borderColor = 'var(--sf-accent2)' }}
                  onBlur={e  => { e.target.style.borderColor = 'var(--sf-border)' }}
                />
              ) : (
                <span style={{
                  flex: 1, fontSize: 13, fontWeight: 600,
                  color: 'var(--sf-text)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {m.nombre}
                </span>
              )}

              {/* fecha */}
              {editId !== m.id && (
                <span style={{ fontSize: 10.5, color: 'var(--sf-muted)', flexShrink: 0 }}>
                  {new Date(m.fechaCreacion).toLocaleDateString('es-DO', { day:'2-digit', month:'short' })}
                </span>
              )}

              {/* acciones */}
              <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                {editId === m.id ? (
                  <>
                    <button onClick={() => handleEditar(m.id)} style={{
                      width: 26, height: 26, borderRadius: 6, border: 'none',
                      background: 'rgba(16,185,129,0.15)', color: '#34D399',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 13, transition: 'all 0.15s',
                    }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--sf-success)'; (e.currentTarget as HTMLElement).style.color = '#fff' }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(16,185,129,0.15)'; (e.currentTarget as HTMLElement).style.color = '#34D399' }}
                    >
                      <RiCheckLine />
                    </button>
                    <button onClick={() => setEditId(null)} style={{
                      width: 26, height: 26, borderRadius: 6, border: 'none',
                      background: 'rgba(100,116,139,0.12)', color: 'var(--sf-muted)',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 13,
                    }}>
                      <RiCloseLine />
                    </button>
                  </>
                ) : (
                  <>
                    {onEditar && (
                      <button
                        onClick={() => startEdit(m)}
                        style={{
                          width: 26, height: 26, borderRadius: 6,
                          background: hoverId === m.id ? 'rgba(59,130,246,0.1)' : 'transparent',
                          border: `1px solid ${hoverId === m.id ? 'rgba(59,130,246,0.2)' : 'transparent'}`,
                          color: hoverId === m.id ? 'var(--sf-accent)' : 'transparent',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 13, transition: 'all 0.15s',
                        }}
                      >
                        <RiEditLine />
                      </button>
                    )}
                    <button
                      onClick={() => onEliminar(m.id)}
                      style={{
                        width: 26, height: 26, borderRadius: 6,
                        background: hoverId === m.id ? 'rgba(239,68,68,0.1)' : 'transparent',
                        border: `1px solid ${hoverId === m.id ? 'rgba(239,68,68,0.2)' : 'transparent'}`,
                        color: hoverId === m.id ? 'var(--sf-danger)' : 'transparent',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 13, transition: 'all 0.15s',
                      }}
                      onMouseEnter={e => {
                        ;(e.currentTarget as HTMLElement).style.background = 'var(--sf-danger)'
                        ;(e.currentTarget as HTMLElement).style.color = '#fff'
                      }}
                      onMouseLeave={e => {
                        ;(e.currentTarget as HTMLElement).style.background = hoverId === m.id ? 'rgba(239,68,68,0.1)' : 'transparent'
                        ;(e.currentTarget as HTMLElement).style.color = hoverId === m.id ? 'var(--sf-danger)' : 'transparent'
                      }}
                    >
                      <RiDeleteBinLine />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Footer count ── */}
      {filtradas.length > 0 && search && (
        <div style={{ fontSize: 11.5, color: 'var(--sf-muted)', textAlign: 'center' }}>
          {filtradas.length} de {marcas.length} marcas
        </div>
      )}
    </div>
  )
}