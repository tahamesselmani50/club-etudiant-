import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  rating: { type: Number, required: true, min: 1, max: 5, validate: Number.isInteger },
  comment: { type: String, required: true, trim: true, maxlength: 600 },
}, { timestamps: true });

reviewSchema.index({ event: 1, member: 1 }, { unique: true });

export default mongoose.model('Review', reviewSchema);
