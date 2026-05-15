const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Middleware to get user from token
const getUserFromToken = (req) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.userId;
  } catch {
    return null;
  }
};

// Get employer stats
router.get('/stats', async (req, res) => {
  try {
    const userId = getUserFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const jobs = await Job.find({ company_id: userId });
    const jobIds = jobs.map(j => j._id);
    const applications = await Application.find({ job_id: { $in: jobIds } });

    res.json({
      total_jobs: jobs.length,
      active_jobs: jobs.filter(j => j.is_active).length,
      total_applications: applications.length,
      pending_applications: applications.filter(a => a.status === 'pending').length
    });
  } catch (error) {
    console.error('Get employer stats error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy thống kê!' });
  }
});

// Create job
router.post('/jobs', async (req, res) => {
  try {
    const userId = getUserFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await User.findById(userId);
    if (!user || user.role !== 'employer') {
      return res.status(403).json({ error: 'Chỉ nhà tuyển dụng có thể đăng việc!' });
    }

    const job = new Job({
      ...req.body,
      company_id: userId,
      company_name: user.company_name,
      views: 0,
      applications_count: 0,
      saved_count: 0
    });

    await job.save();
    res.status(201).json(job);
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Lỗi khi tạo việc làm!' });
  }
});

// Get employer jobs
router.get('/jobs', async (req, res) => {
  try {
    const userId = getUserFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const jobs = await Job.find({ company_id: userId }).sort({ created_at: -1 });
    res.json(jobs);
  } catch (error) {
    console.error('Get employer jobs error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy danh sách việc làm!' });
  }
});

// Delete job
router.delete('/jobs/:id', async (req, res) => {
  try {
    const userId = getUserFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Không tìm thấy công việc!' });
    }

    if (job.company_id.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Bạn không có quyền xóa công việc này!' });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Đã xóa công việc!' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Lỗi khi xóa việc làm!' });
  }
});

// Get applications for employer's jobs
router.get('/applications', async (req, res) => {
  try {
    const userId = getUserFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const jobs = await Job.find({ company_id: userId });
    const jobIds = jobs.map(j => j._id);
    const applications = await Application.find({ job_id: { $in: jobIds } })
      .populate('job_id')
      .populate('user_id', 'full_name email phone')
      .sort({ applied_at: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy danh sách ứng tuyển!' });
  }
});

// Update application status
router.put('/applications/:id', async (req, res) => {
  try {
    const userId = getUserFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { status } = req.body;
    const application = await Application.findById(req.params.id).populate('job_id');
    
    if (!application) {
      return res.status(404).json({ error: 'Không tìm thấy đơn ứng tuyển!' });
    }

    if (application.job_id.company_id.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Bạn không có quyền cập nhật đơn này!' });
    }

    application.status = status;
    await application.save();

    res.json(application);
  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json({ error: 'Lỗi khi cập nhật đơn ứng tuyển!' });
  }
});

// Update job (for edit functionality)
router.put('/jobs/:id', async (req, res) => {
  try {
    const userId = getUserFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Không tìm thấy công việc!' });
    }

    if (job.company_id.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Bạn không có quyền sửa công việc này!' });
    }

    Object.assign(job, req.body);
    await job.save();

    res.json(job);
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Lỗi khi cập nhật việc làm!' });
  }
});

module.exports = router;
