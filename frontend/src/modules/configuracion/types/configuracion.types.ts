export interface Tecnico {
  id: number;
  nombre: string;
  telefono?: string;
  correo?: string;
  especialidad?: string;
  activo: boolean;
  fechaIngreso: string;
}

export interface Empresa {
  nombre: string;
  rnc?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  ciudad?: string;
  logo?: string;
  moneda: string;
  itbis: number;
}

export interface PerfilUsuario {
  nombre: string;
  correo: string;
  rol: string;
  telefono?: string;
  passwordActual?: string;
  passwordNuevo?: string;
}

export interface ConfigSistema {
  empresa: Empresa;
  tecnicos: Tecnico[];
}