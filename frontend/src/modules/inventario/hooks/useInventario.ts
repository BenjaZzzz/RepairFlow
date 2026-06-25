import { useState, useEffect, useCallback } from 'react';
import { inventarioService } from '../services/inventario.service';
import type { Producto, Movimiento } from '../types/inventario.types';

export function useInventario(filtros?: {
  categoria?: string;
  busqueda?: string;
  soloActivos?: boolean;
}) {
  const [productos, setProductos]     = useState<Producto[]>([]);
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [cargando, setCargando]       = useState(true);
  const [error, setError]             = useState<string | null>(null);

  const cargar = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setCargando(true);
      setError(null);
      const [prods, movs] = await Promise.all([
        inventarioService.getAll(filtros),
        inventarioService.getMovimientos(),
      ]);
      setProductos(prods);
      setMovimientos(movs);
    } catch (err: any) {
      if (!silencioso) setError(err.response?.data?.message || 'Error al cargar inventario');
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

  const crearProducto = async (datos: Omit<Producto, 'id' | 'fechaRegistro'>) => {
    const nuevo = await inventarioService.crear(datos);
    setProductos(prev => [...prev, nuevo]);
    return nuevo;
  };

  const actualizarProducto = async (id: number, datos: Partial<Producto>) => {
    const actualizado = await inventarioService.actualizar(id, datos);
    setProductos(prev => prev.map(p => p.id === id ? actualizado : p));
    return actualizado;
  };

  const borrarProducto = async (id: number) => {
    await inventarioService.eliminar(id);
    setProductos(prev => prev.filter(p => p.id !== id));
  };

  const registrarMovimiento = async (datos: {
    productoId: number;
    tipo: 'ENTRADA' | 'SALIDA' | 'AJUSTE';
    cantidad: number;
    motivo?: string;
  }) => {
    const movimiento = await inventarioService.registrarMovimiento(datos);
    await cargar();
    return movimiento;
  };

  // Productos con stock por debajo del mínimo
  const productosStockBajo = productos.filter(
    p => p.activo && p.stock <= p.stockMinimo
  );

  // Prisma devuelve Decimal como string, convertir a número
  const productosNormalizados = productos.map(p => ({
    ...p,
    precioCompra: Number(p.precioCompra),
    precioVenta: Number(p.precioVenta),
  }));

  return {
    productos: productosNormalizados,
    movimientos,
    productosStockBajo,
    cargando,
    error,
    cargar,
    crearProducto,
    actualizarProducto,
    borrarProducto,
    registrarMovimiento,
  };
}