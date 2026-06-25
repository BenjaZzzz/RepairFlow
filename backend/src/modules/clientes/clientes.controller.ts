import { Request, Response } from 'express';
import { clientesService } from './clientes.service';

export const clientesController = {
  async getAll(req: Request, res: Response) {
    const busqueda = req.query.busqueda as string | undefined;
    const data = await clientesService.getAll(busqueda);
    res.json(data);
  },

  async getById(req: Request, res: Response) {
    const data = await clientesService.getById(Number(req.params.id));
    res.json(data);
  },

  async crear(req: Request, res: Response) {
    const data = await clientesService.crear(req.body);
    res.status(201).json(data);
  },

  async actualizar(req: Request, res: Response) {
    const data = await clientesService.actualizar(Number(req.params.id), req.body);
    res.json(data);
  },

  async eliminar(req: Request, res: Response) {
    await clientesService.eliminar(Number(req.params.id));
    res.json({ message: 'Cliente eliminado' });
  },
};