import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { errorHandler } from './middlewares/errorHandler';
import activityRoutes from './routes/activity.routes';
import authRoutes from './routes/auth.routes';
import dashboardRoutes from './routes/dashboard.routes';
import healthRoutes from './routes/health.routes';
import ticketRoutes from './routes/ticket.routes';
import userRoutes from './routes/user.routes';
import { NotFoundError } from './utils/errors';

const app = express();

app.use(cors({ origin: env.CORS_ORIGIN ?? '*' }));
app.use(express.json());

app.use('/health', healthRoutes);
app.use('/auth', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/users', userRoutes);
app.use('/tickets', activityRoutes);
app.use('/tickets', ticketRoutes);

app.use((req, _res, next) => {
  next(new NotFoundError(`Cannot ${req.method} ${req.originalUrl}`));
});

app.use(errorHandler);

export default app;
