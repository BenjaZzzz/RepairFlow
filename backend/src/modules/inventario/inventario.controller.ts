import { Request, Response } from 'express';
import { inventarioService } from './inventario.service';

export const inventarioController = {
  async getAll(req: Request, res: Response) {
    const { categoria, busqueda, soloActivos } = req.query as Record<string, string>;
    const data = await inventarioService.getAll({
      categoria,
      busqueda,
      soloActivos: soloActivos === 'true',
    });
    res.json(data);
  },

  async getById(req: Request, res: Response) {
    const data = await inventarioService.getById(Number(req.params.id));
    res.json(data);
  },

  async crear(req: Request, res: Response) {
    const data = await inventarioService.crear(req.body);
    res.status(201).json(data);
  },

  async actualizar(req: Request, res: Response) {
    const data = await inventarioService.actualizar(Number(req.params.id), req.body);
    res.json(data);
  },

  async eliminar(req: Request, res: Response) {
    await inventarioService.eliminar(Number(req.params.id));
    res.json({ message: 'Producto eliminado' });
  },

  async registrarMovimiento(req: Request, res: Response) {
    const data = await inventarioService.registrarMovimiento(req.body);
    res.status(201).json(data);
  },

  async getMovimientos(req: Request, res: Response) {
    const productoId = req.query.productoId
      ? Number(req.query.productoId)
      : undefined;
    const data = await inventarioService.getMovimientos(productoId);
    res.json(data);
  },

  async estadisticas(req: Request, res: Response) {
    const data = await inventarioService.estadisticas();
    res.json(data);
  },
};