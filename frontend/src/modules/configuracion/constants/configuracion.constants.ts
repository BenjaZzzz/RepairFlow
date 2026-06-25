export const ESPECIALIDADES = [
  'Reparación general',
  'Pantallas y displays',
  'Placas madre',
  'Baterías y cargadores',
  'Software y SO',
  'Redes y conectividad',
  'Hardware avanzado',
] as const;

export const STORAGE_KEY_CONFIG = 'repairflow_configuracion';
export const STORAGE_KEY_TECNICOS = 'repairflow_tecnicos';

export const EMPRESA_DEFAULT: import('../types/configuracion.types').Empresa = {
  nombre: 'RepairFlow',
  rnc: '',
  telefono: '',
  correo: '',
  direccion: '',
  ciudad: 'Santo Domingo',
  moneda: 'RD$',
  itbis: 18,
};