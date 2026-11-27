import { Router } from 'express';
import { ROLES } from '../constants';
import * as ticketController from '../controllers/ticket.controller';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { validateBody, validateQuery } from '../middlewares/validate';
import { ticketQuerySchema } from '../validators/ticket-query.validator';
import {
  assignTicketSchema,
  changePrioritySchema,
  changeStatusSchema,
  createTicketSchema,
  updateTicketSchema,
} from '../validators/ticket.validator';

const router = Router();

router.use(authenticate);

router.post('/', validateBody(createTicketSchema), ticketController.create);
router.get('/', validateQuery(ticketQuerySchema), ticketController.list);

router.patch('/:id/assign', authorize(ROLES.AGENT), validateBody(assignTicketSchema), ticketController.assign);
router.patch('/:id/status', authorize(ROLES.AGENT), validateBody(changeStatusSchema), ticketController.changeStatus);
router.patch('/:id/priority', authorize(ROLES.AGENT), validateBody(changePrioritySchema), ticketController.changePriority);

router.get('/:id', ticketController.getById);
router.patch('/:id', validateBody(updateTicketSchema), ticketController.update);
router.delete('/:id', authorize(ROLES.AGENT), ticketController.remove);

export default router;
