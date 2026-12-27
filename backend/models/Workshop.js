import mongoose from 'mongoose';

const workshopSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 90 },
  description: { type: String, required: true, trim: true, maxlength: 600 },
  duration: { type: Number, required: true, min: 10, max: 480, validate: Number.isInteger },
}, { timestamps: true });

export default mongoose.model('Workshop', workshopSchema);
