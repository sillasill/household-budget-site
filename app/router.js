// Router and state: one hash route per page, localStorage persistence, and
// every control on the site wired up here. The seed data lives in data.js;
// once the household changes anything, the changed state is saved and the
// seed is never shown again until the data is reset.

import { freshState } from './data.js';
import {
  drawDashboardCharts,
  drawReportsCharts,
  renderBudgets,
  renderBills,
  renderDashboard,
  renderGoals,
  renderReports,
  renderTransactions,
} from './views.js';

const STORAGE_KEY = 'hartley-household-budget-v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets && Array.isArray(parsed.bills) && Array.isArray(parsed.goals)) {
        return parsed;
      }
    }
  } catch (err) {
    // A damaged save falls back to the seed data below.
  }
  const seed = freshState();
  saveState(seed);
  return seed;
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Private browsing may refuse storage; the site still works in memory.
  }
}

let state = loadState();

// Small UI state that is not saved: the transaction filters and the row
// currently being edited.
const ui = { filterCategory: '', filterType: '', search: '', editingId: null };

const view = document.getElementById('view');

const ROUTES = {
  '/': { title: 'Dashboard', render: () => renderDashboard(state), after: () => drawDashboardCharts(state) },
  '/transactions': { title: 'Transactions', render: () => renderTransactions(state, ui), after: null },
  '/budgets': { title: 'Budgets', render: () => renderBudgets(state), after: null },
  '/bills': { title: 'Bills', render: () => renderBills(state), after: null },
  '/goals': { title: 'Goals', render: () => renderGoals(state), after: null },
  '/reports': { title: 'Reports', render: () => renderReports(state), after: () => drawReportsCharts(state) },
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return ROUTES[hash] ? hash : '/';
}

function render() {
  const route = currentRoute();
  const page = ROUTES[route];
  view.innerHTML = page.render();
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + route);
  });
  document.title = page.title + ' — Hartley Household Budget';
  if (page.after) requestAnimationFrame(page.after);
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

function nextId(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
}

function csvCell(value) {
  const text = String(value);
  return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

function exportCsv() {
  const rows = [['Date', 'Description', 'Category', 'Amount (USD)']];
  const sorted = [...state.transactions].sort((a, b) => a.date.localeCompare(b.date));
  for (const t of sorted) rows.push([t.date, t.description, t.category, t.amount.toFixed(2)]);
  const csv = rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'hartley-transactions-november-2026.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ---- Event wiring ----------------------------------------------------------

view.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'txn-form') {
    const data = new FormData(form);
    const amount = Math.abs(parseFloat(data.get('amount')));
    if (!Number.isFinite(amount) || amount <= 0) return;
    const kind = data.get('kind');
    const signed = kind === 'income' ? amount : -amount;
    if (ui.editingId) {
      const t = state.transactions.find((x) => x.id === ui.editingId);
      if (t) {
        t.date = data.get('date');
        t.description = data.get('description').trim();
        t.category = kind === 'income' ? 'income' : data.get('category');
        t.amount = signed;
      }
      ui.editingId = null;
    } else {
      state.transactions.push({
        id: nextId('t'),
        date: data.get('date'),
        description: data.get('description').trim(),
        category: kind === 'income' ? 'income' : data.get('category'),
        amount: signed,
      });
    }
    rerender();
  } else if (form.id === 'bill-form') {
    const data = new FormData(form);
    const amount = parseFloat(data.get('amount'));
    const dueDay = parseInt(data.get('dueDay'), 10);
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(dueDay)) return;
    state.bills.push({
      id: nextId('b'),
      name: data.get('name').trim(),
      amount,
      dueDay: Math.min(31, Math.max(1, dueDay)),
      paid: false,
    });
    rerender();
  } else if (form.classList.contains('goal-form')) {
    const input = form.querySelector('input');
    const amount = parseFloat(input.value);
    if (!Number.isFinite(amount) || amount <= 0) return;
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    if (goal) goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    rerender();
  }
});

view.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;
  if (action === 'edit-transaction') {
    ui.editingId = id;
    render();
  } else if (action === 'cancel-edit') {
    ui.editingId = null;
    render();
  } else if (action === 'delete-transaction') {
    const t = state.transactions.find((x) => x.id === id);
    if (t && window.confirm('Delete this transaction: "' + t.description + '"?')) {
      state.transactions = state.transactions.filter((x) => x.id !== id);
      if (ui.editingId === id) ui.editingId = null;
      rerender();
    }
  } else if (action === 'clear-filters') {
    ui.filterCategory = '';
    ui.filterType = '';
    ui.search = '';
    render();
  } else if (action === 'save-budget') {
    const input = view.querySelector('input[data-budget-for="' + id + '"]');
    const value = parseFloat(input.value);
    if (Number.isFinite(value) && value >= 0) {
      state.budgets[id] = Math.round(value * 100) / 100;
      rerender();
    }
  } else if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (bill) {
      bill.paid = !bill.paid;
      rerender();
    }
  } else if (action === 'export-csv') {
    exportCsv();
  }
});

view.addEventListener('input', (event) => {
  if (event.target.id === 'filter-search') {
    ui.search = event.target.value;
    const pos = event.target.selectionStart;
    render();
    const again = document.getElementById('filter-search');
    if (again) {
      again.focus();
      again.setSelectionRange(pos, pos);
    }
  }
});

view.addEventListener('change', (event) => {
  if (event.target.id === 'filter-category') {
    ui.filterCategory = event.target.value;
    render();
  } else if (event.target.id === 'filter-type') {
    ui.filterType = event.target.value;
    render();
  }
});

document.getElementById('reset-data').addEventListener('click', () => {
  if (window.confirm('Reset the budget to the Hartley family’s starting figures? Your changes will be lost.')) {
    state = freshState();
    ui.editingId = null;
    ui.filterCategory = '';
    ui.filterType = '';
    ui.search = '';
    rerender();
  }
});

window.addEventListener('hashchange', render);
render();
