// Tampilan tiap halaman: dasbor, transaksi, anggaran, tabungan, dan laporan.
// Setiap tampilan dibuat dari angka nyata di state; semua tombol dan formulir
// di halaman ini berfungsi penuh (lihat main.js untuk pengikat aksinya).
import { CATEGORIES, HOUSEHOLD } from './data.js';
import { categoryById, formatDate, formatRp, monthTotals, spentByCategory, transactionsInMonth, trendMonths, MONTH_LABELS } from './store.js';

export const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function summaryCards(state, month) {
  const t = monthTotals(state, month);
  const saved = Math.max(0, t.balance);
  return `<section class="cards" aria-label="Ringkasan bulan ini">
    <article class="card income"><h2>Pemasukan</h2><p class="big">${formatRp(t.income)}</p><p class="sub">${MONTH_LABELS[month]} · ${state.transactions.filter((x) => x.type === 'income' && x.date.startsWith(month)).length} pemasukan</p></article>
    <article class="card expense"><h2>Pengeluaran</h2><p class="big">${formatRp(t.expense)}</p><p class="sub">${MONTH_LABELS[month]} · ${t.count - state.transactions.filter((x) => x.type === 'income' && x.date.startsWith(month)).length} pengeluaran</p></article>
    <article class="card balance"><h2>Sisa Uang</h2><p class="big">${formatRp(t.balance)}</p><p class="sub">${t.balance >= 0 ? 'Masih dalam anggaran bulan ini' : 'Pengeluaran melebihi pemasukan!'}</p></article>
    <article class="card saving"><h2>Masuk Tabungan</h2><p class="big">${formatRp(saved)}</p><p class="sub">Target tabungan bulanan ${formatRp(state.savingsTargetMonthly)} — ${saved >= state.savingsTargetMonthly ? 'tercapai' : 'belum tercapai'}</p></article>
  </section>`;
}

function budgetBars(state, month) {
  const spent = spentByCategory(state, month);
  const rows = CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] ?? c.budget;
    const used = spent[c.id];
    const pct = budget > 0 ? Math.round((used / budget) * 100) : 0;
    const left = budget - used;
    const over = left < 0;
    return `<li class="budget-row">
      <div class="budget-head"><span class="dot" style="background:${c.color}"></span><strong>${escape(c.label)}</strong><span>${formatRp(used)} dari ${formatRp(budget)}</span></div>
      <div class="bar" role="progressbar" aria-valuenow="${Math.min(pct, 100)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${Math.min(pct, 100)}%;background:${over ? '#b34a6b' : c.color}"></span></div>
      <p class="budget-note ${over ? 'over' : ''}">${over ? `Melebihi anggaran ${formatRp(-left)}` : `Sisa ${formatRp(left)} (${pct}% terpakai)`}</p>
    </li>`;
  }).join('');
  return `<section class="panel"><h2>Anggaran per Kategori — ${MONTH_LABELS[month]}</h2><ul class="budget-list">${rows}</ul><p><a class="btn" href="#/anggaran">Atur anggaran &rarr;</a></p></section>`;
}

function latestTransactions(state, month) {
  const txs = transactionsInMonth(state, month).slice(-5).reverse();
  const rows = txs.map((t) => `<tr><td>${formatDate(t.date)}</td><td>${escape(t.note)}</td><td>${t.type === 'income' ? escape(t.source || 'Pemasukan') : escape(categoryById(t.category).label)}</td><td class="${t.type}">${t.type === 'income' ? '+' : '−'} ${formatRp(t.amount)}</td></tr>`).join('');
  return `<section class="panel"><h2>Transaksi Terakhir</h2>
    <table class="table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jumlah</th></tr></thead><tbody>${rows}</tbody></table>
    <p><a class="btn" href="#/transaksi">Semua transaksi &rarr;</a></p></section>`;
}

export function dashboardView(state, month) {
  const spent = spentByCategory(state, month);
  const slices = CATEGORIES.map((c) => ({ label: c.label, color: c.color, value: spent[c.id] })).filter((s) => s.value > 0);
  const trend = trendMonths(state, month).map((m) => ({ ...m, label: MONTH_LABELS[m.month].slice(0, 3) }));
  const goals = state.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    return `<li><strong>${escape(g.name)}</strong> — ${formatRp(g.saved)} dari ${formatRp(g.target)} (${pct}%)<div class="bar"><span style="width:${Math.min(pct, 100)}%;background:#2e7d5b"></span></div></li>`;
  }).join('');
  return `
  <p class="eyebrow">Anggaran ${escape(HOUSEHOLD.name)} · ${escape(HOUSEHOLD.members)}</p>
  <h1>Dasbor Anggaran ${MONTH_LABELS[month]}</h1>
  <p class="intro">Semua uang keluarga dalam satu pandangan: pemasukan, pengeluaran, sisa anggaran, dan tabungan. ${escape(HOUSEHOLD.note)}</p>
  ${summaryCards(state, month)}
  <div class="grid-2">
    <section class="panel"><h2>Pengeluaran per Kategori</h2><canvas id="donut" width="640" height="260" aria-label="Grafik donat pengeluaran per kategori"></canvas></section>
    <section class="panel"><h2>Tren 6 Bulan Terakhir</h2><canvas id="trend" width="640" height="260" aria-label="Grafik batang pemasukan dan pengeluaran enam bulan"></canvas></section>
  </div>
  <div class="grid-2">
    ${budgetBars(state, month)}
    <section class="panel"><h2>Target Tabungan</h2><ul class="goal-list">${goals}</ul><p><a class="btn" href="#/tabungan">Kelola tabungan &rarr;</a></p></section>
  </div>
  ${latestTransactions(state, month)}
  <script type="application/json" id="chart-data">${JSON.stringify({ slices, trend })}</script>`;
}

function transactionForm(state, editing) {
  const catOptions = CATEGORIES.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${escape(c.label)}</option>`).join('');
  const srcOptions = ['Gaji', 'Usaha Sampingan', 'Lainnya'].map((s) => `<option ${editing && editing.source === s ? 'selected' : ''}>${s}</option>`).join('');
  return `<form id="tx-form" class="form" data-editing="${editing ? editing.id : ''}">
    <h2>${editing ? 'Ubah Transaksi' : 'Tambah Transaksi'}</h2>
    <label>Tanggal <input type="date" name="date" required value="${editing ? editing.date : '2026-11-26'}"></label>
    <label>Jenis <select name="type" id="tx-type">
      <option value="expense" ${!editing || editing.type === 'expense' ? 'selected' : ''}>Pengeluaran</option>
      <option value="income" ${editing && editing.type === 'income' ? 'selected' : ''}>Pemasukan</option>
    </select></label>
    <label class="only-expense">Kategori <select name="category">${catOptions}</select></label>
    <label class="only-income" hidden>Sumber <select name="source">${srcOptions}</select></label>
    <label>Keterangan <input type="text" name="note" required maxlength="80" placeholder="cth. Belanja mingguan pasar" value="${editing ? escape(editing.note) : ''}"></label>
    <label>Jumlah (Rp) <input type="number" name="amount" required min="0" step="500" placeholder="150000" value="${editing ? editing.amount : ''}"></label>
    <div class="form-actions"><button class="btn primary" type="submit">${editing ? 'Simpan Perubahan' : 'Tambah'}</button>
    ${editing ? '<button class="btn" type="button" data-action="cancel-edit">Batal</button>' : ''}</div>
  </form>`;
}

export function transactionsView(state, month, filter) {
  let txs = transactionsInMonth(state, month);
  if (filter.category) txs = txs.filter((t) => t.category === filter.category || (filter.category === 'income' && t.type === 'income'));
  if (filter.type) txs = txs.filter((t) => t.type === filter.type);
  const totals = txs.reduce((acc, t) => {
    if (t.type === 'income') acc.income += t.amount;
    else acc.expense += t.amount;
    return acc;
  }, { income: 0, expense: 0 });
  const rows = txs.slice().reverse().map((t) => `<tr>
    <td>${formatDate(t.date)}</td><td>${escape(t.note)}</td>
    <td>${t.type === 'income' ? escape(t.source || 'Pemasukan') : escape(categoryById(t.category).label)}</td>
    <td class="${t.type}">${t.type === 'income' ? '+' : '−'} ${formatRp(t.amount)}</td>
    <td class="actions"><button class="btn small" data-action="edit-tx" data-id="${t.id}">Ubah</button>
    <button class="btn small danger" data-action="delete-tx" data-id="${t.id}">Hapus</button></td></tr>`).join('');
  const monthOptions = Object.keys(MONTH_LABELS).map((m) => `<option value="${m}" ${m === month ? 'selected' : ''}>${MONTH_LABELS[m]}</option>`).join('');
  const catOptions = `<option value="">Semua kategori</option><option value="income" ${filter.category === 'income' ? 'selected' : ''}>Pemasukan</option>` +
    CATEGORIES.map((c) => `<option value="${c.id}" ${filter.category === c.id ? 'selected' : ''}>${escape(c.label)}</option>`).join('');
  const editing = filter.editingId ? state.transactions.find((t) => t.id === filter.editingId) : null;
  return `
  <h1>Transaksi</h1>
  <p class="intro">Catat setiap pemasukan dan pengeluaran. Semua perubahan langsung mengubah total, grafik, dan anggaran di dasbor.</p>
  <form id="filter-form" class="filters">
    <label>Bulan <select name="month" id="filter-month">${monthOptions}</select></label>
    <label>Kategori <select name="category" id="filter-category">${catOptions}</select></label>
    <label>Jenis <select name="type" id="filter-type">
      <option value="">Semua</option>
      <option value="income" ${filter.type === 'income' ? 'selected' : ''}>Pemasukan</option>
      <option value="expense" ${filter.type === 'expense' ? 'selected' : ''}>Pengeluaran</option>
    </select></label>
  </form>
  <p class="totals-line">Menampilkan <strong>${txs.length}</strong> transaksi — pemasukan <strong class="income">${formatRp(totals.income)}</strong> · pengeluaran <strong class="expense">${formatRp(totals.expense)}</strong> · selisih <strong>${formatRp(totals.income - totals.expense)}</strong></p>
  ${transactionForm(state, editing)}
  <section class="panel"><table class="table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jumlah</th><th>Aksi</th></tr></thead>
  <tbody>${rows || '<tr><td colspan="5">Tidak ada transaksi untuk filter ini.</td></tr>'}</tbody></table></section>`;
}

export function budgetsView(state, month) {
  const spent = spentByCategory(state, month);
  const totalBudget = CATEGORIES.reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0);
  const totalSpent = Object.values(spent).reduce((s, v) => s + v, 0);
  const rows = CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] ?? c.budget;
    const used = spent[c.id];
    const pct = budget > 0 ? Math.round((used / budget) * 100) : 0;
    const left = budget - used;
    return `<li class="budget-card">
      <div class="budget-head"><span class="dot" style="background:${c.color}"></span><strong>${escape(c.label)}</strong></div>
      <p class="budget-numbers">${formatRp(used)} terpakai dari ${formatRp(budget)}</p>
      <div class="bar"><span style="width:${Math.min(pct, 100)}%;background:${left < 0 ? '#b34a6b' : c.color}"></span></div>
      <p class="budget-note ${left < 0 ? 'over' : ''}">${left < 0 ? `Melebihi ${formatRp(-left)}` : `Sisa ${formatRp(left)} · ${pct}% terpakai`}</p>
      <form class="budget-form" data-category="${c.id}"><label>Anggaran baru (Rp) <input type="number" name="budget" min="0" step="50000" value="${budget}" required></label><button class="btn small" type="submit">Simpan</button></form>
    </li>`;
  }).join('');
  return `
  <h1>Anggaran per Kategori</h1>
  <p class="intro">Tentukan batas belanja tiap kategori untuk ${MONTH_LABELS[month]}. Total anggaran <strong>${formatRp(totalBudget)}</strong>, sudah terpakai <strong>${formatRp(totalSpent)}</strong>, sisa <strong>${formatRp(totalBudget - totalSpent)}</strong>.</p>
  <ul class="budget-grid">${rows}</ul>
  <section class="panel"><h2>Cara memakai anggaran</h2>
  <p>Anggaran yang sudah terpakai lebih dari 100% ditandai merah. Ubah angka anggaran kapan saja — perubahan langsung terlihat di dasbor. Anggaran yang realistis adalah yang mengikuti pengeluaran nyata tiga bulan terakhir, bukan angka yang terlalu ketat.</p></section>`;
}

export function savingsView(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const left = g.target - g.saved;
    return `<li class="goal-card">
      <h3>${escape(g.name)}</h3>
      <p class="goal-numbers">${formatRp(g.saved)} dari ${formatRp(g.target)}</p>
      <div class="bar big"><span style="width:${Math.min(pct, 100)}%;background:#2e7d5b"></span></div>
      <p class="budget-note">${pct}% tercapai · ${left > 0 ? `kurang ${formatRp(left)}` : 'target tercapai!'}</p>
      ${g.note ? `<p class="sub">${escape(g.note)}</p>` : ''}
      <form class="goal-form" data-goal="${g.id}"><label>Tambah dana (Rp) <input type="number" name="amount" min="1000" step="1000" placeholder="100000" required></label><button class="btn small primary" type="submit">Tambah</button></form>
    </li>`;
  }).join('');
  return `
  <h1>Target Tabungan</h1>
  <p class="intro">Total terkumpul <strong>${formatRp(totalSaved)}</strong> dari target <strong>${formatRp(totalTarget)}</strong>. Target tabungan bulanan keluarga ini <strong>${formatRp(state.savingsTargetMonthly)}</strong> — sisa uang tiap bulan sebaiknya langsung dipindahkan ke salah satu target di bawah.</p>
  <ul class="goal-grid">${cards}</ul>
  <section class="panel"><h2>Buat Target Baru</h2>
  <form id="goal-form" class="form inline">
    <label>Nama target <input type="text" name="name" required maxlength="40" placeholder="cth. Dana Pendidikan"></label>
    <label>Target (Rp) <input type="number" name="target" required min="10000" step="10000" placeholder="5000000"></label>
    <button class="btn primary" type="submit">Buat Target</button>
  </form></section>`;
}

export function reportView(state, month) {
  const trend = trendMonths(state, month).map((m) => ({ ...m, label: MONTH_LABELS[m.month].slice(0, 3) }));
  const spent = spentByCategory(state, month);
  const totalExpense = Object.values(spent).reduce((s, v) => s + v, 0);
  const catRows = CATEGORIES.map((c) => {
    const v = spent[c.id];
    const pct = totalExpense > 0 ? Math.round((v / totalExpense) * 100) : 0;
    return `<tr><td><span class="dot" style="background:${c.color}"></span> ${escape(c.label)}</td><td>${formatRp(v)}</td><td>${pct}%</td><td>${formatRp(state.budgets[c.id] ?? c.budget)}</td><td class="${v > (state.budgets[c.id] ?? c.budget) ? 'expense' : ''}">${v > (state.budgets[c.id] ?? c.budget) ? 'Melebihi anggaran' : 'Aman'}</td></tr>`;
  }).join('');
  const top = transactionsInMonth(state, month).filter((t) => t.type === 'expense').sort((a, b) => b.amount - a.amount).slice(0, 5);
  const topRows = top.map((t, i) => `<tr><td>${i + 1}</td><td>${formatDate(t.date)}</td><td>${escape(t.note)}</td><td>${escape(categoryById(t.category).label)}</td><td>${formatRp(t.amount)}</td></tr>`).join('');
  const totals = monthTotals(state, month);
  const saveRate = totals.income > 0 ? Math.round((totals.balance / totals.income) * 100) : 0;
  return `
  <h1>Laporan ${MONTH_LABELS[month]}</h1>
  <p class="intro">Ringkasan lengkap bulan ini: pemasukan ${formatRp(totals.income)}, pengeluaran ${formatRp(totals.expense)}, sisa ${formatRp(totals.balance)} — tingkat tabungan ${saveRate}% dari pemasukan.</p>
  <section class="panel"><h2>Tren Pemasukan vs Pengeluaran</h2><canvas id="trend" width="640" height="260" aria-label="Grafik batang tren enam bulan"></canvas></section>
  <section class="panel"><h2>Pengeluaran per Kategori</h2>
  <table class="table"><thead><tr><th>Kategori</th><th>Terpakai</th><th>Porsi</th><th>Anggaran</th><th>Status</th></tr></thead><tbody>${catRows}</tbody></table></section>
  <section class="panel"><h2>5 Pengeluaran Terbesar</h2>
  <table class="table"><thead><tr><th>#</th><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jumlah</th></tr></thead><tbody>${topRows}</tbody></table></section>
  <section class="panel"><h2>Catatan untuk Keluarga</h2>
  <p>${saveRate >= 20 ? 'Tingkat tabungan di atas 20% — keuangan keluarga sehat. Pertahankan pola ini dan alihkan sisa ke dana darurat.' : saveRate >= 10 ? 'Tingkat tabungan 10–20% — cukup baik. Lihat kategori dengan porsi terbesar dan cari satu pengeluaran yang bisa dikurangi bulan depan.' : 'Tingkat tabungan di bawah 10% — periksa kategori yang melebihi anggaran dan tunda pengeluaran hiburan sampai anggaran kembali aman.'}</p>
  <p>Kategori terbesar bulan ini adalah ${escape(CATEGORIES.reduce((a, b) => (spent[a.id] >= spent[b.id] ? a : b)).label)} (${formatRp(Math.max(...Object.values(spent)))}). Bandingkan dengan bulan lalu di grafik tren di atas sebelum mengubah anggaran.</p></section>
  <script type="application/json" id="chart-data">${JSON.stringify({ slices: [], trend })}</script>`;
}
