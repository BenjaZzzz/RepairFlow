import { Router } from 'express';
import { reportesController } from './reportes.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/resumen', reportesController.resumenGeneral);
router.get('/equipos', reportesController.reporteEquipos);
router.get('/reparaciones', reportesController.reporteReparaciones);
router.get('/inventario', reportesController.reporteInventario);
router.get('/clientes', reportesController.reporteClientes);
router.get('/facturacion', reportesController.reporteFacturacion);

export default router;