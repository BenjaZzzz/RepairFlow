import api from '../../../services/api';
import type { Factura } from '../types/facturacion.types';

const toDate = (iso?: string) => iso?.split('T')[0];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapFactura(f: any): Factura {
  return {
    ...f,
    metodoPago: f.metodoPago?.toLowerCase() as Factura['metodoPago'],
    estado: f.estado?.toLowerCase() as Factura['estado'],
    subtotal: Number(f.subtotal),
    descuentoGlobal: Number(f.descuentoGlobal ?? 0),
    itbis: Number(f.itbis),
    total: Number(f.total),
    lineas: f.lineas ?? [],
    fechaEmision: toDate(f.fechaEmision) ?? f.fechaEmision,
    fechaVencimiento: toDate(f.fechaVencimiento),
  };
}

export const facturacionService = {
  async getAll(filtros?: {
    estado?: string;
    busqueda?: string;
  }): Promise<Factura[]> {
    const response = await api.get('/facturacion', { params: filtros });
    return response.data.map(mapFactura);
  },

  async getById(id: number): Promise<Factura> {
    const response = await api.get(`/facturacion/${id}`);
    return mapFactura(response.data);
  },

  async crear(datos: Omit<Factura, 'id' | 'numero'>): Promise<Factura> {
    const response = await api.post('/facturacion', {
      ...datos,
      metodoPago: datos.metodoPago?.toUpperCase(),
      estado: datos.estado?.toUpperCase(),
    });
    return mapFactura(response.data);
  },

  async actualizar(id: number, datos: Partial<Factura>): Promise<Factura> {
    const response = await api.put(`/facturacion/${id}`, {
      ...datos,
      metodoPago: datos.metodoPago?.toUpperCase(),
      estado: datos.estado?.toUpperCase(),
    });
    return mapFactura(response.data);
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/facturacion/${id}`);
  },

  async estadisticas() {
    const response = await api.get('/facturacion/estadisticas');
    return response.data;
  },

  generarNumero(id: number): string {
    const year = new Date().getFullYear();
    return `FAC-${year}-${String(id).padStart(4, '0')}`;
  },
};