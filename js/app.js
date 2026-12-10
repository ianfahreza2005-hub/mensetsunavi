/* Mensetsu Navi — kerangka aplikasi (router + layar).
   Rute (hash):
   #/mulai            layar pembuka (GLB-00)
   #/pre/0..11        pre-test (petunjuk, 10 soal terpilih, hasil)
   #/rak              rak bab 3D (beranda)
   #/bab/N/K          slide ke-K di Bab N (0 = sampul)
   #/kuis/N           kuis formatif Bab N
   #/sim/0..15        simulasi mensetsu
   #/post/0..21       post-test
   #/rapor            rapor kesiapan
   #/hal/GLB-0x       fitur global
   #/atur             pengaturan
   #/masuk #/lupa #/verifikasi #/lengkapi   masuk/daftar akun (js/masuk.js)
   #/akun #/privasi #/admin                 akun, data & privasi, daftar pengguna */
(function () {
  'use strict';
  var D = window.MN_DATA, ST = window.MN_STORE;
  var view = document.getElementById('view');
  var rakEl = document.getElementById('rak');
  var saranEl = document.getElementById('navi-saran');

  /* ------------------------------------------------------------ util */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function go(h) { location.hash = h; }
  function navi(name) { return 'assets/navi/' + name + '.webp'; }
  var IC = {
    jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', soal: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    perisai: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>', klik: '<path d="M9 4v8.5M9 12.5l-1.6-1.6a1.6 1.6 0 0 0-2.3 2.3l4.4 4.6A5 5 0 0 0 13 19.5h1a5 5 0 0 0 5-5V12a1.5 1.5 0 0 0-3 0v-.5a1.5 1.5 0 0 0-3 0V11a1.5 1.5 0 0 0-3 0V4a1.5 1.5 0 0 0-3 0"/>',
    ulang: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>', peta: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    orang: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', tim: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
    speaker: '<path d="M5 9v6h4l5 4V5L9 9H5z"/><path d="M17 9a4 4 0 0 1 0 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M10 17h4"/>',
    quote: '<path d="M9 7H5v6h4v-2a4 4 0 0 1-4 4M19 7h-4v6h4v-2a4 4 0 0 1-4 4"/>', bantu: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.5"/><path d="M12 16.8h.01"/>', kartu: '<rect x="3" y="6" width="13" height="14" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/>', play: '<path d="M8 5v14l11-7z" fill="currentColor"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>'; }
  var SG = '<svg class="sg" aria-hidden="true"><defs><pattern id="sgp" width="48" height="24" patternUnits="userSpaceOnUse"><g fill="none" stroke="#fff" stroke-width="1.4"><circle cx="24" cy="24" r="21"/><circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="7"/><circle cx="0" cy="12" r="21"/><circle cx="0" cy="12" r="14"/><circle cx="48" cy="12" r="21"/><circle cx="48" cy="12" r="14"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#sgp)"/></svg>';
  var toastT;
  function toast(msg) {
    var t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2800);
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ------------------------------------------------------------ suara: rekaman bila ada, jika tidak suara bawaan peramban */
  var curAudio = null;
  function stopVoice() { if (curAudio) { curAudio.pause(); curAudio = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }
  function speak(code, text, dir) {
    stopVoice();
    var a = new Audio('assets/audio/' + (dir || 'narasi') + '/' + code + '.mp3');
    curAudio = a;
    a.addEventListener('error', function () {
      if (curAudio !== a || !window.speechSynthesis || !text) return;
      var u = new SpeechSynthesisUtterance(text.replace(/[「」]/g, '')); u.lang = 'id-ID'; u.rate = ST.set().kec === 'pelan' ? 0.8 : 1;
      speechSynthesis.speak(u);
    });
    a.play().catch(function () {});
  }

  /* GLB-07: Kata Mutiara diucapkan Navi (assets/audio/mutiara/B<bab>.mp3 bila ada, jika belum suara bawaan peramban) */
  function sayMutiara(bab, teks) { speak('B' + bab, teks, 'mutiara'); }

  /* ------------------------------------------------------------ bagian bersama */
  function blocks(list, code) {
    if (window.MN_IX) return MN_IX.blocks(code || '', list);
    var html = '', items = '';
    function flush() { if (items) { html += '<ul class="items">' + items + '</ul>'; items = ''; } }
    (list || []).forEach(function (b) {
      if (b.li != null) {
        items += '<li class="l' + (b.lvl || 0) + '">' + (b.num ? '<span class="n">' + esc(b.num.replace('.', '')) + '</span>' : '') + '<span>' + md(b.li) + '</span></li>';
        return;
      }
      flush();
      if (b.p != null) html += '<p>' + md(b.p) + '</p>';
      else if (b.table) {
        html += '<div class="tbl"><table>' + b.table.map(function (r, i) {
          return '<tr>' + r.map(function (c) { return i === 0 ? '<th>' + md(c) + '</th>' : '<td>' + md(c) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</table></div>';
      }
    });
    flush();
    return html;
  }
  /* "B3-04" -> { href, judul, bab, k } untuk tautan Pelajari / Petunjuk; null bila kode tidak dikenal */
  function slideLink(kode) {
    var sl = D.slides[kode]; if (!sl) return null;
    for (var n = 0; n < D.bab.length; n++) { var k = D.bab[n].slides.indexOf(kode); if (k >= 0) return { href: '#/bab/' + D.bab[n].no + '/' + k, judul: sl.title.replace(/^Aktivitas:\s*/, ''), bab: D.bab[n].no, k: k }; }
    return /^GLB/.test(kode) ? { href: '#/hal/' + kode, judul: sl.title, bab: 0, k: -1 } : null;
  }
  /* teks umpan balik naskah kadang memuat kode slide ("Pelajari lagi: B2-04 Houkoku", "(B1-05, B1-06)"); peserta tidak boleh melihat
     kode slide, jadi kode diganti judul slide yang bisa diklik. Masukan sudah di-escape. */
  /* kode slide di teks (mis. "Pelajari lagi: B1-09 Persiapan 3.") diganti tautan berjudul lengkap. Kata-kata sesudah kode
     yang merupakan bagian judul ikut dibuang (sampai tanda baca), supaya judul tidak tampil dua kali ("… Mental 3."). */
  function tanpaKode(t) {
    t = String(t);
    var out = '', last = 0, re = /\bB\d-\d\d\b/g, m;
    while ((m = re.exec(t))) {
      var l = slideLink(m[0]); if (!l) continue;
      var j = re.lastIndex, judul = l.judul.toLowerCase(), w, HURUF = /[A-Za-z0-9À-ɏ぀-ヿ一-鿿]/;
      var sela = /^\s+/.exec(t.slice(j)), s2 = sela ? t.slice(j + sela[0].length).toLowerCase() : '', n = 0;
      while (n < s2.length && n < judul.length && s2[n] === judul[n]) n++;   /* awalan judul yang ditulis ulang di teks */
      if (n < s2.length && HURUF.test(s2[n]) && n && HURUF.test(s2[n - 1])) n = s2.lastIndexOf(' ', n) + 1;   /* jangan memotong kata */
      if (n >= 3) j += sela[0].length + n;
      else while ((w = /^\s+(\S+)/.exec(t.slice(j)))) {   /* cadangan: kata demi kata yang ada di judul (mis. "B2-04 Houkoku.") */
        var inti = w[1].replace(/[.,;:!?”"’)]+$/, ''), tanda = w[1].slice(inti.length);
        if (!inti || /^(dan|atau|s\.d)$/i.test(inti) || judul.indexOf(inti.toLowerCase()) < 0) break;
        j += w[0].length - tanda.length;
        if (tanda) break;
      }
      out += t.slice(last, m.index) + '<a href="' + l.href + '">' + esc(l.judul) + '</a>';
      last = j; re.lastIndex = j;
    }
    return out + t.slice(last);
  }
  /* versi teks biasa (untuk isi tombol/pilihan): kode slide diganti judulnya dalam tanda petik */
  function tanpaKodeTeks(t) {
    return String(t).replace(/\b(B\d-\d\d)\b/g, function (m, kode) { var l = slideLink(kode); return l ? '“' + l.judul + '”' : m; });
  }
  /* daftar tautan judul slide dari teks berisi kode (mis. acuan "B4-04, B4-10") */
  function tautanAcuan(txt) {
    return (String(txt).match(/B\d-\d\d/g) || []).filter(function (c, i, a) { return a.indexOf(c) === i; })
      .map(function (c) { var l = slideLink(c); return l ? '<a href="' + l.href + '">' + esc(l.judul) + '</a>' : ''; }).filter(Boolean).join(' · ');
  }
  /* pose Navi yang muncul setelah menjawab dimuat lebih dulu, supaya gambarnya tidak kosong sesaat saat berganti */
  ['exp_berpikir', 'pose_jempol', 'pose_semangat', 'exp_senang'].forEach(function (n) { var im = new Image(); im.src = navi(n); });
  function naviSay(code, text, pose, nobtn) {
    if (!text || /^tidak ada/i.test(text)) return '';
    return '<div class="navi-say"><img src="' + navi(pose || 'exp_senang') + '" alt="Navi"><div class="bubble">' + esc(text) +
      (nobtn ? '' : '<div><button class="btn soft" data-speak="' + esc(code) + '">' + ic('speaker') + 'Dengarkan</button></div>') + '</div></div>';
  }
  function bindSpeak(root) {
    root.querySelectorAll('[data-speak]').forEach(function (b) {
      b.addEventListener('click', function () { var s = D.slides[b.dataset.speak]; speak(b.dataset.speak, s ? s.narasi : ''); });
    });
  }
  function topbar(sub, title, pct, col) {
    return '<header class="topbar" style="--c:' + (col || 'var(--pri)') + '"><div class="row">' +
      '<button class="icon-btn" data-menu aria-label="Menu">' + ic('menu') + '</button>' +
      '<div class="tt"><span class="sub">' + esc(sub) + '</span><span class="title">' + esc(title) + '</span></div>' +
      '<a class="icon-btn" href="#/rak" aria-label="Kembali ke rak bab">' + ic('home') + '</a></div>' +
      '<div class="bar"><i style="width:' + Math.round((pct || 0) * 100) + '%"></i></div></header>';
  }
  function bottombar(prev, label, next, nextLabel, nextDisabled) {
    return '<footer class="bottombar">' +
      (prev ? '<a class="btn ghost" href="' + prev + '">' + ic('back') + '<span>Kembali</span></a>' : '<span style="width:120px"></span>') +
      '<span class="no">' + esc(label || '') + '</span>' +
      (next ? '<a class="btn' + (nextDisabled ? ' btn-kunci' : '') + '" href="' + next + '"' + (nextDisabled ? ' aria-disabled="true"' : '') + '>' + (nextDisabled ? '<span class="kunci-ik">' + ic('lock') + '</span>' : '') + esc(nextLabel || 'Lanjut') + ic('next') + '</a>' : '<span style="width:120px"></span>') +
      '</footer>';
  }
  /* ---- Lanjut terkunci (revisi ahli media butir 1, 4 Des)
     Tombol tetap bisa ditekan, tetapi tidak berpindah: kotak "Supaya bisa lanjut" bergoyang, bagian yang belum selesai disorot
     (MN_IX.ingatkan), dan balon kecil di atas tombol menjelaskan. Di pre/post-test: kalimat "Pilih satu jawaban" yang bergoyang. */
  function bukaKunci(nx) {
    nx.removeAttribute('aria-disabled'); nx.classList.remove('btn-kunci'); var ik = nx.querySelector('.kunci-ik'); if (ik) ik.remove();
    var gel = nx.parentNode.querySelector('.kunci-gel'); if (gel) gel.remove();
    nx.classList.add('pulse');
  }
  function goyang(el) { if (!el) return; el.classList.remove('goyang'); void el.offsetWidth; el.classList.add('goyang'); clearTimeout(el._g); el._g = setTimeout(function () { el.classList.remove('goyang'); }, 900); }
  function ingatkanLanjut(btn) {
    var hasil = window.MN_IX && view.querySelector('.ix-slide .tugas') ? MN_IX.ingatkan(view) : null, arah = view.querySelector('.soal-arah'), teks;
    if (hasil) teks = '<b>Belum bisa lanjut.</b> Selesaikan dulu bagian yang disorot' + (hasil.hit ? '<span class="kg-hit">' + esc(hasil.hit) + '</span>' : '.');
    else if (arah) { goyang(arah); teks = '<b>Belum bisa lanjut.</b> Pilih satu jawaban dulu.'; }
    else teks = '<b>Belum bisa lanjut.</b> Selesaikan aktivitas di layar ini dulu.';
    goyang(btn);
    var bar = btn.parentNode, gel = bar.querySelector('.kunci-gel');
    if (!gel) { gel = document.createElement('div'); gel.className = 'kunci-gel'; gel.setAttribute('role', 'status'); bar.appendChild(gel); }
    gel.innerHTML = teks; gel.classList.remove('on'); void gel.offsetWidth; gel.classList.add('on');
    clearTimeout(gel._t); gel._t = setTimeout(function () { gel.classList.remove('on'); }, 3600);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.bottombar .btn[aria-disabled="true"]');
    if (b) { e.preventDefault(); ingatkanLanjut(b); }
  });
  function devNote(s) {
    if (!ST.get().unlockAll) return '';
    return '<details class="visual-note"><summary><b>Mode uji · ' + esc(s.code + (s.tpl ? ' · ' + s.tpl : '')) + '</b></summary><p><b>Treatment:</b> ' + esc(s.treat) + '</p>' + (s.visual ? '<p><b>Rencana visual:</b> ' + esc(s.visual) + '</p>' : '') + '</details>';
  }
  function visualNote(s) {
    if (!s.visual) return '';
    return '<details class="visual-note"><summary><b>Rencana visual (storyboard)</b></summary>' + esc(s.visual) + '</details>';
  }
  /* GLB-02: tombol Romaji dan Arti (bawaan menyala) berlaku di semua slide; kelasnya dipasang di <body> */
  function setClasses() { var t = ST.set(); return (t.ro ? '' : ' no-ro') + (t.ar ? '' : ' no-ar'); }
  function gtog() {
    var t = ST.set();
    return '<span class="gtog" role="group" aria-label="Tampilan Romaji dan Arti"><button class="gt' + (t.ro ? ' on' : '') + '" data-g="ro" aria-pressed="' + t.ro + '">Romaji</button>' +
      '<button class="gt' + (t.ar ? ' on' : '') + '" data-g="ar" aria-pressed="' + t.ar + '">Arti</button></span>';
  }
  function setG(g, on) {
    var t = ST.set(); t[g] = on; ST.save(); document.body.classList.toggle('no-' + g, !on);
    view.querySelectorAll('.gt[data-g="' + g + '"]').forEach(function (x) { x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  }
  var hashTampil = location.hash;
  function show(html, opts) {
    /* layar yang sama digambar ulang (memilih jawaban kuis/tes, umpan balik simulasi): tanpa animasi masuk dan posisi gulir tetap.
       Dulu .screen memudar lagi dari 0 dan bilah progres tumbuh lagi dari 0 setiap klik, jadi layar tampak berkedip. */
    var ulang = location.hash === hashTampil && !view.hidden && !!view.firstElementChild, gulir = window.scrollY;
    stopVoice();
    var keBuku = !!buku && !buku.tampil;   /* masuk ke buku: halaman disusun di atas rak, tak terlihat, rak tetap berjalan */
    if (!keBuku) { rakEl.hidden = true; if (window.MN_RAK) window.MN_RAK.hide(); }
    saranEl.hidden = true;
    view.hidden = false;
    view.classList.toggle('dari-buku', keBuku); view.inert = keBuku;
    document.body.className = ((opts && opts.dark) ? 'sim' : (opts && opts.kelas) || '') + setClasses();
    if (window.MN_HIASAN && !(opts && opts.kelas === 'kuis-j')) MN_HIASAN.berhenti();   /* hiasan kuis hanya di layar kuis */
    view.innerHTML = html;
    view.classList.toggle('ulang', ulang);
    view.querySelectorAll('.screen').forEach(function (sc) { for (var c = sc.firstElementChild; c; c = c.nextElementSibling) if (c.classList.contains('bottombar')) { sc.classList.add('has-bar'); break; } });
    /* saat isi sedang bergeser (View Transitions), animasi masuk layar dimatikan pada elemen itu sendiri; bila dimatikan lewat
       atribut <html>, animasinya justru menyala setelah geseran selesai sehingga isi berkedip dua kali */
    if (document.documentElement.hasAttribute('data-geser')) view.querySelectorAll('.screen').forEach(function (sc) { sc.classList.add('diam'); });
    var sc0 = view.firstElementChild;   /* layar isi (bukan pembuka/simulasi) dibungkus kerangka laptop */
    if (!(opts && (opts.dark || opts.imersif)) && sc0 && sc0.classList.contains('screen') && !sc0.classList.contains('start')) {
      var wrap0 = document.createElement('div'); wrap0.className = 'with-side shell';
      view.replaceChild(wrap0, sc0); wrap0.innerHTML = sidebar(curDariHash()); wrap0.appendChild(sc0);
    }
    view.querySelectorAll('.with-side').forEach(function (ws) {
      ws.insertAdjacentHTML('afterbegin', appbar(ws));
      ws.insertAdjacentHTML('beforeend', tombolSisi());
      ws.querySelector('.sd-togel').addEventListener('click', function () { aturSisi(!document.documentElement.classList.contains('side-tutup')); });
    });
    view.querySelectorAll('.gt').forEach(function (b) { b.addEventListener('click', function () { setG(b.dataset.g, !ST.set()[b.dataset.g]); }); });
    var ab = view.querySelector('.ab-say');
    if (ab) ab.addEventListener('click', function () { var sp = view.querySelector('.screen [data-speak]'); if (sp) sp.click(); else toast('Layar ini tidak punya audio narasi.'); });
    window.scrollTo(0, ulang ? gulir : 0);
    view.querySelectorAll('[data-menu]').forEach(function (b) { b.addEventListener('click', openMenu); });
    bindSpeak(view);
    if (keBuku) {
      /* Halaman ini nanti kembali ke alur biasa dan halaman bisa digulir. Bila peramban memakai scrollbar klasik (Windows),
         lebarnya dikurangi sekarang dan tempat scrollbar diisi warna latar, supaya isi tidak bergeser saat scrollbar muncul. */
      var sb = lebarScrollbar(), panjang = sb > 0 && view.scrollHeight > innerHeight + 1;
      view.style.setProperty('--sb-buku', panjang ? sb + 'px' : '0px');
      hashTampil = location.hash;   /* tanpa kemunculan bertahap: halaman muncul utuh dari dalam halaman buku */
      return;
    }
    /* gerak masuk layar (js/gerak.js) hanya saat berpindah layar, bukan saat layar yang sama digambar ulang (mis. memilih jawaban) */
    if (window.MN_GERAK && location.hash !== hashTampil) MN_GERAK.jadwal();
    hashTampil = location.hash;
  }
  var sbLebar = null;
  function lebarScrollbar() {
    if (sbLebar === null) {
      var d = document.createElement('div'); d.style.cssText = 'position:absolute;top:-999px;left:0;width:100px;height:100px;overflow:scroll;visibility:hidden';
      document.body.appendChild(d); sbLebar = d.offsetWidth - d.clientWidth; d.parentNode.removeChild(d);
    }
    return sbLebar;
  }

  /* ------------------------------------------------------------ masuk ke buku (rak 3D → halaman materi)
     1. Peserta menekan Lanjutkan di rak: rak memanggil masukBuku(no) sebelum buku mulai bergerak. Alamat berganti dan
        halaman tujuan langsung disusun di #view.dari-buku (fixed di atas rak, opacity ±0, inert). Kerja berat ini selesai
        sebelum animasi dimulai, jadi tidak memotong gerak 3D.
     2. Buku membuka dan kamera menyelam ke halaman judul. Sesaat sebelum selaman, rak memanggil awanBuku(): awan putih
        (js/awan.js) menebal dari tepi layar sambil kamera terus mendekat; buku tetap terlihat di tengah sampai akhir.
     3. Saat awan menutup penuh, halaman berganti di baliknya (tukarBuku): #view kembali ke alur biasa, rak disembunyikan
        dan dijeda. Awan lalu tersibak dari tengah dan halaman materi tampil.
     Dua halaman tidak pernah tampil bertumpuk, dan awan terus bergerak sepanjang transisi, jadi tidak ada jeda yang terlihat.
     Animasi Rendah, HP, dan peramban tanpa WebGL di rak tetap memakai jalur lama (APP.open + transisi pudar). */
  var AWAN = { masuk: 560, tampil: 820, keluar: 520, rak: 860 };   /* ms: awan menutup / tersibak, saat masuk dan keluar buku */
  var buku = null, abaikanHash = null;
  function tujuanBuku(no) {
    if (no <= 6) return '#/bab/' + no + '/' + (ST.bab(no).last || 0);
    if (no === 7) return '#/sim/0';
    return ST.get().post && ST.get().post.done ? '#/rapor' : '#/post/0';
  }
  function masukBuku(no) {
    if (buku || rakEl.hidden || !view.hidden) return false;   /* hanya dari rak yang sedang tampil */
    var h = tujuanBuku(no);
    buku = { hash: h, tampil: false, awan: false };
    abaikanHash = h; hashLalu = h; location.hash = h;   /* hashchange-nya diabaikan: halaman disusun langsung di sini */
    try { route(); } catch (e) { selesaiBuku(); throw e; }
    if (!buku || location.hash !== h || !view.classList.contains('dari-buku')) { selesaiBuku(); return false; }   /* dialihkan ke tempat lain */
    buku.jaga = setTimeout(awanBuku, 4000);   /* jaga-jaga bila rak tidak sempat menyetir (mis. tab di latar, galat 3D) */
    return true;
  }
  function awanBuku() {
    if (!buku || buku.awan) return;
    var b = buku; b.awan = true;
    if (!window.MN_AWAN) { tukarBuku(); return; }   /* js/awan.js tidak termuat: halaman langsung tampil */
    MN_AWAN.tutup(AWAN.masuk, 1).then(function (penuh) { if (penuh && buku === b) tukarBuku(); });
  }
  /* di balik awan penuh: halaman materi menggantikan rak, lalu awan tersibak */
  function tukarBuku() {
    if (!buku) return;
    buku.tampil = true; selesaiBuku();
    if (window.MN_AWAN) setTimeout(function () { MN_AWAN.buka(AWAN.tampil); }, 40);   /* halaman sempat digambar dulu di balik awan */
  }
  function tibaBuku() { awanBuku(); }   /* selaman selesai: awan biasanya sudah berjalan sejak awal selaman */
  /* ------------------------------------------------------------ keluar dari buku (halaman materi → rak 3D)
     Kebalikan masukBuku. Saat peserta kembali ke rak dari halaman bab/kuis/simulasi/post-test/rapor:
     1. Awan menebal dari tepi layar menutupi halaman materi (awan menjauh, jadi terasa mundur).
     2. Di balik awan penuh (tukarKeluar): halaman materi disembunyikan dan rak berjalan lagi dalam pose "di dalam buku"
        (MN_RAK.keluar): halaman judul memenuhi layar.
     3. Awan tersibak dari tengah sambil kamera mundur, sampul menutup, latar rak kembali tajam, dan buku pulang ke rak.
     Rak belum dimuat/masih intro, animasi Rendah, atau HP: transisi pudar biasa. */
  var keluar = null;
  function bukuDariHash(h) {
    var m = /^#\/(bab|kuis)\/(\d+)/.exec(h || ''); if (m) return +m[2];
    if (/^#\/sim\//.test(h || '')) return 7;
    if (/^#\/(post\/|rapor)/.test(h || '')) return 8;
    return 0;
  }
  function keluarBuku(dari) {
    var no = bukuDariHash(dari);
    if (!no || buku || keluar || view.hidden || gerakKurang() || !window.MN_AWAN || !window.MN_RAK || !MN_RAK.bisaKeluar || !MN_RAK.bisaKeluar(no)) return false;
    var dw = document.querySelector('.drawer'); if (dw && dw.parentNode !== document.body) dw.parentNode.remove();
    stopTimer(); stopVoice();
    view.querySelectorAll('video').forEach(function (v) { try { v.pause(); } catch (e) { /* abaikan */ } });
    view.inert = true; saranEl.hidden = true;
    var k = keluar = { no: no };
    MN_AWAN.tutup(AWAN.keluar, -1).then(function (penuh) { if (penuh && keluar === k) tukarKeluar(); });
    if (!ST.ok() && !window.__tanpaSimpan) { window.__tanpaSimpan = true; toast('Peramban menolak penyimpanan. Progresmu hanya bertahan sampai halaman ditutup.'); }
    return true;
  }
  /* di balik awan penuh: rak menggantikan halaman materi, lalu awan tersibak sambil buku ditutup dan dikembalikan */
  function tukarKeluar() {
    var k = keluar; if (!k) return; keluar = null;
    view.inert = false; view.hidden = true; view.innerHTML = ''; document.body.className = '';
    rakEl.hidden = false;
    if (!MN_RAK.keluar(k.no)) MN_RAK.show();   /* rak menolak (jarang): rak biasa, tetap di balik awan */
    var f = document.getElementById('rakf'); try { if (f) f.focus(); } catch (e) { /* abaikan */ }
    setTimeout(function () { MN_AWAN.buka(AWAN.rak); }, 40);   /* rak sempat menggambar dulu di balik awan */
    setTimeout(function () { if (!rakEl.hidden && view.hidden && !keluar && !buku) tampilSaran(); }, 1700);   /* saran Navi setelah buku kembali ke rak */
  }
  /* alamat berganti lagi sebelum awan menutup penuh (mis. tombol Kembali peramban): halaman berikutnya yang tampil */
  function batalKeluar() {
    if (!keluar) return;
    keluar = null; view.inert = false; if (window.MN_AWAN) MN_AWAN.buka(360);
  }

  function selesaiBuku() {
    if (!buku) return;
    var b = buku; buku = null; clearTimeout(b.jaga);
    view.classList.remove('dari-buku'); view.inert = false;
    view.style.removeProperty('--sb-buku');
    if (!b.tampil) { if (b.awan && window.MN_AWAN) MN_AWAN.buka(360); return; }   /* dibatalkan sebelum tampil: rak tetap, awan pergi */
    rakEl.hidden = true; if (window.MN_RAK) window.MN_RAK.hide();
    var f = document.getElementById('rakf'); if (f && document.activeElement === f) f.blur();
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------ pembuka (GLB-00) */
  /* pembuka GLB-00 dan layar akun ada di js/masuk.js */
  function tujuanAwal() { var S = ST.get(); return S.name ? (S.pre ? '#/rak' : '#/pre/0') : '#/mulai'; }
  var AKUN = window.MN_MASUK({ show: show, esc: esc, ic: ic, navi: navi, SG: SG, toast: toast, go: go, topbar: topbar, bottombar: bottombar, tujuan: tujuanAwal, view: view });
  function scrMulai() { AKUN.mulai(); }

  /* ------------------------------------------------------------ pre-test & post-test */
  var testAns = { pre: [], post: [] };
  function cleanStem(t) { return String(t).split('\nTranskrip')[0].replace(/\s*\((Arti|Romaji)[^)]*(ditampilkan|menguji)[^)]*\)/g, ''); }
  /* petunjuk tes: berapa soal dari tiap bab, dalam warna bab. Lencana tiap baris berupa sampul buku mini bergaya rak 3D
     (rak.html paintCover: warna bab, seigaiha, cincin, kanji Mincho krem). Judul kartu ditandai stabilo + satu kalimat penjelasan. */
  function cakupan(Q, jenis) {
    var n = {}; Q.forEach(function (q) { n[q.bab] = (n[q.bab] || 0) + 1; });
    return '<div class="card cakup"><h3 class="sec-h ck-judul"><span>Yang diukur</span></h3>' +
      '<p class="ck-ket">' + jenis + ' ini berisi <b>' + Q.length + ' soal</b> dari ' + D.bab.length + ' bab berikut.</p><div class="ck-grid">' + D.bab.map(function (b) {
        var k = b.kj.length, kj = k === 4 ? esc(b.kj.slice(0, 2)) + '<br>' + esc(b.kj.slice(2)) : esc(b.kj);
        return '<div class="ck-bab" style="--c:' + b.col + ';--cl:' + b.colL + '"><span class="ck-sampul" aria-hidden="true"><span class="ck-cincin"></span><b class="ck-kj" data-n="' + k + '">' + kj + '</b></span>' +
          '<span class="ck-t"><small>' + esc(b.label) + '</small><b>' + esc(b.title) + '</b></span><em>' + (n[b.no] || 0) + ' soal</em></div>';
      }).join('') + '</div></div>';
  }
  /* Layar soal (kuis bab, pre/post-test) di laptop: panel soal berwarna di kiri, pilihan + umpan balik di kanan.
     Teks Jepang + romaji + arti (js/teksjp.js): di soal, ungkapan tampil sebagai kutipan bertumpuk (Jepang / romaji / arti);
     di pilihan jawaban ditumpuk tiga baris; di umpan balik sebaris. Soal dan tes tidak ikut tombol Romaji/Arti (tetap). */
  function fmtStem(t) { return window.MN_JP ? MN_JP.kutipan(esc(t), { tetap: true }) : esc(t); }
  function fmtOpsi(t) { return window.MN_JP ? MN_JP.tumpuk(esc(t), { tetap: true }) : esc(t); }
  function fmtTeks(h) { return window.MN_JP ? MN_JP.sebaris(h, { tetap: true }) : h; }   /* h sudah di-escape */
  function layarSoal(o) {   /* o = { meta, dots, stem | stemHtml, sesudahStem, pose, kanan, kosa, jalur } */
    return '<div class="soal"><div class="soal-kol"><section class="soal-kiri"><div class="soal-meta">' + o.meta + '</div>' + (o.dots || '') +
      '<p class="q-stem">' + (o.stemHtml || fmtStem(o.stem)) + '</p>' + (o.sesudahStem || '') + '<img class="soal-navi" src="' + navi(o.pose || 'exp_berpikir') + '" alt=""></section>' + (o.kosa || '') + '</div>' +
      '<section class="soal-kanan">' + o.kanan + '</section></div>' + (o.jalur || '');
  }
  /* "Kosakata di soal ini" (khusus kuis bab; tidak di pre/post-test agar penilaian tetap murni).
     Istilah glosarium bab yang muncul di soal/pilihan (huruf Jepang, atau romaji ≥5 huruf). Istilah yang artinya tercantum
     di pilihan yang benar dilewati, dan soal yang menanyakan arti kata tidak diberi kotak ini, supaya jawabannya tidak bocor.
     Bila tidak ada yang cocok: kosakata penting dari slide yang menjadi acuan soal. */
  function kosaSoal(q, b) {
    if (/\b(arti(nya)?|makna|maksud(nya)?)\b/i.test(q.stem)) return '';
    var t = q.stem + ' ' + q.opts.join(' '), tl = t.toLowerCase(), benar = (q.opts['ABCD'.indexOf(q.key)] || '').toLowerCase(), pakai = {}, out = [];
    function ambil(g) {   /* lewati istilah bila salah satu bagian artinya ada di pilihan yang benar */
      var bocor = g.ar.toLowerCase().split(/[,;()\/]| dan | atau /).some(function (x) { x = x.trim(); return x.length >= 4 && benar.indexOf(x) >= 0; });
      if (out.length >= 4 || pakai[g.jp] || pakai[g.ro] || bocor) return;
      pakai[g.jp] = pakai[g.ro] = 1; out.push(g);
    }
    var G = b.glos || [];
    G.forEach(function (g) { if (t.indexOf(g.jp) >= 0) ambil(g); });
    G.forEach(function (g) { var r = g.ro.toLowerCase().replace(/[^a-z]/g, ''); if (r.length >= 5 && new RegExp('(^|[^a-z])' + r.split('').join('[^a-z]?') + '([^a-z]|$)').test(tl)) ambil(g); });
    var cadangan = !out.length;
    if (cadangan) {
      var ks = (q.remed || []).map(function (c) { var l = slideLink(c); return l && l.bab === b.no ? l.k : -1; });
      G.forEach(function (g) { if (out.length < 3 && ks.indexOf(g.k) >= 0) ambil(g); });
    }
    if (!out.length) return '';
    return '<div class="card soal-kosa"><h3 class="sec-h">' + (cadangan ? 'Kosakata penting ' + esc(b.label) : 'Kosakata di soal ini') + '</h3><div class="sk-list">' + out.map(function (g) {
      return '<div class="sk"><span class="jp sk-jp">' + esc(g.jp) + '</span><span class="sk-teks"><span class="ix-ro">' + esc(g.ro) + '</span><span class="ix-ar" title="' + esc(g.ar) + '">' + esc(g.ar) + '</span></span>' +
        '<button class="ix-sp sk-say" data-t="' + esc(g.jp) + '" aria-label="Dengarkan ' + esc(g.ro) + '">' + ic('speaker') + '</button></div>';
    }).join('') + '</div></div>';
  }
  /* jalur soal di bawah: kotak per soal. Kuis bab: ✓/✗, skor sementara, meteran menuju 80 dan stempel 済.
     Pre/post-test: hanya status dijawab (tanpa nilai); kotak soal yang sudah dijawab bisa diklik. */
  function jalurKuis(Q, ans, i, b) {
    var perlu = Math.ceil(Q.length * 0.8), right = ans.filter(Boolean).length, done = ans.filter(function (x) { return x !== undefined; }).length, skor = Math.round(right / Q.length * 100);
    var butuh = Math.max(0, perlu - right), sisa = Q.length - done;
    var ket = butuh === 0 ? 'Skor 80 tercapai! Stempel ' + b.label + ' menunggu di akhir kuis.'
      : butuh <= sisa ? 'Butuh ' + butuh + ' jawaban tepat lagi untuk stempel ' + b.label + '.'
      : 'Selesaikan dulu, lalu ulangi kuis dengan soal lain untuk mendapat stempel.';
    return '<div class="jalur"><div class="jl-soal">' + Q.map(function (_, k) {
      var st = ans[k] === undefined ? (k === i ? 'now' : '') : ans[k] ? 'ok' : 'no';
      return '<span class="jl-t ' + st + '"><b>' + (k + 1) + '</b><i aria-hidden="true">' + (st === 'ok' ? '✓' : st === 'no' ? '✗' : '') + '</i></span>';
    }).join('') + '</div><div class="jl-skor"><small>Skor sementara</small><b>' + skor + '</b><span>/100</span></div>' +
      '<div class="jl-target"><div class="jl-bar"><i style="width:' + skor + '%"></i><em style="left:80%"><span>80</span></em></div><small>' + esc(ket) + '</small></div>' +
      '<div class="jl-hanko' + (butuh === 0 ? ' on' : '') + '" style="--isi:' + Math.min(1, right / perlu) + '"><span class="jp">済</span></div></div>';
  }
  function jalurTes(N, ans, i, root) {
    var done = ans.filter(Boolean).length;
    return '<div class="jalur jalur-tes"><div class="jl-soal" style="--n:' + Math.min(N, 10) + '">' + Array.apply(null, Array(N)).map(function (_, k) {
      var st = k + 1 === i ? 'now' : ans[k] ? 'isi' : '';
      return (ans[k] || k + 1 === i ? '<a class="jl-t ' + st + '" href="' + root + (k + 1) + '" aria-label="Soal ' + (k + 1) + '">' : '<span class="jl-t">') + '<b>' + (k + 1) + '</b>' + (ans[k] || k + 1 === i ? '</a>' : '</span>');
    }).join('') + '</div><div class="jl-skor"><small>Sudah dijawab</small><b>' + done + '</b><span>/' + N + '</span></div>' +
      '<div class="jl-target"><small>Nilai baru terlihat setelah semua soal selesai. Kamu bisa kembali ke soal yang sudah dijawab untuk mengganti pilihan.</small></div></div>';
  }
  function bindSayJa(root) {
    root.querySelectorAll('.sk-say, .rp-say').forEach(function (bt) { bt.addEventListener('click', function () { if (window.MN_IX && !MN_IX.sayJa(bt.dataset.t)) toast('Suara Jepang belum tersedia di perangkat ini.'); }); });
  }
  function titikSoal(n, i) { return '<div class="dots soal-dots">' + Array.apply(null, Array(n)).map(function (_, k) { return '<i' + (k < i ? ' class="on"' : k === i ? ' class="now"' : '') + '></i>'; }).join('') + '</div>'; }
  /* pindah antar-soal tanpa ganti alamat (kuis bab) tetap bergeser halus */
  /* level gerak aktif (Rendah/Sedang/Tinggi) dibaca dari kelas <html> yang dipasang terapkanGerak(); Rendah = gerak-kurang */
  function gerakKurang() { return document.documentElement.classList.contains('gerak-kurang'); }
  /* Transisi halaman (View Transitions). Lima jenis, lihat css/app.css bagian "Transisi halaman":
     maju/mundur = isi bergeser, kerangka diam · pudar = antarhalaman bersidebar · buka = dari rak · tutup = ke rak ·
     silang = layar tanpa kerangka (pembuka, simulasi). Hanya transform dan opacity, jadi dikerjakan GPU.
     Isi lama ditahan tepat di posisi terakhirnya (termasuk bila halaman sudah digulir) lewat --vt-dx/--vt-dy,
     sehingga tidak ada lompatan dan grup tidak perlu menganimasikan ukuran (animasi ukuran berjalan di thread utama). */
  var vtKe = 0;
  function isiUtama() { return view.hidden ? null : view.querySelector('.with-side > .screen, .screen.sim-split > .body'); }
  function denganGeser(arah, fn) {
    if (arah && gerakKurang()) arah = /^(maju|mundur|pudar)$/.test(arah) ? 'pudar' : 'silang';   /* gerak dikurangi: cukup pudar singkat */
    if (!arah || !document.startViewTransition || document.hidden) return fn();
    var h = document.documentElement, ke = ++vtKe, isi = /^(maju|mundur|pudar)$/.test(arah);
    var lama = isi ? isiUtama() : null, rl = lama ? lama.getBoundingClientRect() : null;
    var gelap = !view.hidden && document.body.classList.contains('sim');
    h.setAttribute('data-geser', arah); h.classList.toggle('vt-isi', isi); h.classList.remove('vt-larut');
    h.style.removeProperty('--vt-dx'); h.style.removeProperty('--vt-dy');
    var vt = document.startViewTransition(function () {
      fn();
      if (!isi && (gelap || (!view.hidden && document.body.classList.contains('sim')))) h.classList.add('vt-larut');   /* layar gelap: larut silang */
      var baru = rl && isiUtama(); if (!baru) return;
      var rb = baru.getBoundingClientRect();
      h.style.setProperty('--vt-dx', Math.round(rl.left - rb.left) + 'px'); h.style.setProperty('--vt-dy', Math.round(rl.top - rb.top) + 'px');
    });
    vt.finished.then(selesai, selesai);
    if (vt.ready) vt.ready.catch(function () {});   /* transisi yang dilewati menolak janji ready: bukan galat */
    /* klik cepat berturut-turut: transisi lama dilewati, jadi hanya transisi terakhir yang boleh membersihkan penanda */
    function selesai() { if (ke !== vtKe) return; h.removeAttribute('data-geser'); h.classList.remove('vt-isi', 'vt-larut'); h.style.removeProperty('--vt-dx'); h.style.removeProperty('--vt-dy'); }
  }
  function scrTest(kind, i) {
    var S = ST.get(), isPre = kind === 'pre';
    var Q = isPre ? D.preSub.map(function (k) { return D.pre[k]; }) : D.pre, N = Q.length;   /* pre-test = 10 butir terpilih (D.preSub), post-test = 20 butir */
    var base = isPre ? 'Pre-test' : 'Post-test', root = '#/' + kind + '/';
    if (i === 0) {
      testAns[kind] = [];
      var intro = isPre ? D.slides['PRE-00'] : D.slides['POST-00'];
      /* petunjuk tes (dirombak 3 Des): panggung pembuka yang mengajak (judul besar + kalimat hook + tombol Mulai + posisi di
         perjalanan belajar), lalu "Yang diukur" ringkas, cara mengerjakan dalam tiga kartu, dan Navi dalam kotak dialog
         (teks + tombol Mulai sebaris; tanpa tombol Dengarkan karena teksnya sudah tertulis). */
      var pil = function (ikon, t) { return '<span class="tp-pil">' + ic(ikon) + t + '</span>'; };
      var jalan = [['Pre-test', 'cek kemampuan awalmu'], ['Belajar Bab 1–6', 'kumpulkan enam stempel 済'], ['Simulasi Mensetsu', '13 momen wawancara'], ['Post-test & Rapor', 'lihat seberapa jauh kamu berkembang']];
      var kini = isPre ? 0 : 3;
      var langkah = [
        ['klik', 'Pilih satu jawaban', 'Klik pilihan, atau tekan <span class="tp-utuh"><span class="kbd">A</span>–<span class="kbd">D</span>.</span>'],
        ['ulang', 'Boleh ganti jawaban', 'Klik nomor soal di bawah untuk kembali.'],
        isPre ? ['peta', 'Dapat peta belajar', 'Bab yang perlu dipelajari dulu tampil di akhir.'] : ['trophy', 'Lihat hasilnya', 'Nilai dan pembahasan tampil di akhir.']];
      return show('<div class="screen wide tes-petunjuk" style="--c:' + (isPre ? 'var(--ai)' : '#7E3420') + ';--cl:' + (isPre ? 'var(--priL)' : '#F4E7E2') + '">' + topbar(base, 'Petunjuk', 0) + '<div class="body">' +
        '<section class="card tp-hero"><span class="tp-watermark jp" aria-hidden="true">' + (isPre ? '腕試し' : '総仕上げ') + '</span><div class="tp-kiri">' +
          '<div class="tp-eb"><span class="tp-langkah-ke">' + (isPre ? 'Langkah 1' : 'Langkah terakhir') + '</span>' + (isPre ? 'Sebelum mulai belajar' : 'Evaluasi akhir') + '</div>' +
          '<h2 class="tp-judul"><span>' + esc(base) + '</span></h2>' +
          '<p class="tp-hook">' + (isPre ? 'Seberapa siap kamu menghadapi mensetsu?' : 'Saatnya menunjukkan hasil belajarmu!') + '</p>' +
          '<p class="tp-sub">' + (isPre ? 'Jawab ' + N + ' soal singkat ini dulu. Hasilnya jadi peta belajarmu: kamu langsung tahu bab mana yang perlu dipelajari lebih dulu.'
            : N + ' soal tentang semua bab. Kerjakan dengan tenang; skormu masuk 50% Nilai Sumatif dan dibandingkan dengan pre-test.') + '</p>' +
          '<div class="tp-aksi"><a class="tp-cta" href="' + root + '1"><span>Mulai ' + esc(base) + '</span>' + ic('next') + '</a>' +
            '<div class="tp-pils">' + pil('soal', N + ' soal') + pil('jam', isPre ? '±8 menit' : '±15 menit') + pil('perisai', isPre ? 'Tidak menentukan lulus' : '50% nilai sumatif') + '</div></div></div>' +
          '<ol class="tp-jalan" aria-label="Perjalanan belajarmu">' + jalan.map(function (j, k) {
            return '<li class="' + (k < kini ? 'lewat' : k === kini ? 'kini' : '') + '"><i aria-hidden="true">' + (k < kini ? ic('check') : k + 1) + '</i><span><b>' + j[0] + '</b><small>' + (k === kini ? 'Kamu di sini' : j[1]) + '</small></span></li>';
          }).join('') + '</ol></section>' +
        '<div class="tp-bawah2">' + cakupan(Q, base) + '<div class="tp-kanan">' +
          '<section class="card tp-cara"><h3 class="tp-h3">Cara mengerjakan</h3><ol class="tp-kartu">' + langkah.map(function (l, k) {
            return '<li style="--i:' + k + '"><span class="tp-no" aria-hidden="true">' + (k + 1) + '</span><span class="tp-ik">' + ic(l[0]) + '</span><b>' + l[1] + '</b><span class="tp-ket">' + l[2] + '</span></li>';
          }).join('') + '</ol></section>' +
          '<div class="tp-dialog"><img class="tp-navi" src="' + navi('exp_senang') + '" alt="Navi"><div class="tp-kotak"><span class="tp-nama">Navi<span class="jp">ナビ</span></span>' +
            '<p>' + esc(intro.narasi) + '</p><a class="btn tp-mulai" href="' + root + '1">Mulai ' + esc(base) + ic('next') + '</a></div></div>' +
        '</div></div></div></div>');
    }
    if (i > N) {
      var ans = testAns[kind];
      if (ans.length < N) { return go(root + '0'); }
      var right = ans.filter(function (a, k) { return a === Q[k].key; }).length, score = Math.round(right / N * 100);
      var perBab = {};
      Q.forEach(function (q, k) { var b = q.bab; perBab[b] = perBab[b] || [0, 0]; perBab[b][1]++; if (ans[k] === q.key) perBab[b][0]++; });
      S[kind] = { score: score, ans: ans, perBab: perBab, done: true, at: Date.now() }; ST.save();
      var rows = Object.keys(perBab).map(function (b) {
        var p = perBab[b], pct = Math.round(p[0] / p[1] * 100), cls = pct >= 80 ? 'ok' : pct >= 50 ? 'mid' : 'no';
        return '<div><span>Bab ' + b + ' · ' + esc(D.bab[b - 1].title) + '</span><span class="tag ' + cls + '">' + p[0] + '/' + p[1] + '</span></div>';
      }).join('');
      var salah = N - right;
      show('<div class="screen' + (isPre ? '' : ' tes-hasil') + '">' + topbar(base, 'Hasil', 1) + '<div class="body">' +
        '<div class="duo"><div class="duo-l duo-skor"><div class="score-ring" style="--p:' + score + '%"><span>' + score + '</span></div>' +
        '<p class="treat" style="text-align:center">' + right + ' dari ' + N + ' soal benar' + (isPre ? '. Ini peta kemampuan awalmu, bukan nilai kelulusan.' : '.') + '</p>' +
        naviSay(isPre ? 'PRE-21' : 'RAP-01', isPre ? 'Bagus! Bab dengan hasil terendah sebaiknya kamu pelajari lebih dulu. Semua bab sudah terbuka di rak.'
          : salah ? 'Post-test selesai. Baca pembahasan soal yang belum tepat di bawah, lalu lihat rapor kesiapanmu.' : 'Post-test selesai, semua soal tepat! Ayo lihat rapor kesiapanmu.', 'pose_jempol') + '</div>' +
        '<div class="duo-r"><div class="card"><b>' + (isPre ? 'Peta Kemampuan Awal' : 'Hasil per bab') + '</b><div class="row-list" style="margin-top:10px">' + rows + '</div></div></div></div>' +
        /* pembahasan hanya di post-test: butir pre-test ada di post-test, jadi kuncinya tidak boleh terbuka lebih awal */
        (isPre ? '' : pembahasanTes(Q, ans)) +
        '</div>' + bottombar(null, '', isPre ? '#/rak' : '#/rapor', isPre ? 'Ke rak bab' : 'Lihat rapor') + '</div>');
      if (!isPre) ikatPembahasan(view);
      return;
    }
    var q = Q[i - 1], sel = testAns[kind][i - 1];
    var qb = D.bab[q.bab - 1], dg = kjDengar(q, false);
    show('<div class="screen wide layar-soal"' + (isPre ? '' : ' style="--c:#7E3420;--cl:#F4E4DE"') + '>' + topbar(base, 'Soal ' + i + ' dari ' + N, (i - 1) / N) +
      '<div class="body">' + layarSoal({
        meta: '<span class="soal-no">Soal <b>' + i + '</b> dari ' + N + '</span><span class="soal-bab">' + esc(base + ' · materi ' + qb.label + ' ' + qb.title) + '</span>',
        dots: titikSoal(N, i - 1), stem: cleanStem(q.stem), stemHtml: dg.dengar ? dg.tanya : '', sesudahStem: dg.dengar, pose: sel ? 'exp_senang' : 'exp_berpikir',
        kanan: '<p class="soal-arah">' + (sel ? 'Jawabanmu: <b>' + sel + '</b>. Kamu masih bisa menggantinya.' : 'Pilih satu jawaban <span class="kbd">A</span>–<span class="kbd">D</span>') + '</p><div class="opts">' +
          q.opts.map(function (o, k) { var L = 'ABCD'[k]; return '<button class="opt' + (sel === L ? ' sel' : '') + '" data-l="' + L + '"><span class="L">' + L + '</span><span class="opt-t">' + fmtOpsi(o) + '</span></button>'; }).join('') + '</div>',
        jalur: jalurTes(N, testAns[kind], i, root)
      }) + '</div>' + bottombar(i > 1 ? root + (i - 1) : root + '0', i + ' / ' + N, root + (i + 1), i === N ? 'Selesai' : 'Lanjut', !sel) + '</div>');
    bindSayJa(view);
    ikatPutar(view);
    view.querySelectorAll('.opt').forEach(function (b) {
      b.addEventListener('click', function () { testAns[kind][i - 1] = b.dataset.l; scrTest(kind, i); });
    });
  }

  /* Pembahasan post-test: semua soal (saring "Yang belum tepat"), tiap soal bisa dibuka: kunci, jawabanmu, penjelasan,
     transkrip soal dengar, dan tautan slide acuan. Kode slide di penjelasan naskah ("(B1-05, B1-06)") diganti tautan judul. */
  function pembahasanTes(Q, ans) {
    var salah = Q.filter(function (q, k) { return ans[k] !== q.key; }).length;
    var item = Q.map(function (q, k) {
      var ok = ans[k] === q.key, b = D.bab[q.bab - 1], dg = kjDengar(q, true);
      var ringkas = String(q.stem).split(/\n?Transkrip/)[0].replace(/\s*\((Arti|Romaji)[^)]*(ditampilkan|menguji)[^)]*\)/g, '');
      var exp = String(q.exp || '').replace(/\s*\((?:B\d-\d\d[^)]*)\)\s*$/, '');
      var acuan = tautanAcuan((q.remed || []).join(' '));
      return '<li class="bh-i ' + (ok ? 'ok' : 'no') + '" data-ok="' + (ok ? 1 : 0) + '"><details><summary>' +
        '<span class="bh-no" aria-hidden="true">' + (ok ? ic('check') : '✕') + '</span>' +
        '<span class="bh-ring"><small style="--bc:' + b.col + '">Soal ' + (k + 1) + ' · ' + esc(b.label) + '</small><span class="bh-ptg">' + esc(ringkas) + '</span></span>' +
        '<span class="tag ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Tepat' : 'Belum tepat') + '</span><i class="bh-panah" aria-hidden="true"></i></summary>' +
        '<div class="bh-isi"><p class="q-stem">' + dg.tanya + '</p>' + dg.dengar +
        '<ul class="bh-opsi">' + q.opts.map(function (o, j) {
          var L = 'ABCD'[j], kunci = L === q.key, pilih = L === ans[k];
          return '<li class="' + (kunci ? 'bh-kunci' : pilih ? 'bh-salah' : '') + '"><span class="L">' + L + '</span><span class="opt-t">' + fmtOpsi(o) + '</span>' +
            (kunci ? '<em>' + (pilih ? 'Jawabanmu · kunci' : 'Kunci') + '</em>' : pilih ? '<em>Jawabanmu</em>' : '') + '</li>';
        }).join('') + '</ul>' +
        (exp ? '<div class="bh-exp"><b>Pembahasan</b><p>' + fmtTeks(esc(exp)) + '</p></div>' : '') +
        (acuan ? '<p class="bh-pel">' + ic('book') + '<span>Pelajari lagi: ' + acuan + '</span></p>' : '') +
        '</div></details></li>';
    }).join('');
    return '<section class="card bh" aria-labelledby="bh-judul"><div class="bh-kepala"><div><h3 class="sec-h" id="bh-judul">Pembahasan soal</h3>' +
      '<p class="mini">Klik soal untuk melihat kunci, jawabanmu, penjelasan, dan materi yang perlu dibaca lagi.</p></div>' +
      '<div class="kv-chips" role="group" aria-label="Saring soal">' +
        '<button class="kv-chip' + (salah ? ' on' : '') + '" data-f="salah" aria-pressed="' + !!salah + '"' + (salah ? '' : ' disabled') + '>Belum tepat (' + salah + ')</button>' +
        '<button class="kv-chip' + (salah ? '' : ' on') + '" data-f="semua" aria-pressed="' + !salah + '">Semua (' + Q.length + ')</button></div></div>' +
      (salah ? '' : '<p class="bh-bagus">Semua soal tepat. Pembahasan tetap bisa kamu baca untuk mengulang.</p>') +
      '<ol class="bh-list' + (salah ? ' hanya-salah' : '') + '">' + item + '</ol></section>';
  }
  function ikatPembahasan(root) {
    var bh = root.querySelector('.bh'); if (!bh) return;
    var list = bh.querySelector('.bh-list');
    bh.querySelectorAll('.kv-chip').forEach(function (c) {
      c.addEventListener('click', function () {
        bh.querySelectorAll('.kv-chip').forEach(function (x) { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c); });
        list.classList.toggle('hanya-salah', c.dataset.f === 'salah');
      });
    });
    bindSayJa(bh);
    ikatPutar(bh);
  }
  /* #/post/bahas: pembahasan post-test terakhir, dibuka lagi dari rapor */
  function scrBahas() {
    var S = ST.get();
    if (!S.post || !S.post.ans || S.post.ans.length < D.pre.length) return go('#/post/0');
    show('<div class="screen tes-hasil">' + topbar('Post-test', 'Pembahasan', 1) + '<div class="body">' +
      '<p class="treat">Skor post-test terakhirmu <b>' + S.post.score + '</b>. Ulangi bacaan pada soal yang belum tepat sebelum latihan wawancara berikutnya.</p>' +
      pembahasanTes(D.pre, S.post.ans) + '</div>' + bottombar(S.sim && S.sim.done ? '#/rapor' : '#/rak', '', null) + '</div>');
    ikatPembahasan(view);
  }

  /* ------------------------------------------------------------ slide bab */
  /* ---------- kerangka laptop (≥1024px): header penuh lebar + sidebar navigasi di semua layar isi (rancangan D2/D4) ---------- */
  function bagianSelesai() {   /* "X dari 10 bagian": pre-test, 6 stempel, Simulasi, Post-test, Rapor dilihat */
    var S = ST.get(); return (S.pre ? 1 : 0) + ST.stamps() + (S.sim && S.sim.done ? 1 : 0) + (S.post && S.post.done ? 1 : 0) + (S.raporLihat ? 1 : 0);
  }
  /* daftar isi bab aktif di sidebar (tanpa kode slide): sampul, lalu satu baris per pelajaran (nama + n/total slide dibuka).
     Hanya pelajaran yang sedang dibuka yang memperlihatkan judul-judul slidenya, supaya sidebar pendek dan bab lain tetap terlihat. */
  function pelajaran(b, k) {
    var seen = ST.bab(b.no).seen, out = '<div class="sd-les" style="--c:' + b.col + ';--cl:' + b.colL + '">';
    function baris(j) {
      var c = b.slides[j], t = j === b.slides.length - 1 ? 'Kuis ' + b.label : D.slides[c].title.replace(/^Aktivitas:\s*/, '');
      return '<a' + (j === k ? ' class="cur" aria-current="page"' : '') + ' href="#/bab/' + b.no + '/' + j + '"><span class="ck">' + (seen.indexOf(c) >= 0 ? '✓' : '') + '</span><span>' + esc(t) + '</span></a>';
    }
    segBab(b).forEach(function (g) {
      if (g.key === 'A') { out += baris(g.js[0]); return; }
      var aktif = g.js.indexOf(k) >= 0, n = g.js.filter(function (j) { return seen.indexOf(b.slides[j]) >= 0; }).length;
      out += '<a class="sd-pl' + (aktif ? ' on' : '') + (n === g.js.length ? ' full' : '') + '" href="#/bab/' + b.no + '/' + g.js[0] + '"' + (aktif ? ' aria-expanded="true"' : '') + '>' +
        '<span>' + esc(g.nama) + '</span><small>' + n + '/' + g.js.length + '</small></a>';
      if (aktif) out += '<div class="sd-sub">' + g.js.map(baris).join('') + '</div>';
    });
    return out + '</div>';
  }
  /* Peta bab (pita navigasi): segmen per bagian (Pembuka, Pelajaran 1–n, Penutup & kuis), satu titik per slide.
     Titik dan nama bagian bisa diklik untuk pindah slide; judul slide muncul saat kursor di atas titik.
     hero = true: versi besar di sampul bab (di atas latar warna bab) + kartu pelajaran. */
  function segBab(b) {
    var segs = [], cur = null;
    b.slides.forEach(function (c, j) {
      var s = D.slides[c], pj = /^P(\d)/.exec(s.pel || ''), key = pj ? 'P' + pj[1] : (j === 0 ? 'A' : 'Z');
      if (!cur || cur.key !== key) { cur = { key: key, no: pj ? +pj[1] : 0, nama: pj ? (b.lessons[pj[1] - 1] || '') : (j === 0 ? 'Pembuka' : 'Penutup & kuis'), pendek: pj ? pj[1] : (j === 0 ? '始' : '済'), js: [] }; segs.push(cur); }
      cur.js.push(j);
    });
    return segs;
  }
  function petaBab(b, k, hero) {
    var seen = ST.bab(b.no).seen, segs = segBab(b), now = segs.filter(function (g) { return g.js.indexOf(k) >= 0; })[0] || segs[0];
    var nSeen = b.slides.filter(function (c) { return seen.indexOf(c) >= 0; }).length, pct = Math.round(nSeen / b.slides.length * 100), nPel = b.lessons.length;
    var track = '<div class="pb-track">' + segs.map(function (g) {
      return '<div class="pb-seg' + (g === now ? ' cur' : '') + '" style="flex:' + g.js.length + ' 1 0"><div class="pb-dots">' + g.js.map(function (j) {
        var c = b.slides[j], t = j === b.slides.length - 1 ? 'Kuis ' + b.label : D.slides[c].title.replace(/^Aktivitas:\s*/, '');
        return '<a class="pb-dot' + (seen.indexOf(c) >= 0 ? ' seen' : '') + (j === k ? ' cur' : '') + (j === b.slides.length - 1 ? ' kuis' : '') + '" href="#/bab/' + b.no + '/' + j + '" data-t="' + esc(t) + '" aria-label="' + esc(t) + '"' + (j === k ? ' aria-current="page"' : '') + '></a>';
      }).join('') + '</div><a class="pb-lab" href="#/bab/' + b.no + '/' + g.js[0] + '" title="' + esc(g.nama) + '"><b' + (g.no ? '' : ' class="jp"') + '>' + esc(g.pendek) + '</b><span>' + esc(g.nama) + '</span></a></div>';
    }).join('') + '</div>';
    if (hero) return '<nav class="pita pita-hero" aria-label="Peta ' + esc(b.label) + '">' + track + '</nav>';
    return '<nav class="pita" aria-label="Progres ' + esc(b.label) + '" style="--c:' + b.col + ';--cl:' + b.colL + '">' +
      '<span class="pb-kj jp" aria-hidden="true">' + esc(b.kj) + '</span>' +
      '<div class="pb-t"><small>' + esc(now.no ? 'Pelajaran ' + now.no + ' dari ' + nPel : b.label) + '</small><b title="' + esc(now.nama) + '">' + esc(now.nama) + '</b></div>' + track +
      '<span class="pb-pct" title="Bagian bab ini yang sudah kamu buka"><b>' + pct + '%</b><small>dipelajari</small></span></nav>';
  }
  function kartuPelajaran(b, tanpaKuis) {   /* sampul bab: kartu tiap pelajaran (klik untuk mulai dari situ) dengan progres */
    var seen = ST.bab(b.no).seen, st = ST.bab(b.no);
    return '<div class="pl-grid">' + segBab(b).filter(function (g) { return g.key !== 'A' && !(tanpaKuis && g.key === 'Z'); }).map(function (g) {
      var n = g.js.filter(function (j) { return seen.indexOf(b.slides[j]) >= 0; }).length, akhir = g.key === 'Z';
      return '<a class="pl-card' + (akhir ? ' pl-kuis' : '') + (n === g.js.length ? ' full' : '') + '" href="#/bab/' + b.no + '/' + g.js[0] + '">' +
        '<span class="pl-no">' + (akhir ? '<span class="jp">済</span>' : g.no) + '</span><span class="pl-t"><small>' + (akhir ? (st.stamp ? 'Stempel didapat' : 'Skor ≥ 80 untuk stempel') : 'Pelajaran ' + g.no) + '</small><b>' + esc(g.nama) + '</b></span>' +
        '<span class="pl-bar"><i style="width:' + Math.round(n / g.js.length * 100) + '%"></i></span><span class="pl-n">' + n + '/' + g.js.length + ' slide</span></a>';
    }).join('') + '</div>';
  }
  /* Sidebar bisa ditutup jadi rel ramping (hanya sampul & ikon) dan dibuka lagi. Tombol bulat di tepi sidebar dengan panah
     yang berbalik arah; label muncul saat kursor di atasnya. Pintasan: [. Pilihan disimpan (localStorage mn-sisi).
     Perubahan lebar memakai View Transitions (sidebar & isi bergeser mulus di GPU); tanpa dukungan: langsung. */
  function tombolSisi() {
    var tutup = document.documentElement.classList.contains('side-tutup'), baru = false;
    try { baru = !localStorage.getItem('mn-sisi'); } catch (e) { /* diblokir */ }
    return '<button class="sd-togel' + (baru ? ' kenal' : '') + '" type="button" aria-expanded="' + !tutup + '" aria-label="' + (tutup ? 'Buka' : 'Tutup') + ' menu navigasi">' +
      '<span class="sd-tg-ik"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/><path d="M19 6l-6 6 6 6" opacity=".45"/></svg></span>' +
      '<span class="sd-tg-label"><b>' + (tutup ? 'Buka menu' : 'Tutup menu') + '</b><small>tekan <span class="kbd">[</span></small></span></button>';
  }
  function aturSisi(tutup) {
    var h = document.documentElement;
    function terap() {
      h.classList.toggle('side-tutup', tutup); aturSkala();
      var b = view.querySelector('.sd-togel');
      if (b) { b.setAttribute('aria-expanded', !tutup); b.setAttribute('aria-label', (tutup ? 'Buka' : 'Tutup') + ' menu navigasi'); b.querySelector('b').textContent = tutup ? 'Buka menu' : 'Tutup menu'; b.classList.remove('kenal'); }
    }
    try { localStorage.setItem('mn-sisi', tutup ? 'tutup' : 'buka'); } catch (e) { /* diblokir */ }
    if (!document.startViewTransition || gerakKurang() || h.hasAttribute('data-geser')) return terap();
    h.classList.add('vt-side');
    var vt = document.startViewTransition(terap);
    var beres = function () { h.classList.remove('vt-side'); }; vt.finished.then(beres, beres);
    if (vt.ready) vt.ready.catch(function () {});
  }
  try { if (localStorage.getItem('mn-sisi') === 'tutup') document.documentElement.classList.add('side-tutup'); } catch (e) { /* diblokir */ }
  /* Layar lebar (revisi ahli media butir 4, 3 Des). Kerangka belajar (appbar, sidebar, isi) dirancang di layar 1440×900. Di layar
     yang lebih besar seluruh kerangka diperbesar seragam lewat CSS zoom (--z), seperti zoom browser, dibatasi tinggi layar
     supaya slide yang muat di 1440×900 tetap muat tanpa gulir. Layar ≤ 1440×900 tidak diperbesar (zoom 1).
     Sejak 4 Des kolom isi selalu mengisi seluruh area di samping sidebar (buka atau rel) dengan celah tipis --celah
     (lihat css/app.css), jadi tidak ada lagi lebar kolom yang dihitung di sini. */
  function aturSkala() {
    var w = window.innerWidth, t = window.innerHeight;
    var z = Math.floor(Math.min(1.4, Math.max(1, Math.min(w / 1440, t / 900))) * 100) / 100;
    document.documentElement.style.setProperty('--z', z);
  }
  aturSkala();
  var skalaAntri = false;
  window.addEventListener('resize', function () {
    if (skalaAntri) return; skalaAntri = true;
    requestAnimationFrame(function () { skalaAntri = false; aturSkala(); });
  });
  /* sampul buku mini (sama dengan "Yang diukur" di petunjuk tes dan buku di rak 3D): warna bab, seigaiha, cincin, aksara */
  function sampulMini(kj, col, colL) {
    var k = kj.length, isi = k === 4 ? esc(kj.slice(0, 2)) + '<br>' + esc(kj.slice(2)) : esc(kj);
    return '<span class="ck-sampul sd-cov" style="--c:' + col + (colL ? ';--cl:' + colL : '') + '" aria-hidden="true"><span class="ck-cincin"></span><b class="ck-kj" data-n="' + k + '">' + isi + '</b></span>';
  }
  /* Sidebar: Beranda; Bab (sampul mini + judul + bilah progres; 済 bila selesai, gembok bila terkunci); Evaluasi (sampul mini
     buku Simulasi dan Post-test/Rapor seperti di rak); Sumber belajar (ubin ikon berwarna). */
  function sidebar(cur) {   /* cur = { bab, k } di slide bab · { bab } di kuis · { page } di layar lain */
    var S = ST.get();
    var L = function (href, icon, label, key, warna, lock) {
      return '<a class="sd-l' + (cur.page === key ? ' cur' : '') + (lock ? ' lock' : '') + '" href="' + href + '" title="' + label + '" style="--t:' + warna + '"><span class="sd-ubin">' + ic(icon) + '</span><span class="sd-lt">' + label + '</span>' + (lock ? '<span class="sd-gembok">' + ic('lock') + '</span>' : '') + '</a>';
    };
    var E = function (href, kj, col, label, ket, key, lock) {
      return '<a class="sd-l sd-ev' + (cur.page === key ? ' cur' : '') + (lock ? ' lock' : '') + '" href="' + href + '" title="' + label + '" style="--c:' + col + '">' + sampulMini(kj, col) +
        '<span class="sd-lt">' + label + '<small>' + ket + '</small></span>' + (lock ? '<span class="sd-gembok">' + ic('lock') + '</span>' : '') + '</a>';
    };
    var h = '<aside class="side" aria-label="Navigasi">' + L('#/rak', 'home', 'Beranda · rak bab', 'rak', '#0E2A47') + L('#/panduan', 'bantu', 'Panduan', 'panduan', '#0F4C81') + '<div class="sd-sec">Bab</div>';
    D.bab.forEach(function (b) {
      var st = ST.status(b.no), pct = Math.round(ST.progress(b.no) * 100), on = cur.bab === b.no;
      h += '<a class="sd-bab' + (on ? ' cur' : '') + (st === 'locked' ? ' lock' : '') + (st === 'done' ? ' done' : '') + '" href="#/bab/' + b.no + '/' + (ST.bab(b.no).last || 0) + '" title="' + esc(b.label + ' · ' + b.title + (pct ? ' · ' + pct + '%' : '')) + '" style="--c:' + b.col + ';--cl:' + b.colL + ';--p:' + pct + '%">' +
        '<span class="sd-covw">' + sampulMini(b.kj, b.col) + (st === 'done' ? '<i class="sd-hanko jp" aria-label="selesai">済</i>' : '') + (st === 'locked' ? '<i class="sd-kunci">' + ic('lock') + '</i>' : '') + '</span>' +
        '<span class="sd-t"><small>' + esc(b.label) + '</small><b>' + esc(b.title) + '</b>' + (st === 'locked' ? '' : '<span class="sd-bar"><i></i></span>') + '</span>' +
        (st === 'done' ? '' : pct ? '<em>' + pct + '%</em>' : '') + '</a>';
      if (on && cur.k != null) h += pelajaran(b, cur.k);
    });
    h += '<div class="sd-sec">Evaluasi</div>' +
      E('#/sim/0', '模擬面接', '#0E2A47', 'Simulasi Mensetsu', S.sim && S.sim.done ? 'Selesai' : '13 momen wawancara', 'sim', ST.status(7) === 'locked') +
      E('#/post/0', '修了', '#7E3420', 'Post-test', S.post && S.post.done ? 'Selesai · skor ' + S.post.score : '20 soal', 'post', ST.status(8) === 'locked') +
      E('#/rapor', '成績', '#7E3420', 'Rapor Kesiapan', 'Nilai akhirmu', 'rapor', !(S.post && S.sim)) +
      '<div class="sd-sec">Sumber belajar</div>' + L('#/hal/GLB-03', 'kartu', 'Bank Kosakata', 'GLB-03', '#0F4C81') + L('#/hal/GLB-04', 'chat', 'Latihan Pertanyaan Acak', 'GLB-04', '#17706B') +
      L('#/hal/GLB-05', 'bulb', 'Tips & Trik', 'GLB-05', '#9A5A12') + L('#/hal/GLB-07', 'quote', 'Kata Mutiara', 'GLB-07', '#B3282F') +
      '<div class="sd-sec">Akun</div>' + L('#/akun', 'orang', AKUN.sudahMasuk() ? 'Akun' : 'Masuk / daftar', 'akun', '#0E2A47') +
      (window.MN_AKUN && MN_AKUN.staf() ? L('#/admin', 'tim', 'Admin · pengguna', 'admin', '#7E3420') : '') + L('#/atur', 'gear', 'Pengaturan', 'atur', '#5D6476');
    return h + '</aside>';
  }
  function curDariHash() {
    var p = (location.hash || '').slice(2).split('/');
    if (p[0] === 'kuis' || p[0] === 'bab') return { bab: +p[1] };
    return { page: p[0] === 'hal' ? p[1] : p[0] };
  }
  function appbar(ws) {
    var S = ST.get(), tb = ws.querySelector('.topbar'), sub = tb && tb.querySelector('.sub'), ti = tb && tb.querySelector('.title'), n = bagianSelesai();
    return '<header class="appbar"><a class="ab-brand" href="#/rak"><img src="assets/logo/logo-ringkas-putih.svg" width="1697" height="631" alt="Mensetsu Navi 面接ナビ"></a>' +
      '<div class="ab-crumb"><span>' + esc(sub ? sub.textContent : '') + '</span><b>' + esc(ti ? ti.textContent : '') + '</b></div>' +
      '<div class="ab-prog" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-valuenow="' + n + '" aria-label="Progres kursus"><i style="width:' + n * 10 + '%"></i></div>' +
      '<span class="ab-pn" title="Bagian kursus yang selesai: pre-test, stempel 6 bab, Simulasi, Post-test, dan Rapor"><b>' + n + '</b>/10 bagian</span>' + gtog() +
      '<button class="ab-say" aria-label="Putar audio slide">' + ic('speaker') + '</button>' +
      '<a class="ab-bantu" href="#/panduan" aria-label="Panduan" title="Panduan: tujuan, alur belajar, tombol, dan aktivitas">?</a>' +
      '<a class="ab-user" href="#/akun" title="' + (AKUN.sudahMasuk() ? 'Akun' : 'Belajar tanpa akun · masuk untuk menyimpan progres') + '"><span class="ab-av">' + esc((S.name || 'P').charAt(0).toUpperCase()) + '</span><span class="ab-nm">' + esc(S.name || 'Peserta') + '</span></a></header>';
  }
  function scrBab(n, k) {
    var b = D.bab[n - 1]; if (!b) return go('#/rak');
    if (ST.status(n) === 'locked') { toast('Selesaikan pre-test dulu, ya.'); return go('#/pre/0'); }
    k = Math.max(0, Math.min(k, b.slides.length - 1));
    var code = b.slides[k], s = D.slides[code], last = b.slides.length - 1;
    var ix = (k > 0 && k < last && window.MN_IX) ? MN_IX.render(code) : null;
    var gate = ix && ix.gated && !ST.isSeen(n, code) && !ST.get().unlockAll;
    if (gate) ST.last(n, k); else ST.seen(n, code, k);
    var root = '#/bab/' + n + '/', pct = (k + 1) / b.slides.length, sub = b.label + (s.pel && s.pel[0] === 'P' ? ' · ' + s.pel : '');
    var inner, narr = s.narasi && !/^tidak ada/i.test(s.narasi);
    var dengar = function (label) { return narr ? '<button class="btn soft sl-say" data-speak="' + esc(code) + '">' + ic('speaker') + '<span>' + label + '</span></button>' : ''; };
    if (k === 0) {
      /* sampul bab: satu layar. Hero warna bab (aksara, judul, pengantar, Navi menyapa) + dua kartu: tujuan dan isi bab.
         Progres bab tampil di kartu pelajaran (bar + n/total slide), jadi jalur titik tidak diulang di hero. */
      inner = '<div class="body sampul">' +
        '<section class="sp-hero" style="--c:' + b.col + '">' + SG +
          '<div class="sp-kj jp" data-n="' + b.kj.length + '" aria-hidden="true">' + esc(b.kj) + '</div>' +
          '<div class="sp-isi"><div class="sp-eb">' + esc(b.label + ' · ' + b.kjr.split(' · ')[0]) + '<span>' + esc(b.dur + ' · ' + b.slides.length + ' slide') + '</span>' + dengar('Dengarkan pengantar') + '</div>' +
            '<h2 class="slide-h">' + esc(b.title) + '</h2><p class="sp-lead">' + esc(b.blurb) + '</p></div>' +
          '<img class="sp-navi" src="' + navi('act_memberi_salam') + '" alt="">' +
        '</section>' +
        '<div class="sp-grid"><div class="card sp-kartu"><h3 class="sec-h">Setelah bab ini, kamu mampu</h3><ul class="goals">' +
          s.screen.filter(function (x) { return x.li != null && x.lvl === 1; }).map(function (x) { return '<li>' + md(x.li.replace(/[;.]$/, '')) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="card sp-kartu"><h3 class="sec-h">Isi bab · klik untuk mulai dari pelajaran mana pun</h3>' + kartuPelajaran(b) + '</div></div>' + devNote(s) + '</div>';
    } else if (k === last) {
      var st = ST.bab(n);
      inner = '<div class="body">' + petaBab(b, k) + '<div class="sl-head"><div class="sl-ht"><h2 class="slide-h">Kuis ' + esc(b.label) + '</h2></div></div>' +
        '<div class="duo"><div class="duo-l">' +
        '<div class="card quiz-intro"><div class="hanko' + (st.stamp ? ' got' : ' ghost') + '"><span class="jp">済</span></div><div>' +
        '<p><b>' + Math.min(KUIS_N, b.kuis.length) + ' soal</b>, satu per layar, dengan umpan balik langsung. Dapatkan skor <b>80</b> untuk stempel ' + esc(b.label) + '.</p>' +
        '<p class="mini">' + (!st.best ? 'Kalau belum mencapai 80, kamu bisa mengulang dengan soal yang berbeda.' :
          'Skor terbaikmu: <b>' + st.best + '</b>' + (st.stamp ? ' · stempel sudah didapat.' : '. Ulangi dengan soal yang berbeda sampai mencapai 80.')) + '</p></div></div>' +
        '<a class="btn full" href="#/kuis/' + n + '">' + (st.best ? 'Ulangi kuis' : 'Mulai kuis') + ic('next') + '</a></div>' +
        '<div class="duo-r"><div class="card"><h3 class="sec-h">Materi yang diuji · klik untuk mengulang</h3>' + kartuPelajaran(b, true) + '</div></div></div></div>';
    } else {
      /* slide materi: pita progres → judul (+ Dengarkan) → materi → Petunjuk Navi (aktivitas) → kosakata slide.
         Panel Navi di kanan dihapus (Des): balonnya mengulang materi dan menyempitkan kolom isi. Narasi tetap bisa diputar. */
      var gl = (b.glos || []).filter(function (g) { return g.k === k; });
      inner = '<div class="body">' + petaBab(b, k) +
        '<div class="sl-head"><div class="sl-ht">' + (/^Aktivitas/.test(s.title) ? '<span class="act-tag">Aktivitas</span>' : '') +
        '<h2 class="slide-h">' + esc(s.title.replace(/^Aktivitas:\s*/, '')) + '</h2></div>' + dengar('Dengarkan') + '</div>' +
        '<div class="card' + (ix ? ' ix-slide' : '') + '" data-tpl="' + esc(s.tpl || '') + '">' + (ix ? ix.html : blocks(s.screen, code)) + '</div>' +
        (ix && /^(T08|T10|T11|T12)$/.test(s.tpl) && window.MN_NAVI ? '<div class="navi-hint"><button class="btn soft" id="navi-hint">' + ic('bulb') + 'Petunjuk Navi</button><div id="navi-hint-box"></div></div>' : '') +
        (gl.length ? '<section class="kosa-sl" aria-label="Kosakata di slide ini"><h3>Kosakata di slide ini</h3><div class="ks-grid">' + gl.map(function (g) {
          return '<div class="ks"><div class="ks-t"><span class="jp ks-jp">' + esc(g.jp) + '</span><span class="ix-ro">' + esc(g.ro) + '</span><span class="ix-ar">' + esc(g.ar) + '</span></div>' +
            '<button class="ix-sp rp-say" data-t="' + esc(g.jp) + '" aria-label="Dengarkan ' + esc(g.ro) + '">' + ic('speaker') + '</button></div>'; }).join('') + '</div></section>' : '') +
        devNote(s) + '</div>';
    }
    show('<div class="with-side" style="--c:' + b.col + ';--cl:' + b.colL + '">' + sidebar({ bab: n, k: k }) + '<div class="screen">' + topbar(sub, s.title, pct, b.col) + inner +
      bottombar(k > 0 ? root + (k - 1) : '#/rak', (k + 1) + ' / ' + b.slides.length, k < last ? root + (k + 1) : null, k === 0 ? 'Mulai ' + b.label : 'Lanjut', gate) + '</div></div>');
    bindSayJa(view);
    var nh = document.getElementById('navi-hint');   /* Petunjuk Navi: hanya di aktivitas slide materi (tidak di kuis, pre/post-test, Simulasi resmi) */
    if (nh) nh.addEventListener('click', function () {
      document.getElementById('navi-hint-box').innerHTML = '<div class="navi-say"><img src="' + navi('exp_berpikir') + '" alt="Navi"><div class="bubble">' + MN_NAVI.hint(code, b, k, slideLink, esc) + '</div></div>';
      nh.hidden = true;
    });
    view.querySelectorAll('.km').forEach(function (c) {
      function putar() { sayMutiara(c.dataset.bab, c.dataset.say); }
      c.addEventListener('click', putar); c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); putar(); } });
    });
    if (ix && !gate && ST.isSeen(n, code)) MN_IX.tandaiLama(view);
    if (k > 0 && k < last && window.MN_TUR) MN_TUR.cobaBab();   /* tur layar materi pertama kali (js/tur.js) */
    if (ix) ix.bind(view, function () {
      if (!ST.isSeen(n, code)) { ST.seen(n, code, k); toast('Bagus! Slide ini selesai.'); }
      var nx = view.querySelector('.bottombar .btn[aria-disabled]');
      if (nx) bukaKunci(nx);
      var ck = view.querySelector('.side a.cur .ck'); if (ck) { ck.textContent = '✓'; ck.classList.add('baru'); }
    });
  }

  /* ------------------------------------------------------------ kuis bab: layar bernuansa Jepang (1 Des)
     Layar penuh tanpa sidebar, latar ilustrasi berbeda tiap bab (assets/bg/kuis_bN.webp) yang bernapas pelan dan bergeser
     mengikuti kursor, hiasan jatuh 60 fps (js/hiasan.js: sakura, momiji, daun, cahaya).
     Soal di papan ema yang tergantung (berayun saat masuk), pilihan di kartu fuda A–D. Menjawab TIDAK menggambar ulang layar:
     kelas dan cap ditambahkan di tempat, jadi tidak ada kedip. Tanpa Navi (permintaan pemilik: mengganggu). Tepat: cap 正解,
     semburan + hujan kelopak, cahaya hangat, lonceng. Kurang tepat: coretan tinta ✗ dan cap 惜 di kartu, kilat merah di tepi
     layar, papan bergetar, nada turun; jawaban tepat ikut dicap. Penjelasan muncul di lembar bawah.
     Pindah soal: papan lama terlepas ke kiri, angin menyapu kelopak, papan baru berayun masuk (hanya transform/opacity).
     Pembuka singkat (aksara bab) di soal pertama; layar hasil di tempat yang sama dengan stempel 済 dan hujan kelopak bila lulus. */
  var quiz = null, kjLewatiBuka = false;
  var KUIS_TEMA = {
    1: { bg: 'kuis_b1', sinar: 'pagi', hias: [{ bentuk: 'kelopak', warna: ['#FFD6E0', '#FFC4D3', '#FBE4EB', '#F6B5C8'], n: 1 }] },
    2: { bg: 'kuis_b2', sinar: 'siang', hias: [{ bentuk: 'cahaya', warna: ['#FFFFFF', '#FFF7DC', '#E4FFF6'], n: 0.6, angin: 0.6 }, { bentuk: 'kelopak', warna: ['#FFD6E0', '#FBE4EB'], n: 0.4 }] },
    3: { bg: 'kuis_b3', sinar: 'hangat', hias: [{ bentuk: 'kelopak', warna: ['#FFD3DE', '#FFC0D0', '#FDE6EC', '#F4AEC2'], n: 1 }] },
    4: { bg: 'kuis_b4', sinar: 'hangat', hias: [{ bentuk: 'momiji', warna: ['#E8562A', '#F08A24', '#D9381E', '#F2B33D', '#C8401E'], n: 0.85 }, { bentuk: 'cahaya', warna: ['#FFE7B0', '#FFF2D6'], n: 0.15 }] },
    5: { bg: 'kuis_b5', sinar: 'senja', hias: [{ bentuk: 'kelopak', warna: ['#F7C9E4', '#EBB8F2', '#FFD9EC', '#D9A6E8'], n: 0.7 }, { bentuk: 'cahaya', warna: ['#FFE2A8', '#FFD08A', '#FFF0C9'], n: 0.3 }] },
    6: { bg: null, sinar: 'senja', hias: [{ bentuk: 'daun', warna: ['#8DB86B', '#A9C96F', '#6FA05A'], n: 0.6 }, { bentuk: 'kelopak', warna: ['#FFD6E0', '#FBE4EB'], n: 0.4 }] }
  };
  var ANGKA = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  var KUIS_N = 10;   /* kuis bab: 10 soal per percobaan dari bank 15; skor 80 (8 dari 10) memberi stempel */
  /* ambil soal per indikator sesuai naskah (b.kuisSusun, mis. 1.1: 4 · 1.2: 2 · 1.3: 4), lalu urutannya diacak */
  function ambilSoal(b) {
    var su = b.kuisSusun, out = [];
    if (su) Object.keys(su).forEach(function (ind) { out = out.concat(shuffle(b.kuis.filter(function (q) { return q.ind === ind; })).slice(0, su[ind])); });
    if (out.length < Math.min(KUIS_N, b.kuis.length)) out = out.concat(shuffle(b.kuis.filter(function (q) { return out.indexOf(q) < 0; })).slice(0, KUIS_N - out.length));
    return shuffle(out);
  }
  var kuisBunyi = (function () { try { return localStorage.getItem('mn-kuis-bunyi') !== '0'; } catch (e) { return true; } })(), actx = null;
  /* bunyi pendek dengan Web Audio (tanpa file): lonceng dua nada saat tepat, nada turun lembut saat kurang tepat */
  function bunyiKuis(jenis) {
    if (!kuisBunyi) return;
    try {
      siapBunyi(); if (!actx) return;
      if (actx.state === 'suspended') actx.resume();
      var t = actx.currentTime, nada = jenis === 'benar' ? [[1046.5, 0, 0.07], [1568, 0.09, 0.06], [2093, 0.18, 0.03]]
        : jenis === 'lulus' ? [[784, 0, 0.06], [988, 0.12, 0.06], [1175, 0.24, 0.06], [1568, 0.36, 0.06]] : [[293.7, 0, 0.05], [246.9, 0.11, 0.045]];
      nada.forEach(function (n) {
        var o = actx.createOscillator(), gn = actx.createGain(), mulai = t + n[1], lama = jenis === 'salah' ? 0.32 : 0.8;
        o.type = jenis === 'salah' ? 'triangle' : 'sine'; o.frequency.value = n[0];
        gn.gain.setValueAtTime(0.0001, mulai); gn.gain.exponentialRampToValueAtTime(n[2], mulai + 0.012); gn.gain.exponentialRampToValueAtTime(0.0001, mulai + lama);
        o.connect(gn); gn.connect(actx.destination); o.start(mulai); o.stop(mulai + lama + 0.05);
      });
    } catch (e) { /* peramban tanpa Web Audio */ }
  }
  /* AudioContext dibuat saat peramban senggang (membuatnya ±30 ms), bukan di dalam klik jawaban; dilanjutkan saat bunyi pertama */
  function siapBunyi() { if (!actx && kuisBunyi) try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
  function acakDari(a) { return a[Math.floor(Math.random() * a.length)]; }
  function kjSkor() { return Math.round(quiz.ans.filter(Boolean).length / quiz.qs.length * 100); }
  function kjJejak() {
    return quiz.qs.map(function (_, k) {
      var st = quiz.ans[k] === undefined ? (k === quiz.i ? 'now' : '') : quiz.ans[k] ? 'ok' : 'no';
      return '<li class="' + st + '" aria-label="Soal ' + (k + 1) + (st === 'ok' ? ', tepat' : st === 'no' ? ', kurang tepat' : '') + '"><span class="jp">' + ANGKA[k] + '</span><i class="kj-tanda" aria-hidden="true"></i></li>';
    }).join('');
  }
  /* soal dengar (naskah: "Transkrip (ditampilkan setelah menjawab): 「…」"): tombol putar, transkrip baru tampil setelah menjawab */
  function kjDengar(q, dijawab) {
    /* catatan naskah "(Arti … tidak ditampilkan …)" hanya untuk tim, tidak ditampilkan ke peserta */
    var stem = String(q.stem).replace(/\s*\((Arti|Romaji)[^)]*(ditampilkan|menguji)[^)]*\)/g, '');
    var bg = stem.split(/\n?Transkrip\s*\([^)]*\):\s*/);
    if (bg.length < 2) return { tanya: fmtStem(stem), dengar: '' };
    var jp = (/「([^」]+)」/.exec(bg[1]) || [0, ''])[1];
    return { tanya: fmtStem(bg[0]), dengar: '<div class="kj-dengar"><button class="kj-putar" data-t="' + esc(jp) + '" aria-label="Putar pertanyaan pewawancara">' + ic('speaker') + '<span>Putar pertanyaan</span></button>' +
      '<p class="kj-transkrip"' + (dijawab ? '' : ' hidden') + '><small>Transkrip</small>' + fmtStem(bg[1]) + '</p></div>' };
  }
  function kjPapan(b, q, i, pick) {
    var dijawab = pick != null, dg = kjDengar(q, dijawab);
    return '<section class="kj-papan' + (dijawab ? ' statis' : '') + '" aria-label="Soal ' + (i + 1) + ' dari ' + quiz.qs.length + '">' +
      '<div class="kj-ema"><span class="kj-tali" aria-hidden="true"></span><span class="kj-mon jp">第' + ANGKA[i] + '問</span><span class="kj-nomor">Soal ' + (i + 1) + ' dari ' + quiz.qs.length + '</span></div>' +
      '<div class="kj-isi"><p class="kj-tanya">' + dg.tanya + '</p>' + dg.dengar + kosaSoal(q, b) +
      '<div class="kj-opsi" role="group" aria-label="Pilihan jawaban">' + q.opts.map(function (o, k) {
        var L = 'ABCD'[k], cls = dijawab ? (L === q.key ? ' benar' : L === pick ? ' salah' : ' redup') : '';
        return '<button class="kj-o' + cls + '" data-l="' + L + '" style="--i:' + k + '"' + (dijawab ? ' disabled' : '') + '><span class="kj-L">' + L + '</span><span class="kj-ot">' + fmtOpsi(o) + '</span>' +
          '<span class="kj-cap jp" aria-hidden="true">' + (L === q.key ? '正解' : '惜') + '</span></button>';
      }).join('') + '</div><p class="kj-petunjuk">Pilih satu jawaban · tekan <span class="kbd">A</span>–<span class="kbd">D</span></p></div></section>';
  }
  function kjLembar(q, i, benar, statis) {
    return '<div class="kj-lembar ' + (benar ? 'ok' : 'no') + (statis ? ' statis' : '') + '" role="status"><div class="kj-lb-ikon jp" aria-hidden="true">' + (benar ? '正' : '惜') + '</div>' +
      '<div class="kj-lb-isi"><b>' + (benar ? '正解! Jawabanmu tepat' : '惜しい! Kurang tepat') + '</b><p>' + fmtTeks(tanpaKode(esc(String(benar ? (q.ok || '') : (q.no || '')).replace(/^(Tepat|Benar|Kurang tepat|Salah)( sekali)?[.!,]\s*/i, '')))) + '</p>' +
      (q.exp ? '<p class="kj-lb-exp">' + fmtTeks(tanpaKode(esc(q.exp.charAt(0).toUpperCase() + q.exp.slice(1)))) + '</p>' : '') + '</div>' +
      '<button class="btn kj-lanjut">' + (i === quiz.qs.length - 1 ? 'Lihat hasil' : 'Soal berikutnya') + ic('next') + '</button></div>';
  }
  function scrKuis(n) {
    var b = D.bab[n - 1]; if (!b) return go('#/rak');
    if (!quiz || quiz.n !== n || quiz.done) quiz = { n: n, qs: ambilSoal(b), i: 0, ans: [], pick: [], runtun: 0, intro: false, done: false };
    var T = KUIS_TEMA[n] || KUIS_TEMA[1], last = b.slides.length - 1, i = quiz.i, q = quiz.qs[i], pick = quiz.pick[i];
    var intro = !quiz.intro && !gerakKurang() && !kjLewatiBuka; quiz.intro = true; kjLewatiBuka = false;
    var napas = ((Date.now() / 1000) % 120).toFixed(1);   /* latar "bernapas" bersambung walau layar digambar ulang */
    show('<div class="screen kj" data-bab="' + n + '" style="--c:' + b.col + ';--cl:' + b.colL + (intro ? ';--tunda:1.45s' : '') + '">' +
      '<div class="kj-latar" aria-hidden="true"><div class="kj-gbr' + (T.bg ? '' : ' kosong') + '" style="' + (T.bg ? 'background-image:url(assets/bg/' + T.bg + '.webp);' : '') + 'animation-delay:-' + napas + 's"></div>' +
        '<div class="kj-sinar kj-' + T.sinar + '"></div><div class="kj-vignet"></div></div>' +
      '<header class="kj-hud"><a class="kj-tutup" href="#/bab/' + n + '/' + last + '" aria-label="Keluar dari kuis">' + ic('x') + '</a>' +
        '<div class="kj-judul"><span class="kj-kj jp" data-n="' + b.kj.length + '">' + esc(b.kj) + '</span><span><small>Kuis ' + esc(b.label) + '</small><b>' + esc(b.title) + '</b></span></div>' +
        '<div class="kj-prog"><ol class="kj-jejak" aria-label="Kemajuan kuis">' + kjJejak() + '</ol>' +
        '<div class="kj-skor' + (kjSkor() >= 80 ? ' capai' : '') + '"><small><span class="jp">得点</span>Skor</small><b>' + kjSkor() + '</b><span class="kj-per">/100</span>' +
          '<div class="kj-sbar" title="Skor 80 untuk stempel"><i style="transform:scaleX(' + kjSkor() / 100 + ')"></i><em class="jp">済</em></div>' +
          '<span class="kj-runtun"' + (quiz.runtun >= 2 ? '' : ' hidden') + '>連続 ' + quiz.runtun + '</span></div></div>' +
        '<button class="kj-bunyi' + (kuisBunyi ? '' : ' mati') + '" aria-pressed="' + kuisBunyi + '" aria-label="Efek suara kuis">' + ic('speaker') + '</button></header>' +
      '<main class="kj-panggung">' + kjPapan(b, q, i, pick) + '</main><div class="kj-kilat" aria-hidden="true"></div>' +
      (pick != null ? kjLembar(q, i, quiz.ans[i], true) : '') +
      (intro ? '<div class="kj-buka" aria-hidden="true"><div class="kj-bk-isi"><span class="kj-bk-eb">Kuis · ' + esc(b.label) + '</span><span class="kj-bk-kj jp">' + esc(b.kj) + '</span>' +
        '<span class="kj-bk-garis"></span><span class="kj-bk-t">' + esc(b.title) + '</span><span class="kj-bk-ket">' + quiz.qs.length + ' soal · skor 80 untuk stempel <span class="jp">済</span></span></div></div>' : '') +
      '</div>', { imersif: true, kelas: 'kuis-j' });
    var sc = view.querySelector('.screen.kj');
    if (window.MN_HIASAN) MN_HIASAN.mulai(T.hias, sc.querySelector('.kj-latar'));
    sc.querySelector('.kj-bunyi').addEventListener('click', function () {
      kuisBunyi = !kuisBunyi; this.classList.toggle('mati', !kuisBunyi); this.setAttribute('aria-pressed', kuisBunyi);
      try { localStorage.setItem('mn-kuis-bunyi', kuisBunyi ? '1' : '0'); } catch (e) { /* diblokir */ }
    });
    var buka = sc.querySelector('.kj-buka');
    if (buka) {
      var lewat = function () { if (!buka.parentNode) return; buka.remove(); sc.style.setProperty('--tunda', '0s'); };
      buka.addEventListener('animationend', function (e) { if (e.target === buka) lewat(); });
      buka.addEventListener('click', lewat);
      setTimeout(lewat, 1900);   /* jaga-jaga bila animationend tidak datang (tab di latar) */
    }
    kjIkat(n);
    if (pick != null) kjIkatLembar(n);
    if (window.requestIdleCallback) requestIdleCallback(siapBunyi, { timeout: 3000 }); else setTimeout(siapBunyi, 1500);
  }
  function ikatPutar(root, catatan) {
    root.querySelectorAll('.kj-putar').forEach(function (pt) {
      pt.addEventListener('click', function () {
        pt.classList.add('main');
        if (!(window.MN_IX && MN_IX.sayJa(pt.dataset.t, 0.9, function () { pt.classList.remove('main'); }))) { pt.classList.remove('main'); toast('Suara Jepang belum tersedia di perangkat ini.' + (catatan ? ' ' + catatan : '')); }
      });
    });
  }
  function kjIkat(n) {
    var papan = view.querySelector('.kj-papan'); if (!papan) return;
    bindSayJa(papan);
    ikatPutar(papan, 'Transkrip muncul setelah menjawab.');
    papan.querySelectorAll('.kj-o:not([disabled])').forEach(function (bt) { bt.addEventListener('click', function () { kjJawab(n, bt.dataset.l); }); });
  }
  function kjIkatLembar(n) {
    var lj = view.querySelector('.kj-lanjut'); if (lj) lj.addEventListener('click', function () { kjLanjut(n); });
    kjGeserPapan();
  }
  /* lembar penjelasan menutupi bagian bawah papan: papan naik secukupnya (transform), tidak melewati bilah atas */
  function kjGeserPapan() {
    var papan = view.querySelector('.kj-papan'), lb = view.querySelector('.kj-lembar'), hud = view.querySelector('.kj-hud'); if (!papan || !lb) return;
    requestAnimationFrame(function () {
      var rp = papan.getBoundingClientRect(), rl = lb.getBoundingClientRect(), rh = hud.getBoundingClientRect();
      var lewat = rp.bottom - (innerHeight - rl.height - 18) + 14, ruang = rp.top - rh.bottom - 10, naik = Math.max(0, Math.min(lewat, ruang));
      papan.style.setProperty('--naik', naik + 'px');
      papan.classList.add('naik');
      /* layar pendek (mis. 1276×675): papan tidak bisa naik lagi, jadi sisa yang tertutup lembar digulir. Ruang gulir
         tambahan dibuat dengan penanda absolut di ujung panggung supaya tata letak papan tidak bergeser. */
      var sisa = Math.ceil(lewat - naik), pg = papan.parentNode;
      if (sisa > 0 && pg && !pg.querySelector('.kj-ruang')) {
        var r = document.createElement('i'); r.className = 'kj-ruang'; r.setAttribute('aria-hidden', 'true');
        r.style.top = pg.scrollHeight + 'px'; r.style.height = Math.ceil(rl.height + 32) + 'px'; pg.appendChild(r);
        pg.scrollBy({ top: sisa, behavior: gerakKurang() ? 'auto' : 'smooth' });
      }
    });
  }
  /* mengulang animasi CSS tanpa memaksa tata letak (void offsetWidth memakan ±13 ms di dalam klik): kelas dipasang lagi dua frame kemudian */
  function kjNanti(f) { requestAnimationFrame(function () { requestAnimationFrame(f); }); }
  /* kilat layar: hangat saat tepat (berpusat di kartu), merah di tepi layar saat kurang tepat */
  function kjKilat(jenis, x, y) {
    var k = view.querySelector('.kj-kilat'); if (!k) return;
    k.className = 'kj-kilat'; k.style.setProperty('--kx', Math.round(x || innerWidth / 2) + 'px'); k.style.setProperty('--ky', Math.round(y || innerHeight / 2) + 'px');
    kjNanti(function () { k.className = 'kj-kilat ' + jenis; });
  }
  function kjHitung(el, dari, ke) {
    if (gerakKurang() || dari === ke) { el.textContent = ke; return; }
    var t0 = null; (function f(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / 600), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(dari + (ke - dari) * e); if (p < 1) requestAnimationFrame(f); })(performance.now());
  }
  function kjHud() {
    var sc = view.querySelector('.screen.kj'); if (!sc) return;
    sc.querySelectorAll('.kj-hud .kj-jejak li').forEach(function (li, k) {   /* hanya kelas yang berganti, elemen tetap */
      var st = quiz.ans[k] === undefined ? (k === quiz.i && quiz.i < quiz.qs.length ? 'now' : '') : quiz.ans[k] ? 'ok' : 'no';
      if (li.className !== st) li.className = st;
    });
    var sk = sc.querySelector('.kj-skor b'), lama = +sk.textContent || 0; kjHitung(sk, lama, kjSkor());
    sc.querySelector('.kj-sbar i').style.transform = 'scaleX(' + kjSkor() / 100 + ')';
    sc.querySelector('.kj-skor').classList.toggle('capai', kjSkor() >= 80);
    var rt = sc.querySelector('.kj-runtun');
    if (quiz.runtun >= 2) { rt.hidden = false; rt.textContent = '連続 ' + quiz.runtun; rt.classList.remove('pop'); kjNanti(function () { rt.classList.add('pop'); }); } else rt.hidden = true;
  }
  function kjJawab(n, L) {
    var i = quiz.i, q = quiz.qs[i]; if (quiz.pick[i] != null) return;
    var benar = L === q.key; quiz.pick[i] = L; quiz.ans[i] = benar; quiz.runtun = benar ? quiz.runtun + 1 : 0;
    var papan = view.querySelector('.kj-papan'), rb = papan.querySelector('.kj-o[data-l="' + q.key + '"]').getBoundingClientRect();   /* baca ukuran sebelum menulis kelas */
    var dipilih = papan.querySelector('.kj-o[data-l="' + L + '"]');
    papan.querySelectorAll('.kj-o').forEach(function (t) {
      var l = t.dataset.l; t.disabled = true;
      t.classList.add(l === q.key ? 'benar' : l === L ? 'salah' : 'redup');
      if (l === q.key && !benar) t.classList.add('tunda');
    });
    var tr = papan.querySelector('.kj-transkrip'); if (tr) { tr.hidden = false; tr.classList.add('buka'); }
    bunyiKuis(benar ? 'benar' : 'salah');
    if (benar) {   /* tepat: semburan kelopak dari kartu + hujan kelopak dari atas (makin deras saat beruntun) + cahaya hangat */
      if (window.MN_HIASAN) { MN_HIASAN.ledak(rb.right - 48, rb.top + rb.height / 2, 30); MN_HIASAN.hujan(quiz.runtun >= 3 ? 70 : 44); }
      kjKilat('benar', rb.left + rb.width / 2, rb.top + rb.height / 2);
    } else {       /* kurang tepat: coretan tinta merah di kartu yang dipilih, kilat merah di tepi layar, papan bergetar */
      dipilih.insertAdjacentHTML('beforeend', '<svg class="kj-coret" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M18 16 C 40 38, 62 60, 84 86"/><path pathLength="1" d="M84 14 C 62 38, 40 62, 16 86"/></svg>');
      kjKilat('salah');
      papan.classList.remove('goyah'); kjNanti(function () { papan.classList.add('goyah'); });
    }
    kjHud();
    requestAnimationFrame(function () {   /* lembar penjelasan di frame berikutnya: frame klik hanya mengganti kelas */
      var sc = view.querySelector('.screen.kj'); if (!sc || quiz.i !== i) return;
      sc.insertAdjacentHTML('beforeend', kjLembar(q, i, benar));
      kjIkatLembar(n);
      var lj = view.querySelector('.kj-lanjut'); if (lj) setTimeout(function () { try { lj.focus({ preventScroll: true }); } catch (e) { /* lama */ } }, 450);
    });
  }
  function kjLanjut(n) {
    var sc = view.querySelector('.screen.kj'); if (!sc || sc.dataset.sibuk) return; sc.dataset.sibuk = '1';
    var papan = sc.querySelector('.kj-papan'), lb = sc.querySelector('.kj-lembar'), kurang = gerakKurang();
    if (lb) lb.classList.add('tutup');
    papan.classList.remove('goyah'); papan.classList.add('keluar');
    if (window.MN_HIASAN) MN_HIASAN.hembus(-1);
    setTimeout(function () {
      delete sc.dataset.sibuk;
      if (!view.contains(sc)) return;
      if (lb) lb.remove();
      quiz.i++;
      if (quiz.i >= quiz.qs.length) { kjHasil(n); return; }
      var b = D.bab[n - 1];
      papan.outerHTML = kjPapan(b, quiz.qs[quiz.i], quiz.i, null);
      kjHud(); kjIkat(n);
    }, kurang ? 0 : 320);
  }
  function kjHasil(n) {
    var b = D.bab[n - 1], Q = quiz.qs, sc = view.querySelector('.screen.kj');
    quiz.done = true;
    var adaSebelum = !!ST.bab(n).stamp;
    var right = quiz.ans.filter(Boolean).length, score = Math.round(right / Q.length * 100), stamp = ST.quiz(n, score), baru = stamp && !adaSebelum;
    var best = ST.bab(n).best, lulus = score >= 80;
    var remed = []; Q.forEach(function (q, k) { if (!quiz.ans[k]) q.remed.forEach(function (c) { if (remed.indexOf(c) < 0) remed.push(c); }); });
    var judulH = lulus ? 'Kamu lulus ' + b.label + '!' : adaSebelum ? 'Skor kali ini ' + score + '.' : 'Hampir! Butuh skor 80 untuk stempel.';
    var pesan = lulus ? (baru ? 'Hebat! Stempel ' + b.label + ' sudah ditempel di rak.' : 'Stempel ' + b.label + ' sudah kamu miliki. Skor kali ini memperkuatnya.')
      : adaSebelum ? 'Stempel ' + b.label + ' tetap milikmu (skor terbaik ' + best + '). Baca lagi materi di bawah, lalu ulangi kalau ingin melatih lagi.'
      : 'Belum lulus, tidak apa-apa. Baca lagi materi di bawah, lalu coba kuis dengan soal yang berbeda. Kamu pasti bisa!';
    var semua = baru && ST.stamps() === 6;
    var berikut = n < 6 ? { href: '#/bab/' + (n + 1) + '/0', t: 'Lanjut ke Bab ' + (n + 1) } : { href: '#/sim/0', t: 'Ke Simulasi' };
    var kotak = Q.map(function (_, k) { return '<li class="' + (quiz.ans[k] ? 'ok' : 'no') + '" style="--i:' + k + '" aria-label="Soal ' + (k + 1) + (quiz.ans[k] ? ', tepat' : ', kurang tepat') + '"><span class="jp">' + ANGKA[k] + '</span><i class="kj-tanda" aria-hidden="true"></i></li>'; }).join('');
    var html = '<section class="kj-papan kj-hasil' + (lulus ? ' lulus' : '') + '" aria-label="Hasil kuis">' +
      '<div class="kj-ema"><span class="kj-tali" aria-hidden="true"></span><span class="kj-mon jp">結果</span><span class="kj-nomor">Hasil kuis ' + esc(b.label) + '</span></div>' +
      '<div class="kj-isi kj-hs"><div class="kj-hs-skor"><div class="score-ring" style="--p:' + score + '%"><span>0</span></div>' +
        (lulus ? '<div class="hanko kj-hs-hanko"><span><span class="jp">済</span>' + esc(b.label.toUpperCase()) + '</span></div>' : '') +
        '<p class="kj-hs-ket"><b>' + right + ' dari ' + Q.length + '</b> soal tepat<br>skor terbaik ' + best + '</p></div>' +
      '<div class="kj-hs-kanan"><h2 class="kj-hs-judul">' + esc(judulH) + '</h2><p class="kj-hs-pesan">' + esc(pesan) + '</p>' +
        (remed.length ? '<h3 class="kj-hs-sub">Pelajari lagi</h3><div class="kj-hs-remed">' + remed.map(function (c) {
          var j = b.slides.indexOf(c), sl = D.slides[c];
          return j < 0 ? '' : '<a href="#/bab/' + n + '/' + j + '">' + ic('book') + '<span>' + esc(sl.title.replace(/^Aktivitas:\s*/, '')) + '</span></a>';
        }).join('') + '</div>' : '<p class="kj-hs-pesan"><b>Semua soal tepat.</b> Tidak ada materi yang perlu diulang.</p>') +
        (semua ? '<a class="kj-hs-semua" href="#/sim/0"><span class="jp">済</span><span><b>Enam stempel lengkap!</b> Simulasi Mensetsu sudah terbuka.</span></a>' : '') +
        '<div class="kj-hs-aksi"><button class="btn ghost" id="ulang">Ulangi kuis</button>' +
          (lulus || adaSebelum ? '<a class="btn" href="' + berikut.href + '">' + esc(berikut.t) + ic('next') + '</a>' : '<a class="btn" href="#/bab/' + n + '/0">Buka sampul ' + esc(b.label) + ic('next') + '</a>') +
        '</div></div>' +
      /* jejak jawaban: satu tali ema selebar papan di bawah (10 ema tidak muat di kolom skor) */
      '<div class="kj-hs-rak"><span class="kj-hs-rak-l">Jejak<br>jawabanmu</span><ol class="kj-jejak kj-hs-jejak" aria-label="Jejak jawaban">' + kotak + '</ol></div></div></section>';
    var papan = sc.querySelector('.kj-papan'); papan.outerHTML = html;
    var ring = sc.querySelector('.kj-hasil .score-ring span'); setTimeout(function () { kjHitung(ring, 0, score); }, gerakKurang() ? 0 : 350);
    kjHud();
    if (lulus) {
      bunyiKuis('lulus');
      if (window.MN_HIASAN) {
        [0, 380, 760].forEach(function (t, k) { setTimeout(function () { MN_HIASAN.ledak(innerWidth * (0.3 + 0.2 * k), innerHeight * 0.45, 34); }, 500 + t); });
        setTimeout(function () { MN_HIASAN.hujan(110); }, 900);
      }
    }
    sc.querySelector('#ulang').addEventListener('click', function () { quiz = null; kjLewatiBuka = true; scrKuis(n); });
  }

  /* ------------------------------------------------------------ simulasi mensetsu */
  var sim = null, simTimer = null, simNext = null;
  function stopTimer() { clearInterval(simTimer); simTimer = null; clearTimeout(simNext); simNext = null; }
  var KOM = ['SIM-06', 'SIM-07', 'SIM-08', 'SIM-10', 'SIM-11', 'SIM-12'];
  function scrSim(i) {
    stopTimer();
    if (ST.status(7) === 'locked') { toast('Simulasi terbuka setelah enam stempel bab.'); return go('#/rak'); }
    var M = D.sim;
    if (i === 0 || !sim) {
      sim = { mode: 'resmi', pts: [], pick: [], trust: 50, order: M.map(function (m) { return shuffle([0, 1, 2]); }) };
      if (i !== 0) return go('#/sim/0');
      var s0 = D.slides['SIM-00'];
      show('<div class="screen sim-split"><div class="sim-scene sim-intro" style="background-image:url(assets/bg/ruang_wawancara.webp)">' +
        '<div class="sim-card"><span class="jp">さくら食品 · 人事部</span><b class="jp">田中さん</b><span>Tanaka-san, pewawancara</span></div></div><div class="body">' +
        '<span class="chip" style="background:var(--akane);color:#fff">Bagian dari nilai akhir (50%)</span><h2 class="slide-h">Hari wawancaramu tiba</h2>' +
        '<p class="sim-lead">Kamu melamar ke <span class="jp">さくら食品</span> (Sakura Shokuhin), pabrik makanan. Dari depan gedung sampai keluar ruangan, setiap keputusanmu dinilai.</p>' +
        '<div class="rules">' +
        '<div><b>13</b><span>momen keputusan</span></div><div><b>20<small> dtk</small></b><span>per momen; habis = 0 poin</span></div>' +
        '<div><b>3</b><span>pilihan tindakan</span></div><div><b class="jp">信頼度</b><span>Trust Meter mulai 50</span></div></div>' +
        '<p class="mini sim-note">Ucapan Tanaka-san tampil dalam bahasa Jepang dan romaji, tanpa arti, seperti wawancara sungguhan. Tekan tombol suara untuk mendengarnya.</p>' +
        '<a class="btn ghost full sim-lat" href="#/sim/1">Coba Mode Latihan dulu</a><p class="mini sim-note">Mode Latihan: tanpa timer dan tanpa nilai, dengan Petunjuk Navi. Tidak memengaruhi nilai akhir.</p></div>' +
        bottombar('#/rak', '', '#/sim/1', 'Mulai simulasi') + '</div>', { dark: true });
      view.querySelector('.sim-lat').addEventListener('click', function () { sim.mode = 'latihan'; });
      return;
    }
    if (i > M.length) return scrSimEnd(i);
    var lat = sim.mode === 'latihan';
    var m = M[i - 1], picked = sim.pick[i - 1];
    var bg = i <= 2 ? 'kantor_eksterior' : i <= 5 ? 'koridor' : 'ruang_wawancara';
    var jpLine = (m.sit.match(/「[^」]+」/) || [''])[0];
    function sayJa(t) { return window.MN_IX ? MN_IX.sayJa(t) : false; }
    var acuanLinks = tautanAcuan;
    show('<div class="screen sim-split"><div class="sim-scene" style="background-image:url(assets/bg/' + bg + '.webp)">' +
      '<div class="sim-hud"><span class="pill">' + (lat ? 'Latihan ' : '') + 'Momen ' + i + '/13</span><span class="pill"><span class="jp">信頼度</span><span class="trust"><i style="width:' + sim.trust + '%"></i></span>' + sim.trust + '</span>' +
      (lat ? '' : '<span class="timer" id="tm" style="--p:100%"><span id="tmn">20</span></span>') + '</div>' +
      (jpLine ? '<div class="speech"><span>' + esc(jpLine) + '</span><button class="ix-sp sim-say" aria-label="Dengarkan ucapan Tanaka-san">' + ic('speaker') + '</button></div>' : '') + '</div>' +
      '<div class="body"><div class="sim-jalur" aria-label="Momen ' + i + ' dari ' + M.length + '"><span class="sj-label">' + (lat ? 'Latihan · ' : '') + 'Momen <b>' + i + '</b> dari ' + M.length + '</span><span class="sj-titik">' +
        M.map(function (_, k) { return '<i class="' + (k < i - 1 ? 'isi' : k === i - 1 ? 'kini' : '') + '"></i>'; }).join('') + '</span></div>' +
      '<span class="sim-sit-l">Situasi</span><p class="q-stem">' + fmtStem(tanpaKodeTeks(m.sit)) + '</p>' +
      (lat ? '<button class="btn soft" id="hint" style="align-self:flex-start">Petunjuk Navi</button><div id="hintbox"></div>' : '') + '<div class="opts">' +
      sim.order[i - 1].map(function (o, k) {
        var L = 'ABC'[k], cls = picked !== undefined ? (picked === o ? ' sel' : '') : '';
        return '<button class="opt' + cls + '" data-o="' + o + '" data-l="' + L + '"' + (picked !== undefined ? ' disabled' : '') + '><span class="L">' + L + '</span><span class="opt-t">' + fmtOpsi(tanpaKodeTeks(m.opts[o][0])) + '</span></button>';
      }).join('') + '</div>' + (picked === undefined ? '<p class="sim-kbd">Pilih dengan <span class="kbd">A</span>–<span class="kbd">C</span> atau klik</p>' : '') + '<div id="react"></div></div></div>', { dark: true });
    function lanjut() { go('#/sim/' + (i + 1)); }
    function reaksi(o, pts) {   /* gelembung reaksi Tanaka-san; warna tepi mengikuti kualitas tindakan */
      var k = o == null ? 'no' : pts === 10 ? 'ok' : pts === 5 ? 'mid' : 'no';
      var t = o == null ? 'Waktu habis… Tanaka-san menunggu jawabanmu.' : pts === 10 ? 'mengangguk.' : pts === 5 ? 'mencatat dengan ragu.' : 'mengernyit.';
      return '<div class="reaction rx-' + k + '"><span class="rx-av jp" aria-hidden="true">田</span><span>' + (o == null ? '' : '<b class="jp">田中さん</b> ') + t + '</span></div>';
    }
    function umpanLatihan(pts) {
      var cls = pts === 10 ? 'ok' : pts === 5 ? 'mid' : 'no';
      return reaksi(0, pts) + '<div class="card" style="color:var(--ink);margin-top:10px"><span class="tag ' + cls + '">' + pts + ' poin (tidak dicatat)</span> <b>Tindakan terbaik:</b> ' + fmtTeks(esc(tanpaKodeTeks(m.opts[0][0]))) +
        '<p class="mini">Pelajari: ' + (acuanLinks(m.acuan) || esc(m.acuan)) + '</p><a class="btn full" href="#/sim/' + (i + 1) + '">' + (i >= M.length ? 'Selesai latihan' : 'Lanjut') + '</a></div>';
    }
    function choose(o) {
      stopTimer();
      var pts = o == null ? 0 : m.opts[o][1];
      sim.pick[i - 1] = o == null ? -1 : o; sim.pts[i - 1] = pts;
      sim.trust = Math.max(0, Math.min(100, sim.trust + (pts === 10 ? 10 : pts === 0 ? -10 : 0)));
      view.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; if (+b.dataset.o === o) b.classList.add('sel'); });
      var rx = document.getElementById('react'), hb = document.getElementById('hint'); if (hb) hb.hidden = true;
      if (lat) { rx.innerHTML = umpanLatihan(pts); return; }
      rx.innerHTML = reaksi(o, pts); var sj = view.querySelector('.sim-jalur .kini'); if (sj) sj.className = 'isi';
      if (m.code === 'SIM-06' && window.MN_SIMREK) {   /* rekaman opsional, tidak dinilai */
        var box = document.createElement('div'); box.style.marginTop = '12px'; rx.appendChild(box);
        window.MN_SIMREK.mount(box, { esc: esc, ic: ic, toast: toast, lanjut: lanjut });
        return;
      }
      simNext = setTimeout(lanjut, 1300);
    }
    var sb = view.querySelector('.sim-say'); if (sb) sb.addEventListener('click', function () { if (!sayJa(jpLine)) toast('Suara Jepang belum tersedia di perangkat ini.'); });
    if (jpLine && picked === undefined) setTimeout(function () { if (document.getElementById('react')) sayJa(jpLine); }, 450);   /* suara pewawancara otomatis */
    if (lat) {
      var hint = document.getElementById('hint');
      if (hint) hint.addEventListener('click', function () {
        var l = acuanLinks(m.acuan);
        document.getElementById('hintbox').innerHTML = '<div class="navi-say" style="color:var(--ink)"><img src="' + navi('exp_berpikir') + '" alt="Navi"><div class="bubble">Petunjuk: ' + (l ? 'coba buka lagi ' + l + '.' : 'buka lagi bab yang terkait di rak.') + '</div></div>';
        hint.hidden = true;
      });
      if (picked !== undefined) document.getElementById('react').innerHTML = umpanLatihan(sim.pts[i - 1] || 0);
    }
    if (picked === undefined) {
      var t0 = Date.now(), T = 20000;
      if (!lat) simTimer = setInterval(function () {
        var left = Math.max(0, T - (Date.now() - t0));
        var el = document.getElementById('tm'); if (!el) return stopTimer();
        el.style.setProperty('--p', (left / T * 100) + '%'); document.getElementById('tmn').textContent = Math.ceil(left / 1000);
        if (left <= 0) choose(null);
      }, 200);
      view.querySelectorAll('.opt').forEach(function (b) { b.addEventListener('click', function () { choose(+b.dataset.o); }); });
    }
  }
  /* satu baris pembahasan momen simulasi (tanpa kode slide): nomor momen, situasi, tindakan terbaik, tautan slide acuan */
  function barisMomen(m, k, p, tag) {
    var l = tautanAcuan(m.acuan);
    return '<div class="sm-baris sm-r-' + (p === 10 ? 'ok' : p === 5 ? 'mid' : 'no') + '"><span class="sm-no">' + (k + 1) + '</span><span class="sm-isi"><span class="sm-sit">' + fmtTeks(esc(tanpaKodeTeks(m.sit))) + ' ' + tag + '</span>' +
      '<span class="mini">Tindakan terbaik: ' + fmtTeks(esc(tanpaKodeTeks(m.opts[0][0]))) + '</span>' + (l ? '<span class="mini sm-acuan">Pelajari: ' + l + '</span>' : '') + '</span></div>';
  }
  /* Mode Latihan: tidak ada nilai, tidak menulis S.sim, tidak membuka Post-test */
  function scrSimLatEnd() {
    var M = D.sim, tepat = sim.pts.filter(function (p) { return p === 10; }).length;
    var rows = M.map(function (m, k) {
      var p = sim.pts[k] || 0, cls = p === 10 ? 'ok' : p === 5 ? 'mid' : 'no';
      return barisMomen(m, k, p, '<span class="tag ' + cls + '">' + (p === 10 ? 'tepat' : p === 5 ? 'kurang tepat' : 'perlu dipelajari') + '</span>');
    }).join('');
    show('<div class="screen"><div class="body" style="color:var(--ink)"><div class="card" style="text-align:center"><span class="chip">Mode Latihan selesai</span>' +
      '<p>Kamu memilih tindakan terbaik di <b>' + tepat + ' dari 13</b> momen.</p><p class="mini">Tidak ada nilai yang dicatat dan nilai akhirmu tidak berubah.</p></div>' +
      '<div class="card"><b>Pembahasan 13 momen</b><div class="sm-list" style="margin-top:10px">' + rows + '</div></div>' +
      '<a class="btn full" href="#/sim/0">Kembali ke pengantar (mulai simulasi resmi)</a></div>' + bottombar('#/rak', '', null) + '</div>', { dark: true });
  }
  function scrSimEnd(i) {
    if (sim.mode === 'latihan') return scrSimLatEnd();
    var M = D.sim, tot = sim.pts.reduce(function (a, b) { return a + (b || 0); }, 0);
    var kom = 0, eti = 0;
    M.forEach(function (m, k) { if (KOM.indexOf(m.code) >= 0) kom += sim.pts[k] || 0; else eti += sim.pts[k] || 0; });
    var res = { score: Math.round(tot / 130 * 100), kom: Math.round(kom / 60 * 100), etika: Math.round(eti / 70 * 100), trust: sim.trust, pts: sim.pts, pick: sim.pick, done: true };
    ST.get().sim = res; ST.save();
    var face = res.trust >= 70 ? 'tersenyum' : res.trust >= 40 ? 'netral' : 'kecewa';
    var rows = M.map(function (m, k) {
      var p = sim.pts[k] || 0, cls = p === 10 ? 'ok' : p === 5 ? 'mid' : 'no';
      return barisMomen(m, k, p, '<span class="tag ' + cls + '">' + p + ' poin</span>');
    }).join('');
    var jejak = M.map(function (m, k) { var p = sim.pts[k] || 0; return '<i class="' + (p === 10 ? 'ok' : p === 5 ? 'mid' : 'no') + '">' + (k + 1) + '</i>'; }).join('');
    var batang = function (lab, v) { return '<div class="rp-batang post"><span>' + lab + '</span><b style="--v:' + v + '%"><i></i></b><em>' + v + '</em></div>'; };
    show('<div class="screen sim-hasil"><div class="body">' +
      '<div class="sh-kiri"><div class="card sh-ringkas"><p class="jp sh-eval">田中さんが評価しています…</p>' +
        '<div class="score-ring" style="--p:' + res.score + '%;--c:var(--akane)"><span>' + res.score + '</span></div><p class="sh-lbl">Skor Simulasi</p>' +
        '<p class="sh-wajah">Ekspresi akhir Tanaka-san: <b>' + face + '</b> · Trust Meter <b>' + res.trust + '</b></p>' +
        batang('Komunikasi', res.kom) + batang('Etika & Budaya', res.etika) +
        '<h3 class="sec-h">Jejak 13 momen</h3><div class="rp-jejak sh-jejak">' + jejak + '</div></div></div>' +
      '<div class="card sh-kanan"><b>Pembahasan 13 momen</b><div class="sm-list" style="margin-top:10px">' + rows + '</div></div></div>' +
      bottombar(null, '', '#/post/0', 'Lanjut ke Post-test') + '</div>', { dark: true });
  }

  /* ------------------------------------------------------------ rapor */
  /* Profil Kesiapan Lisan di rapor (formatif, tidak masuk kelulusan): angka dari rekaman terakhir B4-15 dan B5-13 */
  function profilLisan(S) {
    var L = S.lisan; if (!L || (!L.jiko && !L.sim06 && !(L.jawab && L.jawab.length))) return '';
    var baris = function (r) { return (r.durasi != null ? 'durasi ' + r.durasi + ' dtk · ' + r.jeda + ' jeda · volume ' + r.volume + ' · ' : '') + 'daftar periksa ' + r.cek + '/' + r.total; };
    var out = [];
    if (L.jiko) out.push('<div><b>Jikoshoukai · latihan Bab 4</b><br>' + esc(baris(L.jiko)) + '</div>');
    if (L.sim06) out.push('<div><b>Jikoshoukai di Simulasi</b><br>' + esc(baris(Object.assign({ cek: 0, total: 0 }, L.sim06)).replace(/ · daftar periksa 0\/0$/, '')) + '</div>');
    (L.jawab || []).forEach(function (r, i) { out.push('<div><b>Jawaban ' + (i + 1) + ' · latihan Bab 5</b><br>' + esc(baris(r)) + '</div>'); });
    return '<div class="card"><b>Profil Kesiapan Lisan</b><p class="mini">Formatif, tidak masuk batas lulus. Analisis otomatis berupa perkiraan.</p><div class="row-list" style="margin-top:8px">' + out.join('') + '</div></div>';
  }
  /* N-gain dihitung pada butir yang sama: pre-test = 10 butir terpilih (D.preSub), post-test = 20 butir yang memuat 10 butir itu.
     Jawaban pre-test lama (20 butir, dari sebelum perubahan) dihitung ulang pada 10 butir yang sama. */
  function skorSama(S) {
    var sub = D.preSub, pre = S.pre ? S.pre.score : 0, post = S.post.score;
    function pct(ans) { return Math.round(sub.filter(function (k) { return ans[k] === D.pre[k].key; }).length / sub.length * 100); }
    if (S.pre && S.pre.ans && S.pre.ans.length === D.pre.length) pre = pct(S.pre.ans);
    if (S.post.ans && S.post.ans.length === D.pre.length) post = pct(S.post.ans);
    return { pre: pre, post: post, n: sub.length };
  }
  function scrRapor() {
    var S = ST.get();
    if (!S.post || !S.sim) { toast('Rapor terbuka setelah Simulasi dan Post-test.'); return go('#/rak'); }
    S.raporLihat = true; ST.save();
    var nilai = Math.round(0.5 * S.sim.score + 0.5 * S.post.score);
    var kat = nilai >= 85 ? ['Siap Wawancara', 'ok', 'pose_jempol'] : nilai >= 75 ? ['Lulus, Perlu Penguatan', 'mid', 'pose_semangat'] : ['Belum Lulus', 'no', 'exp_berpikir'];
    var sk = skorSama(S), pre = sk.pre, ng = pre >= 100 ? 0 : Math.round((sk.post - pre) / (100 - pre) * 100) / 100;
    var ngKat = ng >= 0.7 ? 'tinggi' : ng >= 0.3 ? 'sedang' : 'rendah';
    /* cincin kecil di kartu utama (latar gelap) */
    var cincin = function (lab, v, c) { return '<div class="rp-ring"><div class="score-ring" style="--p:' + v + '%;--c:' + c + '"><span>' + v + '</span></div><b>' + lab + '</b></div>'; };
    /* jejak 13 momen simulasi */
    var jejak = D.sim.map(function (m, k) { var p = S.sim.pts[k] || 0; return '<i class="' + (p === 10 ? 'ok' : p === 5 ? 'mid' : 'no') + '" title="Momen ' + (k + 1) + '">' + (k + 1) + '</i>'; }).join('');
    var latih = []; D.sim.forEach(function (m, k) { var p = S.sim.pts[k] || 0; if (p < 10) latih.push(barisMomen(m, k, p, '<span class="tag ' + (p === 5 ? 'mid' : 'no') + '">' + p + ' poin</span>')); });
    var bab = D.bab.map(function (b) {
      var st = S.bab[b.no] || {}, ok = !!st.stamp;
      return '<a class="rp-bab' + (ok ? ' on' : '') + '" href="#/bab/' + b.no + '/0" style="--c:' + b.col + ';--cl:' + b.colL + '"><span class="rp-kj jp">' + esc(b.kj) + '</span>' +
        '<span class="rp-bt"><small>' + esc(b.label) + '</small><b>' + esc(b.title) + '</b><span>' + (st.best ? 'Skor kuis terbaik ' + st.best : 'Belum ada skor kuis') + '</span></span>' +
        '<span class="rp-cap jp" aria-label="' + (ok ? 'stempel didapat' : 'belum') + '">' + (ok ? '済' : '') + '</span></a>';
    }).join('');
    var lisan = profilLisan(S);
    show('<div class="screen wide rapor2">' + topbar('Rapor Kesiapan', S.name || 'Peserta', 1) + '<div class="body">' +
      '<section class="rp-hero">' + SG +
        '<div class="rp-nilai"><span class="rp-eyebrow">Rapor kesiapan · ' + esc(S.name || 'Peserta') + '</span><span class="rp-lbl">Nilai sumatif</span><span class="big-num">' + nilai + '</span>' +
          '<span class="tag ' + kat[1] + '">' + kat[0] + '</span><span class="rp-rumus">50% Simulasi (' + S.sim.score + ') + 50% Post-test (' + S.post.score + ')</span></div>' +
        '<div class="rp-rings">' + cincin('Komunikasi', S.sim.kom, '#7FD1C4') + cincin('Etika & Budaya Kerja', S.sim.etika, '#F0B9BC') + '</div>' +
        '<img class="rp-navi" src="' + navi(kat[2]) + '" alt=""></section>' +
      '<div class="rp-grid">' +
        '<section class="card rp-kartu"><h3 class="sec-h">Stempel bab · ' + ST.stamps() + ' dari 6</h3><div class="rp-babs">' + bab + '</div></section>' +
        '<section class="card rp-kartu"><h3 class="sec-h">Peningkatan pengetahuan</h3>' +
          '<div class="rp-batang"><span>Pre-test</span><b style="--v:' + pre + '%"><i></i></b><em>' + pre + '</em></div>' +
          '<div class="rp-batang post"><span>Post-test</span><b style="--v:' + sk.post + '%"><i></i></b><em>' + sk.post + '</em></div>' +
          '<p class="rp-ng"><span class="tag ' + (ng >= 0.7 ? 'ok' : ng >= 0.3 ? 'mid' : 'no') + '">N-gain ' + ng + ' · ' + ngKat + '</span></p>' +
          '<p class="mini">Dibandingkan pada ' + sk.n + ' butir yang sama dengan pre-test. Post-test lengkap: ' + S.post.score + ' (' + D.pre.length + ' soal).</p>' +
          (S.post.ans ? '<a class="btn ghost rp-bahas" href="#/post/bahas">' + ic('book') + 'Lihat pembahasan post-test</a>' : '') + '</section>' +
        '<section class="card rp-kartu rp-lebar"><h3 class="sec-h">Jejak Simulasi · 13 momen</h3>' +
          '<div class="rp-jejak">' + jejak + '</div><p class="mini rp-leg"><span class="ok"></span>tepat <span class="mid"></span>kurang tepat <span class="no"></span>perlu dilatih · Trust Meter akhir <b>' + S.sim.trust + '</b></p>' +
          (latih.length ? '<h3 class="sec-h" style="margin-top:14px">Momen yang perlu dilatih</h3><div class="sm-list">' + latih.join('') + '</div>'
            : '<p>Semua momen simulasi sudah tepat. Lanjutkan dengan praktik bersama instruktur LPK.</p>') + '</section>' +
        (lisan ? '<section class="rp-lebar">' + lisan + '</section>' : '') +
      '</div>' +
      naviSay('RAP-03', 'Mensetsu Navi adalah persiapan. Lanjutkan dengan latihan wawancara langsung bersama instruktur LPK-mu. Ganbatte!', 'pose_semangat') +
      '</div>' + bottombar('#/rak', '', null) + '</div>');
  }

  /* ------------------------------------------------------------ fitur global & pengaturan */
  function scrHal(code) {
    var s = D.slides[code]; if (!s) return go('#/rak');
    var FITUR = { 'GLB-03': ['MN_KOSA', 'Bank Kosakata', '#17706B', '#DDEFEC'], 'GLB-04': ['MN_LATIH', 'Latihan Pertanyaan Acak', '#5E4391', '#ECE6F4'], 'GLB-05': ['MN_TIPS', 'Tips & Trik', '#9A5A12', '#F6EBDB'], 'GLB-07': ['MN_NAVI', 'Kata Mutiara', '#0F4C81', '#E1EAF4'] }[code];
    if (FITUR && window[FITUR[0]]) {
      show('<div class="screen fitur" style="--c:' + FITUR[2] + ';--cl:' + FITUR[3] + '">' + topbar('Sumber belajar', FITUR[1], 1, FITUR[2]) + '<div class="body"><h2 class="slide-h">' + esc(s.title) + '</h2><div id="fitur"></div></div>' + bottombar('#/rak', '', null) + '</div>');
      window[FITUR[0]].mount(document.getElementById('fitur'), { esc: esc, ic: ic, naviSay: naviSay, bindSpeak: bindSpeak, toast: toast, sayMutiara: sayMutiara, status: function (n) { return ST.status(n); },
        sayJa: function (t, rate, onend) { return window.MN_IX ? MN_IX.sayJa(t, rate, onend) : false; } });
      bindSpeak(view);
      return;
    }
    show('<div class="screen">' + topbar('Fitur', s.title, 1) + '<div class="body"><span class="chip soon">Sedang disiapkan</span><h2 class="slide-h">' + esc(s.title) + '</h2>' +
      (ST.get().unlockAll ? '<div class="card">' + blocks(s.screen, code) + '</div>' : '') + naviSay(code, s.narasi, 'pose_dagu') + devNote(s) + '</div>' + bottombar('#/rak', '', null) + '</div>');
  }
  /* Pengaturan animasi: tiga pilihan (radio, bisa dengan panah) + keterangan level yang terpilih; berlaku langsung */
  var KET_GERAK = {
    rendah: 'Tanpa geser, membesar, dan hiasan yang bergerak. Halaman berganti dengan pudar singkat. Cocok bila kamu mudah pusing atau perangkatmu lambat.',
    sedang: 'Gerak seperlunya: halaman bergeser, tombol dan jawaban memberi tanda, buku terbuka di rak. Hiasan yang terus bergerak dikurangi: Navi diam, kamera rak bergerak lembut, kelopak di kuis lebih sedikit.',
    tinggi: 'Semua efek: Navi melayang, kamera rak dan latar kuis mengikuti kursor, kelopak kuis penuh, gambar dan logo pembuka bergerak terus.'
  };
  function kartuGerak() {
    var t = tingkatGerak();
    return '<div class="card set-gerak"><b id="sg-judul">Animasi</b><span class="mini">Atur seberapa banyak gerak di layar. Berlaku langsung di semua halaman.</span>' +
      '<div class="sg-pilih" role="radiogroup" aria-labelledby="sg-judul">' + LEVEL_GERAK.map(function (l, i) {
        return '<label class="sg-op" data-l="' + (i + 1) + '"><input type="radio" name="sg" value="' + l + '"' + (l === t ? ' checked' : '') + '>' +
          '<span class="sg-ik" aria-hidden="true"><i></i><i></i><i></i></span><b>' + l.charAt(0).toUpperCase() + l.slice(1) + '</b>' +
          '<small>' + ({ rendah: 'Pudar singkat saja', sedang: 'Bawaan, seperlunya', tinggi: 'Semua efek hiasan' })[l] + '</small></label>';
      }).join('') + '</div><p class="mini sg-ket" aria-live="polite">' + ketGerak(t) + '</p></div>';
  }
  function ketGerak(t) {
    return KET_GERAK[t] + (!pilihanGerak() && t === 'rendah' ? ' Dipilih otomatis karena perangkatmu meminta gerak dikurangi.' : '');
  }
  function ikatGerak() {
    view.querySelectorAll('.sg-op input').forEach(function (r) {
      r.addEventListener('change', function () {
        if (!r.checked) return;
        ST.set().gerak = r.value; ST.save(); terapkanGerak();
        var k = view.querySelector('.sg-ket'); if (k) k.textContent = ketGerak(r.value);
      });
    });
  }
  /* Panduan (revisi ahli media butir 1): alur belajar, tombol dan tanda, jenis aktivitas, ulangi tur (js/panduan.js) */
  function scrPanduan(tab) {
    var S = ST.get();
    show('<div class="screen fitur panduan" style="--c:#0F4C81;--cl:#E1EAF4">' + topbar('Bantuan', 'Panduan', 1, '#0F4C81') + '<div class="body"><div id="panduan"></div></div>' + bottombar('#/rak', '', null) + '</div>');
    if (!window.MN_PANDUAN) return;
    MN_PANDUAN.mount(document.getElementById('panduan'), {
      esc: esc, ic: ic, sampulMini: sampulMini, navi: navi, slideLink: slideLink, S: S, bab: D.bab,
      status: function (n) { return ST.status(n); },
      ikTugas: function (n) { return window.MN_IX && MN_IX.ikTugas ? MN_IX.ikTugas(n) : ''; },
      /* tur layar materi: slide materi terakhir yang dibuka (bukan sampul/kuis), atau slide pertama Bab 1 */
      kesBab: function () {
        if (!S.pre && !S.unlockAll) return null;
        var n = 1; for (var i = 1; i <= 6; i++) if (ST.bab(i).last > 0) { n = i; break; }
        var b = D.bab[n - 1], k = ST.bab(n).last; if (!(k >= 1 && k < b.slides.length - 1)) k = 1;
        return '#/bab/' + n + '/' + k;
      }
    }, tab);
  }
  function scrAtur() {
    var S = ST.get();
    show('<div class="screen">' + topbar('Pengaturan', 'Data dan mode uji', 1) + '<div class="body">' +
      (AKUN.sudahMasuk() ? '' : '<label class="field">Nama panggilan<input id="nm" value="' + esc(S.name) + '" maxlength="20"></label>') +
      '<div class="card"><b>Tampilan dan suara</b>' +
      '<label class="switch-row" style="margin-top:10px"><span><b>Romaji</b><span class="mini">Cara baca huruf Latin di samping tulisan Jepang. Matikan untuk melatih membaca.</span></span><input type="checkbox" role="switch" class="switch" id="set-ro" ' + (ST.set().ro ? 'checked' : '') + '></label>' +
      '<label class="switch-row" style="margin-top:10px"><span><b>Arti</b><span class="mini">Terjemahan bahasa Indonesia di samping tulisan Jepang.</span></span><input type="checkbox" role="switch" class="switch" id="set-ar" ' + (ST.set().ar ? 'checked' : '') + '></label>' +
      '<div style="margin-top:12px"><b>Kecepatan suara</b><div class="kv-chips" style="margin-top:6px"><button class="kv-chip' + (ST.set().kec === 'normal' ? ' on' : '') + '" data-kec="normal" aria-pressed="' + (ST.set().kec === 'normal') + '">Normal</button><button class="kv-chip' + (ST.set().kec === 'pelan' ? ' on' : '') + '" data-kec="pelan" aria-pressed="' + (ST.set().kec === 'pelan') + '">Pelan</button></div></div></div>' +
      kartuGerak() +
      '<label class="card switch-row"><span><b>Mode uji tim</b><span class="mini">Buka semua bab dan evaluasi tanpa syarat, dan tampilkan catatan storyboard. Matikan sebelum dipakai peserta.</span></span><input type="checkbox" role="switch" class="switch" id="ua" ' + (S.unlockAll ? 'checked' : '') + '></label>' +
      (AKUN.sudahMasuk() ? '<div class="card"><b>Progres tersimpan di akunmu.</b><p class="mini">Progres, jawaban, dan nilai disimpan di perangkat ini dan di akunmu (' + esc(MN_AKUN.user().email) + '). Menghapus progres juga menghapusnya dari akun. <a href="#/akun">Kelola akun</a></p><button class="btn ghost" id="rs">Hapus semua progres</button></div>'
        : '<div class="card"><b>Data tersimpan di perangkat ini saja.</b><p class="mini">Kamu belajar tanpa akun: progres, jawaban, dan nilai disimpan di peramban laptop ini dan tidak dikirim ke mana pun. <a href="#/akun">Masuk atau daftar</a> supaya progres aman dan bisa dilanjutkan di perangkat lain.</p><button class="btn ghost" id="rs">Hapus semua progres</button></div>') +
      '</div>' + bottombar('#/rak', '', null) + '</div>');
    var nmA = document.getElementById('nm'); if (nmA) nmA.addEventListener('change', function (e) { S.name = e.target.value.trim(); ST.save(); });   /* dengan akun: nama diubah di halaman Akun */
    document.getElementById('set-ro').addEventListener('change', function (e) { setG('ro', e.target.checked); });
    document.getElementById('set-ar').addEventListener('change', function (e) { setG('ar', e.target.checked); });
    ikatGerak();
    view.querySelectorAll('.kv-chip[data-kec]').forEach(function (b) {
      b.addEventListener('click', function () {
        ST.set().kec = b.dataset.kec; ST.save();
        view.querySelectorAll('.kv-chip[data-kec]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
        if (window.MN_IX) MN_IX.sayJa('よろしくお願いします。');
      });
    });
    document.getElementById('ua').addEventListener('change', function (e) { S.unlockAll = e.target.checked; ST.save(); toast(S.unlockAll ? 'Mode uji aktif.' : 'Mode uji dimatikan.'); });
    document.getElementById('rs').addEventListener('click', function () {
      var b = this; if (b.dataset.sure) { ST.reset(); toast('Progres dihapus.'); go('#/mulai'); } else { b.dataset.sure = 1; b.textContent = 'Ketuk sekali lagi untuk menghapus'; }
    });
  }

  /* ------------------------------------------------------------ menu ☰ */
  function openMenu() {
    var S = ST.get(), h = location.hash;
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div class="drawer-bg"></div><aside class="drawer" role="dialog" aria-label="Menu"><div class="head"><img src="' + navi('exp_senang') + '" alt=""><div style="flex:1"><b>' + esc(S.name || 'Peserta') + '</b><div class="mini" style="color:#C9D6E8">' + ST.stamps() + ' dari 6 stempel</div></div>' +
      '<button class="icon-btn" data-x aria-label="Tutup menu" style="background:rgba(255,255,255,.15);border:0;color:#fff">' + ic('x') + '</button></div><nav>' +
      '<a href="#/rak">' + ic('home') + 'Rak bab (beranda)</a><a href="#/panduan">' + ic('bantu') + 'Panduan</a><div class="sec">Bab</div>' +
      D.bab.map(function (b) { var st = ST.status(b.no); return '<a href="#/bab/' + b.no + '/' + (ST.bab(b.no).last || 0) + '"' + (h.indexOf('#/bab/' + b.no + '/') === 0 ? ' class="cur"' : '') + '>' + (st === 'done' ? '<span class="jp" style="color:var(--hanko);font-weight:900">済</span>' : st === 'locked' ? ic('lock') : '<b style="color:' + b.col + '">' + b.no + '</b>') + '<span>' + esc(b.title) + '<br><span class="mini">' + Math.round(ST.progress(b.no) * 100) + '%</span></span></a>'; }).join('') +
      '<div class="sec">Evaluasi</div><a href="#/sim/0">' + ic('chat') + 'Simulasi Mensetsu</a><a href="#/rapor">' + ic('trophy') + 'Rapor Kesiapan</a>' +
      '<div class="sec">Sumber belajar</div><a href="#/hal/GLB-03">' + ic('book') + 'Bank Kosakata</a><a href="#/hal/GLB-07">' + ic('bulb') + 'Kata Mutiara</a><a href="#/hal/GLB-04">' + ic('chat') + 'Latihan Pertanyaan Acak</a><a href="#/hal/GLB-05">' + ic('bulb') + 'Tips & Trik</a>' +
      '<div class="sec">Akun</div><a href="#/akun">' + ic('orang') + (AKUN.sudahMasuk() ? 'Akun' : 'Masuk / daftar') + '</a>' + (window.MN_AKUN && MN_AKUN.staf() ? '<a href="#/admin">' + ic('tim') + 'Admin · pengguna</a>' : '') +
      '<a href="#/atur">' + ic('gear') + 'Pengaturan</a></nav></aside>';
    document.body.appendChild(wrap);
    function close() { wrap.remove(); }
    wrap.querySelector('.drawer-bg').addEventListener('click', close);
    wrap.querySelector('[data-x]').addEventListener('click', close);
    wrap.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  }
  window.MN_MENU = openMenu;

  /* ------------------------------------------------------------ rak */
  /* GLB-07: Navi di beranda menyarankan bagian berikutnya; kartu bisa ditutup (diingat selama sesi untuk saran yang sama) */
  /* kartu saran baru muncul setelah layar muat rak selesai, supaya tidak menutupi Navi yang sedang terbang di layar muat */
  var rakSiap = false, saranTunda = false;
  function tampilSaran() {
    if (!window.MN_NAVI) return;
    if (!rakSiap) { saranTunda = true; saranEl.hidden = true; return; }
    var sr = MN_NAVI.saran(), kunci = 'mn-saran-tutup', tutup = ''; try { tutup = sessionStorage.getItem(kunci) || ''; } catch (e) { /* diblokir */ }
    if (tutup === sr.t) { saranEl.hidden = true; return; }
    saranEl.innerHTML = '<img src="' + navi(sr.pose) + '" alt="Navi"><div class="sr-isi"><p>' + esc(sr.t) + '</p><div class="sr-aksi"><a class="btn" href="' + sr.href + '">' + esc(sr.label) + '</a>' +
      '<a class="sr-kol" href="#/hal/GLB-07">Kata Mutiara ' + MN_NAVI.terbuka() + '/' + MN_NAVI.total() + '</a></div></div><button class="sr-x" aria-label="Tutup saran Navi">' + ic('x') + '</button>';
    saranEl.hidden = false;
    saranEl.querySelector('.sr-x').addEventListener('click', function () { try { sessionStorage.setItem(kunci, sr.t); } catch (e) { /* diblokir */ } saranEl.hidden = true; });
  }
  function scrRak() {
    var S = ST.get();
    if (!S.name) return go('#/mulai');
    stopVoice(); stopTimer();
    view.hidden = true; view.innerHTML = ''; document.body.className = '';
    rakEl.hidden = false;
    if (window.MN_RAK) window.MN_RAK.show();
    tampilSaran();
    if (!rakSiap) setTimeout(function () { window.MN_APP.rakSiap(); }, 9000);   /* cadangan bila rak gagal memberi kabar */
    else if (window.MN_TUR) MN_TUR.cobaRak();   /* tur rak pertama kali (js/tur.js) */
    if (!ST.ok() && !window.__tanpaSimpan) { window.__tanpaSimpan = true; toast('Peramban menolak penyimpanan. Progresmu hanya bertahan sampai halaman ditutup.'); }
  }
  window.MN_APP = {
    toast: function (m) { toast(m); },
    slideLink: slideLink,
    status: function (no) { return ST.status(no); },
    progress: function (no) { return ST.progress(no); },
    stamps: function () { return ST.stamps(); },
    name: function () { return ST.get().name; },
    pre: function () { return ST.get().pre; },
    bab: function (no) { var b = ST.bab(no); return b; },
    open: function (no) { var h = tujuanBuku(no); if (location.hash === h) { hashLalu = h; denganGeser('buka', route); } else go(h); },
    masukBuku: masukBuku,
    awanBuku: awanBuku,
    tibaBuku: tibaBuku,
    gerakKurang: gerakKurang,
    tingkatGerak: tingkatGerak,
    rakSiap: function () { if (rakSiap) return; rakSiap = true; if (saranTunda && !rakEl.hidden) { saranTunda = false; tampilSaran(); } if (window.MN_TUR) MN_TUR.cobaRak(); },
    menu: openMenu
  };

  /* ------------------------------------------------------------ router */
  function route() {
    var dw = document.querySelector('.drawer'); if (dw && dw.parentNode !== document.body) dw.parentNode.remove();   /* menu ☰ ikut tertutup saat halaman berganti */
    stopTimer(); stopVoice();
    var p = (location.hash || '#/').slice(2).split('/');
    var gb = gerbangAkun(p[0]); if (gb) return go(gb);
    switch (p[0]) {
      case 'mulai': return scrMulai();
      case 'pre': return scrTest('pre', +p[1] || 0);
      case 'post': return ST.status(8) === 'locked' ? (toast('Post-test terbuka setelah Simulasi.'), go('#/rak')) : p[1] === 'bahas' ? scrBahas() : scrTest('post', +p[1] || 0);
      case 'bab': return scrBab(+p[1], +p[2] || 0);
      case 'kuis': return scrKuis(+p[1]);
      case 'sim': return scrSim(+p[1] || 0);
      case 'rapor': return scrRapor();
      case 'hal': return scrHal(p[1]);
      case 'atur': return scrAtur();
      case 'panduan': return scrPanduan(p[1]);
      case 'rak': return scrRak();
      case 'masuk': return AKUN.masuk();
      case 'lupa': return AKUN.lupa();
      case 'verifikasi': return AKUN.verifikasi();
      case 'lengkapi': return AKUN.lengkapi();
      case 'akun': return AKUN.akun();
      case 'privasi': return AKUN.privasi();
      case 'admin': return AKUN.admin();
      default: return go(tujuanAwal());
    }
  }
  /* Gerbang akun (js/akun.js): email yang belum diverifikasi dan akun Google yang belum melengkapi profil belum boleh membuka materi.
     Tamu (tanpa akun) tetap bebas belajar; progresnya hanya di perangkat ini. */
  function gerbangAkun(hal) {
    var A = window.MN_AKUN; if (!A) return null;
    var st = A.status();
    if (st === 'verifikasi' && hal !== 'verifikasi' && hal !== 'privasi') return '#/verifikasi';
    if (st === 'baru' && hal !== 'lengkapi' && hal !== 'privasi') return '#/lengkapi';
    return null;
  }
  /* status akun berubah (masuk, keluar, verifikasi selesai, profil dimuat): pindah bila gerbang berlaku, atau gambar ulang layar akun */
  var statusLalu = window.MN_AKUN ? MN_AKUN.status() : 'mati';
  if (window.MN_AKUN) MN_AKUN.dengar(function () {
    var st = MN_AKUN.status(), hal = (location.hash || '#/').slice(2).split('/')[0], berubah = st !== statusLalu;
    statusLalu = st;
    if (!mulaiJalan) return;
    var g = gerbangAkun(hal); if (g) return go(g);
    if (!berubah) { if (/^(akun|atur)$/.test(hal)) route(); return; }
    if (st === 'aktif' && /^(verifikasi|lengkapi|masuk)$/.test(hal)) return go(tujuanAwal());
    if (st === 'keluar' && /^(verifikasi|lengkapi|admin)$/.test(hal)) return go('#/mulai');
    if (/^(mulai|akun|atur|admin|masuk|rak)$/.test(hal) || !hal) route();   /* rak: status buku dari progres akun */
  });
  /* pintasan keyboard: ← sebelumnya, → berikutnya, spasi memutar suara, 1–3 memilih tindakan di Simulasi, A–D memilih jawaban soal */
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || view.hidden || view.inert || (window.MN_TUR && MN_TUR.aktif())) return;   /* inert: halaman sedang masuk/keluar buku; tur: tombolnya sendiri */
    var t = e.target, tag = t && t.tagName;
    if (/^(INPUT|TEXTAREA|SELECT|VIDEO)$/.test(tag) || (t && t.isContentEditable) || document.querySelector('.drawer')) return;   /* video yang difokus: spasi/panah untuk video */
    if (e.key === '[' && view.querySelector('.sd-togel')) { e.preventDefault(); aturSisi(!document.documentElement.classList.contains('side-tutup')); return; }
    var kj = view.querySelector('.screen.kj');
    if (kj) {   /* kuis bab: A–D memilih, Enter/→ lanjut, tombol apa pun melewati pembuka */
      var kb = kj.querySelector('.kj-buka'); if (kb) { kb.click(); e.preventDefault(); return; }
      var ko = /^[a-dA-D]$/.test(e.key) && kj.querySelector('.kj-o[data-l="' + e.key.toUpperCase() + '"]:not([disabled])');
      if (ko) { e.preventDefault(); ko.click(); return; }
      var kl = (e.key === 'ArrowRight' || (e.key === 'Enter' && !/^(BUTTON|A)$/.test(tag))) && kj.querySelector('.kj-lembar:not(.tutup) .kj-lanjut');
      if (kl) { e.preventDefault(); kl.click(); }
      return;
    }
    var bar = view.querySelector('.screen > .bottombar'), k = e.key, el;
    if (k === 'ArrowRight' && bar) { el = bar.querySelector('.btn:not(.ghost)'); if (el && !el.disabled) { e.preventDefault(); if (el.getAttribute('aria-disabled') === 'true') ingatkanLanjut(el); else el.click(); } }
    else if (k === 'ArrowLeft' && bar) { el = bar.querySelector('a.btn.ghost'); if (el) { e.preventDefault(); el.click(); } }
    else if (k === ' ' && !/^(BUTTON|A)$/.test(tag)) { el = view.querySelector('[data-speak]'); if (el) { e.preventDefault(); el.click(); } }
    else if (/^[1-3]$/.test(k)) { el = view.querySelectorAll('.sim-split .opt:not([disabled])')[+k - 1]; if (el) { e.preventDefault(); el.click(); } }
    else if (/^[a-dA-D]$/.test(k)) { el = view.querySelector('.soal .opt[data-l="' + k.toUpperCase() + '"]:not([disabled]), .sim-split .opt[data-l="' + k.toUpperCase() + '"]:not([disabled])'); if (el) { e.preventDefault(); el.click(); } }
  });

  /* Jenis transisi tiap perpindahan alamat (dijalankan denganGeser):
     - maju/mundur: antar-slide satu bab, antar-soal pre/post-test, antar-momen simulasi. Isi bergeser (maju → dari kanan),
       bilah atas, sidebar, bilah bawah, dan foto adegan simulasi diam.
     - pudar: antarhalaman bersidebar (bab lain, kuis, rapor, pengaturan, sumber belajar).
     - buka (dari rak) / tutup (ke rak) / silang (pembuka, awal/akhir simulasi): seluruh layar memudar silang dengan sedikit kedalaman.
     Peramban tanpa View Transitions langsung berganti (isi tetap muncul lewat animasi masuk biasa). */
  var hashLalu = location.hash;
  var KERANGKA = /^#\/(bab|kuis|pre|post|hal|atur|rapor|akun|privasi|admin|panduan)\b/;   /* layar ber-sidebar: antarhalaman memudar singkat */
  function arahGeser(a, b) {
    var ra = /^#\/(bab\/\d+|pre|post|sim)\/(\d+)/.exec(a || ''), rb = /^#\/(bab\/\d+|pre|post|sim)\/(\d+)/.exec(b || '');
    if (!ra || !rb || ra[1] !== rb[1] || ra[2] === rb[2]) return null;
    if (ra[1] === 'sim' && Math.max(+ra[2], +rb[2]) > D.sim.length) return null;   /* layar hasil simulasi berbeda bentuk: pudar silang */
    return +rb[2] > +ra[2] ? 'maju' : 'mundur';
  }
  function jenisPindah(a, b) {
    var g = arahGeser(a, b); if (g) return g;
    if (/^#\/rak\b/.test(b)) return 'tutup';
    if (/^#\/rak\b/.test(a)) return 'buka';
    if (/^#\/kuis\//.test(a) !== /^#\/kuis\//.test(b)) return 'silang';   /* layar kuis bab berlatar penuh: pudar silang */
    if (KERANGKA.test(a) && KERANGKA.test(b)) return 'pudar';
    return a && b ? 'silang' : null;
  }
  /* Level animasi (revisi ahli media butir 2): Rendah / Sedang / Tinggi, dipilih di Pengaturan. Tanpa pilihan: Sedang, atau
     Rendah bila perangkat meminta gerak dikurangi (prefers-reduced-motion). Pilihan peserta selalu menang dan berlaku langsung.
     Kelas di <html>: gerak-rendah | gerak-sedang | gerak-tinggi; Rendah juga memasang gerak-kurang (dipakai aturan lama).
     Rincian tiap level: docs/KEPUTUSAN.md bagian "Revisi ahli media". */
  var mqGerak = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  var LEVEL_GERAK = ['rendah', 'sedang', 'tinggi'];
  function pilihanGerak() { var g = ST.set().gerak; return g === 'kurang' ? 'rendah' : LEVEL_GERAK.indexOf(g) >= 0 ? g : ''; }   /* 'kurang' = setelan lama */
  function tingkatGerak() { return pilihanGerak() || (mqGerak && mqGerak.matches ? 'rendah' : 'sedang'); }
  function terapkanGerak() {
    var h = document.documentElement, t = tingkatGerak();
    LEVEL_GERAK.forEach(function (l) { h.classList.toggle('gerak-' + l, l === t); });
    h.classList.toggle('gerak-kurang', t === 'rendah');
  }
  terapkanGerak();
  if (mqGerak && mqGerak.addEventListener) mqGerak.addEventListener('change', terapkanGerak);
  window.addEventListener('hashchange', function () {
    if (abaikanHash && location.hash === abaikanHash) { abaikanHash = null; return; }   /* sudah disusun oleh masukBuku */
    abaikanHash = null;
    var batalSelam = !!buku;
    if (buku) selesaiBuku();   /* alamat berganti lagi di tengah selam (mis. tombol Kembali peramban): selesaikan dulu */
    if (keluar) batalKeluar();
    var dari = hashLalu, arah = jenisPindah(hashLalu, location.hash); hashLalu = location.hash;
    if (arah === 'tutup' && !batalSelam && keluarBuku(dari)) return;   /* kembali ke rak: halaman masuk lagi ke bukunya */
    denganGeser(arah, route);
  });
  /* Rute pertama: bila perangkat ini pernah masuk akun, tunggu status akun (maks. 6 detik, lihat js/akun.js) supaya gerbang
     verifikasi berlaku sejak awal. Tamu dan akun yang sudah terverifikasi langsung jalan. */
  var mulaiJalan = false;
  function ruteAwal() { if (mulaiJalan) return; mulaiJalan = true; statusLalu = window.MN_AKUN ? MN_AKUN.status() : 'mati'; route(); }
  var adaAkun = false; try { var cAk = JSON.parse(localStorage.getItem('mn-profil') || 'null'); adaAkun = !!cAk && !(cAk.p && cAk.p.terverifikasi); } catch (e) { /* diblokir */ }   /* akun terverifikasi: langsung jalan, progres akun menyusul */
  if (adaAkun && window.MN_AKUN) MN_AKUN.siap(ruteAwal); else ruteAwal();

  /* ------------------------------------------------------------ PWA */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    var punyaSW = !!navigator.serviceWorker.controller;   /* true bila halaman ini sudah dikendalikan versi sebelumnya */
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!punyaSW) { punyaSW = true; return; }   /* pemasangan pertama, bukan pembaruan */
      if (document.getElementById('upd')) return;
      var d = document.createElement('div'); d.id = 'upd'; d.className = 'upd'; d.setAttribute('role', 'status');
      d.innerHTML = '<span>Versi baru tersedia.</span><button class="btn soft">Muat ulang</button>';
      d.querySelector('button').addEventListener('click', function () { location.reload(); });
      document.body.appendChild(d);
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        /* cek pembaruan tiap tab kembali dibuka, dan tiap 30 menit selama terbuka */
        document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
        setInterval(function () { reg.update().catch(function () {}); }, 30 * 60 * 1000);
      }).catch(function () {});
    });
  }
})();
