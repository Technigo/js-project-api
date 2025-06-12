import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import express from 'express';
import listEndpoints from 'express-list-endpoints';
import thoughtsRouter from './routes/thoughts.js';
import authRouter from './routes/auth.js';

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoConnection error:', err));

app.get('/', (req, res) => res.json(listEndpoints(app)));
app.use('/auth', authRouter);
app.use('/thoughts', thoughtsRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server running on port ${port}`));
