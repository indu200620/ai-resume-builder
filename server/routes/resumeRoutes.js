const express = require('express');
const router = express.Router();
const {
    getResumes,
    getResume,
    createResume,
    updateResume,
    deleteResume,
    generateShareLink,
    getPublicResume,
} = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');

// Public route - must be before /:id
router.get('/share/:shareId', getPublicResume);

// Protected routes
router.route('/').get(protect, getResumes).post(protect, createResume);
router.route('/:id').get(protect, getResume).put(protect, updateResume).delete(protect, deleteResume);
router.post('/:id/share', protect, generateShareLink);

module.exports = router;
