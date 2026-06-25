import { z } from 'zod';

const emptyToUndefined = (v: unknown) => (v === '' ? undefined : v);
const optStr = z.preprocess(emptyToUndefined, z.string().optional());

export const crearClienteSchema = z.object({
  nombre: z.string().min(1, 'Nombre requerido'),
  tipo: z.enum(['PARTICULAR', 'EMPRESA', 'GOBIERNO']).default('PARTICULAR'),
  telefono: z.string().min(1, 'Teléfono requerido'),
  telefono2: optStr,
  correo: z.preprocess(emptyToUndefined, z.string().email('Email inválido').optional()),
  cedula: optStr,
  rnc: optStr,
  direccion: optStr,
  ciudad: optStr,
  notas: optStr,
});

export const actualizarClienteSchema = crearClienteSchema.partial();

export type CrearClienteDto = z.infer<typeof crearClienteSchema>;
export type ActualizarClienteDto = z.infer<typeof actualizarClienteSchema>;