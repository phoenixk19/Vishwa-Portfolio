import express from 'express';
import Message from '../models/Message.js';
import mongoose from 'mongoose';

const router = express.Router();

// POST /api/contact — store contact message
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) return res.status(400).json({ message: 'Name, email and message are required' });

    if (mongoose.connection.readyState !== 1) {
      // If DB offline, still accept but don't persist
      return res.status(503).json({ message: 'Service temporarily unavailable' });
    }

    const msg = await Message.create({ name: String(name).trim(), email: String(email).trim(), message: String(message).trim(), ip: req.ip });
    return res.json({ message: 'Message received', id: msg._id });
  } catch (err) {
    console.error('Contact post error:', err);
    return res.status(500).json({ message: 'Unable to submit message' });
  }
});

export default router;
