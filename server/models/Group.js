const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  members: { type: [String], required: true },
});

module.exports = mongoose.model('Group', groupSchema);
