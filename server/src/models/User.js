import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['partner', 'admin'], default: 'partner' },
    defaultSeats: [{ type: String, trim: true }],
    defaultParking: [{ type: String, trim: true }]
  },
  { timestamps: true }
);

UserSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

UserSchema.methods.generateToken = function generateToken() {
  const secret = process.env.JWT_SECRET || 'dev_secret_change_me';
  return jwt.sign({ id: this._id, role: this.role }, secret, { expiresIn: '7d' });
};

UserSchema.statics.hashPassword = function hashPassword(password) {
  return bcrypt.hash(password, 12);
};

UserSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    defaultSeats: this.defaultSeats,
    defaultParking: this.defaultParking
  };
};

export default mongoose.model('User', UserSchema);
