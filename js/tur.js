/* Mensetsu Navi — tur panduan pertama kali (revisi ahli media butir 1, 4 Des)
   Dua tur sorot, masing-masing tampil otomatis satu kali:
   - 'rak' : saat pertama kali tiba di rak bab setelah pre-test (buku, daftar bab, stempel, saran Navi, menu).
   - 'bab' : saat pertama kali membuka slide materi (daftar isi, pita bab, Romaji/Arti/suara, kotak "Supaya bisa lanjut",
             Kembali/Lanjut, kuis dan stempel).
   Layar diredupkan dan satu bagian disorot bergantian, dengan kartu berikon (dan ilustrasi kecil) di sebelahnya. Bisa dilewati
   (tombol Lewati atau Esc), maju/mundur dengan tombol atau panah. Diulang dari halaman Panduan: MN_TUR.ulang('rak'|'bab').
   Status di progres: S.tur = { rak: 1, bab: 1 }.
   Sasaran di dalam iframe rak dihitung dari kotak iframe + kotak elemen di dalamnya (buku Bab 1: MN_RAK_KOTAK(0) di rak.html).
   Sasaran yang tidak ada di layar dilewati; langkah bertanda `tetap` tampil di tengah dengan ilustrasinya.
   Animasi Rendah: sorotan dan kartu berpindah tanpa geser. */
(function () {
  var ST = window.MN_STORE, aktif = null, tunda = null;

  var IK = {
    navi: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
    buku: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/><path d="M9 7.5h7"/>',
    daftar: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
    stempel: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    sisi: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/><path d="M5.5 8h1M5.5 11h1"/>',
    pita: '<path d="M3 12h18"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/>',
    suara: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
    tugas: '<path d="M9 11.5V5a1.6 1.6 0 0 1 3.2 0v5.5"/><path d="M12.2 10V8.6a1.6 1.6 0 0 1 3.2 0V11"/><path d="M15.4 10.6a1.6 1.6 0 0 1 3.2 0V15a6 6 0 0 1-6 6h-1.2a5.4 5.4 0 0 1-4.3-2.2l-2.5-3.4a1.7 1.7 0 0 1 2.6-2.2L9 15"/>',
    panah: '<path d="M9 6l-6 6 6 6"/><path d="M15 6l6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  function ik(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IK[n] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tingkat() { return window.MN_APP && MN_APP.tingkatGerak ? MN_APP.tingkatGerak() : 'sedang'; }
  function S() { return ST.get(); }
  function sudah(j) { var t = S().tur; return !!(t && t[j]); }
  function tandai(j) { var s = S(); s.tur = s.tur || {}; s.tur[j] = 1; ST.save(); }

  /* ---------------------------------------------------------------- sasaran */
  function kotak(el) { if (!el) return null; var r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 ? { left: r.left, top: r.top, width: r.width, height: r.height } : null; }
  function q(sel) { return function () { return kotak(document.querySelector('#view ' + sel)); }; }
  function gabung() {
    var sels = Array.prototype.slice.call(arguments);
    return function () {
      var rs = sels.map(function (s) { return kotak(document.querySelector('#view ' + s)); }).filter(Boolean);
      if (!rs.length) return null;
      var x0 = Math.min.apply(0, rs.map(function (r) { return r.left; })), y0 = Math.min.apply(0, rs.map(function (r) { return r.top; })),
        x1 = Math.max.apply(0, rs.map(function (r) { return r.left + r.width; })), y1 = Math.max.apply(0, rs.map(function (r) { return r.top + r.height; }));
      return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
    };
  }
  function rakF() { return document.getElementById('rakf'); }
  function geser(r, f) { return r ? { left: r.left + f.left, top: r.top + f.top, width: r.width, height: r.height } : null; }
  function dalamRak(sel) {
    return function () {
      var f = rakF(), d; try { d = f.contentDocument; } catch (e) { return null; }
      var el = d && d.querySelector(sel); if (!el) return null;
      var cs = d.defaultView.getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.1) return null;
      return geser(kotak(el), f.getBoundingClientRect());
    };
  }
  function bukuRak() {
    var f = rakF(), w; try { w = f.contentWindow; } catch (e) { return null; }
    var r = w && w.MN_RAK_KOTAK && w.MN_RAK_KOTAK(0); if (!r) return null;   /* buku Bab 1 */
    var fr = f.getBoundingClientRect(), a = geser(r, fr);
    /* jaga di dalam layar (buku tepi bisa sedikit terpotong kamera) */
    var x0 = Math.max(8, a.left), y0 = Math.max(70, a.top), x1 = Math.min(innerWidth - 8, a.left + a.width), y1 = Math.min(innerHeight - 8, a.top + a.height);
    return x1 - x0 > 40 && y1 - y0 > 40 ? { left: x0, top: y0, width: x1 - x0, height: y1 - y0 } : null;
  }

  /* ---------------------------------------------------------------- isi tur */
  function nama() { return (S().name || '').split(' ')[0]; }
  var GBR_TUGAS = '<div class="tk-gbr tk-gbr-tugas" aria-hidden="true"><span class="tkg-ik">' + ik('tugas') + '</span><span class="tkg-t"><b>Supaya bisa lanjut</b><i>Buka semua kartu: ketuk setiap kartu…</i></span><em>2/5</em></div>';
  var GBR_KUIS = '<div class="tk-gbr tk-gbr-kuis" aria-hidden="true"><span class="tkg-hanko jp">済</span><span class="tkg-t"><b>Skor 80 atau lebih</b><i>= satu stempel bab</i></span></div>';
  var ULANG = 'Tur ini bisa diulang kapan saja dari menu ☰ › Panduan.', ULANG_BAB = 'Tur ini bisa diulang kapan saja dari Panduan (tombol ? di kanan atas).';
  function langkahRak() {
    return [
      { ik: 'navi', tetap: true, sambut: 'pose_melambai', judul: 'Hai' + (nama() ? ', ' + nama() : '') + '! Ini rak bab-mu', teks: 'Kenalan dulu dengan bagian penting di layar ini. Tur ini singkat, bisa dilewati, dan bisa diulang dari menu ☰ › Panduan.', maju: 'Mulai tur' },
      { ik: 'buku', sasaran: bukuRak, judul: 'Satu buku, satu bagian belajar', teks: 'Ketuk sampul buku untuk melihat isinya, lalu tekan Buka bab. Bab 1–6 boleh dipelajari dengan urutan bebas. Buku bergembok terbuka setelah syaratnya terpenuhi.' },
      { ik: 'daftar', sasaran: dalamRak('#tl'), judul: 'Daftar bab', teks: 'Cara lain memilih buku. Tandanya menunjukkan kemajuanmu; cap 済 berarti stempel bab itu sudah kamu dapat.' },
      { ik: 'stempel', sasaran: dalamRak('header .pill'), judul: 'Stempel 済 milikmu', teks: 'Skor kuis bab minimal 80 memberi satu stempel. Enam stempel membuka Simulasi Mensetsu, lalu Post-test dan Rapor.' },
      { ik: 'navi', sasaran: function () { var s = document.getElementById('navi-saran'); return s && !s.hidden ? kotak(s) : null; }, judul: 'Saran Navi', teks: 'Navi menyarankan bagian yang sebaiknya kamu kerjakan berikutnya. Tekan tombolnya untuk langsung ke sana.' },
      { ik: 'menu', sasaran: dalamRak('#menubtn'), judul: 'Menu', teks: 'Semua bagian ada di sini: bab, Simulasi, Rapor, sumber belajar, Pengaturan (Romaji, Arti, Animasi), dan Panduan lengkap.', catatan: ULANG, maju: 'Mulai belajar' }
    ];
  }
  function langkahBab() {
    return [
      { ik: 'sisi', sasaran: gabung('.side', '.sd-togel'), judul: 'Daftar isi bab', teks: 'Semua pelajaran dan slide bab ini. Centang ✓ berarti slide selesai. Klik judul untuk pindah. Tombol « menutup daftar ini supaya layar lebih lega.' },
      { ik: 'pita', gulir: true, sasaran: q('.pita'), judul: 'Pita bab', teks: 'Posisimu di bab ini. Tiap titik satu slide; titik terisi sudah kamu pelajari. Klik titik untuk pindah. Angka di kanan: bagian bab yang sudah dipelajari.' },
      { ik: 'suara', sasaran: gabung('.appbar .gtog', '.appbar .ab-bantu'), judul: 'Romaji, Arti, suara, dan Panduan', teks: 'Matikan Romaji atau Arti untuk menguji diri. Tombol speaker memutar narasi slide (pintasan: spasi). Tombol ? membuka Panduan lengkap.' },
      { ik: 'tugas', gulir: true, tetap: true, gambar: GBR_TUGAS, sasaran: q('.ix-slide .tugas'), judul: 'Supaya bisa lanjut', teks: 'Di slide aktivitas, kotak ini menjelaskan yang harus kamu lakukan beserta kemajuannya. Ketuk langkahnya untuk menuju bagian itu.' },
      { ik: 'panah', sasaran: q('.screen > .bottombar'), judul: 'Kembali dan Lanjut', teks: 'Pindah slide di sini atau dengan tombol panah ← → di keyboard. Lanjut bergembok berarti aktivitas belum selesai; tekan untuk melihat bagian yang belum.' },
      { ik: 'stempel', gulir: true, gambar: GBR_KUIS, sasaran: q('.pita .pb-dot.kuis'), tetap: true, judul: 'Kuis dan stempel 済', teks: 'Titik terakhir pita adalah kuis bab: 10 soal. Skor 80 atau lebih memberi stempel 済. Belum 80? Ulangi dengan soal yang berbeda.', catatan: ULANG_BAB, maju: 'Mulai belajar' }
    ];
  }
  var JUDUL = { rak: 'Tur rak bab', bab: 'Tur layar materi' };

  /* ---------------------------------------------------------------- tampilan */
  function mulai(jenis) {
    if (aktif) return;
    var L = (jenis === 'rak' ? langkahRak() : langkahBab()).filter(function (l) { return l.tetap || (l.sasaran && l.sasaran()); });
    if (L.length < 2) return;
    var t = tingkat(), el = document.createElement('div');
    el.className = 'tur tur-' + t; el.setAttribute('role', 'presentation');
    el.innerHTML = '<div class="tur-sorot"></div><div class="tur-kartu" role="dialog" aria-modal="true" aria-labelledby="tur-j" aria-describedby="tur-p" tabindex="-1"></div>';
    document.body.appendChild(el);
    var sorot = el.firstChild, kartu = el.lastChild, i = 0, raf = 0;
    aktif = { jenis: jenis, el: el, tutup: tutup };
    document.documentElement.classList.add('tur-on');

    function isi() {
      var l = L[i], akhir = i === L.length - 1;
      kartu.innerHTML =
        '<div class="tk-kepala"><span class="tk-ik">' + ik(l.ik) + '</span><span class="tk-no">' + esc(JUDUL[jenis]) + ' · <b>' + (i + 1) + '</b> dari ' + L.length + '</span>' +
          (akhir ? '' : '<button type="button" class="tk-x" data-a="lewati">Lewati' + ik('x') + '</button>') + '</div>' +
        (l.sambut ? '<img class="tk-navi" src="assets/navi/' + l.sambut + '.webp" alt="">' : '') +
        '<h3 id="tur-j">' + esc(l.judul) + '</h3><p id="tur-p">' + esc(l.teks) + '</p>' + (l.gambar || '') +
        (l.catatan ? '<p class="tk-cat">' + esc(l.catatan) + '</p>' : '') +
        '<div class="tk-kaki"><span class="tk-titik" aria-hidden="true">' + L.map(function (_, k) { return '<i' + (k === i ? ' class="on"' : k < i ? ' class="lw"' : '') + '></i>'; }).join('') + '</span>' +
          (i ? '<button type="button" class="btn ghost tk-b" data-a="kembali">Kembali</button>' : '') +
          '<button type="button" class="btn tk-b" data-a="maju">' + esc(l.maju || 'Lanjut') + '</button></div>';
      kartu.classList.toggle('sambut', !!l.sambut);
      var r = l.gulir && l.sasaran && l.sasaran();   /* sasaran di dalam isi slide bisa di luar layar: gulir dulu, lalu ukur */
      if (r && (r.top < 72 || r.top + Math.min(r.height, 200) > innerHeight - 90)) window.scrollTo({ top: Math.max(0, scrollY + r.top - innerHeight / 3), behavior: 'instant' });
      tempatkan(true);
      var b = kartu.querySelector('[data-a="maju"]'); try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); }
    }
    function tempatkan(baru) {
      var l = L[i], r = l.sasaran && l.sasaran(), vw = innerWidth, vh = innerHeight, m = 16, gap = 18, pad = 8;
      if (r) {
        var x0 = Math.max(4, r.left - pad), y0 = Math.max(4, r.top - pad), x1 = Math.min(vw - 4, r.left + r.width + pad), y1 = Math.min(vh - 4, r.top + r.height + pad);
        r = { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
        sorot.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
        sorot.classList.remove('kosong');
      } else {
        sorot.style.cssText = 'left:' + vw / 2 + 'px;top:' + vh / 2 + 'px;width:0;height:0';
        sorot.classList.add('kosong');
      }
      /* kartu ikut skala --z kerangka belajar (layar lebar); posisi CSS di dalam elemen ber-zoom dikali zoom, jadi dibagi z */
      var z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1;
      if (baru) kartu.classList.remove('masuk');
      var kr = kartu.getBoundingClientRect(), cw = kr.width, ch = kr.height, x, y, sisi = 'tengah', a = 0;
      function jepit(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
      if (r) {
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2, tinggi = r.height > r.width * 1.3;
        var calon = tinggi ? ['kanan', 'kiri', 'bawah', 'atas'] : r.width > vw * 0.45 ? ['atas', 'bawah', 'kanan', 'kiri'] : ['bawah', 'kanan', 'kiri', 'atas'];
        for (var c = 0; c < calon.length && sisi === 'tengah'; c++) {
          var s = calon[c];
          if (s === 'kanan' && r.left + r.width + gap + cw <= vw - m) { sisi = s; x = r.left + r.width + gap; y = jepit(cy - ch / 2, m, vh - ch - m); }
          else if (s === 'kiri' && r.left - gap - cw >= m) { sisi = s; x = r.left - gap - cw; y = jepit(cy - ch / 2, m, vh - ch - m); }
          else if (s === 'bawah' && r.top + r.height + gap + ch <= vh - m) { sisi = s; y = r.top + r.height + gap; x = jepit(cx - cw / 2, m, vw - cw - m); }
          else if (s === 'atas' && r.top - gap - ch >= m) { sisi = s; y = r.top - gap - ch; x = jepit(cx - cw / 2, m, vw - cw - m); }
        }
        if (sisi === 'kanan' || sisi === 'kiri') a = jepit(cy - y, 22, ch - 22);
        else if (sisi !== 'tengah') a = jepit(cx - x, 22, cw - 22);
      }
      if (sisi === 'tengah') { x = (vw - cw) / 2; y = (vh - ch) / 2; }
      kartu.dataset.sisi = sisi; kartu.style.setProperty('--a', (a / z).toFixed(1) + 'px');
      kartu.style.left = (x / z).toFixed(1) + 'px'; kartu.style.top = (y / z).toFixed(1) + 'px';
      if (baru) { void kartu.offsetWidth; kartu.classList.add('masuk'); }
    }
    function ulangTempat() { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { tempatkan(false); }); }
    function ke(n) { if (n < 0) return; if (n >= L.length) return tutup(true); i = n; isi(); }
    function tutup(selesai) {
      if (!aktif) return;
      tandai(jenis); aktif = null;
      removeEventListener('resize', ulangTempat); removeEventListener('scroll', ulangTempat, true);
      document.removeEventListener('keydown', kunci, true); removeEventListener('hashchange', pindah);
      document.documentElement.classList.remove('tur-on');
      el.classList.add('keluar'); setTimeout(function () { el.remove(); }, t === 'rendah' ? 0 : 260);
      if (!selesai && window.MN_APP) MN_APP.toast('Tur dilewati. Buka lagi kapan saja dari ' + (jenis === 'rak' ? 'menu ☰ › Panduan.' : 'Panduan (tombol ? di kanan atas).'));
    }
    function pindah() { tutup(true); }
    function kunci(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutup(false); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); ke(i + 1); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); ke(i - 1); return; }
      if (e.key === 'Tab') {   /* fokus tetap di dalam kartu */
        var bs = kartu.querySelectorAll('button'); if (!bs.length) return;
        var f = bs[0], z = bs[bs.length - 1];
        if (e.shiftKey && document.activeElement === f) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); f.focus(); }
        else if (!kartu.contains(document.activeElement)) { e.preventDefault(); f.focus(); }
        return;
      }
      if (!kartu.contains(e.target) || !/^(Enter| )$/.test(e.key)) { e.stopPropagation(); }   /* tombol lain tidak sampai ke layar di bawah */
    }
    kartu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return;
      var a = b.dataset.a; if (a === 'maju') ke(i + 1); else if (a === 'kembali') ke(i - 1); else tutup(false);
    });
    el.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
    addEventListener('resize', ulangTempat); addEventListener('scroll', ulangTempat, true);
    document.addEventListener('keydown', kunci, true); addEventListener('hashchange', pindah);
    isi();
  }

  /* ---------------------------------------------------------------- pemicu */
  function rakTampil() { var r = document.getElementById('rak'); return r && !r.hidden && /^#\/rak/.test(location.hash); }
  /* dipanggil app.js saat rak siap / ditampilkan lagi */
  function cobaRak() {
    if (aktif || !rakTampil()) return;
    var ulang = tunda === 'rak'; if (!ulang && (sudah('rak') || !S().pre)) return;
    setTimeout(function () {
      if (aktif || !rakTampil() || document.querySelector('.drawer')) return;
      var f = rakF(), w; try { w = f.contentWindow; } catch (e) { return; }
      if (!w || !w.document || !w.document.querySelector('.loader.gone')) return;
      tunda = null; mulai('rak');
    }, 1100);
  }
  /* dipanggil app.js setelah slide materi digambar */
  function cobaBab(coba) {
    if (aktif) return;
    var ulang = tunda === 'bab'; if (!ulang && sudah('bab')) return;
    var h = location.hash;
    setTimeout(function () {
      if (aktif || location.hash !== h || document.querySelector('.drawer')) return;
      var v = document.getElementById('view');
      if (v.inert || v.hidden || !v.querySelector('.pita')) { if ((coba || 0) < 6) cobaBab((coba || 0) + 1); return; }
      tunda = null; mulai('bab');
    }, coba ? 500 : 900);
  }
  /* dari halaman Panduan: pindah ke layarnya lalu mulai tur (meski sudah pernah) */
  function ulang(jenis, tujuan) {
    tunda = jenis;
    if (location.hash === tujuan) { if (jenis === 'rak') cobaRak(); else cobaBab(); }
    else location.hash = tujuan;
  }
  window.MN_TUR = { cobaRak: cobaRak, cobaBab: cobaBab, ulang: ulang, aktif: function () { return !!aktif; }, tunda: function () { return tunda; } };
})();
