import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';

const CONFLICT_MESSAGES = [
  'Ya existe un equipo registrado con el serial',
  'Ya existe un cliente registrado con la cédula',
  'Ya existe un cliente registrado con el RNC',
];

const UNAUTHORIZED_MESSAGES = ['Credenciales inválidas', 'Contraseña actual incorrecta'];
const NOT_FOUND_MESSAGES     = ['Usuario no encontrado'];

export const errorMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(`[ERROR] ${err.message}`);

  if (UNAUTHORIZED_MESSAGES.includes(err.message)) {
    return res.status(400).json({ message: err.message });
  }

  if (NOT_FOUND_MESSAGES.includes(err.message)) {
    return res.status(404).json({ message: err.message });
  }

  if (CONFLICT_MESSAGES.some((msg) => err.message.startsWith(msg))) {
    return res.status(409).json({ message: err.message });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    return res.status(409).json({ message: 'Ya existe un registro con ese valor único' });
  }

  return res.status(500).json({
    message:
      process.env.NODE_ENV === 'development'
        ? err.message
        : 'Error interno del servidor',
  });
};