const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/resumes', require('./routes/resumeRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
});

// Serve uploaded files (local fallback for ImageKit)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve frontend in production
const clientDist = path.join(__dirname, '../client/dist');

const fs = require('fs');
if (fs.existsSync(clientDist)) {
    console.log('Serving frontend from:', clientDist);
    app.use(express.static(clientDist));

    // SPA fallback — let React Router handle non-API routes
    app.get('/{*splat}', (req, res, next) => {
        if (req.path.startsWith('/api')) return next();
        res.sendFile(path.join(clientDist, 'index.html'));
    });
} else {
    console.warn('Frontend build not found at:', clientDist);
    console.warn('Run "npm run build" in the client directory first.');
}

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: err.message || 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
