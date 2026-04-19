const mongoose = require('mongoose');

const AnalyticsSchema = new mongoose.Schema(
  {
    gigId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Gig', 
      required: true 
    },
    type: { 
      type: String, 
      enum: ['click', 'share'], 
      required: true 
    },
    platform: { 
      type: String, 
      default: 'unknown' 
    },
    ip: { 
      type: String 
    },
    userAgent: { 
      type: String 
    },
    timestamp: { 
      type: Date, 
      default: Date.now 
    }
  },
  { timestamps: true }
);

// Index for faster aggregation
AnalyticsSchema.index({ gigId: 1, timestamp: -1 });

module.exports = mongoose.model('Analytics', AnalyticsSchema);
