import { z } from 'zod';

export const lineaFacturaSchema = z.object({
  descripcion: z.string().min(1, 'Descripción requerida'),
  cantidad: z.number().min(1, 'Cantidad mínima es 1'),
  precioUnitario: z.number().min(0, 'Precio inválido'),
  descuento: z.number().min(0).max(100).default(0),
  subtotal: z.number().min(0),
});

export const crearFacturaSchema = z.object({
  clienteId: z.number().optional().nullable(),
  clienteNombre: z.string().min(1, 'Nombre del cliente requerido'),
  clienteTelefono: z.string().optional(),
  clienteCedula: z.string().optional(),
  clienteDireccion: z.string().optional(),
  reparacionId: z.number().optional().nullable(),
  lineas: z.array(lineaFacturaSchema).min(1, 'Al menos una línea requerida'),
  subtotal: z.number().min(0),
  descuentoGlobal: z.number().min(0).default(0),
  itbis: z.number().min(0).default(0),
  total: z.number().min(0),
  metodoPago: z.enum(['EFECTIVO', 'TARJETA', 'TRANSFERENCIA', 'CHEQUE']).default('EFECTIVO'),
  estado: z.enum(['BORRADOR', 'EMITIDA', 'PAGADA', 'CANCELADA']).default('BORRADOR'),
  fechaEmision: z.string().optional(),
  fechaVencimiento: z.string().optional().nullable(),
  notas: z.string().optional(),
});

export const actualizarFacturaSchema = crearFacturaSchema.partial();

export type CrearFacturaDto = z.infer<typeof crearFacturaSchema>;
export type ActualizarFacturaDto = z.infer<typeof actualizarFacturaSchema>;