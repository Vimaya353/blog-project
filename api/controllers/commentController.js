import { prisma } from '../lib/prisma.js';
import { parseId } from '../lib/parseId.js';

const isAuthor = (req) => req.user?.role === 'AUTHOR';

// Returns the post if the requester is allowed to see it, otherwise null
async function findVisiblePost(req, postId) {
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post || (!post.published && !isAuthor(req))) return null;
  return post;
}

export async function getComments(req, res, next) {
  try {
    const postId = parseId(req.params.id);
    if (!postId) return res.status(400).json({ error: 'Invalid post id' });

    if (!(await findVisiblePost(req, postId))) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const comments = await prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
    });
    res.json(comments);
  } catch (err) {
    next(err);
  }
}

export async function createComment(req, res, next) {
  try {
    const postId = parseId(req.params.id);
    if (!postId) return res.status(400).json({ error: 'Invalid post id' });

    const { name, content } = req.body;
    if (!name?.trim() || !content?.trim()) {
      return res.status(400).json({ error: 'name and content are required' });
    }

    if (!(await findVisiblePost(req, postId))) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const comment = await prisma.comment.create({
      data: { name: name.trim(), content: content.trim(), postId },
    });
    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
}

export async function updateComment(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid comment id' });

    const { content } = req.body;
    if (!content?.trim()) {
      return res.status(400).json({ error: 'content is required' });
    }

    const comment = await prisma.comment.update({
      where: { id },
      data: { content: content.trim() },
    });
    res.json(comment);
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Comment not found' });
    next(err);
  }
}

export async function deleteComment(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid comment id' });

    await prisma.comment.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Comment not found' });
    next(err);
  }
}