import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import Thought from './models/Thought.js';

const data = [
  { message: 'Today is a great day!', hearts: 5, createdAt: new Date('2025-05-01T10:00:00Z') },
  { message: 'I love coding Express APIs.', hearts: 8, createdAt: new Date('2025-05-02T14:30:00Z') },
  { message: 'Happy thoughts make me smile.', hearts: 3, createdAt: new Date('2025-05-03T09:15:00Z') }
];

mongoose.connect(process.env.MONGO_URL)
  .then(async () => {
    console.log('Connected to MongoDB, seeding data...');
    await Thought.deleteMany({});
    await Thought.insertMany(data);
    console.log('Seeded thoughts');
  })
  .catch(err => console.error('Seeding error:', err))
  .finally(() => mongoose.connection.close());
