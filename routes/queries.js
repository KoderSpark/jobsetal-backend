const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const ContactQuery = require('../models/ContactQuery');
const auth = require('../middlewares/auth');
const adminAuth = require('../middlewares/adminAuth');

// Create a new contact query (public route)
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Create new contact query
    const contactQuery = new ContactQuery({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      subject: subject.trim(),
      message: message.trim(),
    });

    await contactQuery.save();

    res.status(201).json({
      success: true,
      message: 'Contact query submitted successfully',
      data: {
        id: contactQuery._id,
        name: contactQuery.name,
        email: contactQuery.email,
        subject: contactQuery.subject,
        status: contactQuery.status,
        submittedAt: contactQuery.createdAt,
      }
    });
  } catch (error) {
    console.error('Error creating contact query:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit contact query'
    });
  }
});

// Get all contact queries (admin only)
router.get('/', adminAuth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    // Build query
    const query = {};
    if (status && status !== 'all') {
      query.status = status;
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const queries = await ContactQuery.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('respondedBy', 'name email');

    const total = await ContactQuery.countDocuments(query);

    res.json({
      success: true,
      data: {
        queries: queries.map(query => ({
          id: query._id,
          name: query.name,
          email: query.email,
          subject: query.subject,
          message: query.message,
          status: query.status,
          submittedAt: query.createdAt,
          adminResponse: query.adminResponse,
          respondedAt: query.respondedAt,
          respondedBy: query.respondedBy,
        })),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalQueries: total,
          hasNext: parseInt(page) * parseInt(limit) < total,
          hasPrev: parseInt(page) > 1,
        }
      }
    });
  } catch (error) {
    console.error('Error fetching contact queries:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contact queries'
    });
  }
});

// Update contact query status (admin only)
router.put('/:id/status', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminResponse } = req.body;

    if (!['unread', 'read', 'responded'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const updateData = {
      status,
      respondedBy: req.admin._id,
    };

    if (adminResponse) {
      updateData.adminResponse = adminResponse;
    }

    if (status === 'read' || status === 'responded') {
      updateData.respondedAt = new Date();
    }

    const query = await ContactQuery.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('respondedBy', 'name email');

    if (!query) {
      return res.status(404).json({
        success: false,
        message: 'Contact query not found'
      });
    }

    res.json({
      success: true,
      message: 'Contact query updated successfully',
      data: {
        id: query._id,
        name: query.name,
        email: query.email,
        subject: query.subject,
        message: query.message,
        status: query.status,
        submittedAt: query.createdAt,
        adminResponse: query.adminResponse,
        respondedAt: query.respondedAt,
        respondedBy: query.respondedBy,
      }
    });
  } catch (error) {
    console.error('Error updating contact query:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update contact query'
    });
  }
});

// Delete contact query (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const query = await ContactQuery.findByIdAndDelete(id);

    if (!query) {
      return res.status(404).json({
        success: false,
        message: 'Contact query not found'
      });
    }

    res.json({
      success: true,
      message: 'Contact query deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting contact query:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete contact query'
    });
  }
});

// Get contact query statistics (admin only)
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const stats = await ContactQuery.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalQueries = await ContactQuery.countDocuments();
    const unreadCount = stats.find(s => s._id === 'unread')?.count || 0;
    const readCount = stats.find(s => s._id === 'read')?.count || 0;
    const respondedCount = stats.find(s => s._id === 'responded')?.count || 0;

    res.json({
      success: true,
      data: {
        total: totalQueries,
        unread: unreadCount,
        read: readCount,
        responded: respondedCount,
      }
    });
  } catch (error) {
    console.error('Error fetching contact query stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
});

module.exports = router;