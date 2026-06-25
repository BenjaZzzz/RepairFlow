import { useState, useEffect, useCallback } from 'react';
import { tecnicosService } from '../services/tecnicos.service';
import type { Tecnico } from '../types/tecnico.types';

export function useTecnicos(soloActivos?: boolean) {
  const [tecnicos, setTecnicos] = useState<Tecnico[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const cargar = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setCargando(true);
      setError(null);
      const data = await tecnicosService.getAll(soloActivos);
      setTecnicos(data);
    } catch (err: any) {
      if (!silencioso) setError(err.response?.data?.message || 'Error al cargar técnicos');
    } finally {
      if (!silencioso) setCargando(false);
    }
  }, [soloActivos]);

  useEffect(() => {
    cargar();
    const id = setInterval(() => {
      if (document.visibilityState !== 'hidden') cargar(true);
    }, 10_000);
    return () => clearInterval(id);
  }, [cargar]);

  const crear = async (datos: Omit<Tecnico, 'id'>) => {
    const nuevo = await tecnicosService.crear(datos);
    setTecnicos(prev => [...prev, nuevo]);
    return nuevo;
  };

  const actualizar = async (id: number, datos: Partial<Tecnico>) => {
    const actualizado = await tecnicosService.actualizar(id, datos);
    setTecnicos(prev => prev.map(t => t.id === id ? actualizado : t));
    return actualizado;
  };

  const borrar = async (id: number) => {
    await tecnicosService.eliminar(id);
    setTecnicos(prev => prev.filter(t => t.id !== id));
  };

  const toggleActivo = async (id: number) => {
    const tecnico = tecnicos.find(t => t.id === id);
    if (!tecnico) return;
    await actualizar(id, { activo: !tecnico.activo });
  };

  return {
    tecnicos,
    cargando,
    error,
    cargar,
    crear,
    actualizar,
    borrar,
    toggleActivo,
  };
}