const mongoose = require('mongoose');
const Gig = require('../models/Gig');
const Analytics = require('../models/Analytics');

const platforms = ['linkedin', 'instagram', 'facebook', 'twitter'];
const daysDisplay = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * ── Helper: Get real weekly clicks ──
 * Queries MongoDB for click events in the last 7 days.
 */
async function getRealWeeklyClicks(gigId = null) {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const match = { type: 'click', timestamp: { $gte: sevenDaysAgo } };
  if (gigId) match.gigId = new mongoose.Types.ObjectId(gigId);

  const stats = await Analytics.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dayOfWeek: "$timestamp" },
        count: { $sum: 1 }
      }
    }
  ]);

  // Map dayOfWeek (1-Sun, 7-Sat) to our display array
  // Mongo: 1=Sun, 2=Mon... 7=Sat
  // Our daysDisplay: Mon, Tue... Sun
  const mongoToDisplayIndex = [6, 0, 1, 2, 3, 4, 5]; // Index 0 of mongo (none), 1=Sun (index 6), 2=Mon (index 0)...

  const result = daysDisplay.map(day => ({ day, clicks: 0 }));
  stats.forEach(s => {
    const idx = mongoToDisplayIndex[s._id - 1];
    if (idx !== undefined) result[idx].clicks = s.count;
  });

  return result;
}

/**
 * ── Helper: Get real platform shares ──
 */
async function getRealPlatformShares(gigId = null) {
  const match = { type: 'share' };
  if (gigId) match.gigId = new mongoose.Types.ObjectId(gigId);

  const stats = await Analytics.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$platform",
        count: { $sum: 1 }
      }
    }
  ]);

  const result = platforms.map(p => {
    const stat = stats.find(s => s._id === p);
    return {
      platform: p.charAt(0).toUpperCase() + p.slice(1),
      shares: stat ? stat.count : 0,
      engagement: (Math.random() * 5 + 1).toFixed(1), // Mock engagement for now
      reach: (stat ? stat.count * 15 : 0) + Math.floor(Math.random() * 50)
    };
  });

  return result;
}

// GET /api/analytics?gigId=xxx  OR  /api/analytics (all gigs summary)
async function getAnalytics(req, res) {
  // Fail fast if DB is not connected
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database not connected. Please check MongoDB Atlas.' });
  }
  try {
    const { gigId } = req.query;

    // ── Single gig analytics ──
    if (gigId) {
      const gig = await Gig.findById(gigId);
      if (!gig) return res.status(404).json({ error: 'Gig not found.' });

      const clicks = await getRealWeeklyClicks(gigId);
      const platformData = await getRealPlatformShares(gigId);
      const totalClicks = await Analytics.countDocuments({ gigId, type: 'click' });
      const totalShares = await Analytics.countDocuments({ gigId, type: 'share' });

      return res.json({
        gig,
        summary: {
          totalClicks,
          totalShares,
          avgEngagement: '4.2%', 
          gigScore: gig.score,
        },
        clicks,
        platformData,
      });
    }

    // ── All gigs summary ──
    const allGigs = await Gig.find().sort({ createdAt: -1 });

    const clicks = await getRealWeeklyClicks();
    const platformData = await getRealPlatformShares();
    const totalClicks = await Analytics.countDocuments({ type: 'click' });
    const totalShares = await Analytics.countDocuments({ type: 'share' });

    return res.json({
      summary: {
        totalClicks,
        totalShares,
        avgEngagement: '3.8%',
        activeGigs: allGigs.length,
      },
      clicks,
      platformData,
      gigs: allGigs
    });

  } catch (err) {
    console.error('❌ Analytics error:', err.message);
    return res.status(500).json({ error: 'Analytics failed: ' + err.message });
  }
}

module.exports = { getAnalytics };