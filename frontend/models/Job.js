const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  requirements: String,
  benefits: String,
  category: { type: String, enum: ['dev', 'ba', 'tester', 'dba', 'pm', 'design'], required: true },
  type: { type: String, enum: ['fulltime', 'parttime', 'internship', 'freelance', 'remote'], default: 'fulltime' },
  level: { type: String, enum: ['junior', 'middle', 'senior'], default: 'middle' },
  location: { type: String, required: true },
  salary_display: String,
  salary_min: Number,
  salary_max: Number,
  skills: [String],
  company_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  company_name: { type: String, required: true },
  views: { type: Number, default: 0 },
  applications_count: { type: Number, default: 0 },
  saved_count: { type: Number, default: 0 },
  is_active: { type: Boolean, default: true },
  is_urgent: { type: Boolean, default: false },
  deadline: Date,
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', jobSchema);
