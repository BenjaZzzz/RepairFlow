import { z } from 'zod';

export const equipoSchema = z.object({
  marca:       z.string().min(1, 'Requerido'),
  modelo:      z.string().min(1, 'Requerido'),
  serial:      z.string().min(1, 'Requerido'),
  descripcion: z.string().min(1, 'Requerido'),
  tecnico:     z.string().min(1, 'Requerido'),
  fechaRecepcion: z.string().min(1),
  touch:       z.boolean(),
  especificaciones: z.string().optional(),
  categoria:   z.string().min(1),
  estado:      z.string().min(1),
  fechaEnvio:  z.string().optional(),
  observaciones: z.string().optional(),
});

export type EquipoFormData = z.infer<typeof equipoSchema>;