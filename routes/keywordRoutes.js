const express = require('express');
const router = express.Router();
const { generateKeywords } = require('../controllers/keywordController');

router.post('/', generateKeywords);

module.exports = router;