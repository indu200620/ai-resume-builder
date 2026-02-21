const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: [true, 'Please add a title'],
        default: 'Untitled Resume',
    },
    template: {
        type: String,
        enum: ['professional', 'modern', 'minimal'],
        default: 'professional',
    },
    themeColor: {
        type: String,
        default: '#4F46E5', // Indigo-600
    },
    personalInfo: {
        fullName: { type: String, default: '' },
        email: { type: String, default: '' },
        phone: { type: String, default: '' },
        location: { type: String, default: '' },
        linkedin: { type: String, default: '' },
        portfolio: { type: String, default: '' },
        jobTitle: { type: String, default: '' },
        profilePicture: { type: String, default: '' },
    },
    summary: {
        type: String,
        default: '',
    },
    experience: [{
        company: { type: String, default: '' },
        position: { type: String, default: '' },
        startDate: { type: String, default: '' },
        endDate: { type: String, default: '' },
        current: { type: Boolean, default: false },
        description: { type: String, default: '' },
    }],
    education: [{
        institution: { type: String, default: '' },
        degree: { type: String, default: '' },
        field: { type: String, default: '' },
        startDate: { type: String, default: '' },
        endDate: { type: String, default: '' },
        description: { type: String, default: '' },
    }],
    projects: [{
        name: { type: String, default: '' },
        description: { type: String, default: '' },
        technologies: { type: String, default: '' },
        link: { type: String, default: '' },
    }],
    skills: [{
        type: String,
    }],
    shareId: {
        type: String,
        unique: true,
        sparse: true,
    },
    sharePin: {
        type: String,
        default: null,
    },
    isPublic: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model('Resume', resumeSchema);
