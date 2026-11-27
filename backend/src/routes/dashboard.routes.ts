import { Router } from 'express';
import { stats } from '../controllers/dashboard.controller';
import { authenticate } from '../middlewares/authenticate';

const router = Router();

router.get('/stats', authenticate, stats);

export default router;
