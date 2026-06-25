export type EstadoEquipo =
  | 'recibido'
  | 'en_taller'
  | 'reparado'
  | 'devuelto';

export type CategoriaFalla =
  | 'bateria' | 'pantalla' | 'teclado' | 'touchpad'
  | 'conectividad' | 'audio' | 'almacenamiento' | 'so'
  | 'cargador' | 'otros';

export interface Equipo {
  id: number;
  clienteId?: number;
  clienteNombre?: string;
  clienteTelefono?: string;
  fechaRecepcion: string;
  marca: string;
  modelo: string;
  serial: string;
  touch: boolean;
  especificaciones?: string;
  categoria: CategoriaFalla;
  descripcion: string;
  estado: EstadoEquipo;
  fechaEnvio?: string;
  tecnico: string;
  observaciones?: string;
}