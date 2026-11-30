const express = require('express');
const mongoose = require('mongoose');
const Person = require('../models/Person');
const Expense = require('../models/Expense');

const router = express.Router();

// The site sends person ids (paidBy, sharedWith). The database stores names.
// These helpers accept either an id or a name, and always reply with ids.
function toClient(e, people) {
  const byName = new Map(people.map((p) => [p.name, String(p._id)]));
  const o = e.toObject ? e.toObject() : e;
  return {
    _id: o._id,
    description: o.description,
    amount: o.amount,
    date: o.date,
    paidBy: byName.get(o.paidBy) || o.paidBy,
    sharedWith: (o.sharedBy || []).map((n) => byName.get(n) || n),
  };
}

async function clean(body, userId) {
  const description = String(body.description || '').trim();
  const amount = Number(body.amount);
  const paidRaw = String(body.paidBy || '').trim();
  const sharedRaw = Array.isArray(body.sharedWith)
    ? body.sharedWith
    : Array.isArray(body.sharedBy)
    ? body.sharedBy
    : [];

  if (!description) return { error: 'Description is required.' };
  if (!Number.isFinite(amount) || amount <= 0) return { error: 'Amount must be a number greater than 0.' };
  if (!paidRaw) return { error: 'Please choose who paid.' };

  const people = await Person.find({ userId });
  const find = (v) => people.find((p) => String(p._id) === String(v).trim() || p.name === String(v).trim());

  const payer = find(paidRaw);
  if (!payer) return { error: 'The payer is not in the group.' };

  const sharers = [];
  for (const v of sharedRaw) {
    const p = find(v);
    if (!p) return { error: 'Someone in the shared list is not in the group.' };
    if (!sharers.includes(p.name)) sharers.push(p.name);
  }

  return {
    data: { description, amount: Math.round(amount * 100) / 100, paidBy: payer.name, sharedBy: sharers },
    people,
  };
}

router.get('/', async (req, res, next) => {
  try {
    const people = await Person.find({ userId: req.userId });
    const list = await Expense.find({ userId: req.userId }).sort({ date: -1, _id: -1 });
    res.json(list.map((e) => toClient(e, people)));
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { error, data, people } = await clean(req.body, req.userId);
    if (error) return res.status(400).json({ error });
    const created = await Expense.create({ ...data, userId: req.userId });
    res.status(201).json(toClient(created, people));
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ error: 'Invalid id.' });
    const { error, data, people } = await clean(req.body, req.userId);
    if (error) return res.status(400).json({ error });
    const updated = await Expense.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, data, { new: true });
    if (!updated) return res.status(404).json({ error: 'Expense not found.' });
    res.json(toClient(updated, people));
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
