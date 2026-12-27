import mongoose from 'mongoose';

export const categories = ['Conférence', 'Hackathon', 'Rencontre', 'Formation'];

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 90 },
  description: { type: String, required: true, trim: true, maxlength: 1200 },
  category: { type: String, required: true, enum: categories },
  startsAt: { type: Date, required: true },
  location: { type: String, required: true, trim: true, maxlength: 120 },
  capacity: { type: Number, required: true, min: 1, max: 200, validate: Number.isInteger },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Member' }],
  archived: { type: Boolean, default: false },
}, { timestamps: true });

eventSchema.index({ archived: 1, startsAt: 1 });
eventSchema.index({ participants: 1 });

export default mongoose.model('Event', eventSchema);
