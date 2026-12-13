const { test } = require('node:test');
const assert = require('node:assert/strict');
const calculateSettlements = require('../lib/calculateSettlements');

const expense = (paidBy, amount, sharedBy) => ({ paidBy, amount, sharedBy });
const cents = (amount) => Math.round(amount * 100);

function checkPayments({ balances, payments }) {
  const remaining = new Map(balances.map(({ name, balance }) => [name, cents(balance)]));
  assert.ok(payments.length <= Math.max(0, balances.length - 1));
  for (const { from, to, amount } of payments) {
    assert.notEqual(from, to);
    assert.ok(cents(amount) > 0);
    remaining.set(from, remaining.get(from) + cents(amount));
    remaining.set(to, remaining.get(to) - cents(amount));
  }
  for (const value of remaining.values()) assert.equal(value, 0);
}

test('Aman, Riya and Karan: two payments to Aman', () => {
  const result = calculateSettlements(['Aman', 'Riya', 'Karan'], [expense('Aman', 900), expense('Riya', 300)]);
  assert.equal(result.total, 1200);
  assert.equal(result.sharePerPerson, 400);
  assert.deepEqual(result.payments, [
    { from: 'Karan', to: 'Aman', amount: 400 },
    { from: 'Riya', to: 'Aman', amount: 100 },
  ]);
  checkPayments(result);
});

test('A, B, C and D: three payments settle all balances', () => {
  const result = calculateSettlements(['A', 'B', 'C', 'D'], [expense('A', 1000), expense('B', 600)]);
  assert.deepEqual(result.balances.map((row) => row.balance), [600, 200, -400, -400]);
  assert.equal(result.payments.length, 3);
  checkPayments(result);
});

test('already even: no payments', () => {
  const result = calculateSettlements(['A', 'B'], [expense('A', 100), expense('B', 100)]);
  assert.deepEqual(result.payments, []);
  checkPayments(result);
});

test('no expenses: zeros and no payments', () => {
  const result = calculateSettlements(['A', 'B'], []);
  assert.equal(result.total, 0);
  assert.equal(result.sharePerPerson, 0);
  assert.deepEqual(result.payments, []);
  checkPayments(result);
});

test('one paise divided among three never creates an extra payment', () => {
  const result = calculateSettlements(['A', 'B', 'C'], [expense('A', 0.01)]);
  assert.deepEqual(result.payments, []);
  assert.equal(result.balances.reduce((sum, row) => sum + cents(row.share), 0), 1);
  checkPayments(result);
});

test('an uneven split in paise preserves the total and then settles to zero', () => {
  const result = calculateSettlements(['A', 'B', 'C'], [expense('A', 10)]);
  assert.deepEqual(result.balances.map((row) => row.share), [3.34, 3.33, 3.33]);
  checkPayments(result);
});

test('selected members are preserved and the payer can be outside that split', () => {
  const result = calculateSettlements(['A', 'B', 'C'], [expense('A', 35, ['B', 'C'])]);
  assert.equal(result.hasCustomSplits, true);
  assert.deepEqual(result.balances.map((row) => row.share), [0, 17.5, 17.5]);
  checkPayments(result);
});
