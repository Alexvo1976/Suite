import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('El correo electrónico y la contraseña son obligatorios.');
  }

  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Correo electrónico o contraseña inválidos.');
  }

  res.json({
    token: user.generateToken(),
    user: user.toSafeObject()
  });
}));

router.get('/me', protect, asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
}));

export default router;
