// backend/routes/users.js
const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../utils/authMiddleware');

const router = express.Router();

router.get('/me', authMiddleware, async (req, res) => {
  const u = await User.findById(req.userId).select('-passwordHash');
  res.json(u);
});

router.put('/me', authMiddleware, async (req, res) => {
  try {
    const { username, avatarUrl, status } = req.body;
    const updates = {};
    if (username !== undefined) updates.username = username;
    if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;
    if (status !== undefined) updates.status = status;

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true }).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('PUT /api/users/me error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
