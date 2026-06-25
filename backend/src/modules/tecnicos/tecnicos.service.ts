import prisma from '../../prisma/prisma.service';
import type { CrearTecnicoDto, ActualizarTecnicoDto } from './tecnicos.schema';

export const tecnicosService = {
  async getAll(soloActivos?: boolean) {
    return prisma.tecnico.findMany({
      where: soloActivos ? { activo: true } : {},
      orderBy: { nombre: 'asc' },
      include: {
        _count: { select: { reparaciones: true } },
      },
    });
  },

  async getById(id: number) {
    const tecnico = await prisma.tecnico.findUnique({
      where: { id },
      include: {
        reparaciones: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: { select: { reparaciones: true } },
      },
    });
    if (!tecnico) throw new Error('Técnico no encontrado');
    return tecnico;
  },

  async crear(datos: CrearTecnicoDto) {
    return prisma.tecnico.create({
      data: {
        ...datos,
        fechaIngreso: datos.fechaIngreso
          ? new Date(datos.fechaIngreso)
          : new Date(),
      },
    });
  },

  async actualizar(id: number, datos: ActualizarTecnicoDto) {
    await tecnicosService.getById(id);
    return prisma.tecnico.update({
      where: { id },
      data: {
        ...datos,
        fechaIngreso: datos.fechaIngreso
          ? new Date(datos.fechaIngreso)
          : undefined,
      },
    });
  },

  async eliminar(id: number) {
    await tecnicosService.getById(id);
    return prisma.tecnico.delete({ where: { id } });
  },
};