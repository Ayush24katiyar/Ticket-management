import { Router } from 'express';
import { addComment, getActivity } from '../controllers/activity.controller';
import { authenticate } from '../middlewares/authenticate';
import { validateBody } from '../middlewares/validate';
import { createCommentSchema } from '../validators/activity.validator';

const router = Router();

router.use(authenticate);

router.post('/:id/comments', validateBody(createCommentSchema), addComment);
router.get('/:id/activity', getActivity);

export default router;
