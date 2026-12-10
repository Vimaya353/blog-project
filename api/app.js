import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.js';

const app = express();

app.use(cors());          // allow the two frontends (other origins) to call this API
app.use(express.json());  // parse JSON request bodies into req.body

app.get('/', (req, res) => res.json({ message: 'Blog API is running' }));
app.use('/auth', authRouter);

// Error handler: must have 4 parameters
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