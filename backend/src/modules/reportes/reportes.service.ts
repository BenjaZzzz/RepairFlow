import prisma from '../../prisma/prisma.service';

export const reportesService = {
  async resumenGeneral() {
    const [
      totalClientes,
      totalEquipos,
      totalReparaciones,
      totalProductos,
      totalFacturas,
      ingresoTotal,
      equiposPorEstado,
      reparacionesPorEstado,
      reparacionesPorPrioridad,
    ] = await Promise.all([
      prisma.cliente.count(),
      prisma.equipo.count(),
      prisma.reparacion.count(),
      prisma.producto.count({ where: { activo: true } }),
      prisma.factura.count(),
      prisma.factura.aggregate({
        where: { estado: 'PAGADA' },
        _sum: { total: true },
      }),
      prisma.equipo.groupBy({ by: ['estado'], _count: { id: true } }),
      prisma.reparacion.groupBy({ by: ['estado'], _count: { id: true } }),
      prisma.reparacion.groupBy({ by: ['prioridad'], _count: { id: true } }),
    ]);

    return {
      totalClientes,
      totalEquipos,
      totalReparaciones,
      totalProductos,
      totalFacturas,
      ingresoTotal: ingresoTotal._sum.total ?? 0,
      equiposPorEstado,
      reparacionesPorEstado,
      reparacionesPorPrioridad,
    };
  },

  async reporteEquipos() {
    const [equipos, porCategoria, porMarca, porEstado] = await Promise.all([
      prisma.equipo.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          cliente: { select: { nombre: true, telefono: true } },
        },
      }),
      prisma.equipo.groupBy({ by: ['categoria'], _count: { id: true } }),
      prisma.equipo.groupBy({ by: ['marca'], _count: { id: true }, orderBy: { _count: { id: 'desc' } } }),
      prisma.equipo.groupBy({ by: ['estado'], _count: { id: true } }),
    ]);

    return { equipos, porCategoria, porMarca, porEstado };
  },

  async reporteReparaciones() {
    const [reparaciones, porEstado, porPrioridad, porTecnico] = await Promise.all([
      prisma.reparacion.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          equipo: {
            select: {
              marca: true,
              modelo: true,
              serial: true,
              cliente: { select: { nombre: true } },
            },
          },
          tecnico: { select: { nombre: true } },
        },
      }),
      prisma.reparacion.groupBy({ by: ['estado'], _count: { id: true } }),
      prisma.reparacion.groupBy({ by: ['prioridad'], _count: { id: true } }),
      prisma.reparacion.groupBy({
        by: ['tecnicoId'],
        _count: { id: true },
        _avg: { costo: true },
      }),
    ]);

    return { reparaciones, porEstado, porPrioridad, porTecnico };
  },

  async reporteInventario() {
    const [productos, sinStock, stockBajo, porCategoria, movimientos] = await Promise.all([
      prisma.producto.findMany({ orderBy: { nombre: 'asc' } }),
      prisma.producto.findMany({ where: { activo: true, stock: 0 } }),
      prisma.producto.findMany({
        where: {
          activo: true,
          stock: { gt: 0 },
        },
      }),
      prisma.producto.groupBy({
        by: ['categoria'],
        _count: { id: true },
        _sum: { stock: true },
      }),
      prisma.movimiento.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: {
          producto: { select: { nombre: true, codigo: true } },
        },
      }),
    ]);

    return { productos, sinStock, stockBajo, porCategoria, movimientos };
  },

  async reporteClientes() {
    const [clientes, porTipo, porCiudad] = await Promise.all([
      prisma.cliente.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { equipos: true, facturas: true } },
        },
      }),
      prisma.cliente.groupBy({ by: ['tipo'], _count: { id: true } }),
      prisma.cliente.groupBy({
        by: ['ciudad'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
    ]);

    return { clientes, porTipo, porCiudad };
  },

  async reporteFacturacion() {
    const [facturas, porEstado, porMetodoPago, ingresosPorMes] = await Promise.all([
      prisma.factura.findMany({
        orderBy: { createdAt: 'desc' },
        include: { lineas: true },
      }),
      prisma.factura.groupBy({ by: ['estado'], _count: { id: true } }),
      prisma.factura.groupBy({ by: ['metodoPago'], _count: { id: true } }),
      prisma.factura.groupBy({
        by: ['fechaEmision'],
        where: { estado: 'PAGADA' },
        _sum: { total: true },
        orderBy: { fechaEmision: 'asc' },
      }),
    ]);

    return { facturas, porEstado, porMetodoPago, ingresosPorMes };
  },
};