const express = require('express');
const router = express.Router();
const { getAnalytics } = require('../controllers/analyticsController');
 
// GET /api/analytics          → all gigs summary
// GET /api/analytics?gigId=xx → specific gig analytics
router.get('/', getAnalytics);
 
module.exports = router;
 