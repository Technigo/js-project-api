import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFile = path.join(__dirname, '../data/thoughts.json');
const loadThoughts = () => JSON.parse(fs.readFileSync(dataFile));
const router = express.Router();

// GET /thoughts
router.get('/', (req, res) => {
  let thoughts = loadThoughts();
  const limit = parseInt(req.query.limit) || thoughts.length;
  thoughts = thoughts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(thoughts.slice(0, limit));
});

// GET /thoughts/:id
router.get('/:id', (req, res) => {
  const thought = loadThoughts().find(t => t.id === req.params.id);
  if (!thought) return res.status(404).json({ error: 'Thought not found' });
  res.json(thought);
});

export default router;
