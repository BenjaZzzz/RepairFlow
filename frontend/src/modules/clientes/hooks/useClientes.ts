import { useState, useEffect, useCallback, useRef } from 'react';
import { clientesService } from '../services/clientes.service';
import type { Cliente } from '../types/cliente.types';

const POLL_INTERVAL = 10_000;

export function useClientes() {
  const [clientes, setClientes]   = useState<Cliente[]>([]);
  const [cargando, setCargando]   = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const busquedaRef               = useRef<string | undefined>(undefined);

  const cargar = useCallback(async (busqueda?: string, silencioso = false) => {
    busquedaRef.current = busqueda;
    try {
      if (!silencioso) setCargando(true);
      setError(null);
      const data = await clientesService.getAll(busqueda);
      setClientes(data);
    } catch (err: any) {
      if (!silencioso) setError(err.response?.data?.message || 'Error al cargar clientes');
    } finally {
      if (!silencioso) setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
    const id = setInterval(() => {
      if (document.visibilityState !== 'hidden') cargar(busquedaRef.current, true);
    }, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [cargar]);

  const crearCliente = async (datos: Omit<Cliente, 'id' | 'fechaRegistro' | 'totalEquipos'>) => {
    const nuevo = await clientesService.crear(datos);
    setClientes(prev => [nuevo, ...prev]);
    return nuevo;
  };

  const actualizarCliente = async (id: number, datos: Partial<Cliente>) => {
    const actualizado = await clientesService.actualizar(id, datos);
    setClientes(prev => prev.map(c => c.id === id ? actualizado : c));
    return actualizado;
  };

  const eliminarCliente = async (id: number) => {
    await clientesService.eliminar(id);
    setClientes(prev => prev.filter(c => c.id !== id));
  };

  return {
    clientes,
    cargando,
    error,
    cargar,
    crearCliente,
    actualizarCliente,
    eliminarCliente,
  };
}