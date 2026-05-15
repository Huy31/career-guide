const mongoose = require('mongoose');

const savedJobSchema = new mongoose.Schema({
  job_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  saved_at: { type: Date, default: Date.now }
});

savedJobSchema.index({ job_id: 1, user_id: 1 }, { unique: true });

module.exports = mongoose.model('SavedJob', savedJobSchema);
