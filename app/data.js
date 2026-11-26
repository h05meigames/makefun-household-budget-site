// Data contoh realistis untuk satu rumah tangga: Keluarga Wijaya, November 2026.
// Semua angka dalam rupiah. Data ini hanya contoh awal; pengguna bisa menambah,
// mengubah, dan menghapusnya lewat situs, dan perubahannya tersimpan di localStorage.

export const HOUSEHOLD = {
  name: 'Keluarga Wijaya',
  members: 'Ayah, Ibu, dan dua anak',
  month: '2026-11',
  note: 'Data contoh — silakan ubah sesuai kondisi rumah tangga Anda.',
};

export const CATEGORIES = [
  { id: 'belanja', label: 'Belanja Harian', color: '#2e7d5b', budget: 2800000 },
  { id: 'makan', label: 'Makan & Jajan', color: '#c98a2b', budget: 1200000 },
  { id: 'transport', label: 'Transportasi', color: '#3b6ea5', budget: 1100000 },
  { id: 'tagihan', label: 'Tagihan & Utilitas', color: '#7a5aa6', budget: 1650000 },
  { id: 'pendidikan', label: 'Pendidikan Anak', color: '#b34a6b', budget: 1500000 },
  { id: 'kesehatan', label: 'Kesehatan', color: '#4a9a8f', budget: 600000 },
  { id: 'hiburan', label: 'Hiburan & Rekreasi', color: '#8a6d3b', budget: 500000 },
  { id: 'lainnya', label: 'Lainnya', color: '#6b7280', budget: 400000 },
];

export const INCOME_SOURCES = ['Gaji', 'Usaha Sampingan', 'Lainnya'];

// Transaksi contoh November 2026 (tanggal, jenis, kategori, deskripsi, jumlah).
export const SAMPLE_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', type: 'income', category: '', source: 'Gaji', note: 'Gaji bulanan Ayah', amount: 9500000 },
  { id: 't02', date: '2026-11-01', type: 'expense', category: 'belanja', source: '', note: 'Belanja mingguan pasar', amount: 385000 },
  { id: 't03', date: '2026-11-02', type: 'expense', category: 'transport', source: '', note: 'Bensin motor', amount: 120000 },
  { id: 't04', date: '2026-11-02', type: 'expense', category: 'tagihan', source: '', note: 'Token listrik', amount: 320000 },
  { id: 't05', date: '2026-11-03', type: 'expense', category: 'makan', source: '', note: 'Makan siang keluarga', amount: 145000 },
  { id: 't06', date: '2026-11-04', type: 'expense', category: 'pendidikan', source: '', note: 'SPP anak pertama', amount: 750000 },
  { id: 't07', date: '2026-11-05', type: 'expense', category: 'belanja', source: '', note: 'Beras 10 kg + minyak', amount: 212000 },
  { id: 't08', date: '2026-11-06', type: 'expense', category: 'kesehatan', source: '', note: 'Vitamin & obat flu', amount: 98500 },
  { id: 't09', date: '2026-11-07', type: 'income', category: '', source: 'Usaha Sampingan', note: 'Pesanan kue tetangga', amount: 640000 },
  { id: 't10', date: '2026-11-08', type: 'expense', category: 'hiburan', source: '', note: 'Bioskop akhir pekan', amount: 180000 },
  { id: 't11', date: '2026-11-09', type: 'expense', category: 'transport', source: '', note: 'Ongkos ojek online', amount: 86000 },
  { id: 't12', date: '2026-11-10', type: 'expense', category: 'tagihan', source: '', note: 'Tagihan air PDAM', amount: 145000 },
  { id: 't13', date: '2026-11-11', type: 'expense', category: 'belanja', source: '', note: 'Belanja mingguan pasar', amount: 402000 },
  { id: 't14', date: '2026-11-12', type: 'expense', category: 'makan', source: '', note: 'Jajan sekolah anak', amount: 75000 },
  { id: 't15', date: '2026-11-13', type: 'expense', category: 'pendidikan', source: '', note: 'Buku & alat tulis', amount: 168000 },
  { id: 't16', date: '2026-11-14', type: 'income', category: '', source: 'Usaha Sampingan', note: 'Jualan online', amount: 825000 },
  { id: 't17', date: '2026-11-15', type: 'expense', category: 'tagihan', source: '', note: 'Internet rumah', amount: 299000 },
  { id: 't18', date: '2026-11-16', type: 'expense', category: 'belanja', source: '', note: 'Sayur & lauk harian', amount: 156000 },
  { id: 't19', date: '2026-11-17', type: 'expense', category: 'transport', source: '', note: 'Servis motor ringan', amount: 210000 },
  { id: 't20', date: '2026-11-18', type: 'expense', category: 'makan', source: '', note: 'Makan malam di luar', amount: 198000 },
  { id: 't21', date: '2026-11-19', type: 'expense', category: 'lainnya', source: '', note: 'Hadiah ulang tahun', amount: 150000 },
  { id: 't22', date: '2026-11-20', type: 'expense', category: 'belanja', source: '', note: 'Belanja bulanan supermarket', amount: 486000 },
  { id: 't23', date: '2026-11-21', type: 'income', category: '', source: 'Usaha Sampingan', note: 'Pesanan kue akhir pekan', amount: 510000 },
  { id: 't24', date: '2026-11-22', type: 'expense', category: 'hiburan', source: '', note: 'Langganan streaming', amount: 54000 },
  { id: 't25', date: '2026-11-23', type: 'expense', category: 'tagihan', source: '', note: 'Iuran keamanan & kebersihan', amount: 85000 },
  { id: 't26', date: '2026-11-24', type: 'expense', category: 'kesehatan', source: '', note: 'Periksa gigi anak', amount: 175000 },
  { id: 't27', date: '2026-11-25', type: 'expense', category: 'transport', source: '', note: 'Bensin motor', amount: 110000 },
  { id: 't28', date: '2026-11-26', type: 'expense', category: 'belanja', source: '', note: 'Buah & susu', amount: 132000 },
  { id: 't29', date: '2026-11-03', type: 'expense', category: 'pendidikan', source: '', note: 'Les renang anak', amount: 300000 },
  { id: 't30', date: '2026-11-10', type: 'expense', category: 'tagihan', source: '', note: 'Pulsa & paket data', amount: 120000 },
];

// Ringkasan bulan-bulan sebelumnya (untuk grafik tren). Dihitung dari catatan keluarga.
export const MONTHLY_HISTORY = [
  { month: '2026-06', income: 11850000, expense: 9120000 },
  { month: '2026-07', income: 12100000, expense: 9840000 },
  { month: '2026-08', income: 11975000, expense: 9380000 },
  { month: '2026-09', income: 12250000, expense: 10210000 },
  { month: '2026-10', income: 12000000, expense: 9675000 },
  { month: '2026-11', income: 11475000, expense: 0 }, // November dihitung dari transaksi
];

export const SAVINGS_TARGET_MONTHLY = 2500000;

export const SAMPLE_GOALS = [
  { id: 'g1', name: 'Dana Darurat', target: 15000000, saved: 9250000, note: 'Target 6x pengeluaran pokok' },
  { id: 'g2', name: 'Liburan Keluarga', target: 6000000, saved: 2400000, note: 'Liburan akhir tahun ke pantai' },
  { id: 'g3', name: 'DP Motor Baru', target: 8000000, saved: 3750000, note: 'Ganti motor lama tahun depan' },
];
