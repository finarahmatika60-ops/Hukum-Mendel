/* ============================================================
   MENDEL CROSSING LAB — Revisi Lengkap
   ============================================================ */

const STORAGE_KEY = 'mcl_state_v2';

let state = {
  identity: { name:'', class:'', absen:'', school:'' },
  mono: { checked:false, score:0, correct:0, wrong:0, breakdown:{t1:0,t2:0,t3:0,t4:0}, answers:{}, conclusionFilled:false },
  di:   { checked:false, score:0, correct:0, wrong:0, breakdown:{t1:0,t2:0,t3:0,t4:0,t5:0}, answers:{}, conclusionFilled:false },
  startDate: null
};

/* ================= NAVIGASI ================= */
function goTo(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(pageId).classList.add('active');
  window.scrollTo(0,0);

  if (pageId === 'page-mono') { syncMonoHeader(); syncMonoF2Header(); }
  if (pageId === 'page-di')   { buildDiPunnett(); }
  if (pageId === 'page-result') renderReport();
}

/* ================= IDENTITAS ================= */
function saveIdentity(e) {
  e.preventDefault();
  state.identity = {
    name:   document.getElementById('inp-name').value.trim(),
    class:  document.getElementById('inp-class').value.trim(),
    absen:  document.getElementById('inp-absen').value.trim(),
    school: document.getElementById('inp-school').value.trim()
  };
  state.startDate = new Date().toISOString();
  saveProgress();
  document.getElementById('student-greeting').textContent =
    `Halo, ${state.identity.name} (${state.identity.class})! 👋`;
  goTo('page-menu');
}

/* ================= NORMALISASI GENOTIPE ================= */
function normalizeGeno(str) {
  if (!str) return '';
  str = str.replace(/\s+/g,'');
  const groups = {};
  for (const ch of str) {
    const key = ch.toUpperCase();
    if (!groups[key]) groups[key] = [];
    groups[key].push(ch);
  }
  let result = '';
  Object.keys(groups).sort().forEach(k => {
    const arr = groups[k];
    arr.sort((a,b) => (a === k ? -1 : 1));
    result += arr.join('');
  });
  return result;
}
function eqGeno(a,b) { return normalizeGeno(a) === normalizeGeno(b); }

/* ================= TAHAP 1 → TAHAP 2 (auto header F1) ================= */
function syncMonoHeader() {
  const g1 = document.getElementById('m-g1').value.trim();
  const g2 = document.getElementById('m-g2').value.trim();
  const t = document.getElementById('punnett-f1');
  if (!t) return;

  const h1 = normalizeGeno(g1) || '?';
  const h2 = normalizeGeno(g2) || '?';

  t.innerHTML = `
    <tr><th>×</th>
      <th class="${h1!=='?'?'auto-filled':''}">${h1}</th>
      <th class="${h2!=='?'?'auto-filled':''}">${h2}</th></tr>
    <tr><th class="${h1!=='?'?'auto-filled':''}">${h1}</th>
      <td><input id="f1-1" class="punnett-input"></td>
      <td><input id="f1-2" class="punnett-input"></td></tr>
    <tr><th class="${h2!=='?'?'auto-filled':''}">${h2}</th>
      <td><input id="f1-3" class="punnett-input"></td>
      <td><input id="f1-4" class="punnett-input"></td></tr>`;
  restoreInputs('mono');
}

/* ================= TAHAP 3 → TAHAP 4 (auto header F2) ================= */
function syncMonoF2Header() {
  const g3 = document.getElementById('m-g3').value.trim();
  const g4 = document.getElementById('m-g4').value.trim();
  const t = document.getElementById('punnett-f2');
  if (!t) return;

  const h1 = normalizeGeno(g3) || '?';
  const h2 = normalizeGeno(g4) || '?';

  t.innerHTML = `
    <tr><th>×</th>
      <th class="${h1!=='?'?'auto-filled':''}">${h1}</th>
      <th class="${h2!=='?'?'auto-filled':''}">${h2}</th></tr>
    <tr><th class="${h1!=='?'?'auto-filled':''}">${h1}</th>
      <td><input id="f2-1" class="punnett-input"></td>
      <td><input id="f2-2" class="punnett-input"></td></tr>
    <tr><th class="${h2!=='?'?'auto-filled':''}">${h2}</th>
      <td><input id="f2-3" class="punnett-input"></td>
      <td><input id="f2-4" class="punnett-input"></td></tr>`;
  restoreInputs('mono');
}

/* ================= DIHIBRID: HEADER OTOMATIS ================= */
const DI_ORDER = ['YS','Ys','yS','ys'];

function getDiGamets() {
  const raw = [
    document.getElementById('d-g3a')?.value || '',
    document.getElementById('d-g3b')?.value || '',
    document.getElementById('d-g3c')?.value || '',
    document.getElementById('d-g3d')?.value || ''
  ].map(normalizeGeno).filter(Boolean);

  // Jika siswa mengisi 4 gamet valid (harus mengandung YS,Ys,yS,ys), pakai urutan konsisten
  const hasAll = DI_ORDER.every(g => raw.includes(g));
  if (hasAll) return DI_ORDER;

  // Jika belum lengkap, tampilkan apa yang ada (fallback)
  return DI_ORDER; // tetap pakai urutan konsisten agar Punnett stabil
}

function buildDiPunnett() {
  const t = document.getElementById('punnett-di');
  if (!t) return;
  const gamets = getDiGamets();

  let html = '<tr><th>×</th>';
  gamets.forEach(g => html += `<th class="auto-filled">${g}</th>`);
  html += '</tr>';

  for (let r = 0; r < 4; r++) {
    html += `<tr><th class="auto-filled">${gamets[r]}</th>`;
    for (let c = 0; c < 4; c++) {
      html += `<td><input id="di-c${r}-${c}" class="punnett-input"></td>`;
    }
    html += '</tr>';
  }
  t.innerHTML = html;
  restoreInputs('di');
}

/* ================= MARK CONCLUSION ================= */
function markConclusion(which) {
  const el = document.getElementById(which === 'mono' ? 'm-conclusion' : 'd-conclusion');
  const status = document.getElementById(which === 'mono' ? 'm-conclusion-status' : 'd-conclusion-status');
  const filled = el.value.trim().length >= 10;
  status.textContent = filled ? '✓ Sudah diisi — dinilai guru' : 'Belum diisi';
  status.classList.toggle('filled', filled);
  state[which].conclusionFilled = filled;
}

/* ================= CHECK MONOHIBRID ================= */
function checkMono() {
  const A = {
    g1: document.getElementById('m-g1').value.trim(),
    g2: document.getElementById('m-g2').value.trim(),
    f1_geno: document.getElementById('m-f1-geno').value.trim(),
    f1_feno: document.getElementById('m-f1-feno').value.trim(),
    g3: document.getElementById('m-g3').value.trim(),
    g4: document.getElementById('m-g4').value.trim(),
    punnettF1: ['f1-1','f1-2','f1-3','f1-4'].map(id => document.getElementById(id)?.value || ''),
    punnettF2: ['f2-1','f2-2','f2-3','f2-4'].map(id => document.getElementById(id)?.value || ''),
    ratio_geno: document.getElementById('m-ratio-geno').value.trim(),
    ratio_feno: document.getElementById('m-ratio-feno').value.trim(),
    conclusion: document.getElementById('m-conclusion').value.trim()
  };
  state.mono.answers = A;

  const fb = document.getElementById('feedback-mono');
  fb.innerHTML = '';
  const items = [];

  // ---- TAHAP 1 (10 poin) ----
  let t1 = 0;
  if (eqGeno(A.g1,'B') || eqGeno(A.g1,'b')) t1 += 5;
  if (eqGeno(A.g2,'b') || eqGeno(A.g2,'B')) t1 += 5;
  state.mono.breakdown.t1 = t1;
  items.push({ ok: eqGeno(A.g1,'B')||eqGeno(A.g1,'b'), msg:`Gamet Induk 1 (BB) = ${A.g1||'—'}`, hint:'Homozigot BB → gamet B.' });
  items.push({ ok: eqGeno(A.g2,'b')||eqGeno(A.g2,'B'), msg:`Gamet Induk 2 (bb) = ${A.g2||'—'}`, hint:'Homozigot bb → gamet b.' });

  // ---- TAHAP 2 (25 poin) ----
  let t2 = 0;
  A.punnettF1.forEach((v,i) => {
    const ok = eqGeno(v,'Bb');
    if (ok) t2 += 4; // 4 kotak × 4 = 16
    items.push({ ok, msg:`Kotak F1 #${i+1} = ${v||'—'}`, hint:'B + b = Bb' });
  });
  const f1gOk = eqGeno(A.f1_geno,'Bb');
  if (f1gOk) t2 += 4; // 20
  const f1fOk = /hitam/i.test(A.f1_feno);
  if (f1fOk) t2 += 5; // 25
  items.push({ ok:f1gOk, msg:`Genotipe F1 = ${A.f1_geno||'—'}`, hint:'Semua Bb.' });
  items.push({ ok:f1fOk, msg:`Fenotipe F1 = ${A.f1_feno||'—'}`, hint:'Bb → hitam (dominan).' });
  state.mono.breakdown.t2 = Math.min(t2, 25);

  // ---- TAHAP 3 (15 poin) ----
  let t3 = 0;
  const g3ok = eqGeno(A.g3,'B') || eqGeno(A.g3,'b');
  const g4ok = eqGeno(A.g4,'B') || eqGeno(A.g4,'b');
  if (g3ok) t3 += 7;
  if (g4ok) t3 += 8;
  state.mono.breakdown.t3 = t3;
  items.push({ ok:g3ok, msg:`Gamet Induk 1 (Bb) = ${A.g3||'—'}`, hint:'Bb → gamet B atau b.' });
  items.push({ ok:g4ok, msg:`Gamet Induk 2 (Bb) = ${A.g4||'—'}`, hint:'Bb → gamet B atau b.' });

  // ---- TAHAP 4 (50 poin) ----
  let t4 = 0;
  const expectedF2 = ['BB','Bb','Bb','bb'];
  A.punnettF2.forEach((v,i) => {
    const ok = eqGeno(v, expectedF2[i]);
    if (ok) t4 += 6; // 4×6 = 24
    items.push({ ok, msg:`Kotak F2 #${i+1} = ${v||'—'}`, hint:`Seharusnya ${expectedF2[i]}.` });
  });
  const rgOk = /^1\s*:\s*2\s*:\s*1$/i.test(A.ratio_geno.replace(/\s/g,''));
  if (rgOk) t4 += 10; // 34
  const rfOk = /^3\s*:\s*1$/i.test(A.ratio_feno.replace(/\s/g,''));
  if (rfOk) t4 += 10; // 44
  // Sisa 6 poin: kesimpulan terisi (tidak dinilai isinya, hanya ditandai)
  const conOk = A.conclusion.length >= 10;
  if (conOk) t4 += 6; // 50
  items.push({ ok:rgOk, msg:`Perbandingan Genotipe = ${A.ratio_geno||'—'}`, hint:'1:2:1' });
  items.push({ ok:rfOk, msg:`Perbandingan Fenotipe = ${A.ratio_feno||'—'}`, hint:'3:1' });
  items.push({ ok:conOk, msg:`Kesimpulan ${conOk?'sudah diisi (akan dinilai guru)':'belum diisi'}`, hint:'Tulis kesimpulan minimal satu kalimat.' });
  state.mono.breakdown.t4 = Math.min(t4, 50);

  // ---- Render feedback ----
  items.forEach(it => {
    const d = document.createElement('div');
    d.className = 'feedback-item ' + (it.ok ? 'correct' : 'wrong');
    d.innerHTML = (it.ok ? '✅ ' : '❌ ') + it.msg + (!it.ok && it.hint ? `<br><small>💡 ${it.hint}</small>` : '');
    fb.appendChild(d);
  });

  const b = state.mono.breakdown;
  const score = b.t1 + b.t2 + b.t3 + b.t4;
  state.mono.score = score;
  state.mono.correct = items.filter(i=>i.ok).length;
  state.mono.wrong = items.filter(i=>!i.ok).length;
  state.mono.checked = true;

  fb.insertAdjacentHTML('afterbegin',
    `<div class="feedback-item correct"><b>NILAI MONOHIBRID: ${score}/100</b>
      <br><small>T1: ${b.t1}/10 · T2: ${b.t2}/25 · T3: ${b.t3}/15 · T4: ${b.t4}/50</small></div>`);

  updateBadges();
  saveProgress();
}

/* ================= CHECK DIHIBRID ================= */
function checkDi() {
  const A = {
    g1: document.getElementById('d-g1').value.trim(),
    g2: document.getElementById('d-g2').value.trim(),
    f1_geno: document.getElementById('d-f1-geno').value.trim(),
    f1_feno: document.getElementById('d-f1-feno').value.trim(),
    gamets: ['d-g3a','d-g3b','d-g3c','d-g3d'].map(id => document.getElementById(id).value.trim()),
    punnett: [],
    fen: {
      kh: +document.getElementById('d-fen-kh').value || 0,
      kk: +document.getElementById('d-fen-kk').value || 0,
      ph: +document.getElementById('d-fen-ph').value || 0,
      pk: +document.getElementById('d-fen-pk').value || 0
    },
    ratio: document.getElementById('d-ratio').value.trim(),
    genotypes: {},
    conclusion: document.getElementById('d-conclusion').value.trim()
  };
  for (let r=0; r<4; r++) {
    A.punnett[r] = [];
    for (let c=0; c<4; c++) A.punnett[r][c] = document.getElementById('di-c'+r+'-'+c)?.value || '';
  }
  ['YYSS','YYSs','YYss','YySS','YySs','Yyss','yySS','yySs','yyss'].forEach(g => {
    const el = document.getElementById('g-'+g);
    if (el) A.genotypes[g] = +el.value || 0;
  });
  state.di.answers = A;

  const fb = document.getElementById('feedback-di');
  fb.innerHTML = '';
  const items = [];

  // ---- TAHAP 1 (10 poin) ----
  let t1 = 0;
  const g1ok = eqGeno(A.g1,'YS');
  const g2ok = eqGeno(A.g2,'ys');
  if (g1ok) t1 += 5;
  if (g2ok) t1 += 5;
  state.di.breakdown.t1 = t1;
  items.push({ ok:g1ok, msg:`Gamet Induk 1 (YYSS) = ${A.g1||'—'}`, hint:'YYSS → gamet YS.' });
  items.push({ ok:g2ok, msg:`Gamet Induk 2 (yyss) = ${A.g2||'—'}`, hint:'yyss → gamet ys.' });

  // ---- TAHAP 2 (15 poin) ----
  let t2 = 0;
  const f1gOk = eqGeno(A.f1_geno,'YySs');
  if (f1gOk) t2 += 8;
  const f1fOk = /kuning.*halus/i.test(A.f1_feno);
  if (f1fOk) t2 += 7;
  state.di.breakdown.t2 = t2;
  items.push({ ok:f1gOk, msg:`Genotipe F1 = ${A.f1_geno||'—'}`, hint:'YySs.' });
  items.push({ ok:f1fOk, msg:`Fenotipe F1 = ${A.f1_feno||'—'}`, hint:'Kuning-halus (dominan keduanya).' });

  // ---- TAHAP 3 (15 poin) ----
  // 4 gamet harus mengandung YS, Ys, yS, ys (urutan bebas)
  const given = A.gamets.map(normalizeGeno).filter(Boolean);
  const matched = DI_ORDER.filter(g => given.includes(g)).length;
  const t3 = Math.round((matched/4) * 15);
  state.di.breakdown.t3 = t3;
  items.push({
    ok: matched === 4,
    msg: `Gamet F1 terisi: ${given.join(', ')||'—'} (${matched}/4 benar)`,
    hint: 'Gamet dari YySs: YS, Ys, yS, ys.'
  });

  // ---- TAHAP 4 (40 poin) — validasi 16 kotak ----
  const refRow = DI_ORDER, refCol = DI_ORDER;
  let cellOK = 0;
  for (let r=0; r<4; r++)
    for (let c=0; c<4; c++) {
      const expected = normalizeGeno(refRow[r] + refCol[c]);
      if (normalizeGeno(A.punnett[r][c]) === expected) cellOK++;
    }
  const t4 = Math.round((cellOK/16) * 40);
  state.di.breakdown.t4 = t4;
  items.push({
    ok: cellOK === 16,
    msg: `Kotak Punnett 4×4: ${cellOK}/16 benar`,
    hint: 'Gabungkan alel dari gamet baris & kolom. Contoh: YS + ys = YySs.'
  });

  // ---- TAHAP 5 (20 poin) — fenotipe ----
  let t5 = 0;
  if (A.fen.kh === 9) t5 += 4;
  if (A.fen.kk === 3) t5 += 4;
  if (A.fen.ph === 3) t5 += 4;
  if (A.fen.pk === 1) t5 += 4;
  const ratioOk = /^9\s*:\s*3\s*:\s*3\s*:\s*1$/i.test(A.ratio.replace(/\s/g,''));
  if (ratioOk) t5 += 4;
  state.di.breakdown.t5 = t5;
  items.push({ ok:A.fen.kh===9, msg:`Kuning-Halus = ${A.fen.kh}`, hint:'9 dari 16.' });
  items.push({ ok:A.fen.kk===3, msg:`Kuning-Keriput = ${A.fen.kk}`, hint:'3 dari 16.' });
  items.push({ ok:A.fen.ph===3, msg:`Putih-Halus = ${A.fen.ph}`, hint:'3 dari 16.' });
  items.push({ ok:A.fen.pk===1, msg:`Putih-Keriput = ${A.fen.pk}`, hint:'1 dari 16.' });
  items.push({ ok:ratioOk, msg:`Rasio Fenotipe = ${A.ratio||'—'}`, hint:'9:3:3:1' });

  // Feedback render
  items.forEach(it => {
    const d = document.createElement('div');
    d.className = 'feedback-item ' + (it.ok ? 'correct' : 'wrong');
    d.innerHTML = (it.ok ? '✅ ' : '❌ ') + it.msg + (!it.ok && it.hint ? `<br><small>💡 ${it.hint}</small>` : '');
    fb.appendChild(d);
  });

  const b = state.di.breakdown;
  const score = b.t1 + b.t2 + b.t3 + b.t4 + b.t5;
  state.di.score = score;
  state.di.correct = items.filter(i=>i.ok).length;
  state.di.wrong = items.filter(i=>!i.ok).length;
  state.di.checked = true;

  fb.insertAdjacentHTML('afterbegin',
    `<div class="feedback-item correct"><b>NILAI DIHIBRID: ${score}/100</b>
      <br><small>T1: ${b.t1}/10 · T2: ${b.t2}/15 · T3: ${b.t3}/15 · T4: ${b.t4}/40 · T5: ${b.t5}/20</small></div>`);

  updateBadges();
  saveProgress();
}

/* ================= SIMPAN & RESTORE (localStorage) ================= */
const MONO_INPUTS = ['m-g1','m-g2','m-f1-geno','m-f1-feno','m-g3','m-g4',
                     'm-ratio-geno','m-ratio-feno','m-conclusion',
                     'f1-1','f1-2','f1-3','f1-4','f2-1','f2-2','f2-3','f2-4'];
const DI_INPUTS   = ['d-g1','d-g2','d-f1-geno','d-f1-feno','d-g3a','d-g3b','d-g3c','d-g3d',
                     'd-fen-kh','d-fen-kk','d-fen-ph','d-fen-pk','d-ratio','d-conclusion',
                     'g-YYSS','g-YYSs','g-YYss','g-YySS','g-YySs','g-Yyss','g-yySS','g-yySs','g-yyss'];

function collectInputs() {
  const data = { identity: state.identity, mono:{}, di:{} };
  MONO_INPUTS.forEach(id => { const el = document.getElementById(id); if (el) data.mono[id] = el.value; });
  DI_INPUTS.forEach(id =>   { const el = document.getElementById(id); if (el) data.di[id]   = el.value; });
  for (let r=0;r<4;r++) for (let c=0;c<4;c++) {
    const el = document.getElementById('di-c'+r+'-'+c);
    if (el) data.di['di-c'+r+'-'+c] = el.value;
  }
  return data;
}

function restoreInputs() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  try {
    const data = JSON.parse(saved);
    if (data.identity) {
      ['name','class','absen','school'].forEach(k => {
        const el = document.getElementById('inp-'+k);
        if (el && data.identity[k]) el.value = data.identity[k];
      });
    }
    ['mono','di'].forEach(k => {
      if (data[k]) Object.entries(data[k]).forEach(([id,val]) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
      });
    });
    // sync header setelah restore
    syncMonoHeader(); syncMonoF2Header();
  } catch(e) { console.warn('restore error', e); }
}

function saveProgress() {
  const data = collectInputs();
  data.mono.checked = state.mono.checked;
  data.di.checked = state.di.checked;
  data.mono.score = state.mono.score;
  data.di.score = state.di.score;
  data.mono.breakdown = state.mono.breakdown;
  data.di.breakdown = state.di.breakdown;
  data.startDate = state.startDate;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  const btn = event?.target;
  if (btn && btn.classList.contains('btn-secondary') && btn.textContent.includes('SIMPAN')) {
    const old = btn.textContent;
    btn.textContent = '✓ Tersimpan';
    setTimeout(() => btn.textContent = old, 1500);
  }
}

function loadSavedState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  try {
    const data = JSON.parse(saved);
    if (data.identity) state.identity = data.identity;
    if (data.startDate) state.startDate = data.startDate;
    if (data.mono) {
      state.mono.score = data.mono.score || 0;
      state.mono.checked = !!data.mono.checked;
      state.mono.breakdown = data.mono.breakdown || {t1:0,t2:0,t3:0,t4:0};
    }
    if (data.di) {
      state.di.score = data.di.score || 0;
      state.di.checked = !!data.di.checked;
      state.di.breakdown = data.di.breakdown || {t1:0,t2:0,t3:0,t4:0,t5:0};
    }
  } catch(e){}
}

/* ================= RESET ================= */
function resetMono() {
  MONO_INPUTS.forEach(id => { const el = document.getElementById(id); if (el) el.value=''; });
  document.getElementById('feedback-mono').innerHTML = '';
  state.mono = { checked:false, score:0, correct:0, wrong:0, breakdown:{t1:0,t2:0,t3:0,t4:0}, answers:{}, conclusionFilled:false };
  syncMonoHeader(); syncMonoF2Header();
  updateBadges(); saveProgress();
}
function resetDi() {
  DI_INPUTS.forEach(id => { const el = document.getElementById(id); if (el) el.value=''; });
  for (let r=0;r<4;r++) for (let c=0;c<4;c++) { const el = document.getElementById('di-c'+r+'-'+c); if (el) el.value=''; }
  document.getElementById('feedback-di').innerHTML = '';
  state.di = { checked:false, score:0, correct:0, wrong:0, breakdown:{t1:0,t2:0,t3:0,t4:0,t5:0}, answers:{}, conclusionFilled:false };
  buildDiPunnett();
  updateBadges(); saveProgress();
}

/* ================= BADGES ================= */
function updateBadges() {
  const bm = document.getElementById('badge-mono');
  const bd = document.getElementById('badge-di');
  if (state.mono.checked) { bm.textContent = `Selesai · Nilai ${state.mono.score}/100`; bm.classList.add('done'); }
  if (state.di.checked)   { bd.textContent = `Selesai · Nilai ${state.di.score}/100`; bd.classList.add('done'); }
}

/* ================= REPORT ================= */
function genSubmissionCode() {
  const n = (state.identity.name || 'XXX').replace(/\s/g,'').slice(0,3).toUpperCase();
  const d = new Date();
  const stamp = d.getFullYear().toString().slice(2)
    + String(d.getMonth()+1).padStart(2,'0')
    + String(d.getDate()).padStart(2,'0');
  return `MCL-${n}-${stamp}`;
}

function renderReport() {
  const id = state.identity;
  document.getElementById('report-identity').innerHTML = `
    <p><b>Nama:</b> ${id.name||'-'}</p>
    <p><b>Kelas:</b> ${id.class||'-'}</p>
    <p><b>Nomor Absen:</b> ${id.absen||'-'}</p>
    <p><b>Sekolah:</b> ${id.school||'-'}</p>
    <p><b>Tanggal:</b> ${state.startDate ? new Date(state.startDate).toLocaleDateString('id-ID') : '-'}</p>`;
  document.getElementById('report-mono-score').textContent = state.mono.checked ? state.mono.score : 'Belum';
  document.getElementById('report-di-score').textContent   = state.di.checked   ? state.di.score   : 'Belum';
  document.getElementById('report-correct').textContent = (state.mono.correct||0) + (state.di.correct||0);
  document.getElementById('report-wrong').textContent   = (state.mono.wrong||0)   + (state.di.wrong||0);
  const final = (state.mono.checked && state.di.checked) ? Math.round((state.mono.score+state.di.score)/2) : '-';
  document.getElementById('report-final').textContent = final;
  document.getElementById('report-status').textContent =
    (state.mono.checked && state.di.checked)
      ? (final >= 75 ? 'SELESAI · TUNTAS' : 'SELESAI · PERLU PERBAIKAN')
      : 'BELUM SELESAI';
  document.getElementById('report-code').textContent = genSubmissionCode();
}

/* ================= DOWNLOAD PDF ================= */
function downloadPDF() {
  if (!state.mono.checked || !state.di.checked) {
    alert('Selesaikan kedua laboratorium dan periksa jawaban terlebih dahulu!');
    return;
  }
  const id = state.identity;
  const m = state.mono.answers || {};
  const d = state.di.answers || {};

  const punnettTable = (grid, headers) => {
    let html = '<table style="border-collapse:collapse; width:100%; margin:10px 0; font-size:11px;">';
    html += '<tr><th style="border:1px solid #999; padding:6px; background:#e0d7ff;">×</th>';
    headers.forEach(h => html += `<th style="border:1px solid #999; padding:6px; background:#e0d7ff;">${h||''}</th>`);
    html += '</tr>';
    grid.forEach((row, i) => {
      html += `<tr><th style="border:1px solid #999; padding:6px; background:#e0d7ff;">${headers[i]||''}</th>`;
      row.forEach(cell => html += `<td style="border:1px solid #999; padding:6px; text-align:center;">${cell||''}</td>`);
      html += '</tr>';
    });
    return html + '</table>';
  };

  const monoF1 = [
    [m.punnettF1?.[0], m.punnettF1?.[1]],
    [m.punnettF1?.[2], m.punnettF1?.[3]]
  ];
  const monoF2 = [
    [m.punnettF2?.[0], m.punnettF2?.[1]],
    [m.punnettF2?.[2], m.punnettF2?.[3]]
  ];
  const diGrid = d.punnett || [[],[],[],[]];
  const bm = state.mono.breakdown || {};
  const bd = state.di.breakdown || {};

  const html = `
  <div style="font-family:Arial,sans-serif; color:#222; padding:20px; font-size:12px; line-height:1.5;">
    <h2 style="text-align:center; color:#5b4bcf; margin-bottom:4px;">MENDEL CROSSING LAB</h2>
    <h3 style="text-align:center; margin-top:0;">LAPORAN PRAKTIKUM PEWARISAN SIFAT</h3>
    <hr>
    <p><b>Nama:</b> ${id.name}</p>
    <p><b>Kelas:</b> ${id.class}</p>
    <p><b>Nomor Absen:</b> ${id.absen}</p>
    <p><b>Sekolah:</b> ${id.school}</p>
    <p><b>Tanggal:</b> ${state.startDate ? new Date(state.startDate).toLocaleDateString('id-ID') : '-'}</p>
    <p><b>Kode Pengumpulan:</b> ${genSubmissionCode()}</p>
    <hr>

    <h3 style="color:#5b4bcf;">BAGIAN 1: PERSILANGAN MONOHIBRID</h3>
    <p><b>Kasus:</b> Kelinci hitam BB × Kelinci putih bb</p>
    <p><b>Gamet Parental:</b> ${m.g1||'—'} dan ${m.g2||'—'}</p>
    <p><b>Genotipe F1:</b> ${m.f1_geno||'—'} | <b>Fenotipe F1:</b> ${m.f1_feno||'—'}</p>
    <p><b>Kotak Punnett F1:</b></p>
    ${punnettTable(monoF1, [normalizeGeno(m.g1||'?'), normalizeGeno(m.g2||'?')])}
    <p><b>Gamet F1:</b> ${m.g3||'—'} dan ${m.g4||'—'}</p>
    <p><b>Kotak Punnett F2:</b></p>
    ${punnettTable(monoF2, [normalizeGeno(m.g3||'?'), normalizeGeno(m.g4||'?')])}
    <p><b>Perbandingan Genotipe:</b> ${m.ratio_geno||'—'}</p>
    <p><b>Perbandingan Fenotipe:</b> ${m.ratio_feno||'—'}</p>
    <p><b>Kesimpulan siswa:</b> ${m.conclusion||'—'}</p>
    <p style="background:#fff3d4; padding:8px; border-left:4px solid #f39c12;">
      <b>Nilai Monohibrid:</b> ${bm.t1||0}+${bm.t2||0}+${bm.t3||0}+${bm.t4||0} = <b>${state.mono.score}/100</b>
      <br><small>T1:${bm.t1}/10 · T2:${bm.t2}/25 · T3:${bm.t3}/15 · T4:${bm.t4}/50</small>
    </p>
    <hr>

    <h3 style="color:#5b4bcf;">BAGIAN 2: PERSILANGAN DIHIBRID</h3>
    <p><b>Kasus:</b> Biji jagung YYSS × yyss</p>
    <p><b>Gamet Parental:</b> ${d.g1||'—'} dan ${d.g2||'—'}</p>
    <p><b>Genotipe F1:</b> ${d.f1_geno||'—'} | <b>Fenotipe F1:</b> ${d.f1_feno||'—'}</p>
    <p><b>4 Gamet F1:</b> ${(d.gamets||[]).join(', ')||'—'}</p>
    <p><b>Tabel Punnett 4×4:</b></p>
    ${punnettTable(diGrid, ['YS','Ys','yS','ys'])}
    <p><b>Pengelompokan Fenotipe:</b></p>
    <ul style="margin:6px 0 6px 20px;">
      <li>Kuning Halus: ${d.fen?.kh||0}</li>
      <li>Kuning Keriput: ${d.fen?.kk||0}</li>
      <li>Putih Halus: ${d.fen?.ph||0}</li>
      <li>Putih Keriput: ${d.fen?.pk||0}</li>
    </ul>
    <p><b>Rasio Fenotipe:</b> ${d.ratio||'—'}</p>
    <p><b>Analisis Genotipe F2 (opsional):</b> ${Object.entries(d.genotypes||{}).filter(([k,v])=>v>0).map(([k,v])=>`${k}=${v}`).join(', ')||'—'}</p>
    <p><b>Kesimpulan siswa:</b> ${d.conclusion||'—'}</p>
    <p style="background:#fff3d4; padding:8px; border-left:4px solid #f39c12;">
      <b>Nilai Dihibrid:</b> ${bd.t1||0}+${bd.t2||0}+${bd.t3||0}+${bd.t4||0}+${bd.t5||0} = <b>${state.di.score}/100</b>
      <br><small>T1:${bd.t1}/10 · T2:${bd.t2}/15 · T3:${bd.t3}/15 · T4:${bd.t4}/40 · T5:${bd.t5}/20</small>
    </p>
    <hr>

    <h3 style="color:#5b4bcf;">BAGIAN 3: REKAPITULASI</h3>
    <p><b>Nilai Monohibrid:</b> ${state.mono.score}/100</p>
    <p><b>Nilai Dihibrid:</b> ${state.di.score}/100</p>
    <p><b>Nilai Akhir:</b> ${Math.round((state.mono.score+state.di.score)/2)}/100</p>
    <p><b>Jumlah Benar:</b> ${(state.mono.correct||0)+(state.di.correct||0)}</p>
    <p><b>Jumlah Salah:</b> ${(state.mono.wrong||0)+(state.di.wrong||0)}</p>
    <p><b>Status:</b> ${((state.mono.score+state.di.score)/2)>=75?'TUNTAS':'PERLU PERBAIKAN'}</p>
    <hr>
    <p style="background:#fff3d4; padding:10px; border-radius:6px; font-size:11px;">
      ⚠️ <b>Catatan untuk Guru:</b> Nilai di atas adalah nilai otomatis untuk soal objektif (gamet, Punnett, rasio).
      Bagian <b>Kesimpulan</b> siswa <u>BELUM dinilai</u> dan perlu diperiksa serta diberi nilai oleh guru.
    </p>
    <div style="margin-top:30px; display:flex; justify-content:space-between;">
      <div>Tanda Tangan Siswa:<br><br><br>___________________</div>
      <div>Tanda Tangan Guru:<br><br><br>___________________</div>
    </div>
  </div>`;

  const filename = `MENDEL_CROSSING_LAB_${id.name.replace(/\s/g,'_')}_${id.class}.pdf`;
  html2pdf().set({
    margin: 10, filename: filename,
    image: { type:'jpeg', quality:0.98 },
    html2canvas: { scale:2 },
    jsPDF: { unit:'mm', format:'a4', orientation:'portrait' }
  }).fromHTML(html).save();
}

/* ================= INIT ================= */
window.addEventListener('DOMContentLoaded', () => {
  loadSavedState();
  restoreInputs();
  updateBadges();
  if (state.identity.name) {
    document.getElementById('student-greeting').textContent =
      `Halo, ${state.identity.name} (${state.identity.class})! 👋`;
  }
  // Auto save tiap 15 detik jika ada perubahan
  setInterval(() => { if (state.identity.name) saveProgress(); }, 15000);
});