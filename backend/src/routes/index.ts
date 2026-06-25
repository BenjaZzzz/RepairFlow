import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import clientesRoutes from '../modules/clientes/clientes.routes';
import equiposRoutes from '../modules/equipos/equipos.routes';
import tecnicosRoutes from '../modules/tecnicos/tecnicos.routes';
import reparacionesRoutes from '../modules/reparaciones/reparaciones.routes';
import inventarioRoutes from '../modules/inventario/inventario.routes';
import facturacionRoutes from '../modules/facturacion/facturacion.routes';
import reportesRoutes from '../modules/reportes/reportes.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/clientes', clientesRoutes);
router.use('/equipos', equiposRoutes);
router.use('/tecnicos', tecnicosRoutes);
router.use('/reparaciones', reparacionesRoutes);
router.use('/inventario', inventarioRoutes);
router.use('/facturacion', facturacionRoutes);
router.use('/reportes', reportesRoutes);

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;