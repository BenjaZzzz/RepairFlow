export type EstadoFactura =
  | 'borrador'
  | 'emitida'
  | 'pagada'
  | 'cancelada';

export type MetodoPago =
  | 'efectivo'
  | 'tarjeta'
  | 'transferencia'
  | 'cheque';

export interface LineaFactura {
  id: number;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  descuento: number;
  subtotal: number;
}

export interface Factura {
  id: number;
  numero: string;
  clienteId?: number;
  clienteNombre: string;
  clienteTelefono?: string;
  clienteCedula?: string;
  clienteDireccion?: string;
  reparacionId?: number;
  lineas: LineaFactura[];
  subtotal: number;
  descuentoGlobal: number;
  itbis: number;
  total: number;
  metodoPago: MetodoPago;
  estado: EstadoFactura;
  fechaEmision: string;
  fechaVencimiento?: string;
  notas?: string;
}