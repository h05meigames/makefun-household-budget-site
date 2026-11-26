# DompetKeluarga — Situs Anggaran Rumah Tangga

[![Bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/h05meigames/makefun-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/h05meigames/makefun-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Entry untuk [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457) di make.fun.

## Apa ini

DompetKeluarga adalah situs anggaran rumah tangga yang berjalan penuh di browser
dari file statis — tanpa server, tanpa network request, tanpa akun. Buka
`app/index.html` lewat server statis apa pun (atau `node serve.ts`, lalu
http://localhost:8080) dan semua fitur langsung berfungsi. Data tersimpan hanya
di browser Anda (localStorage).

## Halaman dan tools

- **Dasbor** (`#/`) — ringkasan bulan ini (pemasukan, pengeluaran, sisa uang,
  masuk tabungan), grafik donat pengeluaran per kategori, grafik batang tren
  6 bulan, anggaran per kategori dengan sisa, target tabungan, dan 5 transaksi
  terakhir.
- **Transaksi** (`#/transaksi`) — tambah, ubah, dan hapus transaksi pemasukan
  maupun pengeluaran (tanggal, kategori, keterangan, jumlah), dengan filter
  bulan, kategori, dan jenis. Setiap perubahan langsung mengubah total, grafik,
  dan anggaran.
- **Anggaran** (`#/anggaran`) — batas belanja per kategori untuk bulan berjalan,
  lengkap dengan progress bar, sisa anggaran, dan peringatan bila melebihi
  anggaran. Anggaran bisa diubah langsung dari halaman ini.
- **Tabungan** (`#/tabungan`) — target tabungan (Dana Darurat, Liburan Keluarga,
  DP Motor Baru) dengan progress dan formulir tambah dana, plus buat target baru.
- **Laporan** (`#/laporan`) — tren pemasukan vs pengeluaran 6 bulan, tabel
  pengeluaran per kategori dengan status anggaran, 5 pengeluaran terbesar, dan
  catatan tingkat tabungan keluarga.

Data contoh yang dipakai adalah data realistis satu keluarga (Keluarga Wijaya,
November 2026: pemasukan Rp 11.475.000, pengeluaran Rp 5.561.500 dari 30
transaksi) dan diberi label jelas sebagai contoh — silakan ubah atau kembalikan
lewat tombol "Kembalikan data contoh" di footer.

## Cara menjalankan

```sh
node serve.ts          # lalu buka http://localhost:8080
```

## Referral

https://make.fun/r/0ene8b3q
