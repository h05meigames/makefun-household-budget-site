// DompetKeluarga — entry best-household-budget-site-20261126-1457 (Node 22, standard
// library saja). Situsnya adalah folder app/ di samping file ini: file statis yang
// dibuka browser di app/index.html (ES module, CSS, tanpa build step), isinya dari
// file-nya sendiri, tanpa network request. Program ini menyerahkan situs itu: menyalin
// app/ dan screenshots/ dari samping file ini ke /output dan menulis
// /output/dossier.json, ringkasan yang dibaca juri (screenshot, file dan byte first
// load, dan source), dengan library make.fun yang di-vendor. Biarkan
// vendor/makefun-frontend.ts apa adanya: scorer mengharuskan dossier.json byte per
// byte sama dengan yang ditulis salinan library-nya sendiri.
//
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Gagal cepat bila situsnya tidak lengkap, daripada menyerahkan /output kosong.
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('app/index.html tidak ditemukan di samping main.ts');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  // Salin screenshot dalam urutan nama yang tetap, supaya dua run grader
  // menghasilkan /output yang byte per byte sama.
  for (const name of readdirSync(join(here, 'screenshots')).sort()) {
    const src = join(here, 'screenshots', name);
    if (statSync(src).isFile()) cpSync(src, join(out, 'screenshots', name));
  }
}

// Batas scorer (reference/gate.json): hanya text_max_bytes yang membentuk byte;
// yang lain menolak entry yang scorer akan tolak (lebih dari 4 screenshot atau satu
// di atas 256 KiB; lebih dari 993 file dan direktori di app/ atau 16 MiB file app/:
// app/ dihitung di samping batas 1000 entry /output sendiri, bersama screenshots/
// dan dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
