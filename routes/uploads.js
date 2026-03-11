const express = require('express');
const router = express.Router();
const multer = require('multer');
const auth = require('../middlewares/auth');
const User = require('../models/User');
const Candidate = require('../models/Candidate');
const Recruiter = require('../models/Recruiter');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow only specific file types
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  }
});

// @desc    Upload avatar
// @route   POST /api/uploads/avatar
// @access  Private
router.post('/avatar', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Convert file buffer to base64
    const base64Data = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;
    const base64String = `data:${mimeType};base64,${base64Data}`;

    // Pick correct model based on role
    const Model = req.user.role === 'recruiter' ? Recruiter : req.user.role === 'candidate' ? Candidate : User;

    const user = await Model.findByIdAndUpdate(
      req.user._id,
      { $set: { avatar: base64String } },
      { new: true }
    ).select('-password');

    res.json({
      message: 'Avatar uploaded successfully',
      avatarUrl: base64String,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Upload resume
// @route   POST /api/uploads/resume
// @access  Private (Candidate)
router.post('/resume', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Convert file buffer to base64
    const base64Data = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;
    const base64String = `data:${mimeType};base64,${base64Data}`;

    // Update user resume in correct collection
    const Model = req.user.role === 'recruiter' ? Recruiter : req.user.role === 'candidate' ? Candidate : User;

    const user = await Model.findByIdAndUpdate(
      req.user._id,
      { $set: { 'profile.resume': base64String } },
      { new: true }
    ).select('-password');

    res.json({
      message: 'Resume uploaded successfully',
      resumeUrl: base64String,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profile: user.profile,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Upload general file
// @route   POST /api/uploads/file
// @access  Private
router.post('/file', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Convert file buffer to base64
    const base64Data = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;
    const base64String = `data:${mimeType};base64,${base64Data}`;

    res.json({
      message: 'File uploaded successfully',
      url: base64String,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Download file
// @route   GET /api/uploads/download/:filename
// @access  Private
router.get('/download/:filename', (req, res) => {
  // Check for token in Authorization header or query parameter
  let token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token && req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  // Verify the token
  try {
    const jwt = require('jsonwebtoken');
    jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: 'Token is not valid' });
  }

  // For base64 storage, we can't download individual files by filename
  // This endpoint is kept for compatibility but will return an error
  res.status(400).json({ message: 'Download by filename not supported with base64 storage' });
});

// @desc    Delete file
// @route   DELETE /api/uploads/file
// @access  Private
router.delete('/file', auth, async (req, res) => {
  try {
    const { publicId } = req.body;

    if (!publicId) {
      return res.status(400).json({ message: 'File identifier is required' });
    }

    // For base64 storage, deletion is handled by updating the database
    // This endpoint is kept for compatibility
    res.json({ message: 'File deletion not applicable for base64 storage' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;