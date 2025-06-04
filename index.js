import dotenv from 'dotenv';
dotenv.config();

console.log('→ MONGO_URL =', process.env.MONGO_URL);
console.log('→ JWT_SECRET =', process.env.JWT_SECRET ? '***set***' : '***missing***');


import mongoose from 'mongoose';
import express from 'express';
import listEndpoints from 'express-list-endpoints';
import thoughtsRouter from './routes/thoughts.js';

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Mongo connection error:', err));

app.get('/', (req, res) => {
  res.json(listEndpoints(app));
});

app.use('/thoughts', thoughtsRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
