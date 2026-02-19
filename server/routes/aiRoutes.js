const express = require('express');
const router = express.Router();
const { enhanceSummary, enhanceExperience, parseResume } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/enhance-summary', protect, enhanceSummary);
router.post('/enhance-experience', protect, enhanceExperience);
router.post('/parse-resume', protect, parseResume);

module.exports = router;
