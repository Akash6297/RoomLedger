const { db } = require('../config/db');

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function getStats(roomId) {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const monthStr = now.toISOString().slice(0, 7);

  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekAgoStr = weekAgo.toISOString().slice(0, 10);

  const totalExpense = db.prepare('SELECT COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count FROM expenses WHERE room_id = ?').get(roomId);

  const monthlyExpense = db
    .prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE room_id = ? AND strftime('%Y-%m', expense_date) = ?")
    .get(roomId, monthStr).total;

  const todayExpense = db
    .prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE room_id = ? AND date(expense_date) = ?")
    .get(roomId, todayStr).total;

  const weeklyExpense = db
    .prepare('SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE room_id = ? AND date(expense_date) >= ?')
    .get(roomId, weekAgoStr).total;

  const highest = db
    .prepare(
      `SELECT e.*, rm.display_name AS payer_name FROM expenses e LEFT JOIN room_members rm ON rm.id = e.payer_member_id
       WHERE e.room_id = ? ORDER BY e.amount DESC LIMIT 1`
    )
    .get(roomId);

  const lowest = db
    .prepare(
      `SELECT e.*, rm.display_name AS payer_name FROM expenses e LEFT JOIN room_members rm ON rm.id = e.payer_member_id
       WHERE e.room_id = ? ORDER BY e.amount ASC LIMIT 1`
    )
    .get(roomId);

  const daysActive = db
    .prepare('SELECT COUNT(DISTINCT date(expense_date)) AS days FROM expenses WHERE room_id = ?')
    .get(roomId).days;

  const avgDailySpending = daysActive > 0 ? round2(totalExpense.total / daysActive) : 0;

  const topCategories = db
    .prepare(
      `SELECT c.name AS category, c.icon AS icon, COALESCE(SUM(e.amount), 0) AS total, COUNT(e.id) AS count
       FROM expenses e LEFT JOIN categories c ON c.id = e.category_id
       WHERE e.room_id = ? GROUP BY e.category_id ORDER BY total DESC LIMIT 6`
    )
    .all(roomId);

  const mostPurchasedItem = db
    .prepare(
      `SELECT item_name, COUNT(*) AS count, SUM(amount) AS total FROM expenses
       WHERE room_id = ? GROUP BY LOWER(item_name) ORDER BY count DESC LIMIT 1`
    )
    .get(roomId);

  const memberRankings = db
    .prepare(
      `SELECT rm.id AS member_id, rm.display_name AS name, COALESCE(SUM(e.amount), 0) AS total, COUNT(e.id) AS count
       FROM room_members rm LEFT JOIN expenses e ON e.payer_member_id = rm.id
       WHERE rm.room_id = ? GROUP BY rm.id ORDER BY total DESC`
    )
    .all(roomId);

  const recentExpenses = db
    .prepare(
      `SELECT e.*, rm.display_name AS payer_name, c.name AS category_name, c.icon AS category_icon
       FROM expenses e
       LEFT JOIN room_members rm ON rm.id = e.payer_member_id
       LEFT JOIN categories c ON c.id = e.category_id
       WHERE e.room_id = ? ORDER BY e.created_at DESC LIMIT 10`
    )
    .all(roomId);

  return {
    totalExpense: round2(totalExpense.total),
    totalCount: totalExpense.count,
    monthlyExpense: round2(monthlyExpense),
    todayExpense: round2(todayExpense),
    weeklyExpense: round2(weeklyExpense),
    highest: highest || null,
    lowest: lowest || null,
    avgDailySpending,
    topCategories,
    mostPurchasedItem: mostPurchasedItem || null,
    memberRankings,
    recentExpenses,
  };
}

function getAnalytics(roomId) {
  const categoryBreakdown = db
    .prepare(
      `SELECT c.name AS category, COALESCE(SUM(e.amount), 0) AS total
       FROM expenses e LEFT JOIN categories c ON c.id = e.category_id
       WHERE e.room_id = ? GROUP BY e.category_id ORDER BY total DESC`
    )
    .all(roomId);

  const monthlyTrend = db
    .prepare(
      `SELECT strftime('%Y-%m', expense_date) AS month, SUM(amount) AS total
       FROM expenses WHERE room_id = ? GROUP BY month ORDER BY month ASC LIMIT 12`
    )
    .all(roomId);

  const weeklyTrend = db
    .prepare(
      `SELECT strftime('%Y-W%W', expense_date) AS week, SUM(amount) AS total
       FROM expenses WHERE room_id = ? GROUP BY week ORDER BY week ASC LIMIT 12`
    )
    .all(roomId);

  const memberComparison = db
    .prepare(
      `SELECT rm.display_name AS name, COALESCE(SUM(e.amount), 0) AS total
       FROM room_members rm LEFT JOIN expenses e ON e.payer_member_id = rm.id
       WHERE rm.room_id = ? GROUP BY rm.id ORDER BY total DESC`
    )
    .all(roomId);

  const timeline = db
    .prepare(
      `SELECT date(expense_date) AS date, SUM(amount) AS total
       FROM expenses WHERE room_id = ? GROUP BY date ORDER BY date ASC LIMIT 90`
    )
    .all(roomId);

  return { categoryBreakdown, monthlyTrend, weeklyTrend, memberComparison, timeline };
}

module.exports = { getStats, getAnalytics };
