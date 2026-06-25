import { z } from 'zod';

export const crearTecnicoSchema = z.object({
  nombre: z.string().min(1, 'Nombre requerido'),
  telefono: z.string().optional(),
  correo: z.string().email('Email inválido').optional().or(z.literal('')),
  especialidad: z.string().min(1, 'Especialidad requerida'),
  activo: z.boolean().default(true),
  fechaIngreso: z.string().optional(),
  notas: z.string().optional(),
});

export const actualizarTecnicoSchema = crearTecnicoSchema.partial();

export type CrearTecnicoDto = z.infer<typeof crearTecnicoSchema>;
export type ActualizarTecnicoDto = z.infer<typeof actualizarTecnicoSchema>;