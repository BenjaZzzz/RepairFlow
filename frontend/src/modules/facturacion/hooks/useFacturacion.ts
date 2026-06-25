import { useState, useEffect, useCallback } from 'react';
import { facturacionService } from '../services/facturacion.service';
import type { Factura } from '../types/facturacion.types';

export function useFacturacion(filtros?: {
  estado?: string;
  busqueda?: string;
}) {
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const cargar = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setCargando(true);
      setError(null);
      const data = await facturacionService.getAll(filtros);
      setFacturas(data);
    } catch (err: any) {
      if (!silencioso) setError(err.response?.data?.message || 'Error al cargar facturas');
    } finally {
      if (!silencioso) setCargando(false);
    }
  }, [JSON.stringify(filtros)]);

  useEffect(() => {
    cargar();
    const id = setInterval(() => {
      if (document.visibilityState !== 'hidden') cargar(true);
    }, 10_000);
    return () => clearInterval(id);
  }, [cargar]);

  const crear = async (datos: Omit<Factura, 'id' | 'numero'>) => {
    const nueva = await facturacionService.crear(datos);
    setFacturas(prev => [nueva, ...prev]);
    return nueva;
  };

  const actualizar = async (id: number, datos: Partial<Factura>) => {
    const actualizada = await facturacionService.actualizar(id, datos);
    setFacturas(prev => prev.map(f => f.id === id ? actualizada : f));
    return actualizada;
  };

  const borrar = async (id: number) => {
    await facturacionService.eliminar(id);
    setFacturas(prev => prev.filter(f => f.id !== id));
  };

  const cambiarEstado = async (id: number, estado: Factura['estado']) => {
    await actualizar(id, { estado });
  };

  // Prisma devuelve Decimal como string, hay que convertir
  const totalIngresos = facturas
    .filter(f => f.estado === 'pagada')
    .reduce((acc, f) => acc + Number(f.total), 0);

  const totalPendiente = facturas
    .filter(f => f.estado === 'emitida')
    .reduce((acc, f) => acc + Number(f.total), 0);

  return {
    facturas,
    cargando,
    error,
    cargar,
    crear,
    actualizar,
    borrar,
    cambiarEstado,
    totalIngresos,
    totalPendiente,
  };
}