import { Request, Response } from 'express';
import { tecnicosService } from './tecnicos.service';

export const tecnicosController = {
  async getAll(req: Request, res: Response) {
    const soloActivos = req.query.activos === 'true';
    const data = await tecnicosService.getAll(soloActivos);
    res.json(data);
  },

  async getById(req: Request, res: Response) {
    const data = await tecnicosService.getById(Number(req.params.id));
    res.json(data);
  },

  async crear(req: Request, res: Response) {
    const data = await tecnicosService.crear(req.body);
    res.status(201).json(data);
  },

  async actualizar(req: Request, res: Response) {
    const data = await tecnicosService.actualizar(Number(req.params.id), req.body);
    res.json(data);
  },

  async eliminar(req: Request, res: Response) {
    await tecnicosService.eliminar(Number(req.params.id));
    res.json({ message: 'Técnico eliminado' });
  },
};