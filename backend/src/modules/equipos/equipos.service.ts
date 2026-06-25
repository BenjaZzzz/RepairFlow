import prisma from '../../prisma/prisma.service';
import type { CrearEquipoDto, ActualizarEquipoDto } from './equipos.schema';

export const equiposService = {
  async getAll(filtros: {
    estado?: string;
    categoria?: string;
    busqueda?: string;
    clienteId?: number;
  }) {
    const where: any = {};

    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.categoria) where.categoria = filtros.categoria;
    if (filtros.clienteId) where.clienteId = filtros.clienteId;
    if (filtros.busqueda) {
      where.OR = [
        { marca: { contains: filtros.busqueda } },
        { modelo: { contains: filtros.busqueda } },
        { serial: { contains: filtros.busqueda } },
        { tecnico: { contains: filtros.busqueda } },
        { descripcion: { contains: filtros.busqueda } },
      ];
    }

    return prisma.equipo.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        cliente: {
          select: { id: true, nombre: true, telefono: true },
        },
      },
    });
  },

  async getById(id: number) {
    const equipo = await prisma.equipo.findUnique({
      where: { id },
      include: {
        cliente: { select: { id: true, nombre: true, telefono: true } },
        reparaciones: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!equipo) throw new Error('Equipo no encontrado');
    return equipo;
  },

  async crear(datos: CrearEquipoDto) {
    const existe = await prisma.equipo.findUnique({ where: { serial: datos.serial } });
    if (existe) throw new Error(`Ya existe un equipo registrado con el serial "${datos.serial}"`);

    return prisma.equipo.create({
      data: {
        ...datos,
        fechaRecepcion: datos.fechaRecepcion
          ? new Date(datos.fechaRecepcion)
          : new Date(),
        fechaEnvio: datos.fechaEnvio ? new Date(datos.fechaEnvio) : null,
      },
      include: {
        cliente: { select: { id: true, nombre: true, telefono: true } },
      },
    });
  },

  async actualizar(id: number, datos: ActualizarEquipoDto) {
    await equiposService.getById(id);

    if (datos.serial) {
      const existe = await prisma.equipo.findUnique({ where: { serial: datos.serial } });
      if (existe && existe.id !== id) throw new Error(`Ya existe un equipo registrado con el serial "${datos.serial}"`);
    }

    return prisma.equipo.update({
      where: { id },
      data: {
        ...datos,
        fechaRecepcion: datos.fechaRecepcion
          ? new Date(datos.fechaRecepcion)
          : undefined,
        fechaEnvio: datos.fechaEnvio ? new Date(datos.fechaEnvio) : null,
      },
      include: {
        cliente: { select: { id: true, nombre: true, telefono: true } },
      },
    });
  },

  async eliminar(id: number) {
    await equiposService.getById(id);
    return prisma.equipo.delete({ where: { id } });
  },

  async estadisticas() {
    const [total, porEstado, porCategoria] = await Promise.all([
      prisma.equipo.count(),
      prisma.equipo.groupBy({ by: ['estado'], _count: { id: true } }),
      prisma.equipo.groupBy({ by: ['categoria'], _count: { id: true } }),
    ]);
    return { total, porEstado, porCategoria };
  },
};