import prisma from '../../prisma/prisma.service';
import type { CrearReparacionDto, ActualizarReparacionDto } from './reparaciones.schema';

export const reparacionesService = {
  async getAll(filtros: {
    estado?: string;
    prioridad?: string;
    tecnicoId?: number;
    busqueda?: string;
  }) {
    const where: any = {};

    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.prioridad) where.prioridad = filtros.prioridad;
    if (filtros.tecnicoId) where.tecnicoId = filtros.tecnicoId;
    if (filtros.busqueda) {
      where.OR = [
        { falla: { contains: filtros.busqueda } },
        { diagnostico: { contains: filtros.busqueda } },
        { equipo: { marca: { contains: filtros.busqueda } } },
        { equipo: { modelo: { contains: filtros.busqueda } } },
        { equipo: { serial: { contains: filtros.busqueda } } },
        { equipo: { cliente: { nombre: { contains: filtros.busqueda } } } },
      ];
    }

    return prisma.reparacion.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        equipo: {
          select: {
            id: true,
            marca: true,
            modelo: true,
            serial: true,
            cliente: { select: { id: true, nombre: true, telefono: true } },
          },
        },
        tecnico: { select: { id: true, nombre: true } },
      },
    });
  },

  async getById(id: number) {
    const reparacion = await prisma.reparacion.findUnique({
      where: { id },
      include: {
        equipo: {
          include: {
            cliente: { select: { id: true, nombre: true, telefono: true } },
          },
        },
        tecnico: true,
      },
    });
    if (!reparacion) throw new Error('Reparación no encontrada');
    return reparacion;
  },

  async crear(datos: CrearReparacionDto) {
    return prisma.reparacion.create({
      data: {
        ...datos,
        costo: datos.costo ?? null,
        fechaIngreso: datos.fechaIngreso
          ? new Date(datos.fechaIngreso)
          : new Date(),
        fechaEntregaEstimada: datos.fechaEntregaEstimada
          ? new Date(datos.fechaEntregaEstimada)
          : null,
        fechaEntregaReal: datos.fechaEntregaReal
          ? new Date(datos.fechaEntregaReal)
          : null,
      },
      include: {
        equipo: {
          include: {
            cliente: { select: { id: true, nombre: true, telefono: true } },
          },
        },
        tecnico: { select: { id: true, nombre: true } },
      },
    });
  },

  async actualizar(id: number, datos: ActualizarReparacionDto) {
    await reparacionesService.getById(id);
    return prisma.reparacion.update({
      where: { id },
      data: {
        ...datos,
        costo: datos.costo ?? null,
        fechaIngreso: datos.fechaIngreso
          ? new Date(datos.fechaIngreso)
          : undefined,
        fechaEntregaEstimada: datos.fechaEntregaEstimada
          ? new Date(datos.fechaEntregaEstimada)
          : null,
        fechaEntregaReal: datos.fechaEntregaReal
          ? new Date(datos.fechaEntregaReal)
          : null,
      },
      include: {
        equipo: {
          include: {
            cliente: { select: { id: true, nombre: true, telefono: true } },
          },
        },
        tecnico: { select: { id: true, nombre: true } },
      },
    });
  },

  async eliminar(id: number) {
    await reparacionesService.getById(id);
    return prisma.reparacion.delete({ where: { id } });
  },

  async estadisticas() {
    const [total, porEstado, porPrioridad] = await Promise.all([
      prisma.reparacion.count(),
      prisma.reparacion.groupBy({ by: ['estado'], _count: { id: true } }),
      prisma.reparacion.groupBy({ by: ['prioridad'], _count: { id: true } }),
    ]);
    return { total, porEstado, porPrioridad };
  },
};