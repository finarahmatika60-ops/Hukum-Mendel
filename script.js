/* ============================================================
   MENDEL CROSSING LAB — Core Logic
   ============================================================ */

// State global (tersimpan selama sesi)
const state = {
  identity: { name:'', class:'', absen:'', school:'' },
  mono: { checked:false, score:0, correct:0, wrong:0, answers:{} },
  di:   { checked:false, score:0, correct:0, wrong:0, answers:{} },
  startDate: null
};

// ================= NAVIGASI =================
function goTo(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(pageId).classList.add('active');
  window.scrollTo(0,0);
  if (pageId === 'page-mono') buildF1Punnett();
  if (pageId === 'page-mono') buildF2Punnett();
  if (pageId === 'page-di')   buildDiPunnett();
  if (pageId === 'page-result') renderReport();
}

// ================= IDENTITAS =================
function saveIdentity(e) {
  e.preventDefault();
  state.identity = {
    name:   document.getElementById('inp-name').value.trim(),
    class:  document.getElementById('inp-class').value.trim(),
    absen:  document.getElementById('inp-absen').value.trim(),
    school: document.getElementById('inp-school').value.trim()
  };
  state.startDate = new Date();
  document.getElementById('student-greeting').textContent =
    `Halo, ${state.identity.name} (${state.identity.class})! 👋`;
  goTo('page-menu');
}

// ================= BUILD PUNNETT TABLES =================
function buildF1Punnett() {
  const t = document.getElementById('punnett-f1');
  t.innerHTML = `
    <tr><th>×</th><th>B</th><th>b</th></tr>
    <tr><th>B</th>
      <td><input id="f1-1" class="punnett-input"></td>
      <td><input id="f1-2" class="punnett-input"></td></tr>
    <tr><th>b</th>
      <td><input id="f1-3" class="punnett-input"></td>
      <td><input id="f1-4" class="punnett-input"></td></tr>`;
}

function buildF2Punnett() {
  const t = document.getElementById('punnett-f2');
  t.innerHTML = `
    <tr><th>×</th><th>B</th><th>b</th></tr>
    <tr><th>B</th>
      <td><input id="f2-1" class="punnett-input"></td>
      <td><input id="f2-2" class="punnett-input"></td></tr>
    <tr><th>b</th>
      <td><input id="f2-3" class="punnett-input"></td>
      <td><input id="f2-4" class="punnett-input"></td></tr>`;
}

// Dihibrid: tabel 4x4 dengan header input gamet
function buildDiPunnett() {
  const t = document.getElementById('punnett-di');
  let html = '<tr><th>×</th>';
  for (let c = 0; c < 4; c++) html += `<th><input id="di-h${c}" class="punnett-input"></th>`;
  html += '</tr>';
  for (let r = 0; r < 4; r++) {
    html += `<tr><th><input id="di-s${r}" class="punnett-input"></th>`;
    for (let c = 0; c < 4; c++) html += `<td><input id="di-c${r}-${c}" class="punnett-input"></td>`;
    html += '</tr>';
  }
  t.innerHTML = html;
}

// ================= NORMALISASI GENOTIPE =================
// Menormalkan genotipe: dominant uppercase dulu, urut alfabet per alel.
// Contoh: "bB" -> "Bb"; "SsYy" -> "YySs"; "yYss" -> "Yyss"
function normalizeGeno(str) {
  if (!str) return '';
  str = str.replace(/\s+/g, '');
  // Pisahkan per pasangan huruf (2 huruf per gen)
  // Asumsi gen tunggal 2 huruf untuk monohibrid, 4 huruf untuk dihibrid
  const letters = str.split('');
  // Kelompokkan per gen berdasarkan huruf (case-insensitive)
  const groups = {};
  letters.forEach(ch => {
    const key = ch.toUpperCase();
    if (!groups[key]) groups[key] = [];
    groups[key].push(ch);
  });
  // Sort tiap grup: uppercase dulu
  let result = '';
  const sortedKeys = Object.keys(groups).sort();
  sortedKeys.forEach(k => {
    const arr = groups[k];
    // uppercase dulu, baru lowercase
    arr.sort((a,b) => (a === k ? -1 : 1));
    result += arr.join('');
  });
  // Untuk monohibrid, pastikan hanya 2 alel (ambil grup yang ada)
  return result;
}

function eqGeno(a, b) {
  return normalizeGeno(a) === normalizeGeno(b);
}

// ================= CHECK MONOHIBRID =================
function checkMono() {
  const answers = {
    g1: document.getElementById('m-g1').value.trim(),
    g2: document.getElementById('m-g2').value.trim(),
    f1_geno: document.getElementById('m-f1-geno').value.trim(),
    f1_feno: document.getElementById('m-f1-feno').value.trim(),
    g3: document.getElementById('m-g3').value.trim(),
    g4: document.getElementById('m-g4').value.trim(),
    ratio_geno: document.getElementById('m-ratio-geno').value.trim(),
    ratio_feno: document.getElementById('m-ratio-feno').value.trim(),
    conclusion: document.getElementById('m-conclusion').value.trim(),
    punnettF1: [
      document.getElementById('f1-1').value,
      document.getElementById('f1-2').value,
      document.getElementById('f1-3').value,
      document.getElementById('f1-4').value
    ],
    punnettF2: [
      document.getElementById('f2-1').value,
      document.getElementById('f2-2').value,
      document.getElementById('f2-3').value,
      document.getElementById('f2-4').value
    ]
  };
  state.mono.answers = answers;

  const fb = document.getElementById('feedback-mono');
  fb.innerHTML = '';
  let correct = 0, wrong = 0;
  const add = (ok, msg, hint='') => {
    const div = document.createElement('div');
    div.className = 'feedback-item ' + (ok ? 'correct' : 'wrong');
    div.innerHTML = (ok ? '✅ ' : '❌ ') + msg + (!ok && hint ? `<br><small>💡 ${hint}</small>` : '');
    fb.appendChild(div);
    ok ? correct++ : wrong++;
  };

  // Validasi gamet
  if (/^B$/i.test(answers.g1) || /^b$/i.test(answers.g1)) {
    // dua-duanya boleh, BB menghasilkan B
    add(eqGeno(answers.g1,'B') || eqGeno(answers.g1,'b'), 'Gamet Induk 1 (BB)', 'Gamet dari induk homozigot BB adalah B.');
  } else add(false,'Gamet Induk 1 (BB)','Gamet dari induk homozigot BB adalah B.');

  add(eqGeno(answers.g2,'b'), 'Gamet Induk 2 (bb)', 'Gamet dari induk homozigot bb adalah b.');

  // Punnett F1 semua Bb
  answers.punnettF1.forEach((v,i) => {
    add(eqGeno(v,'Bb'), `Kotak F1 #${i+1}`, 'Setiap kotak berisi Bb (B dari induk 1, b dari induk 2).');
  });

  add(eqGeno(answers.f1_geno,'Bb'), 'Genotipe F1', 'Semua F1 bergenotipe Bb.');
  add(/hitam/i.test(answers.f1_feno), 'Fenotipe F1', 'Bb = bulu hitam (B dominan).');

  add(eqGeno(answers.g3,'B') || eqGeno(answers.g3,'b'), 'Gamet Induk 1 (Bb)', 'Induk Bb menghasilkan gamet B dan b.');
  add(eqGeno(answers.g4,'B') || eqGeno(answers.g4,'b'), 'Gamet Induk 2 (Bb)', 'Induk Bb menghasilkan gamet B dan b.');

  // Punnett F2: 4 kotak {BB, Bb, Bb, bb}
  const expectedF2 = ['BB','Bb','Bb','bb'];
  answers.punnettF2.forEach((v,i) => {
    add(eqGeno(v, expectedF2[i]), `Kotak F2 #${i+1}`, `Kotak #${i+1} seharusnya ${expectedF2[i]}.`);
  });

  add(/^1\s*:\s*2\s*:\s*1$/i.test(answers.ratio_geno.replace(/\s/g,'')), 'Perbandingan Genotipe', 'Perbandingan genotipe F2 = 1 BB : 2 Bb : 1 bb.');
  add(/^3\s*:\s*1$/i.test(answers.ratio_feno.replace(/\s/g,'')), 'Perbandingan Fenotipe', 'Perbandingan fenotipe F2 = 3 hitam : 1 putih.');
  add(answers.conclusion.length > 10, 'Kesimpulan', 'Tuliskan kesimpulanmu tentang hasil persilangan.');

  const total = correct + wrong;
  state.mono.score = Math.round((correct/total)*100);
  state.mono.correct = correct;
  state.mono.wrong = wrong;
  state.mono.checked = true;

  fb.insertAdjacentHTML('afterbegin',
    `<div class="feedback-item correct"><b>Skor Monohibrid: ${state.mono.score}</b> (Benar: ${correct}, Salah: ${wrong})</div>`);

  updateBadges();
}

// ================= CHECK DIHIBRID =================
function checkDi() {
  const answers = {
    g1: document.getElementById('d-g1').value.trim(),
    g2: document.getElementById('d-g2').value.trim(),
    f1_geno: document.getElementById('d-f1-geno').value.trim(),
    f1_feno: document.getElementById('d-f1-feno').value.trim(),
    gamets: [
      document.getElementById('d-g3a').value,
      document.getElementById('d-g3b').value,
      document.getElementById('d-g3c').value,
      document.getElementById('d-g3d').value
    ],
    punnett: [],
    fen: {
      kh: +document.getElementById('d-fen-kh').value || 0,
      kk: +document.getElementById('d-fen-kk').value || 0,
      ph: +document.getElementById('d-fen-ph').value || 0,
      pk: +document.getElementById('d-fen-pk').value || 0
    },
    ratio: document.getElementById('d-ratio').value.trim()
  };
  // Baca Punnett 4x4
  for (let r=0; r<4; r++) {
    answers.punnett[r] = [];
    for (let c=0; c<4; c++) {
      answers.punnett[r][c] = document.getElementById('di-c'+r+'-'+c).value;
    }
  }
  state.di.answers = answers;

  const fb = document.getElementById('feedback-di');
  fb.innerHTML = '';
  let correct = 0, wrong = 0;
  const add = (ok, msg, hint='') => {
    const div = document.createElement('div');
    div.className = 'feedback-item ' + (ok ? 'correct' : 'wrong');
    div.innerHTML = (ok ? '✅ ' : '❌ ') + msg + (!ok && hint ? `<br><small>💡 ${hint}</small>` : '');
    fb.appendChild(div);
    ok ? correct++ : wrong++;
  };

  add(eqGeno(answers.g1,'YS'), 'Gamet Induk 1 (YYSS)', 'Induk YYSS hanya menghasilkan gamet YS.');
  add(eqGeno(answers.g2,'ys'), 'Gamet Induk 2 (yyss)', 'Induk yyss hanya menghasilkan gamet ys.');
  add(eqGeno(answers.f1_geno,'YySs'), 'Genotipe F1', 'F1 = YySs (Y dari induk 1, y dari induk 2, S dari induk 1, s dari induk 2).');
  add(/kuning.*halus/i.test(answers.f1_feno), 'Fenotipe F1', 'Y dominan (kuning) dan S dominan (halus).');

  // Validasi 4 gamet (harus berisi YS, Ys, yS, ys — urutan bebas, dianggap benar semua)
  const expectedGamets = ['YS','Ys','yS','ys'];
  const givenGamets = answers.gamets.map(g => normalizeGeno(g));
  const matched = expectedGamets.every(eg => givenGamets.includes(eg));
  add(matched, '4 Gamet F1', 'Gamet yang benar: YS, Ys, yS, ys (urutan bebas).');

  // Validasi isi Punnett 4x4
  // Bangun grid referensi: baris dari gamet induk 1, kolom dari gamet induk 2
  // Ambil gamet siswa? Tidak—gunakan referensi benar untuk validasi isi.
  const refRow = ['YS','Ys','yS','ys'];
  const refCol = ['YS','Ys','yS','ys'];
  let cellOK = 0, cellTotal = 16;
  for (let r=0; r<4; r++) {
    for (let c=0; c<4; c++) {
      const expected = normalizeGeno(refRow[r] + refCol[c]);
      const got = normalizeGeno(answers.punnett[r][c]);
      if (got === expected) cellOK++;
    }
  }
  const cellScore = cellOK === cellTotal;
  add(cellScore, `Isi Kotak Punnett 4×4 (${cellOK}/${cellTotal} benar)`,
       'Setiap kotak = kombinasi alel dari gamet baris dan kolom. Contoh: YS + ys = YySs.');

  // Fenotipe
  add(answers.fen.kh === 9, 'Jumlah Kuning-Halus', 'Seharusnya 9 dari 16.');
  add(answers.fen.kk === 3, 'Jumlah Kuning-Keriput', 'Seharusnya 3 dari 16.');
  add(answers.fen.ph === 3, 'Jumlah Putih-Halus', 'Seharusnya 3 dari 16.');
  add(answers.fen.pk === 1, 'Jumlah Putih-Keriput', 'Seharusnya 1 dari 16.');
  add(/^9\s*:\s*3\s*:\s*3\s*:\s*1$/i.test(answers.ratio.replace(/\s/g,'')), 'Rasio Fenotipe', 'Rasio fenotipe dihibrid = 9:3:3:1.');

  const total = correct + wrong;
  state.di.score = Math.round((correct/total)*100);
  state.di.correct = correct;
  state.di.wrong = wrong;
  state.di.checked = true;

  fb.insertAdjacentHTML('afterbegin',
    `<div class="feedback-item correct"><b>Skor Dihibrid: ${state.di.score}</b> (Benar: ${correct}, Salah: ${wrong})</div>`);

  updateBadges();
}

// ================= RESET =================
function resetMono() {
  ['m-g1','m-g2','m-f1-geno','m-f1-feno','m-g3','m-g4','m-ratio-geno','m-ratio-feno','m-conclusion',
   'f1-1','f1-2','f1-3','f1-4','f2-1','f2-2','f2-3','f2-4']
   .forEach(id => { const el = document.getElementById(id); if (el) el.value=''; });
  document.getElementById('feedback-mono').innerHTML = '';
  state.mono = { checked:false, score:0, correct:0, wrong:0, answers:{} };
  updateBadges();
}
function resetDi() {
  ['d-g1','d-g2','d-f1-geno','d-f1-feno','d-g3a','d-g3b','d-g3c','d-g3d',
   'd-fen-kh','d-fen-kk','d-fen-ph','d-fen-pk','d-ratio']
   .forEach(id => { const el = document.getElementById(id); if (el) el.value=''; });
  for (let r=0;r<4;r++) for (let c=0;c<4;c++)
    { const el = document.getElementById('di-c'+r+'-'+c); if (el) el.value=''; }
  document.getElementById('feedback-di').innerHTML = '';
  state.di = { checked:false, score:0, correct:0, wrong:0, answers:{} };
  updateBadges();
}

// ================= BADGES =================
function updateBadges() {
  const bm = document.getElementById('badge-mono');
  const bd = document.getElementById('badge-di');
  if (state.mono.checked) { bm.textContent = `Selesai · Skor ${state.mono.score}`; bm.classList.add('done'); }
  if (state.di.checked)   { bd.textContent = `Selesai · Skor ${state.di.score}`; bd.classList.add('done'); }
}

// ================= REPORT =================
function genSubmissionCode() {
  const n = state.identity.name.replace(/\s/g,'').slice(0,3).toUpperCase();
  const d = new Date();
  const stamp = d.getFullYear().toString().slice(2)
    + String(d.getMonth()+1).padStart(2,'0')
    + String(d.getDate()).padStart(2,'0');
  return `MCL-${n}-${stamp}`;
}

function renderReport() {
  const id = state.identity;
  document.getElementById('report-identity').innerHTML = `
    <p><b>Nama:</b> ${id.name || '-'}</p>
    <p><b>Kelas:</b> ${id.class || '-'}</p>
    <p><b>Nomor Absen:</b> ${id.absen || '-'}</p>
    <p><b>Sekolah:</b> ${id.school || '-'}</p>
    <p><b>Tanggal:</b> ${state.startDate ? state.startDate.toLocaleDateString('id-ID') : '-'}</p>`;

  document.getElementById('report-mono-score').textContent = state.mono.checked ? state.mono.score : 'Belum dikerjakan';
  document.getElementById('report-di-score').textContent = state.di.checked ? state.di.score : 'Belum dikerjakan';

  const correct = (state.mono.correct||0) + (state.di.correct||0);
  const wrong   = (state.mono.wrong||0) + (state.di.wrong||0);
  document.getElementById('report-correct').textContent = correct;
  document.getElementById('report-wrong').textContent = wrong;

  const final = (state.mono.checked && state.di.checked)
    ? Math.round((state.mono.score + state.di.score)/2) : '-';
  document.getElementById('report-final').textContent = final;

  const status = (state.mono.checked && state.di.checked)
    ? (final >= 75 ? 'SELESAI · TUNTAS' : 'SELESAI · PERLU PERBAIKAN')
    : 'BELUM SELESAI';
  document.getElementById('report-status').textContent = status;

  document.getElementById('report-code').textContent = genSubmissionCode();
}

// ================= DOWNLOAD PDF =================
function downloadPDF() {
  if (!state.mono.checked || !state.di.checked) {
    alert('Selesaikan kedua laboratorium (monohibrid & dihibrid) dan periksa jawaban terlebih dahulu!');
    return;
  }
  // Bangun HTML report lengkap
  const id = state.identity;
  const m = state.mono.answers, d = state.di.answers;

  const punnettTable = (grid, headers) => {
    // grid: array of rows (array of strings), headers: array of 4 headers
    let html = '<table style="border-collapse:collapse; width:100%; margin:10px 0;">';
    html += '<tr><th style="border:1px solid #999; padding:6px; background:#eee;">×</th>';
    headers.forEach(h => html += `<th style="border:1px solid #999; padding:6px; background:#eee;">${h||''}</th>`);
    html += '</tr>';
    grid.forEach((row, i) => {
      html += `<tr><th style="border:1px solid #999; padding:6px; background:#eee;">${headers[i]||''}</th>`;
      row.forEach(cell => html += `<td style="border:1px solid #999; padding:6px; text-align:center;">${cell||''}</td>`);
      html += '</tr>';
    });
    return html + '</table>';
  };

  const monoF1Grid = [[m.punnettF1[0], m.punnettF1[1]],[m.punnettF1[2], m.punnettF1[3]]];
  const monoF2Grid = [[m.punnettF2[0], m.punnettF2[1]],[m.punnettF2[2], m.punnettF2[3]]];
  const diGrid = d.punnett;

  const html = `
  <div style="font-family:Arial,sans-serif; color:#222; padding:20px; font-size:12px;">
    <h2 style="text-align:center; color:#5b4bcf;">MENDEL CROSSING LAB</h2>
    <h3 style="text-align:center;">LAPORAN PRAKTIKUM PEWARISAN SIFAT</h3>
    <hr>
    <p><b>Nama:</b> ${id.name}</p>
    <p><b>Kelas:</b> ${id.class}</p>
    <p><b>Nomor Absen:</b> ${id.absen}</p>
    <p><b>Sekolah:</b> ${id.school}</p>
    <p><b>Tanggal Pengerjaan:</b> ${state.startDate ? state.startDate.toLocaleDateString('id-ID') : '-'}</p>
    <p><b>Kode Pengumpulan:</b> ${genSubmissionCode()}</p>
    <hr>
    <h3>BAGIAN 1: PERSILANGAN MONOHIBRID</h3>
    <p><b>Kasus:</b> Kelinci hitam BB × Kelinci putih bb (B = hitam dominan, b = putih resesif)</p>
    <p><b>Gamet Parental:</b> Induk 1 = ${m.g1}, Induk 2 = ${m.g2}</p>
    <p><b>Genotipe F1:</b> ${m.f1_geno} &nbsp; | &nbsp; <b>Fenotipe F1:</b> ${m.f1_feno}</p>
    <p><b>Kotak Punnett F1:</b></p>
    ${punnettTable(monoF1Grid, ['B','b'])}
    <p><b>Gamet F1 (Bb × Bb):</b> ${m.g3} dan ${m.g4}</p>
    <p><b>Kotak Punnett F2:</b></p>
    ${punnettTable(monoF2Grid, ['B','b'])}
    <p><b>Perbandingan Genotipe:</b> ${m.ratio_geno}</p>
    <p><b>Perbandingan Fenotipe:</b> ${m.ratio_feno}</p>
    <p><b>Kesimpulan:</b> ${m.conclusion}</p>
    <p><b>Nilai Monohibrid:</b> ${state.mono.score} (Benar: ${state.mono.correct}, Salah: ${state.mono.wrong})</p>
    <hr>
    <h3>BAGIAN 2: PERSILANGAN DIHIBRID</h3>
    <p><b>Kasus:</b> Biji jagung YYSS × yyss (Y = kuning dominan, y = putih, S = halus dominan, s = keriput)</p>
    <p><b>Gamet Parental:</b> Induk 1 = ${d.g1}, Induk 2 = ${d.g2}</p>
    <p><b>Genotipe F1:</b> ${d.f1_geno} &nbsp; | &nbsp; <b>Fenotipe F1:</b> ${d.f1_feno}</p>
    <p><b>Gamet F1 (YySs × YySs):</b> ${d.gamets.join(', ')}</p>
    <p><b>Tabel Punnett 4×4:</b></p>
    ${punnettTable(diGrid, ['YS','Ys','yS','ys'])}
    <p><b>Pengelompokan Fenotipe:</b></p>
    <ul>
      <li>Kuning Halus: ${d.fen.kh}</li>
      <li>Kuning Keriput: ${d.fen.kk}</li>
      <li>Putih Halus: ${d.fen.ph}</li>
      <li>Putih Keriput: ${d.fen.pk}</li>
    </ul>
    <p><b>Rasio Fenotipe:</b> ${d.ratio}</p>
    <p><b>Nilai Dihibrid:</b> ${state.di.score} (Benar: ${state.di.correct}, Salah: ${state.di.wrong})</p>
    <hr>
    <h3>BAGIAN 3: REKAPITULASI</h3>
    <p><b>Nilai Monohibrid:</b> ${state.mono.score}</p>
    <p><b>Nilai Dihibrid:</b> ${state.di.score}</p>
    <p><b>Nilai Akhir:</b> ${Math.round((state.mono.score + state.di.score)/2)}</p>
    <p><b>Jumlah Benar:</b> ${state.mono.correct + state.di.correct}</p>
    <p><b>Jumlah Salah:</b> ${state.mono.wrong + state.di.wrong}</p>
    <p><b>Status:</b> ${(state.mono.score + state.di.score)/2 >= 75 ? 'TUNTAS' : 'PERLU PERBAIKAN'}</p>
  </div>`;

  const filename = `MENDEL_CROSSING_LAB_${id.name.replace(/\s/g,'_')}_${id.class}.pdf`;
  html2pdf().set({
    margin: 10,
    filename: filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  }).fromHTML(html).save();
}

// ================= INIT =================
window.addEventListener('DOMContentLoaded', () => {
  // Cegah input selain huruf untuk genotipe (boleh huruf)
  document.body.addEventListener('input', e => {
    if (e.target.classList.contains('punnett-input')) {
      e.target.value = e.target.value.replace(/[^A-Za-z]/g,'').slice(0,4);
    }
  });
});