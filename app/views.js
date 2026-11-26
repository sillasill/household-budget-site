// Page renderers: each function takes the household state (and, where a
// page needs it, the page's small UI state) and returns an HTML string.
// They never touch the network or the DOM themselves; router.js inserts the
// HTML and wires up the controls. All user-entered text is escaped.

import { CATEGORIES, categoryColor, categoryLabel } from './data.js';
import { drawBars, drawDonut } from './charts.js';

export function fmt(amount) {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  return sign + '$' + abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function totals(state) {
  const income = state.transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const spending = state.transactions.filter((t) => t.amount < 0).reduce((s, t) => s + -t.amount, 0);
  const balance = state.household.openingBalance + income - spending;
  const totalBudget = Object.values(state.budgets).reduce((s, b) => s + b, 0);
  return { income, spending, balance, totalBudget, saved: income - spending };
}

export function spentByCategory(state) {
  const spent = {};
  for (const t of state.transactions) {
    if (t.amount < 0 && t.category !== 'income') {
      spent[t.category] = (spent[t.category] || 0) + -t.amount;
    }
  }
  return spent;
}

function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[m - 1] + ' ' + d + ', ' + y;
}

function transactionRow(t) {
  const isIncome = t.amount > 0;
  return '<li class="txn">'
    + '<span class="txn-dot" style="background:' + categoryColor(t.category) + '"></span>'
    + '<span class="txn-main"><strong>' + esc(t.description) + '</strong>'
    + '<span class="txn-meta">' + prettyDate(t.date) + ' · ' + esc(categoryLabel(t.category)) + '</span></span>'
    + '<span class="txn-amount ' + (isIncome ? 'in' : 'out') + '">' + (isIncome ? '+' : '−') + fmt(Math.abs(t.amount)) + '</span>'
    + '</li>';
}

function categoryOptions(selected) {
  return CATEGORIES.filter((c) => c.id !== 'income')
    .map((c) => '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + esc(c.label) + '</option>')
    .join('');
}

// ---- Dashboard -----------------------------------------------------------

export function renderDashboard(state) {
  const t = totals(state);
  const spent = spentByCategory(state);
  const slices = CATEGORIES.filter((c) => c.id !== 'income' && (spent[c.id] || 0) > 0)
    .map((c) => ({ label: c.label, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const savingsRate = t.income > 0 ? Math.round(((t.income - t.spending) / t.income) * 100) : 0;
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const upcoming = state.bills.filter((b) => !b.paid).slice(0, 3);
  const topGoals = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 2);

  const legend = slices.map((s) => '<li><span class="swatch" style="background:' + s.color + '"></span>'
    + esc(s.label) + '<span class="legend-amount">' + fmt(s.value) + '</span></li>').join('');

  return '<section class="page-head"><h1>Good evening, Hartleys</h1>'
    + '<p>Here is where the household stands in ' + esc(state.household.monthLabel) + '.</p></section>'
    + '<section class="stats">'
    + '<div class="stat"><span class="stat-label">Current balance</span><span class="stat-value">' + fmt(t.balance) + '</span><span class="stat-note">Including opening balance of ' + fmt(state.household.openingBalance) + '</span></div>'
    + '<div class="stat"><span class="stat-label">Income this month</span><span class="stat-value good">' + fmt(t.income) + '</span><span class="stat-note">Salaries and side work</span></div>'
    + '<div class="stat"><span class="stat-label">Spent this month</span><span class="stat-value warn">' + fmt(t.spending) + '</span><span class="stat-note">Across ' + state.transactions.filter((x) => x.amount < 0).length + ' purchases and bills</span></div>'
    + '<div class="stat"><span class="stat-label">Saved this month</span><span class="stat-value good">' + fmt(t.saved) + '</span><span class="stat-note">' + savingsRate + '% of income kept</span></div>'
    + '</section>'
    + '<section class="grid-2">'
    + '<div class="card"><h2>Where the money went</h2>'
    + '<div class="donut-wrap"><canvas id="donut-chart" width="300" height="220" aria-label="Donut chart of spending by category"></canvas>'
    + '<ul class="legend">' + legend + '</ul></div></div>'
    + '<div class="card"><h2>Recent transactions</h2><ul class="txn-list">' + recent.map(transactionRow).join('') + '</ul>'
    + '<p class="card-link"><a href="#/transactions">See all transactions →</a></p></div>'
    + '</section>'
    + '<section class="grid-2">'
    + '<div class="card"><h2>Bills coming up</h2><ul class="bill-mini">'
    + upcoming.map((b) => '<li><span>' + esc(b.name) + '</span><span class="bill-due">Due Nov ' + b.dueDay + '</span><strong>' + fmt(b.amount) + '</strong></li>').join('')
    + '</ul><p class="card-link"><a href="#/bills">Manage all bills →</a></p></div>'
    + '<div class="card"><h2>Savings goals</h2>'
    + topGoals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return '<div class="goal-mini"><div class="goal-mini-head"><strong>' + esc(g.name) + '</strong><span>' + fmt(g.saved) + ' of ' + fmt(g.target) + ' · ' + pct + '%</span></div>'
        + '<div class="bar"><span style="width:' + pct + '%"></span></div></div>';
    }).join('')
    + '<p class="card-link"><a href="#/goals">See all savings goals →</a></p></div>'
    + '</section>';
}

export function drawDashboardCharts(state) {
  const spent = spentByCategory(state);
  const slices = CATEGORIES.filter((c) => c.id !== 'income' && (spent[c.id] || 0) > 0)
    .map((c) => ({ label: c.label, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const canvas = document.getElementById('donut-chart');
  if (canvas) drawDonut(canvas, slices);
}

// ---- Transactions ---------------------------------------------------------

export function renderTransactions(state, ui) {
  const editing = ui.editingId ? state.transactions.find((t) => t.id === ui.editingId) : null;
  let list = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (ui.filterCategory) list = list.filter((t) => t.category === ui.filterCategory);
  if (ui.filterType === 'income') list = list.filter((t) => t.amount > 0);
  if (ui.filterType === 'expense') list = list.filter((t) => t.amount < 0);
  if (ui.search) {
    const q = ui.search.toLowerCase();
    list = list.filter((t) => t.description.toLowerCase().includes(q) || categoryLabel(t.category).toLowerCase().includes(q));
  }

  const rows = list.map((t) => '<li class="txn txn-row">'
    + '<span class="txn-dot" style="background:' + categoryColor(t.category) + '"></span>'
    + '<span class="txn-main"><strong>' + esc(t.description) + '</strong>'
    + '<span class="txn-meta">' + prettyDate(t.date) + ' · ' + esc(categoryLabel(t.category)) + '</span></span>'
    + '<span class="txn-amount ' + (t.amount > 0 ? 'in' : 'out') + '">' + (t.amount > 0 ? '+' : '−') + fmt(Math.abs(t.amount)) + '</span>'
    + '<span class="txn-actions"><button type="button" data-action="edit-transaction" data-id="' + t.id + '">Edit</button>'
    + '<button type="button" class="danger" data-action="delete-transaction" data-id="' + t.id + '">Delete</button></span>'
    + '</li>').join('');

  return '<section class="page-head"><h1>Transactions</h1>'
    + '<p>Every dollar in and out for ' + esc(state.household.monthLabel) + '. Add a new one, fix a mistake, or find an old purchase.</p></section>'
    + '<section class="card"><h2>' + (editing ? 'Edit transaction' : 'Add a transaction') + '</h2>'
    + '<form id="txn-form" class="form-grid">'
    + '<label>Date<input type="date" name="date" value="' + (editing ? editing.date : '2026-11-26') + '" required></label>'
    + '<label>Description<input type="text" name="description" value="' + (editing ? esc(editing.description) : '') + '" placeholder="e.g. GreenMart — weekly shop" required maxlength="80"></label>'
    + '<label>Category<select name="category">' + categoryOptions(editing ? editing.category : 'groceries') + '</select></label>'
    + '<label>Type<select name="kind"><option value="expense"' + (editing && editing.amount < 0 ? ' selected' : '') + '>Expense</option><option value="income"' + (editing && editing.amount > 0 ? ' selected' : '') + '>Income</option></select></label>'
    + '<label>Amount (USD)<input type="number" name="amount" min="0.01" step="0.01" value="' + (editing ? Math.abs(editing.amount).toFixed(2) : '') + '" placeholder="0.00" required></label>'
    + '<span class="form-actions"><button type="submit" class="btn">' + (editing ? 'Save changes' : 'Add transaction') + '</button>'
    + (editing ? '<button type="button" class="btn ghost" data-action="cancel-edit">Cancel</button>' : '')
    + '</span></form></section>'
    + '<section class="card"><h2>All transactions <span class="count">' + list.length + ' shown</span></h2>'
    + '<div class="filters"><label>Category <select id="filter-category"><option value="">All categories</option>'
    + CATEGORIES.map((c) => '<option value="' + c.id + '"' + (ui.filterCategory === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>').join('')
    + '</select></label>'
    + '<label>Type <select id="filter-type"><option value="">All</option><option value="income"' + (ui.filterType === 'income' ? ' selected' : '') + '>Income</option><option value="expense"' + (ui.filterType === 'expense' ? ' selected' : '') + '>Expenses</option></select></label>'
    + '<label>Search <input type="search" id="filter-search" placeholder="Search description…" value="' + esc(ui.search || '') + '"></label>'
    + '<button type="button" class="btn ghost" data-action="clear-filters">Clear filters</button></div>'
    + (rows ? '<ul class="txn-list">' + rows + '</ul>' : '<p class="empty">No transactions match those filters. Try clearing them.</p>')
    + '</section>';
}

// ---- Budgets ---------------------------------------------------------------

export function renderBudgets(state) {
  const t = totals(state);
  const spent = spentByCategory(state);
  const cards = CATEGORIES.filter((c) => c.id !== 'income').map((c) => {
    const budget = state.budgets[c.id] || 0;
    const used = spent[c.id] || 0;
    const remaining = budget - used;
    const pct = budget > 0 ? Math.min(100, Math.round((used / budget) * 100)) : 0;
    const over = used > budget;
    return '<div class="budget-card"><div class="budget-head"><span class="swatch" style="background:' + c.color + '"></span>'
      + '<strong>' + esc(c.label) + '</strong>'
      + '<span class="budget-amounts">' + fmt(used) + ' of ' + fmt(budget) + '</span></div>'
      + '<div class="bar' + (over ? ' over' : '') + '"><span style="width:' + pct + '%"></span></div>'
      + '<p class="budget-note">' + (over ? 'Over budget by ' + fmt(used - budget) + '.' : fmt(remaining) + ' left · ' + pct + '% used.') + '</p>'
      + '<label class="budget-edit">Monthly budget <input type="number" min="0" step="1" value="' + budget + '" data-budget-for="' + c.id + '">'
      + '<button type="button" class="btn small" data-action="save-budget" data-id="' + c.id + '">Update</button></label></div>';
  }).join('');

  return '<section class="page-head"><h1>Budgets</h1>'
    + '<p>Monthly targets for ' + esc(state.household.monthLabel) + '. Change any target and the bars update straight away.</p></section>'
    + '<section class="stats"><div class="stat"><span class="stat-label">Total budgeted</span><span class="stat-value">' + fmt(t.totalBudget) + '</span><span class="stat-note">Across 9 spending categories</span></div>'
    + '<div class="stat"><span class="stat-label">Total spent</span><span class="stat-value warn">' + fmt(t.spending) + '</span><span class="stat-note">' + Math.round((t.spending / t.totalBudget) * 100) + '% of the total budget</span></div>'
    + '<div class="stat"><span class="stat-label">Still to spend</span><span class="stat-value good">' + fmt(Math.max(0, t.totalBudget - t.spending)) + '</span><span class="stat-note">If every target holds to month end</span></div></section>'
    + '<section class="budget-grid">' + cards + '</section>';
}

// ---- Bills -----------------------------------------------------------------

export function renderBills(state) {
  const totalDue = state.bills.reduce((s, b) => s + b.amount, 0);
  const paidSum = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const unpaid = state.bills.filter((b) => !b.paid);
  const rows = [...state.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => '<li class="bill-row' + (b.paid ? ' paid' : '') + '">'
    + '<span class="bill-main"><strong>' + esc(b.name) + '</strong><span class="txn-meta">Due November ' + b.dueDay + ', 2026</span></span>'
    + '<strong class="bill-amount">' + fmt(b.amount) + '</strong>'
    + '<span class="bill-status ' + (b.paid ? 'paid' : 'due') + '">' + (b.paid ? 'Paid' : 'Not paid yet') + '</span>'
    + '<button type="button" class="btn small' + (b.paid ? ' ghost' : '') + '" data-action="toggle-bill" data-id="' + b.id + '">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button>'
    + '</li>').join('');

  return '<section class="page-head"><h1>Bills</h1>'
    + '<p>Regular household bills for ' + esc(state.household.monthLabel) + '. Tick each one off as it is paid so nothing slips past.</p></section>'
    + '<section class="stats"><div class="stat"><span class="stat-label">Bills this month</span><span class="stat-value">' + fmt(totalDue) + '</span><span class="stat-note">' + state.bills.length + ' regular bills</span></div>'
    + '<div class="stat"><span class="stat-label">Already paid</span><span class="stat-value good">' + fmt(paidSum) + '</span><span class="stat-note">' + state.bills.filter((b) => b.paid).length + ' of ' + state.bills.length + ' bills settled</span></div>'
    + '<div class="stat"><span class="stat-label">Still to pay</span><span class="stat-value warn">' + fmt(totalDue - paidSum) + '</span><span class="stat-note">' + unpaid.length + ' bill' + (unpaid.length === 1 ? '' : 's') + ' left before month end</span></div></section>'
    + '<section class="card"><h2>All bills</h2><ul class="bill-list">' + rows + '</ul></section>'
    + '<section class="card"><h2>Add a bill</h2>'
    + '<form id="bill-form" class="form-grid">'
    + '<label>Bill name<input type="text" name="name" placeholder="e.g. Home insurance" required maxlength="60"></label>'
    + '<label>Amount (USD)<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>'
    + '<label>Due day of month<input type="number" name="dueDay" min="1" max="31" value="15" required></label>'
    + '<span class="form-actions"><button type="submit" class="btn">Add bill</button></span></form></section>';
}

// ---- Goals -----------------------------------------------------------------

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return '<div class="card goal-card"><h2>' + esc(g.name) + '</h2>'
      + '<p>' + esc(g.note) + '</p>'
      + '<div class="goal-numbers"><strong>' + fmt(g.saved) + '</strong><span>saved of ' + fmt(g.target) + ' · ' + pct + '%</span></div>'
      + '<div class="bar tall"><span style="width:' + pct + '%"></span></div>'
      + '<p class="budget-note">' + (g.saved >= g.target ? 'Goal reached — well done!' : fmt(g.target - g.saved) + ' still to save.') + '</p>'
      + '<form class="goal-form" data-goal="' + g.id + '"><label>Add funds $<input type="number" min="0.01" step="0.01" placeholder="0.00" required></label>'
      + '<button type="submit" class="btn small">Add to goal</button></form></div>';
  }).join('');

  return '<section class="page-head"><h1>Savings goals</h1>'
    + '<p>What the family is saving for, and how close each goal is. Add funds whenever there is money to spare.</p></section>'
    + '<section class="stats"><div class="stat"><span class="stat-label">Total saved</span><span class="stat-value good">' + fmt(totalSaved) + '</span><span class="stat-note">Across ' + state.goals.length + ' goals</span></div>'
    + '<div class="stat"><span class="stat-label">Total target</span><span class="stat-value">' + fmt(totalTarget) + '</span><span class="stat-note">' + Math.round((totalSaved / totalTarget) * 100) + '% of the way there</span></div></section>'
    + '<section class="grid-2">' + cards + '</section>';
}

// ---- Reports ---------------------------------------------------------------

export function renderReports(state) {
  const t = totals(state);
  const spent = spentByCategory(state);
  const rows = CATEGORIES.filter((c) => c.id !== 'income').map((c) => {
    const used = spent[c.id] || 0;
    const share = t.spending > 0 ? Math.round((used / t.spending) * 100) : 0;
    return '<tr><td><span class="swatch" style="background:' + c.color + '"></span> ' + esc(c.label) + '</td>'
      + '<td class="num">' + fmt(used) + '</td><td class="num">' + share + '%</td>'
      + '<td class="num">' + fmt(state.budgets[c.id] || 0) + '</td>'
      + '<td class="num">' + (used > (state.budgets[c.id] || 0) ? 'Over' : 'Within') + '</td></tr>';
  }).join('');

  return '<section class="page-head"><h1>Reports</h1>'
    + '<p>Six months at a glance, and where November’s money went. Export the full transaction list as a spreadsheet file.</p></section>'
    + '<section class="stats"><div class="stat"><span class="stat-label">Income (Nov)</span><span class="stat-value good">' + fmt(t.income) + '</span><span class="stat-note">Salaries and side work</span></div>'
    + '<div class="stat"><span class="stat-label">Spending (Nov)</span><span class="stat-value warn">' + fmt(t.spending) + '</span><span class="stat-note">So far this month</span></div>'
    + '<div class="stat"><span class="stat-label">Saved (Nov)</span><span class="stat-value good">' + fmt(t.saved) + '</span><span class="stat-note">' + (t.income > 0 ? Math.round(((t.income - t.spending) / t.income) * 100) : 0) + '% savings rate</span></div></section>'
    + '<section class="card"><h2>Income vs spending — last 6 months</h2>'
    + '<canvas id="trend-chart" width="900" height="320" aria-label="Bar chart of income and spending for the last six months"></canvas></section>'
    + '<section class="card"><h2>Spending by category — November</h2>'
    + '<table class="report-table"><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Budget</th><th class="num">Status</th></tr></thead>'
    + '<tbody>' + rows + '</tbody></table></section>'
    + '<section class="card"><h2>Export your data</h2>'
    + '<p>Download every transaction as a CSV file, ready to open in a spreadsheet. The file holds the date, description, category and amount of each entry.</p>'
    + '<button type="button" class="btn" data-action="export-csv">Download transactions as CSV</button></section>';
}

export function drawReportsCharts(state) {
  const t = totals(state);
  const months = state.monthly.map((m) => ({
    month: m.month,
    income: m.income,
    spending: m.month === 'Nov 2026' ? t.spending : m.spending,
  }));
  const canvas = document.getElementById('trend-chart');
  if (canvas) drawBars(canvas, months);
}
