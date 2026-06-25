import { useState, useCallback } from 'react'
import { catalogosService } from '../services/catalogos.service'
import type { Marca, Modelo } from '../types/catalogo.types'

export function useCatalogos() {
  const [marcas,  setMarcas]  = useState<Marca[]>( () => catalogosService.getMarcas())
  const [modelos, setModelos] = useState<Modelo[]>(() => catalogosService.getModelos())

  const crearMarca = useCallback((nombre: string) => {
    const nueva = catalogosService.crearMarca(nombre)
    setMarcas(prev => [...prev, nueva])
  }, [])

  const eliminarMarca = useCallback((id: number) => {
    catalogosService.eliminarMarca(id)
    setMarcas(prev  => prev.filter(m => m.id !== id))
    setModelos(prev => prev.filter(m => m.marcaId !== id))
  }, [])

  const editarMarca = useCallback((id: number, nombre: string) => {
    catalogosService.editarMarca(id, nombre)
    setMarcas(prev => prev.map(m => m.id === id ? { ...m, nombre } : m))
  }, [])

  const crearModelo = useCallback((nombre: string, marcaId: number) => {
    const nuevo = catalogosService.crearModelo(nombre, marcaId)
    setModelos(prev => [...prev, nuevo])
  }, [])

  const eliminarModelo = useCallback((id: number) => {
    catalogosService.eliminarModelo(id)
    setModelos(prev => prev.filter(m => m.id !== id))
  }, [])

  const editarModelo = useCallback((id: number, nombre: string) => {
    catalogosService.editarModelo(id, nombre)
    setModelos(prev => prev.map(m => m.id === id ? { ...m, nombre } : m))
  }, [])

  return {
    marcas,
    modelos,
    crearMarca,
    eliminarMarca,
    editarMarca,
    crearModelo,
    eliminarModelo,
    editarModelo,
  }
}