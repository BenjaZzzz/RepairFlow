import { z } from 'zod';

export const crearProductoSchema = z.object({
  codigo: z.string().min(1, 'Código requerido'),
  nombre: z.string().min(1, 'Nombre requerido'),
  categoria: z.enum(['REPUESTO', 'ACCESORIO', 'HERRAMIENTA', 'CONSUMIBLE', 'OTRO']).default('REPUESTO'),
  descripcion: z.string().optional(),
  marca: z.string().optional(),
  modelo: z.string().optional(),
  stock: z.number().default(0),
  stockMinimo: z.number().default(1),
  precioCompra: z.number().min(0, 'Precio inválido'),
  precioVenta: z.number().min(0, 'Precio inválido'),
  ubicacion: z.string().optional(),
  activo: z.boolean().default(true),
});

export const actualizarProductoSchema = crearProductoSchema.partial();

export const movimientoSchema = z.object({
  productoId: z.number(),
  tipo: z.enum(['ENTRADA', 'SALIDA', 'AJUSTE']),
  cantidad: z.number().min(1, 'Cantidad mínima es 1'),
  motivo: z.string().optional(),
});

export type CrearProductoDto = z.infer<typeof crearProductoSchema>;
export type ActualizarProductoDto = z.infer<typeof actualizarProductoSchema>;
export type MovimientoDto = z.infer<typeof movimientoSchema>;