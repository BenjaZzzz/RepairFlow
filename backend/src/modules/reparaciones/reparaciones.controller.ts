import { Request, Response } from 'express';
import { reparacionesService } from './reparaciones.service';

export const reparacionesController = {
  async getAll(req: Request, res: Response) {
    const { estado, prioridad, tecnicoId, busqueda } = req.query as Record<string, string>;
    const data = await reparacionesService.getAll({
      estado,
      prioridad,
      tecnicoId: tecnicoId ? Number(tecnicoId) : undefined,
      busqueda,
    });
    res.json(data);
  },

  async getById(req: Request, res: Response) {
    const data = await reparacionesService.getById(Number(req.params.id));
    res.json(data);
  },

  async crear(req: Request, res: Response) {
    const data = await reparacionesService.crear(req.body);
    res.status(201).json(data);
  },

  async actualizar(req: Request, res: Response) {
    const data = await reparacionesService.actualizar(
      Number(req.params.id),
      req.body
    );
    res.json(data);
  },

  async eliminar(req: Request, res: Response) {
    await reparacionesService.eliminar(Number(req.params.id));
    res.json({ message: 'Reparación eliminada' });
  },

  async estadisticas(req: Request, res: Response) {
    const data = await reparacionesService.estadisticas();
    res.json(data);
  },
};