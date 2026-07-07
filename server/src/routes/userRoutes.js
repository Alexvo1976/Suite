import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.get('/', protect, asyncHandler(async (req, res) => {
  const users = await User.find().sort({ name: 1 });
  res.json({ users: users.map((user) => user.toSafeObject()) });
}));

export default router;
