const mongoose = require('mongoose');

const GigSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    link: { type: String, default: '' },
    service: { type: String, default: '' },
    tags: [String],
    score: { type: Number, default: 0 },
    platform: { type: String, enum: ['fiverr', 'upwork', 'other'], default: 'other' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Gig', GigSchema);
