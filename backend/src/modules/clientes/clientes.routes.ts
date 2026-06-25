import { Router } from 'express';
import { clientesController } from './clientes.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import { crearClienteSchema, actualizarClienteSchema } from './clientes.schema';

const router = Router();

router.use(authMiddleware);

router.get('/', clientesController.getAll);
router.get('/:id', clientesController.getById);
router.post('/', validate(crearClienteSchema), clientesController.crear);
router.put('/:id', validate(actualizarClienteSchema), clientesController.actualizar);
router.delete('/:id', clientesController.eliminar);

export default router;