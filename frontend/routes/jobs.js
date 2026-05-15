const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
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

// Get all jobs with filters
router.get('/', async (req, res) => {
  try {
    const { category, location, type, keyword, page = 1, limit = 20 } = req.query;
    
    let query = { is_active: true };

    if (category && category !== 'all') {
      query.category = category;
    }
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    if (type) {
      query.type = type;
    }
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { company_name: { $regex: keyword, $options: 'i' } },
        { skills: { $in: [new RegExp(keyword, 'i')] } }
      ];
    }

    const skip = (page - 1) * limit;
    const jobs = await Job.find(query)
      .sort({ is_urgent: -1, created_at: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy danh sách việc làm!' });
  }
});

// Get job detail
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ error: 'Không tìm thấy công việc!' });
    }

    // Increment views
    job.views += 1;
    await job.save();

    const userId = getUserFromToken(req);
    let hasApplied = false;
    let isSaved = false;

    if (userId) {
      hasApplied = await Application.exists({ job_id: job._id, user_id: userId });
      isSaved = await SavedJob.exists({ job_id: job._id, user_id: userId });
    }

    res.json({
      ...job.toObject(),
      has_applied: hasApplied,
      is_saved: isSaved
    });
  } catch (error) {
    console.error('Get job detail error:', error);
    res.status(500).json({ error: 'Lỗi khi lấy chi tiết công việc!' });
  }
});

// Apply to job
router.post('/:id/apply', async (req, res) => {
  try {
    const userId = getUserFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Vui lòng đăng nhập!' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Không tìm thấy công việc!' });
    }

    // Check if already applied
    const existing = await Application.findOne({ job_id: job._id, user_id: userId });
    if (existing) {
      return res.status(400).json({ error: 'Bạn đã ứng tuyển công việc này rồi!' });
    }

    // Create application
    const application = new Application({
      job_id: job._id,
      job_title: job.title,
      user_id: userId,
      status: 'pending'
    });
    await application.save();

    // Update job applications count
    job.applications_count += 1;
    await job.save();

    res.json({ message: 'Ứng tuyển thành công!' });
  } catch (error) {
    console.error('Apply job error:', error);
    res.status(500).json({ error: 'Lỗi khi ứng tuyển!' });
  }
});

// Save job
router.post('/:id/save', async (req, res) => {
  try {
    const userId = getUserFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Vui lòng đăng nhập!' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Không tìm thấy công việc!' });
    }

    // Check if already saved
    const existing = await SavedJob.findOne({ job_id: job._id, user_id: userId });
    if (existing) {
      return res.status(400).json({ error: 'Bạn đã lưu công việc này rồi!' });
    }

    // Create saved job
    const savedJob = new SavedJob({
      job_id: job._id,
      user_id: userId
    });
    await savedJob.save();

    // Update job saved count
    job.saved_count += 1;
    await job.save();

    res.json({ message: 'Đã lưu việc làm!' });
  } catch (error) {
    console.error('Save job error:', error);
    res.status(500).json({ error: 'Lỗi khi lưu việc làm!' });
  }
});

// Unsave job
router.post('/:id/unsave', async (req, res) => {
  try {
    const userId = getUserFromToken(req);
    if (!userId) {
      return res.status(401).json({ error: 'Vui lòng đăng nhập!' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Không tìm thấy công việc!' });
    }

    await SavedJob.deleteOne({ job_id: job._id, user_id: userId });

    // Update job saved count
    if (job.saved_count > 0) {
      job.saved_count -= 1;
      await job.save();
    }

    res.json({ message: 'Đã bỏ lưu việc làm!' });
  } catch (error) {
    console.error('Unsave job error:', error);
    res.status(500).json({ error: 'Lỗi khi bỏ lưu việc làm!' });
  }
});

module.exports = router;
