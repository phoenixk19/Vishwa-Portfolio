import express from 'express';
import mongoose from 'mongoose';
import Portfolio from '../models/Portfolio.js';
import { authMiddleware } from '../middleware/auth.js';

const normalizeSkillsInPayload = (body) => {
  if (!body.skills) return body;
  const categories = ['frontend', 'backend', 'database', 'languages'];
  categories.forEach(cat => {
    if (!Array.isArray(body.skills[cat])) return;
    body.skills[cat] = body.skills[cat].map(item => {
      if (typeof item === 'string') return { name: item, value: 50 };
      if (typeof item === 'number') return { name: item.name || '(unnamed skill)', value: item };
      if (typeof item === 'object') {
        const name = (item.name || '').trim() || '(unnamed skill)';
        const value = typeof item.value === 'number' ? item.value : 50;
        return { name, value };
      }
      return item;
    });
  });
  return body;
}

const router = express.Router();

// GET /api/portfolio — public, returns all content
router.get('/', async (req, res) => {
  try {
    let portfolio;
    if (mongoose.connection.readyState === 1) {
      portfolio = await Portfolio.findOne();
      if (!portfolio) portfolio = await Portfolio.create({});
    } else {
      // Fallback to default schema values if DB is offline
      portfolio = new Portfolio();
    }
    res.json(portfolio);
  } catch (err) {
    console.error('Error in GET /api/portfolio:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// PUT /api/portfolio — update entire portfolio (admin only)
router.put('/', authMiddleware, async (req, res) => {
  try {
    const payload = normalizeSkillsInPayload(req.body);
    const portfolio = await Portfolio.findOneAndUpdate(
      {},
      { $set: payload },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(portfolio);
  } catch {
    res.status(400).json({ message: 'Invalid data' });
  }
});

// PUT /api/portfolio/:section — update a single section (admin only)
router.put('/:section', authMiddleware, async (req, res) => {
  try {
    const { section } = req.params;
    const allowedSections = ['hero', 'about', 'experience', 'skills', 'projects', 'education', 'contact', 'marquee', 'meta'];
    if (!allowedSections.includes(section)) {
      return res.status(400).json({ message: 'Invalid section' });
    }
    let updateBody = req.body;
    if (section === 'skills') updateBody = normalizeSkillsInPayload({ skills: req.body }).skills;
    const update = { [section]: updateBody };
    const portfolio = await Portfolio.findOneAndUpdate(
      {},
      { $set: update },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(portfolio[section]);
  } catch {
    res.status(400).json({ message: 'Invalid data' });
  }
});

export default router;
