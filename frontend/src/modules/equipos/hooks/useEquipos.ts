import { useState, useEffect, useCallback } from 'react';
import { equiposService } from '../services/equipos.service';
import type { Equipo } from '../types/equipo.types';

const POLL_INTERVAL = 10_000;

export function useEquipos(filtros?: {
  estado?: string;
  categoria?: string;
  busqueda?: string;
  clienteId?: number;
}) {
  const [equipos, setEquipos]   = useState<Equipo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const cargar = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setCargando(true);
      setError(null);
      const data = await equiposService.getAll(filtros);
      setEquipos(data);
    } catch (err: any) {
      if (!silencioso) setError(err.response?.data?.message || 'Error al cargar equipos');
    } finally {
      if (!silencioso) setCargando(false);
    }
  }, [JSON.stringify(filtros)]);

  useEffect(() => {
    cargar();
    const id = setInterval(() => {
      if (document.visibilityState !== 'hidden') cargar(true);
    }, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [cargar]);

  const crearEquipo = async (datos: Omit<Equipo, 'id'>) => {
    const nuevo = await equiposService.crear(datos);
    setEquipos(prev => [nuevo, ...prev]);
    return nuevo;
  };

  const actualizarEquipo = async (id: number, datos: Partial<Equipo>) => {
    const actualizado = await equiposService.actualizar(id, datos);
    setEquipos(prev => prev.map(e => e.id === id ? actualizado : e));
    return actualizado;
  };

  const eliminarEquipo = async (id: number) => {
    await equiposService.eliminar(id);
    setEquipos(prev => prev.filter(e => e.id !== id));
  };

  return {
    equipos,
    cargando,
    error,
    cargar,
    crearEquipo,
    actualizarEquipo,
    eliminarEquipo,
  };
}