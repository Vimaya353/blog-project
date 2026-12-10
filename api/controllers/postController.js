import { prisma } from '../lib/prisma.js';
import { parseId } from '../lib/parseId.js';

const isAuthor = (req) => req.user?.role === 'AUTHOR';

export async function getPosts(req, res, next) {
  try {
    const posts = await prisma.post.findMany({
      where: isAuthor(req) ? {} : { published: true },
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, username: true } },
        _count: { select: { comments: true } },
      },
    });
    res.json(posts);
  } catch (err) {
    next(err);
  }
}

export async function getPost(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid post id' });

    const post = await prisma.post.findUnique({
      where: { id },
      include: { author: { select: { id: true, username: true } } },
    });

    if (!post || (!post.published && !isAuthor(req))) {
      return res.status(404).json({ error: 'Post not found' });
    }
    res.json(post);
  } catch (err) {
    next(err);
  }
}

export async function createPost(req, res, next) {
  try {
    const { title, content, published } = req.body;
    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ error: 'title and content are required' });
    }

    const post = await prisma.post.create({
      data: {
        title: title.trim(),
        content,
        published: published === true,
        authorId: req.user.id,
      },
    });
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
}

export async function updatePost(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid post id' });

    const { title, content, published } = req.body;
    const data = {};
    if (typeof title === 'string' && title.trim()) data.title = title.trim();
    if (typeof content === 'string' && content.trim()) data.content = content;
    if (typeof published === 'boolean') data.published = published;

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'Nothing valid to update' });
    }

    const post = await prisma.post.update({ where: { id }, data });
    res.json(post);
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Post not found' });
    next(err);
  }
}

export async function deletePost(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid post id' });

    await prisma.post.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Post not found' });
    next(err);
  }
}