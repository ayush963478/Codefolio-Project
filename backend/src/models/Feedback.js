const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: { type: String },
    email: { type: String },
    category: {
      type: String,
      enum: ['feedback', 'support'],
      default: 'feedback',
    },
    subject: { type: String, trim: true },
    message: { type: String, trim: true },
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String, trim: true },
    context: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Feedback', FeedbackSchema);

