import { useState, useEffect, useCallback } from 'react';
import { reparacionesService } from '../services/reparaciones.service';
import type { Reparacion } from '../types/reparacion.types';

const POLL_INTERVAL = 10_000;

export function useReparaciones(filtros?: {
  estado?: string;
  prioridad?: string;
  tecnicoId?: number;
  busqueda?: string;
}) {
  const [reparaciones, setReparaciones] = useState<Reparacion[]>([]);
  const [cargando, setCargando]         = useState(true);
  const [error, setError]               = useState<string | null>(null);

  const cargar = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setCargando(true);
      setError(null);
      const data = await reparacionesService.getAll(filtros);
      setReparaciones(data);
    } catch (err: any) {
      if (!silencioso) setError(err.response?.data?.message || 'Error al cargar reparaciones');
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

  const crearReparacion = async (datos: Omit<Reparacion, 'id'>) => {
    const nueva = await reparacionesService.crear(datos);
    setReparaciones(prev => [nueva, ...prev]);
    return nueva;
  };

  const actualizarReparacion = async (id: number, datos: Partial<Reparacion>) => {
    const actualizada = await reparacionesService.actualizar(id, datos);
    setReparaciones(prev => prev.map(r => r.id === id ? actualizada : r));
    return actualizada;
  };

  const eliminarReparacion = async (id: number) => {
    await reparacionesService.eliminar(id);
    setReparaciones(prev => prev.filter(r => r.id !== id));
  };

  return {
    reparaciones,
    cargando,
    error,
    cargar,
    crearReparacion,
    actualizarReparacion,
    eliminarReparacion,
  };
}