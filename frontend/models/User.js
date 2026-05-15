const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  full_name: String,
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'employer', 'user'], default: 'user' },
  phone: String,
  address: String,
  company_name: String,
  bio: String,
  skills: [String],
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
