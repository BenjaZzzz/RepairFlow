export type TipoCliente =
  | 'particular'
  | 'empresa'
  | 'gobierno';

export interface Cliente {
  id: number;
  nombre: string;
  tipo: TipoCliente;
  telefono: string;
  telefono2?: string;
  correo?: string;
  cedula?: string;
  rnc?: string;
  direccion?: string;
  ciudad?: string;
  notas?: string;
  fechaRegistro: string;
  totalEquipos?: number;
}