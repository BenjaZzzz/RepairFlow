import prisma from '../../prisma/prisma.service';
import type { CrearClienteDto, ActualizarClienteDto } from './clientes.schema';

export const clientesService = {
  async getAll(busqueda?: string) {
    const where = busqueda
      ? {
          OR: [
            { nombre: { contains: busqueda } },
            { telefono: { contains: busqueda } },
            { correo: { contains: busqueda } },
            { cedula: { contains: busqueda } },
            { ciudad: { contains: busqueda } },
          ],
        }
      : {};

    const clientes = await prisma.cliente.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { equipos: true } },
      },
    });

    return clientes.map((c) => ({
      ...c,
      totalEquipos: c._count.equipos,
      _count: undefined,
    }));
  },

  async getById(id: number) {
    const cliente = await prisma.cliente.findUnique({
      where: { id },
      include: {
        equipos: {
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { equipos: true } },
      },
    });

    if (!cliente) throw new Error('Cliente no encontrado');
    return cliente;
  },

  async crear(datos: CrearClienteDto) {
    if (datos.cedula) {
      const existe = await prisma.cliente.findUnique({ where: { cedula: datos.cedula } });
      if (existe) throw new Error(`Ya existe un cliente registrado con la cédula "${datos.cedula}"`);
    }
    if (datos.rnc) {
      const existe = await prisma.cliente.findUnique({ where: { rnc: datos.rnc } });
      if (existe) throw new Error(`Ya existe un cliente registrado con el RNC "${datos.rnc}"`);
    }
    return prisma.cliente.create({ data: datos });
  },

  async actualizar(id: number, datos: ActualizarClienteDto) {
    await clientesService.getById(id);

    if (datos.cedula) {
      const existe = await prisma.cliente.findUnique({ where: { cedula: datos.cedula } });
      if (existe && existe.id !== id) throw new Error(`Ya existe un cliente registrado con la cédula "${datos.cedula}"`);
    }
    if (datos.rnc) {
      const existe = await prisma.cliente.findUnique({ where: { rnc: datos.rnc } });
      if (existe && existe.id !== id) throw new Error(`Ya existe un cliente registrado con el RNC "${datos.rnc}"`);
    }

    return prisma.cliente.update({ where: { id }, data: datos });
  },

  async eliminar(id: number) {
    await clientesService.getById(id);
    return prisma.cliente.delete({ where: { id } });
  },
};