import express from 'express';
import Message from '../models/Message.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// GET /api/messages — list messages (protected)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }).limit(200);
    res.json(messages);
  } catch (err) {
    console.error('List messages error:', err);
    res.status(500).json({ message: 'Unable to fetch messages' });
  }
});

// DELETE /api/messages/:id — remove a message (protected)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await Message.findByIdAndDelete(id);
    if (!doc) return res.status(404).json({ message: 'Message not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('Delete message error:', err);
    res.status(500).json({ message: 'Unable to delete message' });
  }
});

export default router;
