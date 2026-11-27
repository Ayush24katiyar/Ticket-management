import { Router } from 'express';
import { ROLES } from '../constants';
import { getAgents } from '../controllers/user.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';

const router = Router();

router.get('/agents', authenticate, authorize(ROLES.AGENT), getAgents);

export default router;
