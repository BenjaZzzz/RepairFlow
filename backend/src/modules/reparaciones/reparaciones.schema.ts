import { z } from 'zod';

export const crearReparacionSchema = z.object({
  equipoId: z.number().optional().nullable(),
  tecnicoId: z.number().optional().nullable(),
  falla: z.string().min(1, 'Falla requerida'),
  diagnostico: z.string().optional(),
  solucion: z.string().optional(),
  repuestosUsados: z.string().optional(),
  costo: z.number().optional().nullable(),
  estado: z.enum([
    'PENDIENTE',
    'DIAGNOSTICO',
    'EN_REPARACION',
    'ESPERANDO_REPUESTO',
    'FINALIZADA',
    'CANCELADA',
  ]).default('PENDIENTE'),
  prioridad: z.enum(['BAJA', 'MEDIA', 'ALTA', 'URGENTE']).default('MEDIA'),
  fechaIngreso: z.string().optional(),
  fechaEntregaEstimada: z.string().optional().nullable(),
  fechaEntregaReal: z.string().optional().nullable(),
  observaciones: z.string().optional(),
});

export const actualizarReparacionSchema = crearReparacionSchema.partial();

export type CrearReparacionDto = z.infer<typeof crearReparacionSchema>;
export type ActualizarReparacionDto = z.infer<typeof actualizarReparacionSchema>;