const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  job_title: String,
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  user_name: String,
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  applied_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Application', applicationSchema);
