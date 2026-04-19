const express = require('express');
const router = express.Router();
const { analyzeGig, saveGig, getGigs, deleteGig } = require('../controllers/gigController');

router.post('/analyze', analyzeGig);   // ← yeh hona zaroori tha
router.post('/save', saveGig);
router.get('/all', getGigs);
router.get('/', getGigs);
router.delete('/:id', deleteGig);

module.exports = router;