const express = require('express');
const router = express.Router();
const { generateContent } = require('../controllers/contentController');

router.post('/', generateContent);

module.exports = router;
