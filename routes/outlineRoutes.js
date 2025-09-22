const express = require('express');
const router = express.Router();
const { generateOutline } = require('../controllers/outlineController');

router.post('/', generateOutline);

module.exports = router;