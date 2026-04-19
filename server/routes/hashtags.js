const express = require('express');
const router = express.Router();
const { getHashtags } = require('../controllers/hashtagController');

router.get('/', getHashtags);
router.post('/', getHashtags);

module.exports = router;
