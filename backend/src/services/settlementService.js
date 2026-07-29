const roomRepository = require('../repositories/roomRepository');
const expenseRepository = require('../repositories/expenseRepository');

const round2 = (n) => Math.round(n * 100) / 100;

/**
 * Computes who paid how much, each member's fair share, and a minimal set of
 * peer-to-peer transfers that settles all balances (greedy debt simplification).
 */
function computeSettlement(roomId, filters = {}) {
  const members = roomRepository.listMembers(roomId).filter((m) => m.role !== 'removed');
  const expenses = expenseRepository.listByRoom(roomId, filters);

  const totalExpense = round2(expenses.reduce((sum, e) => sum + e.amount, 0));
  const memberCount = members.length || 1;
  const fairShare = round2(totalExpense / memberCount);

  const paidByMember = new Map(members.map((m) => [m.id, 0]));
  for (const e of expenses) {
    paidByMember.set(e.payer_member_id, (paidByMember.get(e.payer_member_id) || 0) + e.amount);
  }

  const balances = members.map((m) => {
    const paid = round2(paidByMember.get(m.id) || 0);
    return {
      memberId: m.id,
      name: m.display_name,
      paid,
      share: fairShare,
      balance: round2(paid - fairShare), // positive = should receive, negative = owes
    };
  });

  // Greedy settlement: repeatedly match the biggest creditor with the biggest debtor
  const creditors = balances.filter((b) => b.balance > 0.01).map((b) => ({ ...b })).sort((a, b) => b.balance - a.balance);
  const debtors = balances.filter((b) => b.balance < -0.01).map((b) => ({ ...b })).sort((a, b) => a.balance - b.balance);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = round2(Math.min(-debtor.balance, creditor.balance));

    if (amount > 0.01) {
      transfers.push({ from: debtor.name, fromMemberId: debtor.memberId, to: creditor.name, toMemberId: creditor.memberId, amount });
      debtor.balance = round2(debtor.balance + amount);
      creditor.balance = round2(creditor.balance - amount);
    }

    if (Math.abs(debtor.balance) < 0.01) i += 1;
    if (Math.abs(creditor.balance) < 0.01) j += 1;
  }

  return {
    totalExpense,
    memberCount,
    fairShare,
    balances,
    transfers,
  };
}

module.exports = { computeSettlement };
