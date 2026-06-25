import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

export const updateProfileSchema = z.object({
  nombre: z.string().min(2, 'Nombre requerido').optional(),
  email: z.string().email('Email inválido').optional(),
});

export const changePasswordSchema = z.object({
  actual: z.string().min(1, 'Contraseña actual requerida'),
  nuevo: z.string().min(6, 'Mínimo 6 caracteres'),
});

export type LoginDto          = z.infer<typeof loginSchema>;
export type UpdateProfileDto  = z.infer<typeof updateProfileSchema>;
export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;