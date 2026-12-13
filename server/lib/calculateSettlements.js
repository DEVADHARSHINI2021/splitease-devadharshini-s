// The app supports up to six members. Sixty is divisible by every group size
// from one to six, so shares can be summed exactly before allocating pennies.
const SHARE_SCALE = 60;

function calculateSettlements(members, expenses) {
  const rows = members.map((name) => ({ name, paid: 0, units: 0, share: 0 }));
  const byName = new Map(rows.map((row) => [row.name, row]));
  let total = 0;

  for (const { amount, paidBy, sharedBy } of expenses) {
    const payer = byName.get(paidBy);
    const cents = Math.round(amount * 100);
    if (!payer || !Number.isSafeInteger(cents) || cents < 1) {
      throw new Error('Invalid expense in this group.');
    }
    const participants = sharedBy?.length ? [...new Set(sharedBy)] : members;
    const units = cents * (SHARE_SCALE / participants.length);
    if (!Number.isSafeInteger(units) || !Number.isSafeInteger((total + cents) * SHARE_SCALE)) {
      throw new Error('Group total is too large to calculate accurately.');
    }
    payer.paid += cents;
    total += cents;
    for (const name of participants) {
      const row = byName.get(name);
      if (!row) throw new Error('Invalid participant in this group.');
      row.units += units;
    }
  }

  // Allocate any leftover pennies to the largest fractional shares first.
  // This keeps the rounded shares equal to the real total. Ties use group order.
  for (const row of rows) row.share = Math.floor(row.units / SHARE_SCALE);
  const unassigned = total - rows.reduce((sum, row) => sum + row.share, 0);
  const ranked = [...rows].sort((a, b) => (b.units % SHARE_SCALE) - (a.units % SHARE_SCALE));
  for (let i = 0; i < unassigned; i++) ranked[i].share++;

  const balances = rows.map(({ name, paid, share }) => ({
    name, paid: paid / 100, share: share / 100, balance: (paid - share) / 100,
  }));
  const remaining = rows.map(({ name, paid, share }) => ({ name, cents: paid - share }));
  const payments = [];
  while (remaining.length) {
    const debtor = remaining.reduce((a, b) => a.cents <= b.cents ? a : b);
    const creditor = remaining.reduce((a, b) => a.cents >= b.cents ? a : b);
    if (debtor.cents >= 0 || creditor.cents <= 0) break;
    const cents = Math.min(-debtor.cents, creditor.cents);
    payments.push({ from: debtor.name, to: creditor.name, amount: cents / 100 });
    debtor.cents += cents;
    creditor.cents -= cents;
  }

  return {
    total: total / 100,
    sharePerPerson: members.length ? Math.round(total / members.length) / 100 : 0,
    hasCustomSplits: expenses.some(({ sharedBy }) => sharedBy?.length > 0 && sharedBy.length < members.length),
    balances,
    payments,
  };
}

module.exports = calculateSettlements;
