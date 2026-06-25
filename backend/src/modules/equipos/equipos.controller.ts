import { Request, Response } from 'express';
import { equiposService } from './equipos.service';

export const equiposController = {
  async getAll(req: Request, res: Response) {
    const { estado, categoria, busqueda, clienteId } = req.query as Record<string, string>;
    const data = await equiposService.getAll({
      estado,
      categoria,
      busqueda,
      clienteId: clienteId ? Number(clienteId) : undefined,
    });
    res.json(data);
  },

  async getById(req: Request, res: Response) {
    const data = await equiposService.getById(Number(req.params.id));
    res.json(data);
  },

  async crear(req: Request, res: Response) {
    const data = await equiposService.crear(req.body);
    res.status(201).json(data);
  },

  async actualizar(req: Request, res: Response) {
    const data = await equiposService.actualizar(Number(req.params.id), req.body);
    res.json(data);
  },

  async eliminar(req: Request, res: Response) {
    await equiposService.eliminar(Number(req.params.id));
    res.json({ message: 'Equipo eliminado' });
  },

  async estadisticas(req: Request, res: Response) {
    const data = await equiposService.estadisticas();
    res.json(data);
  },
};