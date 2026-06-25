import { Router } from 'express';
import { equiposController } from './equipos.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import { crearEquipoSchema, actualizarEquipoSchema } from './equipos.schema';

const router = Router();

router.use(authMiddleware);

router.get('/', equiposController.getAll);
router.get('/estadisticas', equiposController.estadisticas);
router.get('/:id', equiposController.getById);
router.post('/', validate(crearEquipoSchema), equiposController.crear);
router.put('/:id', validate(actualizarEquipoSchema), equiposController.actualizar);
router.delete('/:id', equiposController.eliminar);

export default router;