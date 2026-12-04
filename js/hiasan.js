/* Mensetsu Navi 面接ナビ — hiasan jatuh di layar kuis bab: kelopak sakura, daun momiji, daun hijau, debu cahaya.
   - Satu kanvas tetap di atas layar (pointer-events: none). Setiap hiasan = gambar kecil yang dibuat sekali (sprite), lalu
     digambar dengan drawImage + setTransform: putaran, "membalik" (skala x = cos fase, sisi belakang sedikit lebih gelap),
     goyang kiri-kanan, angin yang berubah pelan dan sesekali berhembus. ±25 hiasan, jadi ringan dan stabil 60 fps.
   - Kelopak menghindar sedikit dari kursor. ledak(x, y) menyemburkan kelopak dari satu titik (jawaban tepat), hembus()
     menyapu semua hiasan ke samping (pindah soal).
   - Loop yang sama menggeser lapisan latar mengikuti kursor (paralaks, dihaluskan), jadi tidak ada loop kedua.
   - Berhenti sendiri bila layar kuis sudah tidak tampil atau tab disembunyikan. Level animasi Rendah: tidak dijalankan;
     Sedang: separuh jumlah hiasan, tanpa dorongan kursor dan paralaks latar; Tinggi: penuh.
   API: MN_HIASAN.mulai(lapisan, elParalaks) · berhenti() · ledak(x, y, n) · hujan(n) · hembus(arah) */
(function () {
  'use strict';
  var cv = null, g = null, W = 0, H = 0, DPR = 1, raf = 0, lalu = 0, waktu = 0, cek = 0;
  var lapisan = null, kunci = '', P = [], B = [], spr = {}, gust = 0, gustArah = 1;
  var kursor = { x: -9999, y: -9999 }, par = { el: null, x: 0, y: 0, tx: 0, ty: 0 };

  /* level animasi (kelas <html> dari app.js): Rendah = tidak dijalankan; Sedang = separuh hiasan, tanpa dorongan kursor dan
     tanpa paralaks latar; Tinggi = penuh */
  function kurang() { return document.documentElement.classList.contains('gerak-kurang'); }
  function penuh() { return document.documentElement.classList.contains('gerak-tinggi'); }
  function acak(a, b) { return a + Math.random() * (b - a); }
  function pilih(a) { return a[Math.floor(Math.random() * a.length)]; }
  function gelap(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    return 'rgb(' + Math.round(r * k) + ',' + Math.round(gg * k) + ',' + Math.round(b * k) + ')';
  }

  /* ---------- sprite: digambar sekali per bentuk + warna (64 × 64 px) ---------- */
  function bentuk(c, nama, warna, belakang) {
    var x = c.getContext('2d'), w = belakang ? gelap(warna, 0.86) : warna;
    x.clearRect(0, 0, 64, 64);
    if (nama === 'cahaya') {
      var rg = x.createRadialGradient(32, 32, 0, 32, 32, 30);
      rg.addColorStop(0, warna); rg.addColorStop(0.25, warna); rg.addColorStop(0.6, 'rgba(255,255,255,0.25)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = rg; x.beginPath(); x.arc(32, 32, 30, 0, Math.PI * 2); x.fill();
      return;
    }
    x.beginPath();
    if (nama === 'kelopak') {   /* kelopak sakura: pangkal di bawah, ujung bertakik di atas */
      x.moveTo(32, 60);
      x.bezierCurveTo(9, 47, 7, 18, 21, 8);
      x.quadraticCurveTo(27, 5, 32, 14);
      x.quadraticCurveTo(37, 5, 43, 8);
      x.bezierCurveTo(57, 18, 55, 47, 32, 60);
      var lg = x.createLinearGradient(32, 60, 32, 6);
      lg.addColorStop(0, belakang ? gelap('#FFF1F5', 0.9) : '#FFF4F7'); lg.addColorStop(0.55, w); lg.addColorStop(1, w);
      x.fillStyle = lg; x.fill();
      x.strokeStyle = 'rgba(214,120,150,0.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(32, 56); x.quadraticCurveTo(31, 36, 32, 18); x.stroke();
    } else if (nama === 'momiji') {   /* daun momiji: tujuh cuping memancar dari pangkal */
      var cx = 32, cy = 38, sudut = [-112, -72, -36, 0, 36, 72, 112], pj = [15, 21, 25, 27, 25, 21, 15];
      for (var i = 0; i < sudut.length; i++) {
        var a = sudut[i] * Math.PI / 180, ax = cx + Math.sin(a) * pj[i], ay = cy - Math.cos(a) * pj[i];
        var a0 = (i ? (sudut[i - 1] + sudut[i]) / 2 : sudut[0] - 28) * Math.PI / 180, r0 = 7;
        var ix = cx + Math.sin(a0) * r0, iy = cy - Math.cos(a0) * r0;
        if (!i) x.moveTo(ix, iy); else x.lineTo(ix, iy);
        x.quadraticCurveTo(cx + Math.sin(a - 0.22) * pj[i] * 0.75, cy - Math.cos(a - 0.22) * pj[i] * 0.75, ax, ay);
        x.quadraticCurveTo(cx + Math.sin(a + 0.22) * pj[i] * 0.75, cy - Math.cos(a + 0.22) * pj[i] * 0.75, cx + Math.sin(a + 0.3) * r0, cy - Math.cos(a + 0.3) * r0);
      }
      x.closePath(); x.fillStyle = w; x.fill();
      x.strokeStyle = 'rgba(90,20,0,0.25)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(32, 62); x.lineTo(32, 38); x.stroke();
    } else {   /* daun hijau: lonjong dengan tulang daun */
      x.moveTo(32, 4); x.bezierCurveTo(54, 18, 50, 46, 32, 60); x.bezierCurveTo(14, 46, 10, 18, 32, 4);
      x.fillStyle = w; x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(32, 58); x.lineTo(32, 10); x.stroke();
    }
  }
  function sprite(nama, warna, belakang) {
    var k = nama + warna + (belakang ? 'b' : '');
    if (!spr[k]) { var c = document.createElement('canvas'); c.width = c.height = 64; bentuk(c, nama, warna, belakang); spr[k] = c; }
    return spr[k];
  }

  /* ---------- hiasan ---------- */
  var UKUR = { kelopak: [8, 17], momiji: [13, 23], daun: [10, 18], cahaya: [5, 15] };
  var JATUH = { kelopak: [26, 58], momiji: [30, 62], daun: [26, 52], cahaya: [-10, 8] };
  function pilihLapis() {
    var r = Math.random(), t = 0;
    for (var i = 0; i < lapisan.length; i++) { t += lapisan[i].n; if (r <= t) return lapisan[i]; }
    return lapisan[lapisan.length - 1];
  }
  function baru(atas) {
    var L = pilihLapis(), z = Math.random(), nama = L.bentuk, u = UKUR[nama], j = JATUH[nama], wr = pilih(L.warna);
    var s = (u[0] + (u[1] - u[0]) * z) * acak(0.85, 1.15);
    return {
      nama: nama, a1: sprite(nama, wr), a2: sprite(nama, wr, true), s: s, z: z,
      x: acak(-40, W + 40), y: atas ? acak(-H * 0.35, -s) : acak(-s, H),
      vy: (j[0] + (j[1] - j[0]) * z) * acak(0.8, 1.2), rot: acak(0, 6.28), vr: acak(-1.4, 1.4),
      fl: acak(0, 6.28), vf: nama === 'cahaya' ? 0 : acak(1.4, 3.6), sw: acak(0, 6.28), vs: acak(0.5, 1.3), amp: acak(8, 26),
      al: nama === 'cahaya' ? acak(0.35, 0.8) : acak(0.72, 0.95), tw: acak(0.8, 2.2), fx: 0, fy: 0
    };
  }
  function jumlah() { var n = Math.max(14, Math.min(34, Math.round(W * H / 34000))); return penuh() ? n : Math.round(n * 0.5); }

  function ukur() {
    if (!cv) return;
    DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }
  function siapkan() {
    if (cv) return;
    cv = document.createElement('canvas'); cv.id = 'hiasan'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv); g = cv.getContext('2d'); ukur();
    addEventListener('resize', function () { if (raf) ukur(); });
    addEventListener('pointermove', function (e) {
      kursor.x = e.clientX; kursor.y = e.clientY;
      par.tx = e.clientX / Math.max(1, W) - 0.5; par.ty = e.clientY / Math.max(1, H) - 0.5;
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) jeda(); else if (lapisan && !raf) jalan(); });
  }

  function langkah(now) {
    raf = 0;
    var dt = Math.min(0.05, Math.max(0, (now - lalu) / 1000)); lalu = now; waktu += dt;
    /* layar kuis sudah ditinggalkan (pindah halaman, kembali ke rak): berhenti sendiri */
    if (++cek % 20 === 0 && !document.querySelector('#view:not([hidden]) .screen.kj')) { berhenti(); return; }
    gust *= Math.exp(-dt * 1.4);
    var angin = (14 + 10 * Math.sin(waktu * 0.21) + 18 * Math.pow(Math.max(0, Math.sin(waktu * 0.37)), 8)) * (lapisan[0].angin || 1) + gust * gustArah, dorong = penuh();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    for (var i = 0; i < P.length; i++) {
      var p = P[i], cahaya = p.nama === 'cahaya';
      p.sw += p.vs * dt;
      /* kursor mendorong pelan hiasan di dekatnya */
      var dx = p.x - kursor.x, dy = p.y - kursor.y, d2 = dx * dx + dy * dy;
      if (dorong && d2 < 14400 && d2 > 1) { var d = Math.sqrt(d2), k = (1 - d / 120) * 260 * dt; p.fx += dx / d * k; p.fy += dy / d * k * 0.6; }
      p.fx *= Math.exp(-dt * 2.6); p.fy *= Math.exp(-dt * 2.6);
      p.x += ((cahaya ? 0.25 : 0.55 + 0.45 * p.z) * angin + Math.cos(p.sw) * p.amp * p.vs + p.fx) * dt;
      p.y += (p.vy + p.fy + (cahaya ? Math.sin(p.sw * 0.7) * 6 : 0)) * dt;
      p.rot += p.vr * dt; p.fl += p.vf * dt;
      if (p.y > H + 30 || p.x > W + 60 || p.x < -60 || (cahaya && p.y < -40)) {
        var q = baru(true); if (cahaya) { q.y = acak(0, H); q.x = angin > 0 ? -20 : W + 20; } else if (p.x > W + 60) { q.x = -30; q.y = acak(-20, H * 0.6); }
        P[i] = q; continue;
      }
      var sx = cahaya ? 1 : Math.cos(p.fl), c = Math.cos(p.rot), s = Math.sin(p.rot), ab = Math.abs(sx) < 0.16 ? (sx < 0 ? -0.16 : 0.16) : sx;
      g.globalAlpha = cahaya ? p.al * (0.55 + 0.45 * Math.sin(waktu * p.tw + p.sw)) : p.al;
      g.setTransform(DPR * c * ab, DPR * s * ab, -DPR * s, DPR * c, DPR * p.x, DPR * p.y);
      g.drawImage(sx < 0 ? p.a2 : p.a1, -p.s / 2, -p.s / 2, p.s, p.s);
    }
    /* semburan (jawaban tepat): gravitasi, hambatan udara, memudar di 40 % akhir umurnya */
    for (var j = B.length - 1; j >= 0; j--) {
      var b = B[j]; b.t += dt;
      if (b.t >= b.umur) { B.splice(j, 1); continue; }
      b.vx *= Math.exp(-dt * 1.6); b.vy = b.vy * Math.exp(-dt * 1.6) + 420 * dt;
      b.x += b.vx * dt + Math.cos(b.sw += dt * 3) * 18 * dt; b.y += b.vy * dt; b.rot += b.vr * dt; b.fl += b.vf * dt;
      var bsx = Math.cos(b.fl), bab = Math.abs(bsx) < 0.16 ? (bsx < 0 ? -0.16 : 0.16) : bsx, bc = Math.cos(b.rot), bs = Math.sin(b.rot), r = b.t / b.umur;
      g.globalAlpha = r < 0.6 ? 1 : 1 - (r - 0.6) / 0.4;
      g.setTransform(DPR * bc * bab, DPR * bs * bab, -DPR * bs, DPR * bc, DPR * b.x, DPR * b.y);
      g.drawImage(bsx < 0 ? b.a2 : b.a1, -b.s / 2, -b.s / 2, b.s, b.s);
    }
    g.globalAlpha = 1;
    /* paralaks latar: mengejar posisi kursor dengan halus */
    if (par.el) {
      var kk = 1 - Math.exp(-dt * 3.2), tx = dorong ? par.tx : 0, ty = dorong ? par.ty : 0; par.x += (tx - par.x) * kk; par.y += (ty - par.y) * kk;
      par.el.style.transform = 'translate3d(' + (par.x * -16).toFixed(2) + 'px,' + (par.y * -9).toFixed(2) + 'px,0)';
    }
    raf = requestAnimationFrame(langkah);
  }
  function jalan() { if (raf || !lapisan) return; lalu = performance.now(); raf = requestAnimationFrame(langkah); }
  function jeda() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function berhenti() {
    jeda(); lapisan = null; kunci = ''; P = []; B = []; par.el = null;
    if (cv) { cv.classList.remove('on'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); }
  }

  window.MN_HIASAN = {
    /* lapisan: [{ bentuk: 'kelopak'|'momiji'|'daun'|'cahaya', warna: ['#hex', …], n: bagian 0–1, angin?: pengali }] */
    mulai: function (lap, elParalaks) {
      if (kurang() || !lap || !lap.length) { berhenti(); return; }
      siapkan();
      par.el = elParalaks || null;
      var k = JSON.stringify(lap) + penuh();   /* level berganti: jumlah hiasan disusun ulang */
      if (k !== kunci) { kunci = k; lapisan = lap; ukur(); P = []; for (var i = 0, n = jumlah(); i < n; i++) P.push(baru(false)); }
      cv.classList.add('on'); jalan();
    },
    berhenti: berhenti,
    ledak: function (x, y, n) {
      if (!lapisan || !raf) return;
      var L = lapisan.filter(function (l) { return l.bentuk !== 'cahaya'; })[0] || lapisan[0];
      for (var i = 0; i < (n || 26); i++) {
        var a = -Math.PI / 2 + acak(-1.25, 1.25), v = acak(220, 520), wr = pilih(L.warna);
        B.push({ a1: sprite(L.bentuk, wr), a2: sprite(L.bentuk, wr, true), s: acak(9, 17), x: x + acak(-20, 20), y: y + acak(-8, 8),
          vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: acak(0, 6.28), vr: acak(-6, 6), fl: acak(0, 6.28), vf: acak(5, 10), sw: acak(0, 6.28), t: 0, umur: acak(1.2, 1.8) });
      }
    },
    /* hujan kelopak dari atas layar (jawaban tepat, lulus): lebih banyak dan lebih lama dari hiasan biasa */
    hujan: function (n) {
      if (!lapisan || !raf) return;
      var L = lapisan.filter(function (l) { return l.bentuk !== 'cahaya'; })[0] || lapisan[0];
      for (var i = 0; i < (n || 40); i++) {
        var wr = pilih(L.warna);
        B.push({ a1: sprite(L.bentuk, wr), a2: sprite(L.bentuk, wr, true), s: acak(10, 19), x: acak(-40, W + 40), y: acak(-H * 0.5, -20),
          vx: acak(-30, 50), vy: acak(40, 140), rot: acak(0, 6.28), vr: acak(-3, 3), fl: acak(0, 6.28), vf: acak(2.5, 6), sw: acak(0, 6.28), t: 0, umur: acak(2.4, 3.4) });
      }
    },
    hembus: function (arah) { gustArah = arah || -1; gust = 260; },
    aktif: function () { return !!raf; }
  };
})();
