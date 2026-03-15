const User = require('../models/User');
const Candidate = require('../models/Candidate');
const Recruiter = require('../models/Recruiter');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Prevent admin registration through this endpoint
    if (role === 'admin') {
      return res.status(400).json({ message: 'Admin registration not allowed through this endpoint' });
    }

    // Determine which model to use based on role
    const Model = role === 'recruiter' ? Recruiter : Candidate;

    // Check if user exists in the appropriate collection
    const userExists = await Model.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user in the appropriate collection
    const userData = { name, email, password };
    if (role === 'recruiter') {
      // For recruiters, collect all required information
      const {
        companyName,
        companyWebsite,
        companyIndustry,
        companySize,
        companyLocation,
        contactNumber,
        designation,
        linkedin,
        twitter,
        facebook,
        instagram,
        departments,
        jobTypes,
        hiringFrequency
      } = req.body;

      if (!companyName) {
        return res.status(400).json({ message: 'Company name is required for recruiters' });
      }
      if (!companyWebsite) {
        return res.status(400).json({ message: 'Company website is required for recruiters' });
      }
      if (!linkedin) {
        return res.status(400).json({ message: 'LinkedIn profile is required for recruiters' });
      }

      userData.company = {
        name: companyName,
        website: companyWebsite,
        industry: companyIndustry,
        size: companySize,
        location: companyLocation,
      };
      userData.contactNumber = contactNumber;
      userData.designation = designation;
      userData.socialMedia = {
        linkedin,
        twitter,
        facebook,
        instagram,
      };
      userData.hiringPreferences = {
        departments: departments ? departments.split(',').map(d => d.trim()) : [],
        jobTypes: jobTypes || [],
        hiringFrequency,
      };
    }

    const user = await Model.create(userData);

    if (user) {
      res.status(201).json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: role || 'candidate',
        avatar: user.avatar,
        isApproved: user.isApproved || (role !== 'recruiter'),
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Try to find user in Candidate collection first
    let user = await Candidate.findOne({ email });
    let role = 'candidate';

    // If not found in Candidate, try Recruiter collection
    if (!user) {
      user = await Recruiter.findOne({ email });
      role = 'recruiter';
    }

    // If still not found, try Admin collection
    if (!user) {
      const Admin = require('../models/Admin');
      user = await Admin.findOne({ email });
      role = 'admin';
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user && (await user.comparePassword(password))) {
      // Check if recruiter is approved
      if (role === 'recruiter' && !user.isApproved) {
        return res.status(403).json({ message: 'Account pending approval' });
      }

      res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: role,
        avatar: user.avatar,
        isApproved: user.isApproved || (role !== 'recruiter'),
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    let user;
    let Model;

    // Determine which model to use based on user role
    if (req.user.role === 'candidate') {
      Model = Candidate;
    } else if (req.user.role === 'recruiter') {
      Model = Recruiter;
    } else {
      Model = User;
    }

    user = await Model.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    let user;
    let Model;

    // Determine which model to use based on user role
    if (req.user.role === 'candidate') {
      Model = Candidate;
    } else if (req.user.role === 'recruiter') {
      Model = Recruiter;
    } else {
      Model = User;
    }

    user = await Model.findById(req.user._id);

    if (user) {
      // Update basic user information
      user.name = req.body.name || user.name;
      user.avatar = req.body.avatar || user.avatar;

      // Update profile information
      if (req.body.profile) {
        let profileData = req.body.profile;
        if (typeof profileData === 'string') {
          try {
            profileData = JSON.parse(profileData);
          } catch (e) {
            console.error('Failed to parse profile JSON string:', e);
            profileData = {};
          }
        } else if (typeof profileData === 'object' && profileData !== null) {
          // If multer parsed it as an object, but some nested fields (like arrays) are still strings
          for (const key in profileData) {
            if (typeof profileData[key] === 'string' && (profileData[key].startsWith('[') || profileData[key].startsWith('{'))) {
              try {
                profileData[key] = JSON.parse(profileData[key]);
              } catch (e) {
                console.error(`Failed to parse profile JSON for key ${key}:`, e);
              }
            }
          }
        }

        // Ensure profile object exists and is properly initialized
        if (!user.profile) {
          user.profile = {
            contactNumber: '',
            location: '',
            bio: '',
            summary: '',
            education: [],
            experience: [],
            skills: [],
            projects: [],
            certificates: [],
            languages: [],
            linkedin: '',
            github: '',
            portfolio: '',
            website: '',
            resume: '',
          };
        }
        // Merge the new profile data with existing profile
        // Use toObject() to convert Mongoose subdocument to a plain JS object first,
        // so all existing fields (education, skills, etc.) are preserved on partial saves
        const existingProfile = user.profile && typeof user.profile.toObject === 'function'
          ? user.profile.toObject()
          : (user.profile || {});
        user.profile = {
          ...existingProfile,
          ...profileData,
        };
        // Mark profile as modified for MongoDB
        user.markModified('profile');
      }

      // Calculate profile completeness for candidates
      if (req.user.role === 'candidate') {
        const profile = user.profile || {};
        let completed = 0;
        const total = 9;

        if (user.name && user.email) completed++;
        if (profile.contactNumber && profile.location) completed++;
        if (profile.bio || profile.summary) completed++;
        if (profile.education && profile.education.length > 0) completed++;
        if (profile.experience && profile.experience.length > 0) completed++;
        if (profile.skills && profile.skills.length > 0) completed++;
        if (profile.projects && profile.projects.length > 0) completed++;
        if (profile.linkedin || profile.github) completed++;
        if (profile.resume || (profile.certificates && profile.certificates.length > 0)) completed++;

        user.isProfileComplete = (completed / total) >= 0.8; // 80% completion threshold
      }

      // Handle file uploads
      if (req.file) {
        if (req.file.fieldname === 'resume') {
          user.profile.resume = req.file.path;
        } else if (req.file.fieldname === 'avatar') {
          user.avatar = req.file.path;
        }
      }

      const updatedUser = await user.save();

      res.json({
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        avatar: updatedUser.avatar,
        profile: updatedUser.profile,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
};