const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const adminAuth = async (req, res, next) => {
  console.log('adminAuth middleware called for path:', req.path);
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    console.log('AdminAuth - Token received:', token ? 'present' : 'missing');

    if (!token) {
      console.log('AdminAuth - No token provided');
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('AdminAuth - Decoded token:', { id: decoded.id, role: decoded.role });

    if (decoded.role !== 'admin') {
      console.log('AdminAuth - Invalid role:', decoded.role);
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    const admin = await Admin.findById(decoded.id).select('-password');
    console.log('AdminAuth - Admin found:', admin ? 'yes' : 'no');

    if (!admin) {
      console.log('AdminAuth - Admin not found in database');
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.admin = admin;
    console.log('AdminAuth - Admin set on req.admin:', req.admin._id);
    next();
  } catch (error) {
    console.log('AdminAuth - Error:', error.message);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = adminAuth;