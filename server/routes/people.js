const express = require('express');
const mongoose = require('mongoose');
const Person = require('../models/Person');
const Expense = require('../models/Expense');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    res.json(await Person.find({ userId: req.userId }).sort({ createdAt: 1 }));
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Name is required.' });
    const all = await Person.find({ userId: req.userId });
    if (all.some((p) => p.name.toLowerCase() === name.toLowerCase()))
      return res.status(400).json({ error: 'That person is already in the group.' });
    const person = await Person.create({ userId: req.userId, name });
    res.status(201).json(person);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ error: 'Invalid id.' });
    const person = await Person.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!person) return res.status(404).json({ error: 'Person not found.' });
    // remove expenses they paid, and drop them from others' shared lists
    await Expense.deleteMany({ userId: req.userId, paidBy: person.name });
    await Expense.updateMany({ userId: req.userId, sharedBy: person.name }, { $pull: { sharedBy: person.name } });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
