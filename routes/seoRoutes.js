const express = require('express');
const router = express.Router();
const { generateSEO } = require('../controllers/seoController');

router.post('/', generateSEO);

module.exports = router;