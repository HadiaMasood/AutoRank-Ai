const express = require('express');
const router = express.Router();
const { analyzeGig } = require('../controllers/analyzeController');

router.post('/', analyzeGig);

module.exports = router;
