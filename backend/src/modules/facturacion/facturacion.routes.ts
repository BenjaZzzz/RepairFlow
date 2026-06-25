import { Router } from 'express';
import { facturacionController } from './facturacion.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import { crearFacturaSchema, actualizarFacturaSchema } from './facturacion.schema';

const router = Router();

router.use(authMiddleware);

router.get('/', facturacionController.getAll);
router.get('/estadisticas', facturacionController.estadisticas);
router.get('/:id', facturacionController.getById);
router.post('/', validate(crearFacturaSchema), facturacionController.crear);
router.put('/:id', validate(actualizarFacturaSchema), facturacionController.actualizar);
router.delete('/:id', facturacionController.eliminar);

export default router;