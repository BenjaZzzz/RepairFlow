import { Router } from 'express';
import { authController } from './auth.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import { loginSchema, updateProfileSchema, changePasswordSchema } from './auth.schema';

const router = Router();

router.post('/login', validate(loginSchema), authController.login);
router.get('/me', authMiddleware, authController.me);
router.put('/profile', authMiddleware, validate(updateProfileSchema), authController.updateProfile);
router.put('/password', authMiddleware, validate(changePasswordSchema), authController.changePassword);

export default router;