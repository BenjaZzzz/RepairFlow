import type { Marca, Modelo } from '../types/catalogo.types'

const KEY_MARCAS  = 'supplyflow_marcas'
const KEY_MODELOS = 'supplyflow_modelos'

function now() { return new Date().toISOString() }

const SEED_MARCAS: Marca[] = [
  { id: 1, nombre: 'Dell',     fechaCreacion: '2026-01-01T00:00:00.000Z' },
  { id: 2, nombre: 'HP',       fechaCreacion: '2026-01-01T00:00:00.000Z' },
  { id: 3, nombre: 'Lenovo',   fechaCreacion: '2026-01-01T00:00:00.000Z' },
  { id: 4, nombre: 'Logitech', fechaCreacion: '2026-01-01T00:00:00.000Z' },
]

const SEED_MODELOS: Modelo[] = [
  { id: 1, nombre: 'Inspiron 15',   marcaId: 1, fechaCreacion: '2026-01-01T00:00:00.000Z' },
  { id: 2, nombre: 'XPS 13',        marcaId: 1, fechaCreacion: '2026-01-01T00:00:00.000Z' },
  { id: 3, nombre: 'EliteBook 840', marcaId: 2, fechaCreacion: '2026-01-01T00:00:00.000Z' },
  { id: 4, nombre: 'ThinkPad X1',   marcaId: 3, fechaCreacion: '2026-01-01T00:00:00.000Z' },
  { id: 5, nombre: 'MX Master 3',   marcaId: 4, fechaCreacion: '2026-01-01T00:00:00.000Z' },
]

function loadMarcas(): Marca[] {
  try {
    const raw = localStorage.getItem(KEY_MARCAS)
    if (!raw) { localStorage.setItem(KEY_MARCAS, JSON.stringify(SEED_MARCAS)); return SEED_MARCAS }
    return JSON.parse(raw)
  } catch { return SEED_MARCAS }
}

function loadModelos(): Modelo[] {
  try {
    const raw = localStorage.getItem(KEY_MODELOS)
    if (!raw) { localStorage.setItem(KEY_MODELOS, JSON.stringify(SEED_MODELOS)); return SEED_MODELOS }
    return JSON.parse(raw)
  } catch { return SEED_MODELOS }
}

function saveMarcas(data: Marca[])   { localStorage.setItem(KEY_MARCAS,  JSON.stringify(data)) }
function saveModelos(data: Modelo[]) { localStorage.setItem(KEY_MODELOS, JSON.stringify(data)) }

function nextId<T extends { id: number }>(arr: T[]): number {
  return arr.length === 0 ? 1 : Math.max(...arr.map(i => i.id)) + 1
}

export const catalogosService = {
  getMarcas():  Marca[]  { return loadMarcas()  },
  getModelos(): Modelo[] { return loadModelos() },

  crearMarca(nombre: string): Marca {
    const data  = loadMarcas()
    const nueva = { id: nextId(data), nombre: nombre.trim(), fechaCreacion: now() }
    saveMarcas([...data, nueva])
    return nueva
  },

  eliminarMarca(id: number): void {
    saveMarcas(loadMarcas().filter(m => m.id !== id))
    saveModelos(loadModelos().filter(m => m.marcaId !== id))
  },

  editarMarca(id: number, nombre: string): void {
    saveMarcas(loadMarcas().map(m =>
      m.id === id ? { ...m, nombre: nombre.trim() } : m
    ))
  },

  crearModelo(nombre: string, marcaId: number): Modelo {
    const data  = loadModelos()
    const nuevo = { id: nextId(data), nombre: nombre.trim(), marcaId, fechaCreacion: now() }
    saveModelos([...data, nuevo])
    return nuevo
  },

  eliminarModelo(id: number): void {
    saveModelos(loadModelos().filter(m => m.id !== id))
  },

  editarModelo(id: number, nombre: string): void {
    saveModelos(loadModelos().map(m =>
      m.id === id ? { ...m, nombre: nombre.trim() } : m
    ))
  },
}