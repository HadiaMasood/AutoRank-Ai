const express = require('express');
const router = express.Router();
const { improveGig } = require('../controllers/improveController');
router.post('/', improveGig);
module.exports = router;