import mongoose from 'mongoose';

const AllocationSchema = new mongoose.Schema(
  {
    match: { type: mongoose.Schema.Types.ObjectId, ref: 'Match', required: true, index: true },
    type: { type: String, enum: ['seat', 'parking'], required: true, index: true },
    label: { type: String, required: true, trim: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    currentHolder: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['owned', 'released', 'claimed'],
      default: 'owned',
      index: true
    },
    releaseNote: { type: String, trim: true, default: '' },
    claimedNote: { type: String, trim: true, default: '' },
    releasedAt: Date,
    claimedAt: Date
  },
  { timestamps: true }
);

AllocationSchema.index({ match: 1, type: 1, label: 1 }, { unique: true });

export default mongoose.model('Allocation', AllocationSchema);
