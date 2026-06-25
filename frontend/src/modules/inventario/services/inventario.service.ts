import api from '../../../services/api';
import type { Producto, Movimiento } from '../types/inventario.types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapProducto(p: any): Producto {
  return {
    ...p,
    categoria: p.categoria?.toLowerCase() as Producto['categoria'],
    precioCompra: Number(p.precioCompra),
    precioVenta: Number(p.precioVenta),
  };
}

export const inventarioService = {
  async getAll(filtros?: {
    categoria?: string;
    busqueda?: string;
    soloActivos?: boolean;
  }): Promise<Producto[]> {
    const response = await api.get('/inventario', { params: filtros });
    return response.data.map(mapProducto);
  },

  async getById(id: number): Promise<Producto> {
    const response = await api.get(`/inventario/${id}`);
    return mapProducto(response.data);
  },

  async crear(datos: Omit<Producto, 'id' | 'fechaRegistro'>): Promise<Producto> {
    const response = await api.post('/inventario', {
      ...datos,
      categoria: datos.categoria?.toUpperCase(),
    });
    return mapProducto(response.data);
  },

  async actualizar(id: number, datos: Partial<Producto>): Promise<Producto> {
    const response = await api.put(`/inventario/${id}`, {
      ...datos,
      categoria: datos.categoria?.toUpperCase(),
    });
    return mapProducto(response.data);
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/inventario/${id}`);
  },

  async getMovimientos(productoId?: number): Promise<Movimiento[]> {
    const params = productoId ? { productoId } : {};
    const response = await api.get('/inventario/movimientos', { params });
    return response.data;
  },

  async registrarMovimiento(datos: {
    productoId: number;
    tipo: 'ENTRADA' | 'SALIDA' | 'AJUSTE';
    cantidad: number;
    motivo?: string;
  }): Promise<Movimiento> {
    const response = await api.post('/inventario/movimientos', datos);
    return response.data;
  },

  async estadisticas() {
    const response = await api.get('/inventario/estadisticas');
    return response.data;
  },
};