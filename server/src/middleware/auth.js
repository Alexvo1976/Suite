import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    res.status(401);
    throw new Error('No autorizado. Falta el token.');
  }

  try {
    const secret = process.env.JWT_SECRET || 'dev_secret_change_me';
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id);

    if (!user) {
      res.status(401);
      throw new Error('No autorizado. El usuario ya no existe.');
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    throw new Error('No autorizado. Token inválido o expirado.');
  }
});

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      throw new Error('Acceso denegado. No tienes permiso para realizar esta acción.');
    }
    next();
  };
}
