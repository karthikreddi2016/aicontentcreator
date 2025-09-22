const express = require('express');
const router = express.Router();
const { generateDraft } = require('../controllers/draftController');

router.post('/', generateDraft);

module.exports = router;