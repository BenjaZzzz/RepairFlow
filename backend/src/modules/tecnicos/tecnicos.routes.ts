import { Router } from 'express';
import { tecnicosController } from './tecnicos.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import { crearTecnicoSchema, actualizarTecnicoSchema } from './tecnicos.schema';

const router = Router();

router.use(authMiddleware);

router.get('/', tecnicosController.getAll);
router.get('/:id', tecnicosController.getById);
router.post('/', validate(crearTecnicoSchema), tecnicosController.crear);
router.put('/:id', validate(actualizarTecnicoSchema), tecnicosController.actualizar);
router.delete('/:id', tecnicosController.eliminar);

export default router;