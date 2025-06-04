import express from 'express';
import Thought from '../models/Thought.js';

const router = express.Router();

// GET /thoughts - list with optional limit
router.get('/', async (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  try {
    const thoughts = await Thought.find()
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json(thoughts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /thoughts/:id - single thought
router.get('/:id', async (req, res) => {
  try {
    const thought = await Thought.findById(req.params.id);
    if (!thought) return res.status(404).json({ error: 'Not found' });
    res.json(thought);
  } catch (err) {
    res.status(400).json({ error: 'Invalid ID' });
  }
});

// POST /thoughts - create new thought
router.post('/', async (req, res) => {
  try {
    const newThought = await Thought.create(req.body);
    res.status(201).json(newThought);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /thoughts/:id - update thought
router.put('/:id', async (req, res) => {
  try {
    const updated = await Thought.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /thoughts/:id - delete thought
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Thought.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
