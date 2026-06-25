import { Request, Response } from 'express';
import { facturacionService } from './facturacion.service';

export const facturacionController = {
  async getAll(req: Request, res: Response) {
    const { estado, busqueda } = req.query as Record<string, string>;
    const data = await facturacionService.getAll({ estado, busqueda });
    res.json(data);
  },

  async getById(req: Request, res: Response) {
    const data = await facturacionService.getById(Number(req.params.id));
    res.json(data);
  },

  async crear(req: Request, res: Response) {
    const data = await facturacionService.crear(req.body);
    res.status(201).json(data);
  },

  async actualizar(req: Request, res: Response) {
    const data = await facturacionService.actualizar(
      Number(req.params.id),
      req.body
    );
    res.json(data);
  },

  async eliminar(req: Request, res: Response) {
    await facturacionService.eliminar(Number(req.params.id));
    res.json({ message: 'Factura eliminada' });
  },

  async estadisticas(req: Request, res: Response) {
    const data = await facturacionService.estadisticas();
    res.json(data);
  },
};