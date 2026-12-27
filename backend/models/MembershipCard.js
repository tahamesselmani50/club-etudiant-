import mongoose from 'mongoose';

const cardSchema = new mongoose.Schema({
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true, unique: true },
  number: { type: String, required: true, unique: true, immutable: true },
  joinedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' },
}, { timestamps: true });

export default mongoose.model('MembershipCard', cardSchema);
