import { z } from 'zod';

export const crearEquipoSchema = z.object({
  clienteId: z.number().optional().nullable(),
  fechaRecepcion: z.string().optional(),
  marca: z.string().min(1, 'Marca requerida'),
  modelo: z.string().min(1, 'Modelo requerido'),
  serial: z.string().min(1, 'Serial requerido'),
  touch: z.boolean().default(false),
  especificaciones: z.string().optional(),
  categoria: z.enum([
    'BATERIA', 'PANTALLA', 'TECLADO', 'TOUCHPAD',
    'CONECTIVIDAD', 'AUDIO', 'ALMACENAMIENTO',
    'SO', 'CARGADOR', 'OTROS',
  ]),
  descripcion: z.string().min(1, 'Descripción requerida'),
  estado: z.enum(['RECIBIDO', 'EN_TALLER', 'REPARADO', 'DEVUELTO']).default('RECIBIDO'),
  fechaEnvio: z.string().optional().nullable(),
  tecnico: z.string().min(1, 'Técnico requerido'),
  observaciones: z.string().optional(),
});

export const actualizarEquipoSchema = crearEquipoSchema.partial();

export type CrearEquipoDto = z.infer<typeof crearEquipoSchema>;
export type ActualizarEquipoDto = z.infer<typeof actualizarEquipoSchema>;