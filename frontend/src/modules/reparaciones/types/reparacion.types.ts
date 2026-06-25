export type EstadoReparacion =
  | 'pendiente'
  | 'diagnostico'
  | 'en_reparacion'
  | 'esperando_repuesto'
  | 'finalizada'
  | 'cancelada';

export type PrioridadReparacion =
  | 'baja'
  | 'media'
  | 'alta'
  | 'urgente';

export interface Reparacion {
  id: number;
  equipoId: number;
  equipoDescripcion: string;
  clienteNombre: string;
  clienteTelefono?: string;
  tecnico: string;
  falla: string;
  diagnostico?: string;
  solucion?: string;
  repuestosUsados?: string;
  costo?: number;
  estado: EstadoReparacion;
  prioridad: PrioridadReparacion;
  fechaIngreso: string;
  fechaEntregaEstimada?: string;
  fechaEntregaReal?: string;
  observaciones?: string;
}