import api from '../../../services/api';
import type { Reparacion } from '../types/reparacion.types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapReparacion(r: any): Reparacion {
  return {
    id: r.id,
    equipoId: r.equipoId,
    equipoDescripcion: r.equipo ? `${r.equipo.marca} ${r.equipo.modelo}` : (r.equipoDescripcion ?? ''),
    clienteNombre: r.equipo?.cliente?.nombre ?? r.clienteNombre ?? '',
    clienteTelefono: r.equipo?.cliente?.telefono ?? r.clienteTelefono,
    tecnico: typeof r.tecnico === 'object' ? (r.tecnico?.nombre ?? '') : (r.tecnico ?? ''),
    falla: r.falla,
    diagnostico: r.diagnostico ?? undefined,
    solucion: r.solucion ?? undefined,
    repuestosUsados: r.repuestosUsados ?? undefined,
    costo: r.costo !== null && r.costo !== undefined ? Number(r.costo) : undefined,
    estado: (r.estado?.toLowerCase() ?? 'pendiente') as Reparacion['estado'],
    prioridad: (r.prioridad?.toLowerCase() ?? 'media') as Reparacion['prioridad'],
    fechaIngreso: r.fechaIngreso?.split('T')[0] ?? '',
    fechaEntregaEstimada: r.fechaEntregaEstimada?.split('T')[0],
    fechaEntregaReal: r.fechaEntregaReal?.split('T')[0],
    observaciones: r.observaciones ?? undefined,
  };
}

export const reparacionesService = {
  async getAll(filtros?: {
    estado?: string;
    prioridad?: string;
    tecnicoId?: number;
    busqueda?: string;
  }): Promise<Reparacion[]> {
    const response = await api.get('/reparaciones', { params: filtros });
    return response.data.map(mapReparacion);
  },

  async getById(id: number): Promise<Reparacion> {
    const response = await api.get(`/reparaciones/${id}`);
    return mapReparacion(response.data);
  },

  async crear(datos: Omit<Reparacion, 'id'>): Promise<Reparacion> {
    const response = await api.post('/reparaciones', {
      ...datos,
      equipoId: datos.equipoId || null,
      estado: datos.estado?.toUpperCase(),
      prioridad: datos.prioridad?.toUpperCase(),
    });
    return mapReparacion(response.data);
  },

  async actualizar(id: number, datos: Partial<Reparacion>): Promise<Reparacion> {
    const response = await api.put(`/reparaciones/${id}`, {
      ...datos,
      equipoId: datos.equipoId || null,
      estado: datos.estado?.toUpperCase(),
      prioridad: datos.prioridad?.toUpperCase(),
    });
    return mapReparacion(response.data);
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/reparaciones/${id}`);
  },

  async estadisticas() {
    const response = await api.get('/reparaciones/estadisticas');
    return response.data;
  },
};