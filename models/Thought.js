import mongoose from 'mongoose';

const thoughtSchema = new mongoose.Schema({
  message: { type: String, required: true, minlength: 5, maxlength: 140 },
  hearts: { type: Number, default: 0 },
  createdAt: { type: Date, default: () => new Date() }
});

export default mongoose.model('Thought', thoughtSchema);
