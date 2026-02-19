const Resume = require('../models/Resume');
const { v4: uuidv4 } = require('uuid');

// @desc    Get all resumes for current user
// @route   GET /api/resumes
const getResumes = async (req, res) => {
    try {
        const resumes = await Resume.find({ userId: req.user._id }).sort({ updatedAt: -1 });
        res.json(resumes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get single resume
// @route   GET /api/resumes/:id
const getResume = async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id);
        if (!resume) {
            return res.status(404).json({ message: 'Resume not found' });
        }
        if (resume.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        res.json(resume);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create resume
// @route   POST /api/resumes
const createResume = async (req, res) => {
    try {
        const resume = await Resume.create({
            userId: req.user._id,
            title: req.body.title || 'Untitled Resume',
            personalInfo: {
                fullName: req.user.name,
                email: req.user.email,
            },
        });
        res.status(201).json(resume);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update resume
// @route   PUT /api/resumes/:id
const updateResume = async (req, res) => {
    try {
        let resume = await Resume.findById(req.params.id);
        if (!resume) {
            return res.status(404).json({ message: 'Resume not found' });
        }
        if (resume.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        resume = await Resume.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        res.json(resume);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete resume
// @route   DELETE /api/resumes/:id
const deleteResume = async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id);
        if (!resume) {
            return res.status(404).json({ message: 'Resume not found' });
        }
        if (resume.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await Resume.findByIdAndDelete(req.params.id);
        res.json({ message: 'Resume deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Generate share link with optional PIN
// @route   POST /api/resumes/:id/share
const generateShareLink = async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id);
        if (!resume) {
            return res.status(404).json({ message: 'Resume not found' });
        }
        if (resume.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (!resume.shareId) {
            resume.shareId = uuidv4().slice(0, 8);
        }

        // Update privacy settings
        if (req.body.isPublic !== undefined) {
            resume.isPublic = req.body.isPublic;
        }
        if (req.body.pin !== undefined) {
            resume.sharePin = req.body.pin || null;
            if (req.body.pin) {
                resume.isPublic = false;
            }
        }

        await resume.save();

        res.json({
            shareId: resume.shareId,
            isPublic: resume.isPublic,
            hasPin: !!resume.sharePin,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get public resume by shareId (checks PIN if private)
// @route   GET /api/resumes/share/:shareId
const getPublicResume = async (req, res) => {
    try {
        const resume = await Resume.findOne({ shareId: req.params.shareId });
        if (!resume) {
            return res.status(404).json({ message: 'Resume not found' });
        }

        // If resume is private and has a PIN, return metadata only (require PIN verification)
        if (!resume.isPublic && resume.sharePin) {
            return res.json({
                requiresPin: true,
                title: resume.title,
                personalInfo: { fullName: resume.personalInfo?.fullName },
            });
        }

        res.json(resume);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Verify PIN and get private resume
// @route   POST /api/resumes/share/:shareId/verify
const verifySharePin = async (req, res) => {
    try {
        const resume = await Resume.findOne({ shareId: req.params.shareId });
        if (!resume) {
            return res.status(404).json({ message: 'Resume not found' });
        }

        const { pin } = req.body;
        if (!pin || pin !== resume.sharePin) {
            return res.status(401).json({ message: 'Incorrect PIN' });
        }

        res.json(resume);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getResumes,
    getResume,
    createResume,
    updateResume,
    deleteResume,
    generateShareLink,
    getPublicResume,
    verifySharePin,
};
