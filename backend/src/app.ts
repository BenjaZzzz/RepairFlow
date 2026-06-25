import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import router from './routes/index';
import { errorMiddleware } from './middleware/error.middleware';

const app = express();

app.use(cors({
  origin: env.frontendUrl,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1', router);

app.get('/', (req, res) => {
  res.json({ message: '🔧 RepairFlow API', version: '1.0.0' });
});

app.use(errorMiddleware);

export default app;