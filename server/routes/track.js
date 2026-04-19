const express = require('express');
const router = express.Router();
const Analytics = require('../models/Analytics');
const Gig = require('../models/Gig');

// @route   GET /api/track/click/:gigId
// @desc    Log a click and redirect to the actual gig link
router.get('/click/:gigId', async (req, res) => {
  try {
    const { gigId } = req.params;
    const gig = await Gig.findById(gigId);

    if (!gig) {
      return res.status(404).json({ error: 'Gig not found' });
    }

    // Capture source if available
    const referrer = req.get('Referrer') || req.get('Referer') || 'direct';
    let platform = 'unknown';
    if (referrer.includes('linkedin')) platform = 'linkedin';
    else if (referrer.includes('facebook') || referrer.includes('fb')) platform = 'facebook';
    else if (referrer.includes('instagram')) platform = 'instagram';
    else if (referrer.includes('twitter') || referrer.includes('t.co')) platform = 'twitter';

    // Log the event
    await Analytics.create({
      gigId,
      type: 'click',
      platform,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    console.log(`📡 [Tracking] Real click logged for Gig: ${gig.title} (${platform})`);

    // Redirect to the actual link
    const redirectUrl = gig.link.startsWith('http') ? gig.link : `https://${gig.link}`;
    return res.redirect(redirectUrl);

  } catch (err) {
    console.error('❌ Tracking error:', err.message);
    res.status(500).json({ error: 'Tracking failed' });
  }
});

// @route   POST /api/track/share
// @desc    Log a manual share event from the dashboard
router.post('/share', async (req, res) => {
  try {
    const { gigId, platform = 'unknown' } = req.body;
    
    if (!gigId) return res.status(400).json({ error: 'gigId is required' });

    await Analytics.create({
      gigId,
      type: 'share',
      platform: platform.toLowerCase(),
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    console.log(`📡 [Tracking] Real share logged for Gig ID: ${gigId} (${platform})`);
    res.json({ success: true });

  } catch (err) {
    console.error('❌ Share tracking error:', err.message);
    res.status(500).json({ error: 'Share tracking failed' });
  }
});

module.exports = router;
