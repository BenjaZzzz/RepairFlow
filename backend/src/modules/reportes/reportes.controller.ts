import { Request, Response } from 'express';
import { reportesService } from './reportes.service';

export const reportesController = {
  async resumenGeneral(req: Request, res: Response) {
    const data = await reportesService.resumenGeneral();
    res.json(data);
  },

  async reporteEquipos(req: Request, res: Response) {
    const data = await reportesService.reporteEquipos();
    res.json(data);
  },

  async reporteReparaciones(req: Request, res: Response) {
    const data = await reportesService.reporteReparaciones();
    res.json(data);
  },

  async reporteInventario(req: Request, res: Response) {
    const data = await reportesService.reporteInventario();
    res.json(data);
  },

  async reporteClientes(req: Request, res: Response) {
    const data = await reportesService.reporteClientes();
    res.json(data);
  },

  async reporteFacturacion(req: Request, res: Response) {
    const data = await reportesService.reporteFacturacion();
    res.json(data);
  },
};