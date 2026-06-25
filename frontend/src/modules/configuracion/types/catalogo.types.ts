export interface Marca {
  id: number
  nombre: string
  fechaCreacion: string
}

export interface Modelo {
  id: number
  nombre: string
  marcaId: number
  fechaCreacion: string
}