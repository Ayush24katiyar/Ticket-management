import { Router } from 'express';
import { ROLES } from '../constants';
import * as ticketController from '../controllers/ticket.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { validateBody } from '../middlewares/validate';
import { createTicketSchema, updateTicketSchema } from '../validators/ticket.validator';

const router = Router();

router.use(authenticate);

router.post('/', validateBody(createTicketSchema), ticketController.create);
router.get('/', ticketController.list);
router.get('/:id', ticketController.getById);
router.patch('/:id', validateBody(updateTicketSchema), ticketController.update);
router.delete('/:id', authorize(ROLES.AGENT), ticketController.remove);

export default router;
