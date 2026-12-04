/* Mensetsu Navi — halaman Panduan (#/panduan; revisi ahli media butir 1, 4 Des)
   Petunjuk lengkap navigasi dan struktur materi, untuk peserta yang belum terbiasa "meraba-raba" aplikasi.
   Tiga tab supaya tidak membebani: Alur belajar (empat tahap + isi satu bab), Tombol dan tanda (tiruan kecil tombol asli
   + artinya, pintasan keyboard), Jenis aktivitas (ikon yang sama dengan kotak "Supaya bisa lanjut" + contoh slide).
   Di atas: Navi dan tombol untuk mengulang tur sorot (js/tur.js).
   Status tiap tahap (selesai / terbuka / terkunci) dan tautan contoh slide mengikuti progres peserta.
   API: MN_PANDUAN.mount(el, ctx, tab) — ctx dari app.js: esc, ic, sampulMini, navi, slideLink, status, bab, S, ikTugas, kesBab. */
(function () {
  var TAB = [
    { k: 'alur', ik: 'peta', t: 'Alur belajar' },
    { k: 'tombol', ik: 'klik', t: 'Tombol dan tanda' },
    { k: 'aktivitas', ik: 'kartu', t: 'Jenis aktivitas' }
  ];

  /* ---------------------------------------------------------------- tab 1: alur belajar */
  function alur(c) {
    var S = c.S, esc = c.esc;
    function chip(st) {
      return st === 'done' ? '<span class="pd-st ok">' + c.ic('check') + 'Selesai</span>' : st === 'locked' ? '<span class="pd-st tutup">' + c.ic('lock') + 'Terkunci</span>' :
        st === 'mulai' ? '<span class="pd-st mulai">Mulai di sini</span>' : '<span class="pd-st buka">Terbuka</span>';
    }
    var stempel = c.bab.filter(function (b) { return c.status(b.no) === 'done'; }).length;
    var tahap = [
      { no: 1, col: '#7E3420', kj: '事前', judul: 'Pre-test', kecil: '10 soal', st: S.pre ? 'done' : 'mulai',
        teks: 'Mengukur kemampuan awalmu. Tidak ada nilai lulus. Setelah selesai, Bab 1–6 terbuka.' },
      { no: 2, col: '#0F4C81', bab: true, judul: 'Bab 1–6', kecil: stempel + ' dari 6 stempel', st: !S.pre && !S.unlockAll ? 'locked' : stempel >= 6 ? 'done' : 'buka',
        teks: 'Pelajari dengan urutan bebas. Tiap bab diakhiri kuis 10 soal; skor 80 memberi stempel 済.' },
      { no: 3, col: '#0E2A47', kj: '模擬面接', judul: 'Simulasi Mensetsu', kecil: '13 momen', st: c.status(7),
        teks: 'Wawancara latihan bersama Tanaka-san. Terbuka setelah 6 stempel.' },
      { no: 4, col: '#7E3420', kj: '修了', judul: 'Post-test dan Rapor', kecil: '20 soal', st: c.status(8),
        teks: 'Post-test terbuka setelah Simulasi. Rapor Kesiapan merangkum hasil belajarmu.' }
    ];
    var html = '<h3 class="pd-h">Empat tahap belajar</h3><ol class="pd-alur">' + tahap.map(function (t, i) {
      var gbr = t.bab ? '<span class="pd-rak" aria-hidden="true">' + c.bab.map(function (b) {
        return '<span class="pd-rak-b' + (c.status(b.no) === 'done' ? ' got' : '') + '">' + c.sampulMini(b.kj, b.col) + (c.status(b.no) === 'done' ? '<i class="jp">済</i>' : '') + '</span>';
      }).join('') + '</span>' : '<span class="pd-sampul" aria-hidden="true">' + c.sampulMini(t.kj, t.col) + '</span>';
      return '<li class="pd-tahap" style="--c:' + t.col + '">' + (i ? '<span class="pd-panah" aria-hidden="true">' + c.ic('next') + '</span>' : '') +
        '<div class="pd-tahap-g">' + gbr + '</div><span class="pd-no">' + t.no + '</span>' +
        '<b class="pd-tj">' + esc(t.judul) + '</b><small class="pd-tk">' + esc(t.kecil) + '</small><p>' + esc(t.teks) + '</p>' + chip(t.st) + '</li>';
    }).join('') + '</ol>';
    /* isi satu bab: empat langkah dengan ilustrasi kecil */
    html += '<h3 class="pd-h">Isi satu bab</h3><ol class="pd-isi">' + [
      { g: '<span class="pd-gb-sampul">' + c.sampulMini('面接', '#0F4C81') + '</span>', j: 'Sampul bab', t: 'Tujuan bab dan daftar pelajarannya. Kamu bisa mulai dari pelajaran mana pun.' },
      { g: '<span class="pd-gb-slide"><i></i><i></i><i></i><b>' + c.ic('speaker') + '</b></span>', j: 'Pelajaran', t: 'Slide materi untuk dibaca dan didengar. Tulisan Jepang selalu disertai romaji dan arti.' },
      { g: '<span class="pd-gb-tugas"><span>' + c.ikTugas('ketuk') + '</span><i></i><em>2/5</em></span>', j: 'Aktivitas', t: 'Kerjakan sesuai kotak "Supaya bisa lanjut". Tombol Lanjut terbuka setelah semua langkahnya selesai.' },
      { g: '<span class="pd-gb-hanko jp">済</span>', j: 'Kuis bab', t: '10 soal. Skor 80 atau lebih memberi stempel 済. Belum 80? Ulangi dengan soal yang berbeda.' }
    ].map(function (x, i) {
      return '<li class="pd-isi-l"><span class="pd-isi-g" aria-hidden="true">' + x.g + '</span><span class="pd-isi-t"><b><i>' + (i + 1) + '</i>' + esc(x.j) + '</b><span>' + esc(x.t) + '</span></span></li>';
    }).join('') + '</ol>';
    return html;
  }

  /* ---------------------------------------------------------------- tab 2: tombol dan tanda */
  function tombol(c) {
    var esc = c.esc;
    var it = [
      { g: '<span class="pg-ubin">' + c.ic('home') + '</span>', j: 'Beranda · rak bab', t: 'Kembali ke rak buku untuk memilih bab.' },
      { g: '<span class="pg-togel">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 17l-5-5 5-5M18 17l-5-5 5-5"/></svg></span>', j: 'Tutup atau buka daftar isi', t: 'Daftar isi di kiri berisi pelajaran dan slide bab. Tutup supaya layar materi lebih lega. Pintasan: [' },
      { g: '<span class="pg-pita"><i class="s"></i><i class="s"></i><i class="c"></i><i></i><i></i><i class="k"></i></span>', j: 'Pita bab', t: 'Satu titik satu slide. Titik terisi sudah dipelajari, titik terakhir adalah kuis. Klik titik untuk pindah.' },
      { g: '<span class="pg-chip on">Romaji</span><span class="pg-chip on">Arti</span>', j: 'Romaji dan Arti', t: 'Menampilkan cara baca dan arti di samping tulisan Jepang. Matikan untuk menguji diri.' },
      { g: '<span class="pg-say">' + c.ic('speaker') + '</span>', j: 'Dengarkan', t: 'Memutar narasi slide. Pintasan: spasi.' },
      { g: '<span class="pg-sp">' + c.ic('speaker') + '</span>', j: 'Tombol suara di kartu', t: 'Memutar ucapan Jepang pada kartu itu. Dengarkan, lalu tirukan.' },
      { g: '<span class="pg-btn ghost">' + c.ic('back') + 'Kembali</span><span class="pg-btn">Lanjut' + c.ic('next') + '</span>', j: 'Kembali dan Lanjut', t: 'Pindah slide. Pintasan: tombol panah ← dan →.' },
      { g: '<span class="pg-btn gembok">' + c.ic('lock') + 'Lanjut' + c.ic('next') + '</span>', j: 'Lanjut bergembok', t: 'Aktivitas di slide ini belum selesai. Tekan untuk melihat bagian yang belum.' },
      { g: '<span class="pg-tugas"><span>' + c.ikTugas('ketuk') + '</span><b>Supaya bisa lanjut</b><em>2/5</em></span>', j: 'Kotak "Supaya bisa lanjut"', t: 'Ada di atas setiap aktivitas: yang harus kamu lakukan dan kemajuannya.' },
      { g: '<span class="pg-ck">✓</span><span class="pg-n">0/3</span>', j: 'Centang dan angka', t: '✓ berarti slide selesai. 0/3 berarti jumlah slide yang sudah kamu pelajari di pelajaran itu.' },
      { g: '<span class="pg-hanko jp">済</span>', j: 'Stempel 済', t: 'Bab selesai: skor kuis bab minimal 80.' },
      { g: '<span class="pg-ubin abu">' + c.ic('lock') + '</span>', j: 'Gembok', t: 'Bagian ini belum terbuka. Syaratnya ada di tab Alur belajar.' },
      { g: '<span class="pg-btn soft">' + c.ic('bulb') + 'Petunjuk Navi</span>', j: 'Petunjuk Navi', t: 'Bantuan tambahan dari Navi di beberapa aktivitas.' },
      { g: '<span class="pg-tanya">?</span>', j: 'Panduan', t: 'Membuka halaman ini dari kanan atas layar belajar.' }
    ];
    var html = '<h3 class="pd-h">Tombol dan tanda yang sering kamu temui</h3><div class="pd-grid">' + it.map(function (x) {
      return '<div class="pd-it"><span class="pd-it-g" aria-hidden="true">' + x.g + '</span><span class="pd-it-t"><b>' + esc(x.j) + '</b><span>' + esc(x.t) + '</span></span></div>';
    }).join('') + '</div>';
    var kbd = [
      [['←', '→'], 'Slide sebelumnya dan berikutnya'], [['Spasi'], 'Putar narasi slide'], [['A', 'B', 'C', 'D'], 'Pilih jawaban soal'],
      [['1', '2', '3'], 'Pilih tindakan di Simulasi'], [['['], 'Tutup atau buka daftar isi'], [['Esc'], 'Tutup menu atau tur']
    ];
    html += '<h3 class="pd-h">Pintasan keyboard</h3><div class="pd-kbd">' + kbd.map(function (k) {
      return '<div class="pd-kbd-l"><span>' + k[0].map(function (x) { return '<kbd>' + esc(x) + '</kbd>'; }).join('') + '</span><span>' + esc(k[1]) + '</span></div>';
    }).join('') + '</div>';
    return html;
  }

  /* ---------------------------------------------------------------- tab 3: jenis aktivitas */
  function aktivitas(c) {
    var esc = c.esc;
    var A = [
      { ik: 'ketuk', j: 'Buka kartu', t: 'Ketuk setiap kartu untuk membaca isinya.', contoh: 'B1-04' },
      { ik: 'dengar', j: 'Dengar dan tirukan', t: 'Ketuk tombol suara di setiap ungkapan, lalu tirukan dengan lantang.', contoh: 'B2-04' },
      { ik: 'pilih', j: 'Pilih jawaban', t: 'Pilih jawaban yang tepat. Salah? Baca umpan baliknya, lalu coba lagi.', contoh: 'B1-10' },
      { ik: 'buka', j: 'Tampilkan bertahap', t: 'Tekan Tampilkan berikutnya atau Berikutnya sampai semuanya terbuka.', contoh: 'B1-03' },
      { ik: 'urut', j: 'Susun urutan', t: 'Ketuk langkah sesuai urutannya, mulai dari yang pertama.', contoh: 'B3-12' },
      { ik: 'geser', j: 'Geser penggeser', t: 'Geser untuk melihat setiap sudut ojigi, atau ketuk nama jenisnya.', contoh: 'B3-08' },
      { ik: 'cocok', j: 'Cocokkan pasangan', t: 'Ketuk kartu Jepang di kiri, lalu ketuk artinya di kanan.', contoh: 'B4-11' },
      { ik: 'cari', j: 'Temukan kesalahan', t: 'Ketuk tanda ! di gambar adegan untuk melihat kesalahannya.', contoh: 'B3-02' },
      { ik: 'rekam', j: 'Rekam suaramu', t: 'Tekan Rekam, bicara, lalu Berhenti. Tanpa mikrofon: tekan Lewati.', contoh: 'B3-07' },
      { ik: 'isi', j: 'Susun jikoshoukai', t: 'Lengkapi kelima blok sampai bercentang, lalu tekan Lihat hasil.', contoh: 'B4-14' }
    ];
    var html = '<div class="pd-catat"><span class="pd-catat-ik" aria-hidden="true">' + c.ikTugas('ketuk') + '</span><p><b>Selalu lihat kotak "Supaya bisa lanjut".</b> ' +
      'Kotak itu ada di atas setiap aktivitas dan bilang apa yang harus kamu lakukan. Tombol Lanjut terbuka setelah semua langkahnya selesai. Aktivitas yang sudah selesai boleh diulang kapan saja.</p></div>' +
      '<h3 class="pd-h">Sepuluh jenis aktivitas</h3><div class="pd-akt">' + A.map(function (a) {
        var l = c.slideLink(a.contoh), buka = l && c.status(l.bab) !== 'locked';
        return '<div class="pd-a"><span class="pd-a-ik" aria-hidden="true">' + c.ikTugas(a.ik) + '</span><span class="pd-a-t"><b>' + esc(a.j) + '</b><span>' + esc(a.t) + '</span>' +
          (l ? (buka ? '<a class="pd-a-contoh" href="' + l.href + '">Contoh: ' + esc(l.judul) + c.ic('next') + '</a>' : '<span class="pd-a-contoh off">' + c.ic('lock') + 'Contoh di Bab ' + l.bab + '</span>') : '') + '</span></div>';
      }).join('') + '</div>';
    return html;
  }

  /* ---------------------------------------------------------------- pasang */
  function mount(el, c, tab) {
    var esc = c.esc, aktif = TAB.some(function (t) { return t.k === tab; }) ? tab : 'alur', S = c.S;
    var kesBab = c.kesBab();
    el.innerHTML =
      '<section class="pd-hero"><img class="pd-navi" src="' + c.navi('pose_menunjuk') + '" alt="">' +
        '<div class="pd-hero-t"><h2 class="slide-h">Panduan Mensetsu Navi</h2><p>Semua yang perlu kamu tahu untuk belajar di sini: alur belajar, arti tombol dan tanda, serta cara menyelesaikan setiap aktivitas.</p>' +
        '<div class="pd-tur"><button type="button" class="btn soft" data-tur="rak">' + c.ic('play') + 'Ulangi tur rak bab</button>' +
        '<button type="button" class="btn soft" data-tur="bab"' + (kesBab ? '' : ' disabled title="Terbuka setelah pre-test"') + '>' + c.ic('play') + 'Ulangi tur layar materi</button></div></div></section>' +
      '<div class="pd-tabs" role="tablist" aria-label="Bagian panduan">' + TAB.map(function (t) {
        return '<button type="button" class="pd-tab' + (t.k === aktif ? ' on' : '') + '" role="tab" id="pdt-' + t.k + '" aria-selected="' + (t.k === aktif) + '" aria-controls="pdp-' + t.k + '" tabindex="' + (t.k === aktif ? 0 : -1) + '" data-k="' + t.k + '">' + c.ic(t.ik) + esc(t.t) + '</button>';
      }).join('') + '</div>' +
      TAB.map(function (t) {
        return '<section class="pd-panel" role="tabpanel" id="pdp-' + t.k + '" aria-labelledby="pdt-' + t.k + '"' + (t.k === aktif ? '' : ' hidden') + '>' +
          (t.k === 'alur' ? alur(c) : t.k === 'tombol' ? tombol(c) : aktivitas(c)) + '</section>';
      }).join('');
    var tabs = el.querySelectorAll('.pd-tab');
    function pilih(k, fokus) {
      tabs.forEach(function (b) { var on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && fokus) b.focus(); });
      el.querySelectorAll('.pd-panel').forEach(function (p) { var on = p.id === 'pdp-' + k; p.hidden = !on; if (on) { p.classList.remove('pd-in'); void p.offsetWidth; p.classList.add('pd-in'); } });
      try { history.replaceState(null, '', '#/panduan/' + k); } catch (e) { /* peramban lama */ }
    }
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { pilih(b.dataset.k); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        e.preventDefault(); e.stopPropagation(); pilih(tabs[(i + d + tabs.length) % tabs.length].dataset.k, true);
      });
    });
    el.querySelectorAll('[data-tur]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!window.MN_TUR) return;
        if (b.dataset.tur === 'rak') MN_TUR.ulang('rak', '#/rak'); else if (kesBab) MN_TUR.ulang('bab', kesBab);
      });
    });
  }
  window.MN_PANDUAN = { mount: mount };
})();
