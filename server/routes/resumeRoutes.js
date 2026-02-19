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
    verifySharePin,
} = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');

// Public routes - must be before /:id
router.get('/share/:shareId', getPublicResume);
router.post('/share/:shareId/verify', verifySharePin);

// Protected routes
router.route('/').get(protect, getResumes).post(protect, createResume);
router.route('/:id').get(protect, getResume).put(protect, updateResume).delete(protect, deleteResume);
router.post('/:id/share', protect, generateShareLink);

module.exports = router;
