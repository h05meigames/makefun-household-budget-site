// Grafik canvas tanpa library eksternal: donat pembagian pengeluaran per kategori
// dan batang tren pemasukan vs pengeluaran per bulan. Semua digambar dari angka
// nyata yang dihitung store.js; tidak ada gambar atau data dari luar.
import { formatRp } from './store.js';

function setupCanvas(canvas, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  canvas.style.height = `${cssHeight}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width };
}

export function drawDonut(canvas, slices) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const { ctx, width } = setupCanvas(canvas, 260);
  const cx = 130;
  const cy = 130;
  const rOuter = 105;
  const rInner = 62;
  ctx.clearRect(0, 0, width, 260);
  if (total <= 0) {
    ctx.fillStyle = '#6b7280';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada pengeluaran', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    if (s.value <= 0) continue;
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rOuter, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Total', cx, cy - 4);
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(formatRp(total), cx, cy + 18);
  // Legenda di kanan donat
  let y = 28;
  ctx.textAlign = 'left';
  ctx.font = '13px system-ui, sans-serif';
  for (const s of slices) {
    if (s.value <= 0) continue;
    ctx.fillStyle = s.color;
    ctx.fillRect(268, y - 10, 12, 12);
    ctx.fillStyle = '#374151';
    const pct = Math.round((s.value / total) * 100);
    ctx.fillText(`${s.label} — ${pct}%`, 286, y + 1);
    y += 26;
  }
}

export function drawTrendBars(canvas, months) {
  const { ctx, width } = setupCanvas(canvas, 260);
  ctx.clearRect(0, 0, width, 260);
  const maxVal = Math.max(...months.flatMap((m) => [m.income, m.expense]), 1);
  const padLeft = 74;
  const padBottom = 30;
  const padTop = 14;
  const plotW = width - padLeft - 16;
  const plotH = 260 - padTop - padBottom;
  const n = months.length;
  const groupW = plotW / n;
  const barW = Math.min(26, (groupW - 18) / 2);
  // Garis grid + label sumbu
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#6b7280';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 4; g++) {
    const v = (maxVal / 4) * g;
    const y = padTop + plotH - (v / maxVal) * plotH;
    ctx.strokeStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 16, y);
    ctx.stroke();
    ctx.fillText(`${Math.round(v / 1000000)} jt`, padLeft - 6, y + 4);
  }
  months.forEach((m, i) => {
    const x0 = padLeft + i * groupW + (groupW - barW * 2 - 6) / 2;
    const hIn = (m.income / maxVal) * plotH;
    const hEx = (m.expense / maxVal) * plotH;
    ctx.fillStyle = '#2e7d5b';
    ctx.fillRect(x0, padTop + plotH - hIn, barW, hIn);
    ctx.fillStyle = '#b34a6b';
    ctx.fillRect(x0 + barW + 6, padTop + plotH - hEx, barW, hEx);
    ctx.fillStyle = '#374151';
    ctx.textAlign = 'center';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(m.label, padLeft + i * groupW + groupW / 2, 260 - 10);
  });
  // Legenda
  ctx.textAlign = 'left';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#2e7d5b';
  ctx.fillRect(padLeft, 2, 12, 12);
  ctx.fillStyle = '#374151';
  ctx.fillText('Pemasukan', padLeft + 16, 12);
  ctx.fillStyle = '#b34a6b';
  ctx.fillRect(padLeft + 110, 2, 12, 12);
  ctx.fillStyle = '#374151';
  ctx.fillText('Pengeluaran', padLeft + 126, 12);
}
