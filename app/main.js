// Router dan pengikat aksi situs DompetKeluarga. Halaman dipilih lewat hash
// (#/, #/transaksi, #/anggaran, #/tabungan, #/laporan); setiap formulir dan
// tombol di halaman diikat di sini dan langsung mengubah state di localStorage.
import { CATEGORIES, HOUSEHOLD } from './data.js';
import { drawDonut, drawTrendBars } from './charts.js';
import { addGoal, addToGoal, addTransaction, deleteTransaction, loadState, monthTotals, resetToSample, setBudget, updateTransaction, MONTH_LABELS } from './store.js';
import { budgetsView, dashboardView, reportView, savingsView, transactionsView } from './views.js';

const app = document.getElementById('app');
const MONTH = '2026-11';

let state = loadState();
let filter = { month: MONTH, category: '', type: '', editingId: null };
window.__shotReady = false;

function drawCharts() {
  const dataEl = document.getElementById('chart-data');
  const data = dataEl ? JSON.parse(dataEl.textContent) : { slices: [], trend: [] };
  const donut = document.getElementById('donut');
  if (donut) drawDonut(donut, data.slices);
  const trend = document.getElementById('trend');
  if (trend) drawTrendBars(trend, data.trend);
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  let html;
  let title;
  if (hash.startsWith('#/transaksi')) {
    html = transactionsView(state, filter.month, filter);
    title = 'Transaksi';
  } else if (hash.startsWith('#/anggaran')) {
    html = budgetsView(state, filter.month);
    title = 'Anggaran';
  } else if (hash.startsWith('#/tabungan')) {
    html = savingsView(state);
    title = 'Tabungan';
  } else if (hash.startsWith('#/laporan')) {
    html = reportView(state, filter.month);
    title = 'Laporan';
  } else {
    html = dashboardView(state, MONTH);
    title = 'Dasbor';
  }
  document.title = `${title} | DompetKeluarga — Anggaran Rumah Tangga`;
  app.innerHTML = html;
  bindPage();
  drawCharts();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function readTxForm(form) {
  const data = new FormData(form);
  const type = data.get('type');
  return {
    date: data.get('date'),
    type,
    category: type === 'expense' ? data.get('category') : '',
    source: type === 'income' ? data.get('source') : '',
    note: String(data.get('note') || '').trim(),
    amount: Math.round(Number(data.get('amount'))),
  };
}

function bindPage() {
  // Peralihan jenis transaksi: tampilkan kolom kategori atau sumber.
  const txType = document.getElementById('tx-type');
  const txForm = document.getElementById('tx-form');
  if (txType && txForm) {
    const sync = () => {
      const isIncome = txType.value === 'income';
      txForm.querySelector('.only-expense').hidden = isIncome;
      txForm.querySelector('.only-income').hidden = !isIncome;
    };
    txType.addEventListener('change', sync);
    sync();
    txForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const tx = readTxForm(txForm);
      if (!tx.note || !(tx.amount > 0) || !tx.date) return;
      const editingId = txForm.dataset.editing;
      if (editingId) updateTransaction(state, editingId, tx);
      else addTransaction(state, tx);
      filter.editingId = null;
      render();
    });
  }

  const filterForm = document.getElementById('filter-form');
  if (filterForm) {
    filterForm.addEventListener('change', (e) => {
      const target = e.target;
      if (target.id === 'filter-month') filter.month = target.value;
      if (target.id === 'filter-category') filter.category = target.value;
      if (target.id === 'filter-type') filter.type = target.value;
      render();
    });
  }

  const goalForm = document.getElementById('goal-form');
  if (goalForm) {
    goalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(goalForm);
      const name = String(data.get('name') || '').trim();
      const target = Math.round(Number(data.get('target')));
      if (name && target > 0) {
        addGoal(state, name, target);
        render();
      }
    });
  }

  document.querySelectorAll('.budget-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      setBudget(state, form.dataset.category, Number(data.get('budget')));
      render();
    });
  });

  document.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      addToGoal(state, form.dataset.goal, Number(data.get('amount')));
      render();
    });
  });

  app.querySelectorAll('[data-action]').forEach((el) => {
    el.addEventListener('click', () => {
      const action = el.dataset.action;
      if (action === 'delete-tx') {
        if (window.confirm('Hapus transaksi ini?')) {
          deleteTransaction(state, el.dataset.id);
          render();
        }
      } else if (action === 'edit-tx') {
        filter.editingId = el.dataset.id;
        render();
        document.getElementById('tx-form')?.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'cancel-edit') {
        filter.editingId = null;
        render();
      }
    });
  });

  const resetBtn = document.getElementById('reset-sample');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (window.confirm('Kembalikan semua data ke contoh awal?')) {
        state = resetToSample();
        filter = { month: MONTH, category: '', type: '', editingId: null };
        render();
      }
    });
  }
}

document.getElementById('month-label').textContent = MONTH_LABELS[MONTH];
document.getElementById('household-name').textContent = HOUSEHOLD.name;
window.addEventListener('hashchange', render);
render();
