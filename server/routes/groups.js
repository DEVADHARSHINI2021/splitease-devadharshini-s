const express = require('express');
const mongoose = require('mongoose');
const Group = require('../models/Group');
const Expense = require('../models/Expense');
const calculateSettlements = require('../lib/calculateSettlements');

const router = express.Router();

// Validate the members list: 2 to 6 unique names.
function cleanMembers(input) {
  if (!Array.isArray(input)) return { error: 'Members must be a list of names.' };
  const members = [...new Set(input.map((n) => String(n).trim()).filter(Boolean))];
  if (members.length < 2 || members.length > 6)
    return { error: 'A group needs 2 to 6 members.' };
  return { members };
}

// Find the group only if it belongs to the logged-in user.
// Someone else's group looks the same as a missing one (404).
async function ownGroup(req) {
  if (!mongoose.isValidObjectId(req.params.id)) return null;
  return Group.findOne({ _id: req.params.id, userId: req.userId });
}

// Validate an expense body against the group's members.
function cleanExpense(body, group) {
  const description = String(body.description || '').trim();
  const amount = Number(body.amount);
  const paidBy = String(body.paidBy || '').trim();
  const sharedBy = Array.isArray(body.sharedBy)
    ? [...new Set(body.sharedBy.map((n) => String(n).trim()).filter(Boolean))]
    : [];

  if (!description) return { error: 'Description is required.' };
  if (!Number.isFinite(amount) || !Number.isSafeInteger(Math.round(amount * 100) * 60) || Math.round(amount * 100) < 1)
    return { error: 'Enter a valid amount of at least ₹0.01.' };
  if (!group.members.includes(paidBy))
    return { error: 'The payer must be a member of the group.' };
  if (sharedBy.some((n) => !group.members.includes(n)))
    return { error: 'Someone in the shared list is not in the group.' };

  return { data: { description, amount: Math.round(amount * 100) / 100, paidBy, sharedBy } };
}

// GET /api/groups - list only the logged-in user's groups
router.get('/', async (req, res, next) => {
  try {
    res.json(await Group.find({ userId: req.userId }).sort({ _id: -1 }));
  } catch (e) { next(e); }
});

// POST /api/groups - create a group. Body: { name, members }
router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Group name is required.' });
    const { error, members } = cleanMembers(req.body.members);
    if (error) return res.status(400).json({ error });
    res.status(201).json(await Group.create({ name, members, userId: req.userId }));
  } catch (e) { next(e); }
});

// DELETE /api/groups/:id - delete a group and its expenses
router.delete('/:id', async (req, res, next) => {
  try {
    const group = await ownGroup(req);
    if (!group) return res.status(404).json({ error: 'Group not found.' });
    await Expense.deleteMany({ groupId: group._id });
    await group.deleteOne();
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// GET /api/groups/:id/expenses - list a group's expenses
router.get('/:id/expenses', async (req, res, next) => {
  try {
    const group = await ownGroup(req);
    if (!group) return res.status(404).json({ error: 'Group not found.' });
    res.json(await Expense.find({ groupId: group._id }).sort({ date: -1, _id: -1 }));
  } catch (e) { next(e); }
});

// GET /api/groups/:id/settlements - compute the current group's settle-up plan
router.get('/:id/settlements', async (req, res, next) => {
  try {
    const group = await ownGroup(req);
    if (!group) return res.status(404).json({ error: 'Group not found.' });
    const expenses = await Expense.find({ groupId: group._id })
      .select('amount paidBy sharedBy -_id').lean();
    res.set('Cache-Control', 'no-store');
    res.json(calculateSettlements(group.members, expenses));
  } catch (e) { next(e); }
});

// POST /api/groups/:id/expenses - add an expense
router.post('/:id/expenses', async (req, res, next) => {
  try {
    const group = await ownGroup(req);
    if (!group) return res.status(404).json({ error: 'Group not found.' });
    const { error, data } = cleanExpense(req.body, group);
    if (error) return res.status(400).json({ error });
    res.status(201).json(await Expense.create({ ...data, groupId: group._id }));
  } catch (e) { next(e); }
});

// PUT /api/groups/:id/expenses/:expenseId - edit an expense
router.put('/:id/expenses/:expenseId', async (req, res, next) => {
  try {
    const group = await ownGroup(req);
    if (!group) return res.status(404).json({ error: 'Group not found.' });
    if (!mongoose.isValidObjectId(req.params.expenseId))
      return res.status(400).json({ error: 'Invalid expense id.' });
    const { error, data } = cleanExpense(req.body, group);
    if (error) return res.status(400).json({ error });
    const updated = await Expense.findOneAndUpdate(
      { _id: req.params.expenseId, groupId: group._id },
      data,
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Expense not found.' });
    res.json(updated);
  } catch (e) { next(e); }
});

// DELETE /api/groups/:id/expenses/:expenseId - delete an expense
router.delete('/:id/expenses/:expenseId', async (req, res, next) => {
  try {
    const group = await ownGroup(req);
    if (!group) return res.status(404).json({ error: 'Group not found.' });
    if (!mongoose.isValidObjectId(req.params.expenseId))
      return res.status(400).json({ error: 'Invalid expense id.' });
    const gone = await Expense.findOneAndDelete({ _id: req.params.expenseId, groupId: group._id });
    if (!gone) return res.status(404).json({ error: 'Expense not found.' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
