require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const analyzeRoutes = require('./routes/analyze');
const contentRoutes = require('./routes/content');
const hashtagRoutes = require('./routes/hashtags');
const analyticsRoutes = require('./routes/analytics');
const gigRoutes = require('./routes/gigs');
const trackRoutes = require('./routes/track');

const app = express();
app.use(cors());
app.use(express.json());

// Routes
const improveRoutes = require('./routes/improve');
app.use('/api/analyze/improve', improveRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/generate-content', contentRoutes);
app.use('/api/hashtags', hashtagRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/gigs', gigRoutes);
app.use('/api/track', trackRoutes);

app.get('/', (req, res) => res.json({ message: 'AutoRank AI API Running 🚀' }));

const PORT = process.env.PORT || 5001;

mongoose
  .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('✅ MongoDB Connected');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.warn('⚠️  MongoDB not connected, running without DB:', err.message);
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT} (no DB)`));
  });
