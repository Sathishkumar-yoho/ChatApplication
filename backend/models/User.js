const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true, sparse: true },
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String },
  avatarUrl: { type: String, default: '' },
  status: { type: String, enum: ['online','offline'], default: 'online' }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
