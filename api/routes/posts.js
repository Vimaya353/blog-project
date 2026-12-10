import { Router } from 'express';
import { authenticate, requireAuthor, optionalAuthenticate } from '../middleware/auth.js';
import {
  getPosts, getPost, createPost, updatePost, deletePost,
} from '../controllers/postController.js';
import { getComments, createComment } from '../controllers/commentController.js';

const router = Router();

router.get('/', optionalAuthenticate, getPosts);
router.get('/:id', optionalAuthenticate, getPost);
router.post('/', authenticate, requireAuthor, createPost);
router.put('/:id', authenticate, requireAuthor, updatePost);
router.delete('/:id', authenticate, requireAuthor, deletePost);

router.get('/:id/comments', optionalAuthenticate, getComments);
router.post('/:id/comments', optionalAuthenticate, createComment);

export default router;