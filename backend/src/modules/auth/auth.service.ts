import bcrypt from 'bcryptjs';
import prisma from '../../prisma/prisma.service';
import { signToken } from '../../config/jwt';
import type { LoginDto, UpdateProfileDto, ChangePasswordDto } from './auth.schema';

export const authService = {
  async login({ email, password }: LoginDto) {
    const usuario = await prisma.usuario.findUnique({ where: { email } });

    if (!usuario || !usuario.activo) {
      throw new Error('Credenciales inválidas');
    }

    const passwordOk = await bcrypt.compare(password, usuario.password);
    if (!passwordOk) {
      throw new Error('Credenciales inválidas');
    }

    const token = signToken({
      id: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    });

    return {
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    };
  },

  async me(userId: number) {
    const usuario = await prisma.usuario.findUnique({
      where: { id: userId },
      select: { id: true, nombre: true, email: true, rol: true, activo: true },
    });
    if (!usuario) throw new Error('Usuario no encontrado');
    return usuario;
  },

  async updateProfile(userId: number, data: UpdateProfileDto) {
    const usuario = await prisma.usuario.update({
      where: { id: userId },
      data,
      select: { id: true, nombre: true, email: true, rol: true },
    });
    return usuario;
  },

  async changePassword(userId: number, { actual, nuevo }: ChangePasswordDto) {
    const usuario = await prisma.usuario.findUnique({ where: { id: userId } });
    if (!usuario) throw new Error('Usuario no encontrado');

    const ok = await bcrypt.compare(actual, usuario.password);
    if (!ok) throw new Error('Contraseña actual incorrecta');

    const hashed = await bcrypt.hash(nuevo, 10);
    await prisma.usuario.update({ where: { id: userId }, data: { password: hashed } });
    return { ok: true };
  },
};