const express = require('express');
const mongoose = require('mongoose');
const Person = require('../models/Person');
const Expense = require('../models/Expense');

const router = express.Router();

// Validate and clean the body. Returns { error } or { data }.
async function clean(body, userId) {
  const description = String(body.description || '').trim();
  const amount = Number(body.amount);
  const paidBy = String(body.paidBy || '').trim();
  const sharedBy = Array.isArray(body.sharedBy)
    ? [...new Set(body.sharedBy.map((n) => String(n).trim()).filter(Boolean))]
    : [];

  if (!description) return { error: 'Description is required.' };
  if (!Number.isFinite(amount) || amount <= 0) return { error: 'Amount must be a number greater than 0.' };
  if (!paidBy) return { error: 'Please choose who paid.' };

  const names = (await Person.find({ userId })).map((p) => p.name);
  if (!names.includes(paidBy)) return { error: 'The payer is not in the group.' };
  if (sharedBy.some((n) => !names.includes(n))) return { error: 'Someone in the shared list is not in the group.' };

  return { data: { description, amount: Math.round(amount * 100) / 100, paidBy, sharedBy } };
}

router.get('/', async (req, res, next) => {
  try {
    res.json(await Expense.find({ userId: req.userId }).sort({ date: -1, _id: -1 }));
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { error, data } = await clean(req.body, req.userId);
    if (error) return res.status(400).json({ error });
    res.status(201).json(await Expense.create({ ...data, userId: req.userId }));
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ error: 'Invalid id.' });
    const { error, data } = await clean(req.body, req.userId);
    if (error) return res.status(400).json({ error });
    const updated = await Expense.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, data, { new: true });
    if (!updated) return res.status(404).json({ error: 'Expense not found.' });
    res.json(updated);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ error: 'Invalid id.' });
    const gone = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!gone) return res.status(404).json({ error: 'Expense not found.' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
