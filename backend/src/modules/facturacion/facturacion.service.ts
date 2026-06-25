import prisma from '../../prisma/prisma.service';
import type { CrearFacturaDto, ActualizarFacturaDto } from './facturacion.schema';

const generarNumero = async (): Promise<string> => {
  const year = new Date().getFullYear();
  const count = await prisma.factura.count();
  return `FAC-${year}-${String(count + 1).padStart(4, '0')}`;
};

export const facturacionService = {
  async getAll(filtros: { estado?: string; busqueda?: string }) {
    const where: any = {};

    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.busqueda) {
      where.OR = [
        { numero: { contains: filtros.busqueda } },
        { clienteNombre: { contains: filtros.busqueda } },
        { clienteCedula: { contains: filtros.busqueda } },
      ];
    }

    return prisma.factura.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { lineas: true },
    });
  },

  async getById(id: number) {
    const factura = await prisma.factura.findUnique({
      where: { id },
      include: { lineas: true, cliente: true },
    });
    if (!factura) throw new Error('Factura no encontrada');
    return factura;
  },

  async crear(datos: CrearFacturaDto) {
    const numero = await generarNumero();
    const { lineas, ...facturaData } = datos;

    return prisma.factura.create({
      data: {
        ...facturaData,
        numero,
        fechaEmision: facturaData.fechaEmision
          ? new Date(facturaData.fechaEmision)
          : new Date(),
        fechaVencimiento: facturaData.fechaVencimiento
          ? new Date(facturaData.fechaVencimiento)
          : null,
        lineas: {
          create: lineas,
        },
      },
      include: { lineas: true },
    });
  },

  async actualizar(id: number, datos: ActualizarFacturaDto) {
    await facturacionService.getById(id);
    const { lineas, ...facturaData } = datos;

    return prisma.factura.update({
      where: { id },
      data: {
        ...facturaData,
        fechaEmision: facturaData.fechaEmision
          ? new Date(facturaData.fechaEmision)
          : undefined,
        fechaVencimiento: facturaData.fechaVencimiento
          ? new Date(facturaData.fechaVencimiento)
          : null,
        ...(lineas && {
          lineas: {
            deleteMany: {},
            create: lineas,
          },
        }),
      },
      include: { lineas: true },
    });
  },

  async eliminar(id: number) {
    await facturacionService.getById(id);
    return prisma.factura.delete({ where: { id } });
  },

  async estadisticas() {
    const [total, porEstado, ingresoTotal] = await Promise.all([
      prisma.factura.count(),
      prisma.factura.groupBy({ by: ['estado'], _count: { id: true } }),
      prisma.factura.aggregate({
        where: { estado: 'PAGADA' },
        _sum: { total: true },
      }),
    ]);
    return { total, porEstado, ingresoTotal: ingresoTotal._sum.total ?? 0 };
  },
};