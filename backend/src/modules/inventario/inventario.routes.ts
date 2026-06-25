import { Router } from 'express';
import { inventarioController } from './inventario.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import {
  crearProductoSchema,
  actualizarProductoSchema,
  movimientoSchema,
} from './inventario.schema';

const router = Router();

router.use(authMiddleware);

router.get('/', inventarioController.getAll);
router.get('/estadisticas', inventarioController.estadisticas);
router.get('/movimientos', inventarioController.getMovimientos);
router.get('/:id', inventarioController.getById);
router.post('/', validate(crearProductoSchema), inventarioController.crear);
router.post('/movimientos', validate(movimientoSchema), inventarioController.registrarMovimiento);
router.put('/:id', validate(actualizarProductoSchema), inventarioController.actualizar);
router.delete('/:id', inventarioController.eliminar);

export default router;