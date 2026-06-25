import { Router } from 'express';
import { reparacionesController } from './reparaciones.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import { crearReparacionSchema, actualizarReparacionSchema } from './reparaciones.schema';

const router = Router();

router.use(authMiddleware);

router.get('/', reparacionesController.getAll);
router.get('/estadisticas', reparacionesController.estadisticas);
router.get('/:id', reparacionesController.getById);
router.post('/', validate(crearReparacionSchema), reparacionesController.crear);
router.put('/:id', validate(actualizarReparacionSchema), reparacionesController.actualizar);
router.delete('/:id', reparacionesController.eliminar);

export default router;