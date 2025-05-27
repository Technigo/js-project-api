import express from 'express';
import listEndpoints from 'express-list-endpoints';
import thoughtsRouter from './routes/thoughts.js';
const app = express();
app.use(express.json());
app.get('/', (req, res) => res.json(listEndpoints(app)));
app.use('/thoughts', thoughtsRouter);
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
