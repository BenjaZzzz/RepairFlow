export type EspecialidadTecnico =
  | 'Reparación general'
  | 'Pantallas y displays'
  | 'Placas madre'
  | 'Baterías y cargadores'
  | 'Software y SO'
  | 'Redes y conectividad'
  | 'Hardware avanzado';

export interface Tecnico {
  id: number;
  nombre: string;
  telefono?: string;
  correo?: string;
  especialidad: EspecialidadTecnico | string;
  activo: boolean;
  fechaIngreso: string;
  notas?: string;
}