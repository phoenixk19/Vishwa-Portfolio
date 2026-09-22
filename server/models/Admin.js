import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  securityQuestion: { type: String, default: 'What is your favorite project codename?' },
  securityAnswerHash: { type: String, default: '' },
}, { timestamps: true });

adminSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

adminSchema.methods.compareSecurityAnswer = async function (answer) {
  if (!this.securityAnswerHash) return false;
  return bcrypt.compare((answer || '').trim().toLowerCase(), this.securityAnswerHash);
};

export default mongoose.model('Admin', adminSchema);
