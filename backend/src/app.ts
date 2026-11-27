import cors from 'cors';
import express from 'express';
import { errorHandler } from './middlewares/errorHandler';
import healthRoutes from './routes/health.routes';
import { NotFoundError } from './utils/errors';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/health', healthRoutes);

app.use((req, _res, next) => {
  next(new NotFoundError(`Cannot ${req.method} ${req.originalUrl}`));
});

app.use(errorHandler);

export default app;
