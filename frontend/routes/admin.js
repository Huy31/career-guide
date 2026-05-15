const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const jwt = require('jsonwebtoken');

// Middleware to get user from token
const getUserFromToken = (req) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch {
    return null;
  }
};

// Middleware to check admin role
const requireAdmin = (req, res, next) => {
  const decoded = getUserFromToken(req);
  if (!decoded || decoded.role !== 'admin') {
    return res.status(403).json({ error: 'Chỉ admin mới có quyền truy cập!' });
  }
  req.userId = decoded.userId;
  next();
};

// Get admin stats
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();
    const activeJobs = await Job.countDocuments({ is_active: true });

    res.json({
      total_users: totalUsers,
      total_jobs: totalJobs,
      active_jobs: activeJobs,
      total_applications: totalApplications
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy thống kê!' });
  }
});

// Get all users
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ created_at: -1 });
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy danh sách người dùng!' });
  }
});

// Update user status
router.put('/users/:id/status', requireAdmin, async (req, res) => {
  try {
    const { is_active } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { is_active }, { new: true }).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng!' });
    }

    res.json(user);
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ error: 'Lỗi khi cập nhật trạng thái người dùng!' });
  }
});

// Get all jobs
router.get('/jobs', requireAdmin, async (req, res) => {
  try {
    const jobs = await Job.find().sort({ created_at: -1 });
    res.json(jobs);
  } catch (error) {
    console.error('Get all jobs error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy danh sách việc làm!' });
  }
});

// Update job status
router.put('/jobs/:id/status', requireAdmin, async (req, res) => {
  try {
    const { is_active } = req.body;
    const job = await Job.findByIdAndUpdate(req.params.id, { is_active }, { new: true });
    
    if (!job) {
      return res.status(404).json({ error: 'Không tìm thấy công việc!' });
    }

    res.json(job);
  } catch (error) {
    console.error('Update job status error:', error);
    res.status(500).json({ error: 'Lỗi khi cập nhật trạng thái công việc!' });
  }
});

// Get all applications
router.get('/applications', requireAdmin, async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('job_id', 'title company_name')
      .populate('user_id', 'full_name email')
      .sort({ applied_at: -1 });
    res.json(applications);
  } catch (error) {
    console.error('Get all applications error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy danh sách ứng tuyển!' });
  }
});

module.exports = router;
