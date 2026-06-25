import api from '../../../services/api';
import type { Equipo } from '../types/equipo.types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapEquipo(e: any): Equipo {
  return {
    id: e.id,
    clienteId: e.clienteId,
    clienteNombre: e.cliente?.nombre ?? e.clienteNombre,
    clienteTelefono: e.cliente?.telefono ?? e.clienteTelefono,
    fechaRecepcion: e.fechaRecepcion?.split('T')[0] ?? '',
    marca: e.marca,
    modelo: e.modelo,
    serial: e.serial,
    touch: e.touch,
    especificaciones: e.especificaciones,
    categoria: e.categoria?.toLowerCase() as Equipo['categoria'],
    descripcion: e.descripcion ?? '',
    estado: e.estado?.toLowerCase() as Equipo['estado'],
    fechaEnvio: e.fechaEnvio?.split('T')[0],
    tecnico: e.tecnico ?? '',
    observaciones: e.observaciones ?? undefined,
  };
}

export const equiposService = {
  async getAll(filtros?: {
    estado?: string;
    categoria?: string;
    busqueda?: string;
    clienteId?: number;
  }): Promise<Equipo[]> {
    const response = await api.get('/equipos', { params: filtros });
    return response.data.map(mapEquipo);
  },

  async getById(id: number): Promise<Equipo> {
    const response = await api.get(`/equipos/${id}`);
    return mapEquipo(response.data);
  },

  async crear(datos: Omit<Equipo, 'id'>): Promise<Equipo> {
    const response = await api.post('/equipos', {
      ...datos,
      categoria: datos.categoria?.toUpperCase(),
      estado: datos.estado?.toUpperCase(),
    });
    return mapEquipo(response.data);
  },

  async actualizar(id: number, datos: Partial<Equipo>): Promise<Equipo> {
    const response = await api.put(`/equipos/${id}`, {
      ...datos,
      categoria: datos.categoria?.toUpperCase(),
      estado: datos.estado?.toUpperCase(),
    });
    return mapEquipo(response.data);
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/equipos/${id}`);
  },

  async estadisticas() {
    const response = await api.get('/equipos/estadisticas');
    return response.data;
  },
};