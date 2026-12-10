import { Router } from 'express';
import { authenticate, requireAuthor } from '../middleware/auth.js';
import { updateComment, deleteComment } from '../controllers/commentController.js';

const router = Router();

router.put('/:id', authenticate, requireAuthor, updateComment);
router.delete('/:id', authenticate, requireAuthor, deleteComment);

export default router;