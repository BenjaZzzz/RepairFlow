import prisma from '../../prisma/prisma.service';
import type { CrearProductoDto, ActualizarProductoDto, MovimientoDto } from './inventario.schema';

export const inventarioService = {
  async getAll(filtros: { categoria?: string; busqueda?: string; soloActivos?: boolean }) {
    const where: any = {};

    if (filtros.soloActivos) where.activo = true;
    if (filtros.categoria) where.categoria = filtros.categoria;
    if (filtros.busqueda) {
      where.OR = [
        { nombre: { contains: filtros.busqueda } },
        { codigo: { contains: filtros.busqueda } },
        { marca: { contains: filtros.busqueda } },
        { descripcion: { contains: filtros.busqueda } },
      ];
    }

    return prisma.producto.findMany({
      where,
      orderBy: { nombre: 'asc' },
    });
  },

  async getById(id: number) {
    const producto = await prisma.producto.findUnique({
      where: { id },
      include: {
        movimientos: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });
    if (!producto) throw new Error('Producto no encontrado');
    return producto;
  },

  async crear(datos: CrearProductoDto) {
    const existe = await prisma.producto.findUnique({
      where: { codigo: datos.codigo },
    });
    if (existe) throw new Error('Ya existe un producto con ese código');

    return prisma.producto.create({ data: datos });
  },

  async actualizar(id: number, datos: ActualizarProductoDto) {
    await inventarioService.getById(id);
    return prisma.producto.update({ where: { id }, data: datos });
  },

  async eliminar(id: number) {
    await inventarioService.getById(id);
    return prisma.producto.delete({ where: { id } });
  },

  async registrarMovimiento(datos: MovimientoDto) {
    const producto = await prisma.producto.findUnique({
      where: { id: datos.productoId },
    });
    if (!producto) throw new Error('Producto no encontrado');

    const stockAnterior = producto.stock;
    let stockNuevo = stockAnterior;

    if (datos.tipo === 'ENTRADA') {
      stockNuevo = stockAnterior + datos.cantidad;
    } else if (datos.tipo === 'SALIDA') {
      if (stockAnterior < datos.cantidad) {
        throw new Error('Stock insuficiente');
      }
      stockNuevo = stockAnterior - datos.cantidad;
    } else if (datos.tipo === 'AJUSTE') {
      stockNuevo = datos.cantidad;
    }

    const [movimiento] = await prisma.$transaction([
      prisma.movimiento.create({
        data: {
          productoId: datos.productoId,
          tipo: datos.tipo,
          cantidad: datos.cantidad,
          stockAnterior,
          stockNuevo,
          motivo: datos.motivo,
        },
      }),
      prisma.producto.update({
        where: { id: datos.productoId },
        data: { stock: stockNuevo },
      }),
    ]);

    return movimiento;
  },

  async getMovimientos(productoId?: number) {
    return prisma.movimiento.findMany({
      where: productoId ? { productoId } : {},
      orderBy: { createdAt: 'desc' },
      include: {
        producto: { select: { id: true, nombre: true, codigo: true } },
      },
    });
  },

  async estadisticas() {
    const [total, sinStock, stockBajo, porCategoria] = await Promise.all([
      prisma.producto.count({ where: { activo: true } }),
      prisma.producto.count({ where: { activo: true, stock: 0 } }),
      prisma.producto.count({
        where: { activo: true, stock: { gt: 0 } },
      }),
      prisma.producto.groupBy({
        by: ['categoria'],
        _count: { id: true },
        _sum: { stock: true },
      }),
    ]);
    return { total, sinStock, stockBajo, porCategoria };
  },
};