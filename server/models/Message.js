import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  ip: { type: String },
}, { timestamps: true });

export default mongoose.model('Message', messageSchema);
