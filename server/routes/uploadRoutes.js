const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdf = require('pdf-parse');
const { protect } = require('../middleware/authMiddleware');
const imagekit = require('../config/imagekit');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only PDF and image files are allowed'), false);
        }
    },
});

// @desc    Upload PDF for resume parsing
// @route   POST /api/upload
router.post('/', protect, upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload a PDF file' });
        }

        if (req.file.mimetype !== 'application/pdf') {
            return res.status(400).json({ message: 'This endpoint expects a PDF' });
        }

        const data = await pdf(req.file.buffer);
        res.json({ text: data.text });
    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ message: 'Error parsing PDF' });
    }
});

// @desc    Upload image to ImageKit (Profile Picture) — with local fallback
// @route   POST /api/upload/image
router.post('/image', protect, upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image file' });
        }

        // If ImageKit is configured, use it
        if (process.env.IMAGEKIT_PUBLIC_KEY) {
            const removeBg = req.body.removeBg === 'true';

            const uploadOptions = {
                file: req.file.buffer,
                fileName: `resume-builder-${Date.now()}-${req.file.originalname}`,
                folder: '/resume-builder/profiles',
            };

            if (removeBg) {
                uploadOptions.extensions = [
                    { name: 'google-auto-bg-removal', options: { add_shadow: false, bg_color: '' } }
                ];
            }

            const response = await imagekit.upload(uploadOptions);

            let finalUrl = response.url;
            if (removeBg && response.extensionStatus) {
                console.log('BG Removal Status:', JSON.stringify(response.extensionStatus));
            }

            return res.json({
                url: finalUrl,
                thumbnailUrl: response.thumbnailUrl,
                fileId: response.fileId,
                bgRemoved: removeBg
            });
        }

        // Fallback: save to local uploads directory
        const fs = require('fs');
        const path = require('path');
        const uploadsDir = path.join(__dirname, '..', 'uploads', 'profiles');
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
        }

        const ext = path.extname(req.file.originalname) || '.jpg';
        const filename = `profile-${Date.now()}${ext}`;
        const filepath = path.join(uploadsDir, filename);
        fs.writeFileSync(filepath, req.file.buffer);

        const url = `/uploads/profiles/${filename}`;
        res.json({ url, thumbnailUrl: url, fileId: filename, bgRemoved: false });
    } catch (error) {
        console.error('Image Upload Error:', error);
        res.status(500).json({ message: 'Error uploading image' });
    }
});

module.exports = router;
