import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.js';
import postsRouter from './routes/posts.js';
import commentsRouter from './routes/comments.js';

// NEW: fail fast if required settings are missing
for (const key of ['DATABASE_URL', 'JWT_SECRET']) {
  if (!process.env[key]) {
    console.error(`Missing required environment variable: ${key}`);
    process.exit(1);
  }
}

const app = express();

// NEW: only allow your own frontends to call the API from a browser
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((o) => o.trim());

app.use(cors({ origin: allowedOrigins }));

app.use(express.json({ limit: '1mb' })); // NEW: room for long posts from a rich text editor

app.get('/', (req, res) => res.json({ message: 'Blog API is running' }));
app.use('/auth', authRouter);
app.use('/posts', postsRouter);
app.use('/comments', commentsRouter);

// NEW: unknown URLs get a clean JSON 404 instead of Express's HTML page
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler: 4 parameters, always last
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, (err) => {
  if (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
  console.log(`API listening on port ${PORT}`);
});