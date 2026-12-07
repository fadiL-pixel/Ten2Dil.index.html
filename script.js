// ==========================================
// 1. LATAR BELAKANG PARTIKEL INTERAKTIF
// ==========================================
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
let particlesBg = [];
let mouse = { x: null, y: null };

function resizeBg() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeBg);
resizeBg();

window.addEventListener('mousemove', e => {
  mouse.x = e.x;
  mouse.y = e.y;
});

for (let i = 0; i < 60; i++) {
  particlesBg.push({
    x: Math.random() * bgCanvas.width,
    y: Math.random() * bgCanvas.height,
    vx: (Math.random() - 0.5) * 0.6,
    vy: (Math.random() - 0.5) * 0.6,
    size: Math.random() * 2.5 + 1
  });
}

function animateBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  particlesBg.forEach((p, idx) => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0 || p.x > bgCanvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > bgCanvas.height) p.vy *= -1;

    bgCtx.beginPath();
    bgCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    bgCtx.fillStyle = 'rgba(0, 242, 254, 0.45)';
    bgCtx.fill();

    for (let j = idx + 1; j < particlesBg.length; j++) {
      const p2 = particlesBg[j];
      const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
      if (dist < 110) {
        bgCtx.beginPath();
        bgCtx.moveTo(p.x, p.y);
        bgCtx.lineTo(p2.x, p2.y);
        bgCtx.strokeStyle = `rgba(79, 172, 254, ${0.15 - dist / 800})`;
        bgCtx.stroke();
      }
    }

    if (mouse.x) {
      const mDist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (mDist < 140) {
        bgCtx.beginPath();
        bgCtx.moveTo(p.x, p.y);
        bgCtx.lineTo(mouse.x, mouse.y);
        bgCtx.strokeStyle = `rgba(168, 85, 247, ${0.3 - mDist / 500})`;
        bgCtx.stroke();
      }
    }
  });
  requestAnimationFrame(animateBg);
}
animateBg();

// ==========================================
// 2. KARTU TILT 3D, SCROLL REVEAL & TAB LAB
// ==========================================
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    card.style.transform = `rotateY(${x / 18}deg) rotateX(${-y / 18}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateY(0deg) rotateX(0deg)';
  });
});

function toggleMateri(el) {
  el.classList.toggle('open');
  const icon = el.querySelector('.card-footer span');
  icon.textContent = el.classList.contains('open') ? '−' : '+';
}

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal-up').forEach(el => observer.observe(el));

function openLab(id, btn) {
  document.querySelectorAll('.lab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.lab-tab').forEach(t => t.classList.remove('active'));
  document.getElementById(`lab-${id}`).classList.add('active');
  btn.classList.add('active');
}

// ==========================================
// 3. SIMULASI 2 DADU KUBUS 3D + MATRIKS 36
// ==========================================
const sudutSisi = {
  1: { x: 0, y: 0 },
  2: { x: 90, y: 0 },
  3: { x: 0, y: -90 },
  4: { x: 0, y: 90 },
  5: { x: -90, y: 0 },
  6: { x: 0, y: 180 }
};

function initDiceMatrix() {
  const matrix = document.getElementById('dice-matrix');
  matrix.innerHTML = '';
  for (let d1 = 1; d1 <= 6; d1++) {
    for (let d2 = 1; d2 <= 6; d2++) {
      const cell = document.createElement('div');
      cell.className = 'matrix-cell';
      cell.id = `dcell-${d1}-${d2}`;
      cell.dataset.sum = d1 + d2;
      cell.textContent = `(${d1},${d2})`;
      matrix.appendChild(cell);
    }
  }
}

let rotCountDadu = 0;
function lemparDuaDadu() {
  rotCountDadu++;
  const d1 = Math.floor(Math.random() * 6) + 1;
  const d2 = Math.floor(Math.random() * 6) + 1;
  const jumlah = d1 + d2;

  const spin1 = rotCountDadu * 720;
  const spin2 = rotCountDadu * 1080;

  document.getElementById('cube1').style.transform = `rotateX(${sudutSisi[d1].x + spin1}deg) rotateY(${sudutSisi[d1].y + spin1}deg)`;
  document.getElementById('cube2').style.transform = `rotateX(${sudutSisi[d2].x + spin2}deg) rotateY(${sudutSisi[d2].y + spin2}deg)`;

  setTimeout(() => {
    // Hitung berapa pasangan yang memiliki jumlah sama
    let banyakSama = 0;
    document.querySelectorAll('.matrix-cell').forEach(c => {
      c.classList.remove('same-sum', 'exact-hit');
      if (parseInt(c.dataset.sum) === jumlah) {
        c.classList.add('same-sum');
        banyakSama++;
      }
    });
    document.getElementById(`dcell-${d1}-${d2}`).classList.add('exact-hit');

    document.getElementById('dadu-info').innerHTML = 
      `Muncul <strong>(${d1}, ${d2})</strong> $\\rightarrow$ Jumlah = <strong>${jumlah}</strong><br>` +
      `<span style="font-size:0.84rem; color:#e2e8f0">Peluang muncul jumlah ${jumlah} adalah <strong>${banyakSama}/36</strong></span>`;
    if (window.MathJax) MathJax.typesetPromise();
  }, 850);
}

// ==========================================
// 4. SIMULASI 2 KOIN LOGAM 3D
// ==========================================
let rotCountKoin = 0;
function lemparDuaKoin() {
  rotCountKoin++;
  const k1 = Math.random() < 0.5 ? 'A' : 'G';
  const k2 = Math.random() < 0.5 ? 'A' : 'G';

  const deg1 = (k1 === 'A' ? 0 : 180) + (rotCountKoin * 720);
  const deg2 = (k2 === 'A' ? 0 : 180) + (rotCountKoin * 1080);

  document.getElementById('coin1').style.transform = `rotateY(${deg1}deg)`;
  document.getElementById('coin2').style.transform = `rotateY(${deg2}deg)`;

  setTimeout(() => {
    document.querySelectorAll('.coin-cell').forEach(c => c.classList.remove('active-coin'));
    document.getElementById(`cell-${k1}${k2}`).classList.add('active-coin');

    const ket = k1 === k2 ? `Keduanya ${k1 === 'A' ? 'Angka' : 'Gambar'} ($P = 1/4$)` : `1 Angka dan 1 Gambar ($P = 2/4 = 1/2$)`;
    document.getElementById('koin-info').innerHTML = 
      `Hasil: <strong>(${k1}, ${k2})</strong> $\\rightarrow$ ${ket}`;
    if (window.MathJax) MathJax.typesetPromise();
  }, 900);
}

// ==========================================
// 5. SIMULASI 2 KARTU BRIDGE (52 DEK)
// ==========================================
const suits = [
  { symbol: '♠', name: 'Sekop', color: 'black-suit', colorName: 'Hitam' },
  { symbol: '♣', name: 'Keriting', color: 'black-suit', colorName: 'Hitam' },
  { symbol: '♥', name: 'Hati', color: 'red-suit', colorName: 'Merah' },
  { symbol: '♦', name: 'Wajik', color: 'red-suit', colorName: 'Merah' }
];
const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function buatDekBridge() {
  const deck = [];
  suits.forEach(s => {
    values.forEach(v => {
      deck.push({ value: v, suit: s.symbol, suitName: s.name, color: s.color, colorName: s.colorName });
    });
  });
  return deck;
}

function renderCardUI(elId, card) {
  const el = document.getElementById(elId);
  el.className = `pcard-front ${card.color}`;
  el.innerHTML = `
    <span class="card-corner top-left">${card.value}${card.suit}</span>
    <span class="card-center">${card.suit}</span>
    <span class="card-corner bot-right">${card.value}${card.suit}</span>
  `;
}

function ambilDuaKartu() {
  const c1El = document.getElementById('pcard1');
  const c2El = document.getElementById('pcard2');

  // Tutup kartu dulu sebelum mengacak
  c1El.classList.remove('flipped');
  c2El.classList.remove('flipped');

  setTimeout(() => {
    const deck = buatDekBridge();
    const idx1 = Math.floor(Math.random() * deck.length);
    const card1 = deck.splice(idx1, 1)[0]; // Ambil kartu 1 tanpa pengembalian

    const idx2 = Math.floor(Math.random() * deck.length);
    const card2 = deck[idx2]; // Ambil kartu 2 dari sisa 51 kartu

    renderCardUI('pcard1-front', card1);
    renderCardUI('pcard2-front', card2);

    c1El.classList.add('flipped');
    setTimeout(() => c2El.classList.add('flipped'), 200);

    // Analisis kejadian untuk pembelajaran
    let status = '';
    let peluang = '';

    if (card1.value === 'A' && card2.value === 'A') {
      status = 'Keduanya Kartu As!';
      peluang = '$\\frac{C(4,2)}{C(52,2)} = \\frac{6}{1326} = \\frac{1}{221}$';
    } else if (card1.suit === card2.suit) {
      status = `Keduanya Jenis ${card1.suitName} (${card1.suit})`;
      peluang = '$\\frac{C(13,2)}{C(52,2)} = \\frac{78}{1326} = \\frac{1}{17}$';
    } else if (card1.colorName === card2.colorName) {
      status = `Keduanya Berwarna ${card1.colorName}`;
      peluang = '$\\frac{C(26,2)}{C(52,2)} = \\frac{325}{1326} = \\frac{25}{102}$';
    } else {
      status = `1 Kartu ${card1.colorName} & 1 Kartu ${card2.colorName}`;
      peluang = '$\\frac{C(26,1) \\times C(26,1)}{C(52,2)} = \\frac{676}{1326} = \\frac{26}{51}$';
    }

    document.getElementById('kartu-info').innerHTML = 
      `Terambil: <strong>${card1.value} ${card1.suitName}</strong> & <strong>${card2.value} ${card2.suitName}</strong>`;
    document.getElementById('kartu-analisis').textContent = status;
    document.getElementById('kartu-peluang').innerHTML = peluang;
    if (window.MathJax) MathJax.typesetPromise();
  }, 300);
}

// ==========================================
// 6. KALKULATOR PERMUTASI & KOMBINASI
// ==========================================
function faktorial(n) {
  let hasil = 1;
  for (let i = 2; i <= n; i++) hasil *= i;
  return hasil;
}

function prosesHitung() {
  const n = parseInt(document.getElementById('val-n').value);
  const r = parseInt(document.getElementById('val-r').value);
  if (isNaN(n) || isNaN(r) || r > n || n < 0 || r < 0) {
    alert('Nilai n harus lebih besar atau sama dengan r!');
    return;
  }
  const p = faktorial(n) / faktorial(n - r);
  const c = p / faktorial(r);

  document.getElementById('out-perm').textContent = p.toLocaleString('id-ID');
  document.getElementById('out-comb').textContent = c.toLocaleString('id-ID');
  document.getElementById('step-perm').textContent = `${n}! / (${n}-${r})! = ${p.toLocaleString('id-ID')} susunan`;
  document.getElementById('step-comb').textContent = `${n}! / (${r}! × ${n - r}!) = ${c.toLocaleString('id-ID')} pasangan`;
}

// ==========================================
// 7. KUIS KHUSUS 2 PERCOBAAN + CONFETTI
// ==========================================
const soalKuis = [
  {
    q: "Dua buah dadu dilempar bersamaan satu kali. Peluang munculnya jumlah kedua mata dadu sama dengan 9 adalah...",
    opts: ["3/36", "4/36", "5/36", "6/36"],
    ans: 1,
    exp: "Pasangan berjumlah 9 adalah (3,6), (4,5), (5,4), dan (6,3). Ada 4 titik sampel dari 36, sehingga $P = 4/36 = 1/9$."
  },
  {
    q: "Dua buah koin logam dilempar bersamaan. Peluang munculnya minimal satu sisi Angka adalah...",
    opts: ["1/4", "1/2", "3/4", "1"],
    ans: 2,
    exp: "Ruang sampel = {(A,A), (A,G), (G,A), (G,G)}. Yang memiliki minimal 1 Angka ada 3 kejadian, maka $P = 3/4$."
  },
  {
    q: "Dari satu set kartu Bridge (52 kartu) diambil 2 kartu sekaligus secara acak. Peluang terambilnya keduanya kartu As adalah...",
    opts: ["1/221", "4/52", "1/169", "2/52"],
    ans: 0,
    exp: "Banyak kartu As = 4. Menggunakan kombinasi: $\\frac{C(4,2)}{C(52,2)} = \\frac{6}{1326} = \\frac{1}{221}$."
  },
  {
    q: "Dua buah kartu diambil sekaligus dari satu dek kartu Bridge. Peluang terambilnya 1 kartu Hati dan 1 kartu Sekop adalah...",
    opts: ["13/102", "13/51", "1/16", "26/51"],
    ans: 0,
    exp: "Hati ada 13 dan Sekop ada 13. Maka $\\frac{C(13,1) \\times C(13,1)}{C(52,2)} = \\frac{13 \\times 13}{1326} = \\frac{169}{1326} = \\frac{13}{102}$."
  }
];

let idxSoal = 0;
let skorKuis = 0;

function renderSoal() {
  const s = soalKuis[idxSoal];
  document.getElementById('q-progress').textContent = `Soal ${idxSoal + 1} / ${soalKuis.length}`;
  document.getElementById('q-bar').style.width = `${((idxSoal + 1) / soalKuis.length) * 100}%`;
  document.getElementById('q-title').textContent = s.q;
  document.getElementById('q-explain').classList.add('hidden');
  document.getElementById('q-next').classList.add('hidden');

  const box = document.getElementById('q-options');
  box.innerHTML = '';
  s.opts.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'q-opt';
    b.textContent = opt;
    b.onclick = () => jawabSoal(i, b);
    box.appendChild(b);
  });
}

function jawabSoal(pilih, btn) {
  const s = soalKuis[idxSoal];
  document.querySelectorAll('.q-opt').forEach(b => b.disabled = true);
  const expBox = document.getElementById('q-explain');
  expBox.classList.remove('hidden');

  if (pilih === s.ans) {
    btn.classList.add('benar');
    skorKuis += 25;
    document.getElementById('q-score').textContent = skorKuis;
    expBox.innerHTML = `🎉 <strong>Benar!</strong> ${s.exp}`;
    tembakConfetti();
  } else {
    btn.classList.add('salah');
    document.querySelectorAll('.q-opt')[s.ans].classList.add('benar');
    expBox.innerHTML = `💡 <strong>Pembahasan:</strong> ${s.exp}`;
  }
  if (window.MathJax) MathJax.typesetPromise();
  document.getElementById('q-next').classList.remove('hidden');
}

function lanjutSoal() {
  idxSoal++;
  if (idxSoal < soalKuis.length) {
    renderSoal();
  } else {
    tembakConfetti();
    document.getElementById('quiz-box').innerHTML = `
      <div style="text-align:center; padding: 1.5rem;">
        <h2>🏆 Latihan Selesai!</h2>
        <p style="margin: 1rem 0; font-size: 1.25rem;">Skor Akhir Kamu: <strong style="color:#00f2fe">${skorKuis} / 100</strong></p>
        <button class="btn-glow" onclick="location.reload()">Ulangi Latihan 🔄</button>
      </div>
    `;
  }
}

// Efek Confetti
const cCanvas = document.getElementById('confetti-canvas');
const cCtx = cCanvas.getContext('2d');
let confettis = [];

function tembakConfetti() {
  cCanvas.width = window.innerWidth;
  cCanvas.height = window.innerHeight;
  const warna = ['#00f2fe', '#a855f7', '#f43f5e', '#fbbf24', '#10b981'];
  for (let i = 0; i < 80; i++) {
    confettis.push({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      vx: (Math.random() - 0.5) * 18,
      vy: (Math.random() - 0.7) * 18,
      size: Math.random() * 8 + 4,
      color: warna[Math.floor(Math.random() * warna.length)],
      alpha: 1
    });
  }
}

function animasiConfetti() {
  cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
  confettis.forEach((c, i) => {
    c.x += c.vx;
    c.y += c.vy;
    c.vy += 0.4;
    c.alpha -= 0.015;
    if (c.alpha <= 0) confettis.splice(i, 1);
    else {
      cCtx.globalAlpha = c.alpha;
      cCtx.fillStyle = c.color;
      cCtx.fillRect(c.x, c.y, c.size, c.size);
    }
  });
  cCtx.globalAlpha = 1;
  requestAnimationFrame(animasiConfetti);
}
animasiConfetti();

// Inisialisasi
initDiceMatrix();
renderSoal();