import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import Admin from '../models/Admin.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

const createAdminToken = (username, id = 'offline-admin-id') => jwt.sign(
  { id, username },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);

// Per-route rate limiters to avoid accidentally blocking benign auth requests
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  message: { message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const forgotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 6,
  message: { message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const normalizeAnswer = (answer) => (answer || '').trim().toLowerCase();

const resetAdminCredentials = async (req, res) => {
  try {
    const { username, securityQuestion, securityAnswer, newPassword } = req.body;

    if (!username || !securityQuestion || !securityAnswer || !newPassword) {
      return res.status(400).json({ message: 'Username, security question, answer and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    if (mongoose.connection.readyState === 1) {
      const admin = await Admin.findOne({ username: String(username).trim() });
      if (!admin) return res.status(404).json({ message: 'No admin account matches that username' });

      const questionMatches = (admin.securityQuestion || '').trim().toLowerCase() === String(securityQuestion).trim().toLowerCase();
      if (!questionMatches) return res.status(401).json({ message: 'Security question does not match this account' });

      const answerMatches = await admin.compareSecurityAnswer(String(securityAnswer));
      if (!answerMatches) return res.status(401).json({ message: 'Security answer is incorrect' });

      admin.passwordHash = await bcrypt.hash(newPassword, 12);
      admin.securityQuestion = String(securityQuestion).trim();
      admin.securityAnswerHash = await bcrypt.hash(normalizeAnswer(String(securityAnswer)), 12);
      await admin.save();

      return res.json({ message: 'Admin password reset successfully', username: admin.username });
    }

    if (String(username).trim() !== process.env.ADMIN_USERNAME) {
      return res.status(404).json({ message: 'No admin account matches that username' });
    }

    const expectedQuestion = (process.env.ADMIN_SECURITY_QUESTION || '').trim().toLowerCase();
    const expectedAnswer = normalizeAnswer(process.env.ADMIN_SECURITY_ANSWER || '');
    if (String(securityQuestion).trim().toLowerCase() !== expectedQuestion) {
      return res.status(401).json({ message: 'Security question does not match this account' });
    }
    if (normalizeAnswer(String(securityAnswer)) !== expectedAnswer) {
      return res.status(401).json({ message: 'Security answer is incorrect' });
    }

    process.env.ADMIN_PASSWORD = newPassword;
    return res.json({ message: 'Admin password reset successfully', username: process.env.ADMIN_USERNAME });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ message: 'Unable to reset admin credentials right now' });
  }
};

const updateAdminProfile = async (req, res) => {
  try {
    const { username, password, securityQuestion, securityAnswer } = req.body;
    if (!username || !securityQuestion) {
      return res.status(400).json({ message: 'Username and security question are required' });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database connection is unavailable' });
    }

    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(404).json({ message: 'Admin profile not found' });

    if (username && username.trim() && username.trim() !== admin.username) {
      const duplicate = await Admin.findOne({ username: username.trim() });
      if (duplicate && duplicate._id.toString() !== admin._id.toString()) {
        return res.status(400).json({ message: 'That username is already taken' });
      }
      admin.username = username.trim();
    }

    if (password && password.length >= 6) {
      admin.passwordHash = await bcrypt.hash(password, 12);
    }

    admin.securityQuestion = String(securityQuestion).trim();
    if (securityAnswer && String(securityAnswer).trim()) {
      admin.securityAnswerHash = await bcrypt.hash(normalizeAnswer(String(securityAnswer)), 12);
    }
    await admin.save();

    return res.json({
      message: 'Admin profile updated successfully',
      username: admin.username,
      securityQuestion: admin.securityQuestion,
    });
  } catch (error) {
    console.error('Update admin profile error:', error);
    return res.status(500).json({ message: 'Unable to update admin profile' });
  }
};

// POST /api/auth/login
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' });
    }

    if (mongoose.connection.readyState === 1) {
      const admin = await Admin.findOne({ username });
      if (!admin) return res.status(401).json({ message: 'Invalid credentials' });

      const valid = await admin.comparePassword(password);
      if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

      const token = createAdminToken(admin.username, admin._id);
      return res.json({ token, username: admin.username });
    } else {
      if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        const token = createAdminToken(username);
        return res.json({ token, username });
      }
      return res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/forgot-password', forgotLimiter, resetAdminCredentials);
router.post('/reset-password', forgotLimiter, resetAdminCredentials);
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database connection is unavailable' });
    }

    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(404).json({ message: 'Admin profile not found' });

    return res.json({
      username: admin.username,
      securityQuestion: admin.securityQuestion || process.env.ADMIN_SECURITY_QUESTION || 'What is your favorite project codename?',
    });
  } catch (error) {
    console.error('Fetch admin profile error:', error);
    return res.status(500).json({ message: 'Unable to load admin profile' });
  }
});
router.put('/profile', authMiddleware, updateAdminProfile);

// GET /api/auth/verify
router.get('/verify', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return res.status(401).json({ valid: false });
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ valid: true, username: decoded.username });
  } catch {
    res.status(401).json({ valid: false });
  }
});

export default router;
