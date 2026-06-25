import api from '../../../services/api';
import type { Tecnico } from '../types/tecnico.types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapTecnico(t: any): Tecnico {
  return {
    id: t.id,
    nombre: t.nombre,
    telefono: t.telefono ?? undefined,
    correo: t.correo ?? undefined,
    especialidad: t.especialidad ?? undefined,
    activo: t.activo,
    fechaIngreso: t.fechaIngreso?.split('T')[0] ?? t.fechaIngreso,
    notas: t.notas ?? undefined,
  };
}

export const tecnicosService = {
  async getAll(soloActivos?: boolean): Promise<Tecnico[]> {
    const params = soloActivos ? { activos: true } : {};
    const response = await api.get('/tecnicos', { params });
    return response.data.map(mapTecnico);
  },

  async getById(id: number): Promise<Tecnico> {
    const response = await api.get(`/tecnicos/${id}`);
    return mapTecnico(response.data);
  },

  async crear(datos: Omit<Tecnico, 'id'>): Promise<Tecnico> {
    const response = await api.post('/tecnicos', datos);
    return mapTecnico(response.data);
  },

  async actualizar(id: number, datos: Partial<Tecnico>): Promise<Tecnico> {
    const response = await api.put(`/tecnicos/${id}`, datos);
    return mapTecnico(response.data);
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/tecnicos/${id}`);
  },
};