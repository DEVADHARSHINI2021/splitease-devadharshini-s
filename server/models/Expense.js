const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
  description: { type: String, required: true, trim: true, maxlength: 120 },
  amount: { type: Number, required: true, min: 0.01 },
  paidBy: { type: String, required: true, trim: true },
  sharedBy: { type: [String], default: [] }, // empty = everyone in the group
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Expense', expenseSchema);
