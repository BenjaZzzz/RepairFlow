import api from '../../../services/api';
import type { Cliente } from '../types/cliente.types';

const toDate = (iso?: string) => iso?.split('T')[0];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapCliente(c: any): Cliente {
  return {
    ...c,
    tipo: c.tipo?.toLowerCase() as Cliente['tipo'],
    fechaRegistro: toDate(c.fechaRegistro) ?? c.fechaRegistro,
  };
}

export const clientesService = {
  async getAll(busqueda?: string): Promise<Cliente[]> {
    const params = busqueda ? { busqueda } : {};
    const response = await api.get('/clientes', { params });
    return response.data.map(mapCliente);
  },

  async getById(id: number): Promise<Cliente> {
    const response = await api.get(`/clientes/${id}`);
    return mapCliente(response.data);
  },

  async crear(datos: Omit<Cliente, 'id' | 'fechaRegistro' | 'totalEquipos'>): Promise<Cliente> {
    const response = await api.post('/clientes', {
      ...datos,
      tipo: datos.tipo?.toUpperCase(),
    });
    return mapCliente(response.data);
  },

  async actualizar(id: number, datos: Partial<Cliente>): Promise<Cliente> {
    const response = await api.put(`/clientes/${id}`, {
      ...datos,
      tipo: datos.tipo?.toUpperCase(),
    });
    return mapCliente(response.data);
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/clientes/${id}`);
  },
};