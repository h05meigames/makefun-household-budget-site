// Penyimpanan lokal dan hitung-hitungan anggaran. Semua data tinggal di browser
// pengguna (localStorage); situs tidak pernah mengirim apa pun ke jaringan.
import { CATEGORIES, INCOME_SOURCES, MONTHLY_HISTORY, SAMPLE_GOALS, SAMPLE_TRANSACTIONS, SAVINGS_TARGET_MONTHLY } from './data.js';

const KEY = 'dompetkeluarga-v1';

export const MONTH_LABELS = {
  '2026-06': 'Jun 2026',
  '2026-07': 'Jul 2026',
  '2026-08': 'Agu 2026',
  '2026-09': 'Sep 2026',
  '2026-10': 'Okt 2026',
  '2026-11': 'Nov 2026',
};

export function formatRp(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d} ${names[m - 1]} ${y}`;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) ?? { id, label: 'Tanpa kategori', color: '#6b7280', budget: 0 };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.transactions) && Array.isArray(parsed.goals)) return parsed;
    }
  } catch {
    // data rusak: mulai lagi dari contoh
  }
  return seedState();
}

export function seedState() {
  return {
    transactions: SAMPLE_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: SAMPLE_GOALS.map((g) => ({ ...g })),
    savingsTargetMonthly: SAVINGS_TARGET_MONTHLY,
    nextTx: 100,
  };
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetToSample() {
  const state = seedState();
  saveState(state);
  return state;
}

export function monthOf(date) {
  return date.slice(0, 7);
}

export function transactionsInMonth(state, month) {
  return state.transactions
    .filter((t) => monthOf(t.date) === month)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export function monthTotals(state, month) {
  const txs = transactionsInMonth(state, month);
  let income = 0;
  let expense = 0;
  for (const t of txs) {
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, balance: income - expense, count: txs.length };
}

export function spentByCategory(state, month) {
  const spent = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of transactionsInMonth(state, month)) {
    if (t.type === 'expense' && t.category in spent) spent[t.category] += t.amount;
  }
  return spent;
}

// Tren 6 bulan: bulan lalu dari riwayat, bulan berjalan dari transaksi.
export function trendMonths(state, currentMonth) {
  return MONTHLY_HISTORY.map((h) => {
    if (h.month === currentMonth) {
      const totals = monthTotals(state, currentMonth);
      return { month: h.month, income: totals.income, expense: totals.expense };
    }
    return { ...h };
  });
}

export function addTransaction(state, tx) {
  const id = `u${state.nextTx++}`;
  state.transactions.push({ id, ...tx });
  saveState(state);
  return id;
}

export function updateTransaction(state, id, patch) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return false;
  Object.assign(tx, patch);
  saveState(state);
  return true;
}

export function deleteTransaction(state, id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
  return state.transactions.length < before;
}

export function setBudget(state, categoryId, amount) {
  state.budgets[categoryId] = Math.max(0, Math.round(amount));
  saveState(state);
}

export function addToGoal(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(amount)));
  saveState(state);
  return true;
}

export function addGoal(state, name, target) {
  const id = `g${Date.now().toString(36)}`;
  state.goals.push({ id, name, target: Math.max(1, Math.round(target)), saved: 0, note: '' });
  saveState(state);
  return id;
}

export function incomeSources() {
  return INCOME_SOURCES;
}
