const jwt = require('jsonwebtoken');
const Candidate = require('../models/Candidate');
const Recruiter = require('../models/Recruiter');
const Admin = require('../models/Admin');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id || decoded._id || decoded.userId || decoded.sub;
    if (!userId) {
      return res.status(401).json({ message: 'Token payload invalid' });
    }

    // Try to find user in all collections
    let role = 'candidate';
    let user = await Candidate.findById(userId).select('-password');

    if (!user) {
      user = await Recruiter.findById(userId).select('-password');
      if (user) role = 'recruiter';
    }

    if (!user) {
      user = await Admin.findById(userId).select('-password');
      if (user) role = 'admin';
    }

    if (!user) {
      user = await User.findById(userId).select('-password');
      if (user && user.role) role = user.role;
    }

    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    // Attach role and user to request
    req.user = user;
    req.user.role = role;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = auth;