/* Mensetsu Navi — layar akun: pembuka (pilih cara masuk), Masuk/Daftar dengan email, Lupa kata sandi, Verifikasi email,
   Lengkapi profil (masuk Google pertama kali), Akun, Data & privasi, dan Admin (daftar pengguna + peran).
   Dipanggil dari js/app.js: var AKUN = MN_MASUK(alat) dengan alat = { show, esc, ic, navi, SG, toast, go, topbar, bottombar, tujuan, view }.
   Logika akun (Firebase) ada di js/akun.js (MN_AKUN); berkas ini hanya tampilan dan alur. Lihat docs/ARSITEKTUR.md bagian "Akun". */
(function () {
  'use strict';
  window.MN_MASUK = function (T) {
    var esc = T.esc, ic = T.ic, go = T.go, toast = T.toast, ST = window.MN_STORE;
    function AK() { return window.MN_AKUN || null; }
    /* isian yang dibawa antarlayar (mis. membuka Data & privasi di tengah mengisi formulir daftar) */
    var draf = { email: '', langkah: 'email', isi: {} };
    var kirimTerakhir = 0;   /* waktu email verifikasi terakhir dikirim (jeda kirim ulang 60 detik) */
    var RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var PERAN = { peserta: 'Peserta', instruktur: 'Instruktur', admin: 'Admin' };
    var G = '<svg class="ak-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>' +
      '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>' +
      '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>' +
      '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
    var IK = {
      surat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>',
      mata: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
      cari: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
      mataTutup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6A17.4 17.4 0 0 0 2 12s3.6 7 10 7c1.7 0 3.2-.5 4.5-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>'
    };

    /* ------------------------------------------------------------ bagian bersama */
    function tombolGoogle(teks) { return '<button type="button" class="btn ghost full ak-google" data-google>' + G + '<span>' + (teks || 'Masuk dengan Google') + '</span></button>'; }
    function atau() { return '<div class="ak-atau" role="separator"><span>atau</span></div>'; }
    function galat(root, msg, ok) {
      var g = root.querySelector('.ak-galat'); if (!g) return;
      g.textContent = msg || ''; g.hidden = !msg; g.classList.toggle('ok', !!ok);
    }
    function sibuk(btn, on, teks) {
      if (!btn) return;
      if (on) { if (!btn.dataset.asli) btn.dataset.asli = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="ak-putar" aria-hidden="true"></span><span>' + esc(teks || 'Sebentar…') + '</span>'; }
      else { btn.disabled = false; if (btn.dataset.asli) { btn.innerHTML = btn.dataset.asli; delete btn.dataset.asli; } }
    }
    function layananMati() { var A = AK(); return !A || A.status() === 'mati'; }
    var PESAN_MATI = 'Layanan akun belum bisa dihubungi. Periksa koneksi internetmu, atau belajar dulu tanpa akun.';
    /* setelah berhasil masuk: arahkan sesuai status akun */
    function setelah(st) {
      if (!st) return false;   /* jendela Google ditutup */
      draf = { email: '', langkah: 'email', isi: {} };
      if (st === 'verifikasi') go('#/verifikasi');
      else if (st === 'baru') go('#/lengkapi');
      else { var S = ST.get(); toast('Halo, ' + (S.name || 'kamu') + '! Kamu sudah masuk.'); go(T.tujuan()); }
      return true;
    }
    function ikatGoogle(root) {
      root.querySelectorAll('[data-google]').forEach(function (b) {
        b.addEventListener('click', function () {
          galat(root, '');
          if (layananMati()) { galat(root, PESAN_MATI); return; }
          sibuk(b, true, 'Membuka Google…');
          AK().siap(function () {
            AK().masukGoogle().then(function (st) { if (!setelah(st)) sibuk(b, false); })
              .catch(function (e) { sibuk(b, false); galat(root, AK().pesan(e)); });
          });
        });
      });
    }
    function ikatLihat(root) {
      root.querySelectorAll('.ak-lihat').forEach(function (b) {
        b.addEventListener('click', function () {
          var inp = b.parentNode.querySelector('input'), lihat = inp.type === 'password';
          inp.type = lihat ? 'text' : 'password'; b.innerHTML = lihat ? IK.mataTutup : IK.mata;
          b.setAttribute('aria-label', lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'); b.setAttribute('aria-pressed', lihat);
        });
      });
    }
    function inputSandi(id, auto, label) {
      return '<label class="field">' + label + '<span class="ak-sandi"><input id="' + id + '" type="password" autocomplete="' + auto + '" minlength="8" maxlength="128">' +
        '<button type="button" class="ak-lihat" aria-label="Tampilkan kata sandi" aria-pressed="false">' + IK.mata + '</button></span></label>';
    }
    function setuju() {
      return '<label class="ak-setuju"><input type="checkbox" id="ak-ok"><span>Aku setuju data akun dan progres belajarku disimpan dan bisa dilihat instruktur LPK, sesuai ' +
        '<a href="#/privasi">penjelasan data &amp; privasi</a>.</span></label>';
    }
    function chipEmail(email, ganti) {
      return '<div class="ak-chip">' + IK.surat + '<span>' + esc(email) + '</span>' + (ganti ? '<button type="button" class="ak-tautan" data-ganti>Ganti</button>' : '') + '</div>';
    }
    /* layar dua kolom seperti pembuka: logo hidup di kiri, isian di kanan */
    function layar(isi, kelas) {
      T.show('<div class="screen start akun-start' + (kelas ? ' ' + kelas : '') + '">' +
        '<div class="hero">' + T.SG + '<h1 class="hero-logo"><img src="assets/logo/logo-tegak-putih.svg" width="671" height="1060" alt="Mensetsu Navi 面接ナビ"></h1>' +
        '<div class="eyebrow">PEMANDU WAWANCARA KERJA</div></div>' +
        '<div class="body start-body">' + isi + '</div></div>');
      if (window.MN_PANGGUNG) MN_PANGGUNG.pasang(T.view.querySelector('.screen.start .hero'));
      return T.view.querySelector('.start-body');
    }
    function gantiIsi(root, isi) {   /* langkah berikutnya di layar yang sama: logo tidak dimuat ulang */
      root.innerHTML = isi; root.classList.remove('ak-masuk'); void root.offsetWidth; root.classList.add('ak-masuk');
      var f = root.querySelector('input:not([type=checkbox])'); if (f && !f.value) f.focus();
    }
    function misi() {
      return '<div class="mission"><img src="' + T.navi('pose_menunjuk') + '" alt=""><div><b>Misimu</b><p>Kamu akan diwawancarai <span class="jp">田中さん</span> (Tanaka-san) dari <span class="jp">さくら食品</span> (Sakura Foods).</p>' +
        '<ol class="mission-steps"><li>Pre-test singkat</li><li>Kumpulkan 6 stempel <span class="jp">済</span></li><li>Yakinkan Tanaka-san di Simulasi</li></ol></div></div>';
    }
    function sudahMasuk() { var A = AK(); return !!(A && A.user() && (A.status() === 'aktif' || A.status() === 'luring')); }

    /* ------------------------------------------------------------ #/mulai: pembuka (GLB-00) */
    function mulai() {
      var A = AK(), S = ST.get(), st = A ? A.status() : 'mati', p = A && A.profil(), u = A && A.user();
      var lanjutTeks = S.pre ? 'Lanjut ke rak bab' : 'Mulai Pre-test';
      var isi = '<h2 class="slide-h">Halo! Aku Navi, pemandumu.</h2>' +
        '<p class="treat ak-lead">Wawancara kerja di Jepang bukan hanya soal bahasa, tetapi juga sikap. ' +
        (S.pre ? 'Ayo lanjutkan latihanmu.' : 'Kita mulai dengan pre-test singkat untuk melihat kemampuan awalmu.') + '</p>' + misi();
      if (u && (st === 'aktif' || st === 'luring')) {
        isi += '<div class="ak-kartu ak-saya"><span class="ak-av">' + esc((S.name || (p && p.panggilan) || 'P').charAt(0).toUpperCase()) + '</span><div>' +
          '<b>' + esc(p ? p.nama : (u.displayName || u.email)) + '</b><span class="mini">' + esc(u.email || '') + '</span></div>' +
          '<button type="button" class="ak-tautan" data-keluar>Keluar</button></div>' +
          (S.name ? '' : '<label class="field">Nama panggilanmu<input id="nm" type="text" autocomplete="nickname" maxlength="20" placeholder="contoh: Rani"></label>') +
          (st === 'luring' ? '<p class="mini ak-cat">Profil akunmu belum bisa dimuat. Progres tetap tersimpan di perangkat ini.</p>' : '') +
          '<button class="btn full" id="go">' + lanjutTeks + ic('next') + '</button>';
      } else {
        isi += '<div class="ak-pilih">' +
          (st === 'mati' ? '<p class="mini ak-cat">' + PESAN_MATI + '</p>' :
            tombolGoogle() + '<a class="btn full" href="#/masuk">' + IK.surat + '<span>Masuk atau daftar dengan email</span></a>') +
          '<p class="ak-galat" role="alert" hidden></p>' +
          (S.name ? '<button class="btn ghost full" id="go">Lanjut tanpa akun sebagai ' + esc(S.name) + ic('next') + '</button>' +   /* tamu yang kembali: satu klik */
            '<p class="mini ak-cat">Tanpa akun, progres hanya tersimpan di peramban ini. Kalau membuat akun, progresmu ikut dipindahkan.</p>' :
          '<details class="ak-tamu"' + (st === 'mati' ? ' open' : '') + '><summary>Coba tanpa akun</summary>' +
          '<div class="ak-tamu-isi"><label class="field">Nama panggilanmu<input id="nm" type="text" autocomplete="nickname" maxlength="20" placeholder="contoh: Rani"></label>' +
          '<p class="mini">Tanpa akun, progres hanya tersimpan di peramban ini. Kalau nanti membuat akun, progresmu ikut dipindahkan.</p>' +
          '<button class="btn ghost full" id="go">' + lanjutTeks + ic('next') + '</button></div></details>') + '</div>';
      }
      var root = layar(isi, 'ak-pembuka');
      ikatGoogle(root);
      var kl = root.querySelector('[data-keluar]'); if (kl) kl.addEventListener('click', function () { keluar(kl); });
      root.querySelector('#go').addEventListener('click', function () {
        var nm = root.querySelector('#nm'), v = nm ? nm.value.trim() : S.name;
        if (!v) { toast('Isi nama panggilanmu dulu, ya.'); if (nm) nm.focus(); return; }
        S.name = v; ST.save();
        go(S.pre ? '#/rak' : '#/pre/0');
      });
      var nm0 = root.querySelector('#nm');
      if (nm0) nm0.addEventListener('keydown', function (e) { if (e.key === 'Enter') root.querySelector('#go').click(); });
    }

    /* ------------------------------------------------------------ #/masuk: email dulu, lalu kata sandi atau daftar */
    function masuk() {
      if (sudahMasuk()) return go(T.tujuan());
      var root = layar('', 'ak-form-layar');
      langkah(root, draf.langkah || 'email');
    }
    function langkah(root, l, catatan) {
      draf.langkah = l;
      if (l === 'sandi' && draf.email) return langkahSandi(root, catatan);
      if (l === 'daftar' && draf.email) return langkahDaftar(root, catatan);
      return langkahEmail(root);
    }
    function langkahEmail(root) {
      draf.langkah = 'email';
      gantiIsi(root, '<a class="ak-kembali" href="#/mulai">' + ic('back') + 'Kembali</a>' +
        '<h2 class="slide-h">Masuk atau daftar</h2>' +
        '<p class="treat ak-lead">Tulis emailmu. Kalau sudah terdaftar, kamu tinggal memasukkan kata sandi. Kalau belum, kita buat akunnya dulu.</p>' +
        '<form class="ak-form" novalidate><label class="field">Email<input id="ak-em" type="email" inputmode="email" autocomplete="email" maxlength="120" value="' + esc(draf.email) + '" placeholder="nama@email.com"></label>' +
        '<p class="ak-galat" role="alert" hidden></p>' +
        '<button class="btn full" type="submit">Lanjut' + ic('next') + '</button></form>' + atau() + tombolGoogle());
      ikatGoogle(root);
      var f = root.querySelector('form'), btn = f.querySelector('[type=submit]');
      f.addEventListener('submit', function (e) {
        e.preventDefault(); galat(root, '');
        var em = root.querySelector('#ak-em').value.trim();
        if (!RE_EMAIL.test(em)) { galat(root, 'Format email belum benar. Contoh: nama@email.com'); root.querySelector('#ak-em').focus(); return; }
        if (layananMati()) { galat(root, PESAN_MATI); return; }
        draf.email = em; sibuk(btn, true, 'Memeriksa email…');
        AK().siap(function () {
          AK().cekEmail(em).then(function (ada) {
            if (ada === false) langkah(root, 'daftar', 'Email ini belum terdaftar. Isi data singkat di bawah, lalu kami kirim email verifikasi.');
            else langkah(root, 'sandi', ada ? 'Email ini sudah terdaftar. Masukkan kata sandimu.' : '');
          });
        });
      });
    }
    function ikatGanti(root) {
      root.querySelectorAll('[data-ganti]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); langkah(root, 'email'); }); });
    }
    function langkahSandi(root, catatan) {
      gantiIsi(root, '<button type="button" class="ak-kembali" data-ganti>' + ic('back') + 'Ganti email</button>' +
        '<h2 class="slide-h">Masuk</h2>' +
        '<p class="treat ak-lead">' + esc(catatan || 'Masukkan kata sandimu. Belum punya akun? Daftar dulu lewat tautan di bawah.') + '</p>' +
        '<form class="ak-form" novalidate>' + chipEmail(draf.email) +
        '<input type="email" autocomplete="username" value="' + esc(draf.email) + '" hidden>' +
        inputSandi('ak-pw', 'current-password', 'Kata sandi') +
        '<a class="ak-tautan ak-lupa" href="#/lupa">Lupa kata sandi?</a>' +
        '<p class="ak-galat" role="alert" hidden></p>' +
        '<button class="btn full" type="submit">Masuk' + ic('next') + '</button></form>' +
        '<p class="ak-ganti">Belum punya akun? <button type="button" class="ak-tautan" data-daftar>Daftar</button></p>' +
        atau() + tombolGoogle() + '<p class="mini ak-cat">Dulu mendaftar dengan Google? Pakai tombol Google di atas.</p>');
      ikatGoogle(root); ikatGanti(root); ikatLihat(root);
      root.querySelector('[data-daftar]').addEventListener('click', function () { langkah(root, 'daftar'); });
      var f = root.querySelector('form'), btn = f.querySelector('[type=submit]');
      f.addEventListener('submit', function (e) {
        e.preventDefault(); galat(root, '');
        var pw = root.querySelector('#ak-pw').value;
        if (!pw) { galat(root, 'Isi kata sandimu dulu.'); root.querySelector('#ak-pw').focus(); return; }
        if (layananMati()) { galat(root, PESAN_MATI); return; }
        sibuk(btn, true, 'Masuk…');
        AK().siap(function () {
          AK().masukEmail(draf.email, pw).then(setelah).catch(function (er) {
            sibuk(btn, false); galat(root, AK().pesan(er));
            if (er && /invalid|wrong/.test(er.code || '')) { var p = root.querySelector('#ak-pw'); p.select(); }
          });
        });
      });
    }
    function langkahDaftar(root, catatan) {
      var d = draf.isi || {};
      gantiIsi(root, '<button type="button" class="ak-kembali" data-ganti>' + ic('back') + 'Ganti email</button>' +
        '<h2 class="slide-h">Buat akun</h2>' +
        '<p class="treat ak-lead">' + esc(catatan || 'Isi data singkat di bawah. Setelah itu kami kirim email untuk memastikan email ini benar milikmu.') + '</p>' +
        '<form class="ak-form ak-daftar" novalidate>' + chipEmail(draf.email) +
        '<input type="email" autocomplete="username" value="' + esc(draf.email) + '" hidden>' +
        '<div class="ak-2"><label class="field">Nama lengkap<input id="ak-nl" autocomplete="name" maxlength="80" value="' + esc(d.nama || '') + '"></label>' +
        '<label class="field">Nama panggilan<input id="ak-np" autocomplete="nickname" maxlength="20" value="' + esc(d.panggilan || ST.get().name || '') + '" placeholder="contoh: Rani"></label></div>' +
        '<label class="field"><span>Asal LPK <span class="ak-ops">(boleh dikosongkan)</span></span><input id="ak-lpk" autocomplete="organization" maxlength="80" value="' + esc(d.lpk || '') + '"></label>' +
        '<div class="ak-2">' + inputSandi('ak-pw', 'new-password', 'Kata sandi') + inputSandi('ak-pw2', 'new-password', 'Ulangi kata sandi') + '</div>' +
        '<p class="mini ak-cat">Kata sandi minimal 8 karakter. Jangan pakai kata sandi email-mu.</p>' +
        setuju() + '<p class="ak-galat" role="alert" hidden></p>' +
        '<button class="btn full" type="submit">Daftar dan kirim email verifikasi' + ic('next') + '</button></form>' +
        '<p class="ak-ganti">Sudah punya akun? <button type="button" class="ak-tautan" data-sandi>Masuk</button></p>');
      ikatGanti(root); ikatLihat(root);
      if (d.setuju) root.querySelector('#ak-ok').checked = true;
      function simpanDraf() {
        draf.isi = { nama: root.querySelector('#ak-nl').value, panggilan: root.querySelector('#ak-np').value, lpk: root.querySelector('#ak-lpk').value, setuju: root.querySelector('#ak-ok').checked };
      }
      root.querySelector('form').addEventListener('input', simpanDraf);
      root.querySelector('#ak-ok').addEventListener('change', simpanDraf);
      root.querySelector('[data-sandi]').addEventListener('click', function () { langkah(root, 'sandi'); });
      var f = root.querySelector('form'), btn = f.querySelector('[type=submit]');
      f.addEventListener('submit', function (e) {
        e.preventDefault(); galat(root, ''); simpanDraf();
        var o = { email: draf.email, nama: draf.isi.nama.trim(), panggilan: draf.isi.panggilan.trim(), lpk: draf.isi.lpk.trim(),
          sandi: root.querySelector('#ak-pw').value, sandi2: root.querySelector('#ak-pw2').value };
        var salah = !o.nama ? ['ak-nl', 'Isi nama lengkapmu.'] : !o.panggilan ? ['ak-np', 'Isi nama panggilanmu.'] :
          o.sandi.length < 8 ? ['ak-pw', 'Kata sandi minimal 8 karakter.'] : o.sandi !== o.sandi2 ? ['ak-pw2', 'Kedua kata sandi belum sama.'] :
          !draf.isi.setuju ? ['ak-ok', 'Centang persetujuan data dulu, ya.'] : null;
        if (salah) { galat(root, salah[1]); root.querySelector('#' + salah[0]).focus(); return; }
        if (layananMati()) { galat(root, PESAN_MATI); return; }
        sibuk(btn, true, 'Membuat akun…');
        AK().siap(function () {
          AK().daftar(o).then(function () {
            kirimTerakhir = Date.now(); draf = { email: '', langkah: 'email', isi: {} };
            go(AK().status() === 'aktif' ? T.tujuan() : '#/verifikasi');
          }).catch(function (er) {
            sibuk(btn, false);
            if (er && er.code === 'auth/email-already-in-use') return langkah(root, 'sandi', 'Email ini sudah terdaftar. Masukkan kata sandimu, atau pakai tombol Google bila dulu mendaftar dengan Google.');
            if (AK().user()) { go(AK().status() === 'baru' ? '#/lengkapi' : '#/verifikasi'); return; }   /* akun sudah dibuat, profil menyusul */
            galat(root, AK().pesan(er));
          });
        });
      });
    }

    /* ------------------------------------------------------------ #/lupa */
    function lupa() {
      var root = layar('', 'ak-form-layar');
      gantiIsi(root, '<a class="ak-kembali" href="#/masuk">' + ic('back') + 'Kembali</a>' +
        '<h2 class="slide-h">Lupa kata sandi</h2>' +
        '<p class="treat ak-lead">Tulis email akunmu. Kami kirim tautan untuk membuat kata sandi baru.</p>' +
        '<form class="ak-form" novalidate><label class="field">Email<input id="ak-em" type="email" inputmode="email" autocomplete="email" maxlength="120" value="' + esc(draf.email) + '" placeholder="nama@email.com"></label>' +
        '<p class="ak-galat" role="alert" hidden></p>' +
        '<button class="btn full" type="submit">Kirim tautan' + ic('next') + '</button></form>');
      var f = root.querySelector('form'), btn = f.querySelector('[type=submit]');
      f.addEventListener('submit', function (e) {
        e.preventDefault(); galat(root, '');
        var em = root.querySelector('#ak-em').value.trim();
        if (!RE_EMAIL.test(em)) { galat(root, 'Format email belum benar. Contoh: nama@email.com'); return; }
        if (layananMati()) { galat(root, PESAN_MATI); return; }
        sibuk(btn, true, 'Mengirim…');
        AK().siap(function () {
          AK().lupaSandi(em).then(function () {
            draf.email = em; draf.langkah = 'sandi';
            gantiIsi(root, '<h2 class="slide-h">Cek emailmu</h2>' +
              '<div class="ak-kartu ak-sukses">' + IK.surat + '<p>Kalau <b>' + esc(em) + '</b> terdaftar, tautan untuk membuat kata sandi baru sudah dikirim. ' +
              'Buka emailnya, buat kata sandi baru, lalu masuk lagi di sini.</p></div>' +
              '<p class="mini ak-cat">Tidak ada di kotak masuk? Cek folder Spam atau Promosi. Akun yang dibuat dengan Google tidak punya kata sandi; masuk saja dengan tombol Google.</p>' +
              '<a class="btn full" href="#/masuk">Kembali ke halaman masuk' + ic('next') + '</a>');
          }).catch(function (er) { sibuk(btn, false); galat(root, AK().pesan(er)); });
        });
      });
    }

    /* ------------------------------------------------------------ #/verifikasi */
    var cekJalan = false, cekTimer = null;
    function verifikasi() {
      var A = AK();
      if (!A || !A.user()) return go('#/masuk');
      if (A.status() === 'aktif') return go(T.tujuan());
      var u = A.user();
      var root = layar('', 'ak-form-layar');
      gantiIsi(root, '<h2 class="slide-h">Cek emailmu</h2>' +
        '<p class="treat ak-lead">Kami sudah mengirim tautan verifikasi ke <b>' + esc(u.email) + '</b>. Ini untuk memastikan email itu benar milikmu.</p>' +
        '<ol class="ak-langkah"><li>Buka email verifikasi dari <b>noreply@mensetsu-navi.firebaseapp.com</b>.</li><li>Klik tautan verifikasi di dalamnya.</li>' +
        '<li>Kembali ke halaman ini. Kami memeriksanya otomatis.</li></ol>' +
        '<p class="mini ak-cat">Tidak ada di kotak masuk? Cek folder Spam atau Promosi.</p>' +
        '<p class="ak-galat" role="alert" hidden></p>' +
        '<button class="btn full" id="ak-cek">Aku sudah verifikasi' + ic('next') + '</button>' +
        '<button class="btn ghost full" id="ak-ulang">Kirim ulang email</button>' +
        '<p class="ak-ganti">Salah email? <button type="button" class="ak-tautan" data-keluar>Pakai akun lain</button></p>');
      var bCek = root.querySelector('#ak-cek'), bUlang = root.querySelector('#ak-ulang');
      function cek(manual) {
        if (cekJalan) return; cekJalan = true;
        if (manual) sibuk(bCek, true, 'Memeriksa…');
        A.cekVerifikasi().then(function (ok) {
          cekJalan = false;
          if (ok) { clearInterval(cekTimer); toast('Email terverifikasi. Selamat datang!'); go(T.tujuan()); return; }
          if (manual) { sibuk(bCek, false); galat(root, 'Email belum terverifikasi. Klik tautan di email dulu, lalu tekan tombol ini lagi.'); }
        }).catch(function (e) { cekJalan = false; if (manual) { sibuk(bCek, false); galat(root, A.pesan(e)); } });
      }
      bCek.addEventListener('click', function () { galat(root, ''); cek(true); });
      function jeda() {
        var sisa = Math.ceil((kirimTerakhir + 60000 - Date.now()) / 1000);
        if (!document.body.contains(bUlang)) return;
        if (sisa > 0) { bUlang.disabled = true; bUlang.textContent = 'Kirim ulang email (' + sisa + ')'; setTimeout(jeda, 1000); }
        else { bUlang.disabled = false; bUlang.textContent = 'Kirim ulang email'; }
      }
      jeda();
      bUlang.addEventListener('click', function () {
        galat(root, ''); sibuk(bUlang, true, 'Mengirim…');
        A.kirimUlang().then(function () { kirimTerakhir = Date.now(); delete bUlang.dataset.asli; galat(root, 'Email verifikasi sudah dikirim ulang ke ' + u.email + '.', true); jeda(); })
          .catch(function (e) { sibuk(bUlang, false); galat(root, A.pesan(e)); });
      });
      var kl = root.querySelector('[data-keluar]'); kl.addEventListener('click', function () { keluar(kl); });
      /* periksa otomatis tiap 5 detik selama halaman ini terbuka dan terlihat */
      clearInterval(cekTimer);
      cekTimer = setInterval(function () {
        if (location.hash !== '#/verifikasi' || !AK().user()) { clearInterval(cekTimer); return; }
        if (document.visibilityState === 'visible') cek(false);
      }, 5000);
    }
    window.addEventListener('focus', function () { if (location.hash === '#/verifikasi' && AK() && AK().user() && AK().status() === 'verifikasi') AK().cekVerifikasi().then(function (ok) { if (ok) { toast('Email terverifikasi. Selamat datang!'); go(T.tujuan()); } }).catch(function () {}); });

    /* ------------------------------------------------------------ #/lengkapi: masuk Google pertama kali */
    function lengkapi() {
      var A = AK();
      if (!A || !A.user()) return go('#/masuk');
      if (A.status() !== 'baru') return go(A.status() === 'verifikasi' ? '#/verifikasi' : T.tujuan());
      var u = A.user(), d = draf.isi || {}, nama = d.nama || u.displayName || '';
      var root = layar('', 'ak-form-layar');
      gantiIsi(root, '<h2 class="slide-h">Satu langkah lagi</h2>' +
        '<p class="treat ak-lead">Kamu masuk sebagai <b>' + esc(u.email) + '</b>. Lengkapi data singkat ini supaya progresmu tersimpan di akun.</p>' +
        '<form class="ak-form" novalidate>' +
        '<div class="ak-2"><label class="field">Nama lengkap<input id="ak-nl" autocomplete="name" maxlength="80" value="' + esc(nama) + '"></label>' +
        '<label class="field">Nama panggilan<input id="ak-np" autocomplete="nickname" maxlength="20" value="' + esc(d.panggilan || ST.get().name || String(nama).split(' ')[0].slice(0, 20)) + '" placeholder="contoh: Rani"></label></div>' +
        '<label class="field"><span>Asal LPK <span class="ak-ops">(boleh dikosongkan)</span></span><input id="ak-lpk" autocomplete="organization" maxlength="80" value="' + esc(d.lpk || '') + '"></label>' +
        setuju() + '<p class="ak-galat" role="alert" hidden></p>' +
        '<button class="btn full" type="submit">Simpan dan mulai' + ic('next') + '</button></form>' +
        '<p class="ak-ganti">Bukan akunmu? <button type="button" class="ak-tautan" data-keluar>Batal dan keluar</button></p>');
      if (d.setuju) root.querySelector('#ak-ok').checked = true;
      function simpanDraf() { draf.isi = { nama: root.querySelector('#ak-nl').value, panggilan: root.querySelector('#ak-np').value, lpk: root.querySelector('#ak-lpk').value, setuju: root.querySelector('#ak-ok').checked }; }
      root.querySelector('form').addEventListener('input', simpanDraf);
      root.querySelector('#ak-ok').addEventListener('change', simpanDraf);
      var kl = root.querySelector('[data-keluar]'); kl.addEventListener('click', function () { keluar(kl); });
      var f = root.querySelector('form'), btn = f.querySelector('[type=submit]');
      f.addEventListener('submit', function (e) {
        e.preventDefault(); galat(root, ''); simpanDraf();
        var o = { nama: draf.isi.nama.trim(), panggilan: draf.isi.panggilan.trim(), lpk: draf.isi.lpk.trim() };
        var salah = !o.nama ? ['ak-nl', 'Isi nama lengkapmu.'] : !o.panggilan ? ['ak-np', 'Isi nama panggilanmu.'] : !draf.isi.setuju ? ['ak-ok', 'Centang persetujuan data dulu, ya.'] : null;
        if (salah) { galat(root, salah[1]); root.querySelector('#' + salah[0]).focus(); return; }
        sibuk(btn, true, 'Menyimpan…');
        A.lengkapi(o).then(function () { setelah(A.status()); }).catch(function (er) { sibuk(btn, false); galat(root, A.pesan(er)); });
      });
    }

    function keluar(btn) {
      var A = AK(); if (!A) return;
      sibuk(btn, true, 'Keluar…');
      A.keluar().then(function () { toast('Kamu sudah keluar dari akun.'); go('#/mulai'); })
        .catch(function (e) { sibuk(btn, false); toast(A.pesan(e)); });
    }

    /* ------------------------------------------------------------ #/akun (bersidebar) */
    function tgl(ts, jam) {
      var d = ts && ts.toDate ? ts.toDate() : ts && ts.seconds ? new Date(ts.seconds * 1000) : typeof ts === 'number' ? new Date(ts) : null;
      if (!d || isNaN(d)) return '–';
      return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + (jam ? ', ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '');
    }
    function lencanaPeran(p) { p = p || 'peserta'; return '<span class="ak-peran ak-peran-' + esc(p) + '">' + esc(PERAN[p] || p) + '</span>'; }
    function akun() {
      var A = AK(), S = ST.get(), u = A && A.user(), p = A && A.profil(), st = A ? A.status() : 'mati', isi;
      if (u && p) {
        isi = '<div class="ak-kartu ak-profil"><span class="ak-av besar">' + esc((p.panggilan || 'P').charAt(0).toUpperCase()) + '</span><div class="ak-pr-t">' +
          '<b>' + esc(p.nama) + '</b><span>' + esc(u.email) + '</span>' +
          '<div class="ak-lenc">' + lencanaPeran(p.peran) + '<span class="ak-pil">' + (p.metode === 'google' ? G + 'Google' : IK.surat + 'Email &amp; kata sandi') + '</span>' +
          (u.emailVerified ? '<span class="ak-pil ok">' + ic('check') + 'Email terverifikasi</span>' : '') + '</div></div></div>' +
          '<div class="card ak-ubah"><b>Ubah profil</b><form class="ak-form" novalidate><div class="ak-3">' +
          '<label class="field">Nama lengkap<input id="ak-nl" autocomplete="name" maxlength="80" value="' + esc(p.nama) + '"></label>' +
          '<label class="field">Nama panggilan<input id="ak-np" autocomplete="nickname" maxlength="20" value="' + esc(p.panggilan) + '"></label>' +
          '<label class="field">Asal LPK<input id="ak-lpk" autocomplete="organization" maxlength="80" value="' + esc(p.lpk || '') + '"></label></div>' +
          '<p class="ak-galat" role="alert" hidden></p><button class="btn" type="submit" disabled>Simpan perubahan</button></form></div>' +
          '<div class="card ak-sinkron"><b>Progres di akun</b>' +
          (st === 'aktif' ? '<p class="mini">Progresmu tersimpan di akun ini dan di perangkat ini. Masuk dengan akun yang sama di laptop lain untuk melanjutkan dari titik yang sama.</p>' +
            '<button class="btn soft" id="ak-sync">' + ic('ulang') + 'Simpan ke akun sekarang</button>'
            : '<p class="mini">Profil akunmu belum bisa dimuat (sedang luring atau server sibuk). Progres tetap tersimpan di perangkat ini dan dikirim setelah terhubung lagi.</p>' +
            '<button class="btn soft" id="ak-muatulang">' + ic('ulang') + 'Coba hubungkan lagi</button>') + '</div>' +
          (A.staf() ? '<div class="card ak-adm"><div><b>Kelola pengguna</b><p class="mini">Lihat semua akun yang terdaftar, peran, dan progres belajarnya.</p></div><a class="btn" href="#/admin">Buka halaman Admin' + ic('next') + '</a></div>' : '') +
          '<div class="card ak-keluar"><div><b>Keluar dari akun</b><p class="mini">Progres disimpan ke akunmu dulu, lalu dihapus dari perangkat ini. Pengaturan tampilan tetap.</p></div><button class="btn ghost" data-keluar>Keluar</button></div>' +
          '<p class="mini ak-cat"><a href="#/privasi">Data &amp; privasi</a> · Terdaftar sejak ' + tgl(p.dibuat) + '</p>';
      } else if (u && st === 'luring') {
        isi = '<div class="card"><b>' + esc(u.email) + '</b><p class="mini">Profil akunmu belum bisa dimuat. Periksa koneksi internet, lalu coba lagi. Progres tetap tersimpan di perangkat ini.</p>' +
          '<button class="btn soft" id="ak-muatulang">' + ic('ulang') + 'Coba hubungkan lagi</button> <button class="btn ghost" data-keluar>Keluar</button></div>';
      } else {
        isi = '<div class="ak-kartu ak-tamu-kartu"><img src="' + T.navi('act_smartphone') + '" alt=""><div><b>Kamu belajar tanpa akun' + (S.name ? ', ' + esc(S.name) : '') + '.</b>' +
          '<p>Progres hanya tersimpan di peramban ini. Dengan akun, progresmu aman, bisa dilanjutkan di laptop lain, dan bisa dipantau instruktur LPK. Progres yang sudah ada ikut dipindahkan ke akun.</p></div></div>' +
          (st === 'mati' ? '<p class="mini ak-cat">' + PESAN_MATI + '</p>' :
            '<div class="ak-pilih ak-pilih-baris">' + tombolGoogle() + '<a class="btn full" href="#/masuk">' + IK.surat + '<span>Masuk atau daftar dengan email</span></a></div><p class="ak-galat" role="alert" hidden></p>') +
          '<p class="mini ak-cat"><a href="#/privasi">Data &amp; privasi</a></p>';
      }
      T.show('<div class="screen ak-layar">' + T.topbar('Akun', u && p ? 'Profil dan keamanan' : 'Masuk untuk menyimpan progres', 1) + '<div class="body">' + isi + '</div>' + T.bottombar('#/rak', '', null) + '</div>');
      var root = T.view.querySelector('.ak-layar .body');
      ikatGoogle(root);
      root.querySelectorAll('[data-keluar]').forEach(function (b) { b.addEventListener('click', function () { keluar(b); }); });
      var mu = root.querySelector('#ak-muatulang'); if (mu) mu.addEventListener('click', function () { location.reload(); });
      var sy = root.querySelector('#ak-sync');
      if (sy) sy.addEventListener('click', function () { sibuk(sy, true, 'Menyimpan…'); A.sinkronSekarang().then(function () { sibuk(sy, false); toast('Progres tersimpan di akunmu.'); }); });
      var f = root.querySelector('.ak-ubah form');
      if (f) {
        var bs = f.querySelector('[type=submit]');
        f.addEventListener('input', function () { bs.disabled = false; });
        f.addEventListener('submit', function (e) {
          e.preventDefault(); galat(f, '');
          var o = { nama: f.querySelector('#ak-nl').value.trim(), panggilan: f.querySelector('#ak-np').value.trim(), lpk: f.querySelector('#ak-lpk').value.trim() };
          if (!o.nama || !o.panggilan) { galat(f, 'Nama lengkap dan nama panggilan wajib diisi.'); return; }
          sibuk(bs, true, 'Menyimpan…');
          A.ubahProfil(o).then(function () { toast('Profil tersimpan.'); akun(); }).catch(function (er) { sibuk(bs, false); galat(f, A.pesan(er)); });
        });
      }
    }

    /* ------------------------------------------------------------ #/privasi */
    function privasi() {
      var A = AK(), st = A ? A.status() : 'mati';
      var balik = st === 'baru' ? '#/lengkapi' : draf.langkah === 'daftar' && draf.email ? '#/masuk' : A && A.user() ? '#/akun' : '#/mulai';
      function bag(judul, isi) { return '<section class="card ak-priv"><h3 class="sec-h">' + judul + '</h3>' + isi + '</section>'; }
      T.show('<div class="screen ak-layar">' + T.topbar('Akun', 'Data & privasi', 1) + '<div class="body">' +
        '<p class="treat ak-lead">Halaman ini menjelaskan data apa yang disimpan saat kamu memakai akun Mensetsu Navi, untuk apa, dan siapa yang bisa melihatnya.</p>' +
        '<div class="ak-priv-grid">' +
        bag('Data yang disimpan', '<ul><li>Nama lengkap, nama panggilan, email, dan asal LPK (bila diisi).</li><li>Cara masuk (Google atau email), waktu daftar, dan waktu terakhir aktif.</li>' +
          '<li>Progres belajar: slide yang sudah dibuka, jawaban dan nilai kuis, pre-test, post-test, stempel bab, dan hasil Simulasi.</li></ul>' +
          '<p class="mini">Kata sandimu tidak pernah kami lihat atau simpan; itu diurus layanan Google Firebase. Rekaman suara latihan tidak disimpan dan tidak dikirim.</p>') +
        bag('Untuk apa', '<ul><li>Menyimpan progres supaya bisa dilanjutkan di perangkat lain.</li><li>Membantu instruktur LPK memantau kesiapan wawancara peserta.</li></ul>' +
          '<p class="mini">Data tidak dipakai untuk iklan, tidak dijual, dan tidak dibagikan ke pihak lain.</p>') +
        bag('Siapa yang bisa melihat', '<ul><li><b>Kamu sendiri</b>: profil dan progresmu.</li><li><b>Instruktur dan Admin</b> Mensetsu Navi: daftar peserta, profil, dan progres. Mereka tidak bisa melihat kata sandimu.</li></ul>') +
        bag('Di mana disimpan', '<p>Di layanan Google Firebase (Authentication dan Cloud Firestore), server Jakarta. Akses dijaga aturan keamanan: peserta hanya bisa membaca dan mengubah datanya sendiri.</p>') +
        bag('Hakmu', '<ul><li>Mengubah nama, nama panggilan, dan asal LPK di halaman Akun.</li><li>Meminta salinan data atau penghapusan akun lewat instruktur LPK-mu.</li><li>Belajar tanpa akun: semua data tetap di perangkatmu dan tidak dikirim ke mana pun.</li></ul>') +
        '</div><p class="mini ak-cat">Versi penjelasan: 4 Desember 2026.</p>' +
        '</div>' + T.bottombar(balik, '', null) + '</div>');
    }

    /* ------------------------------------------------------------ #/admin: daftar pengguna (Admin & Instruktur) */
    var adm = { data: null, cari: '', peran: '' };
    function admin() {
      var A = AK();
      if (!A || A.status() === 'muat') { if (A) A.siap(function () { if (location.hash === '#/admin') admin(); }); return; }
      if (!A.staf()) { toast('Halaman ini khusus Admin dan Instruktur.'); return go('#/akun'); }
      var bisaUbah = A.peran() === 'admin';
      T.show('<div class="screen wide ak-layar adm">' + T.topbar('Admin', 'Daftar pengguna', 1) + '<div class="body">' +
        '<div class="adm-ringkas" aria-live="polite"></div>' +
        '<div class="adm-alat"><label class="adm-cari">' + IK.cari + '<input type="search" id="adm-q" placeholder="Cari nama, email, atau LPK" value="' + esc(adm.cari) + '" aria-label="Cari pengguna"></label>' +
        '<div class="kv-chips" role="group" aria-label="Saring peran">' + [['', 'Semua'], ['peserta', 'Peserta'], ['instruktur', 'Instruktur'], ['admin', 'Admin']].map(function (x) {
          return '<button class="kv-chip' + (adm.peran === x[0] ? ' on' : '') + '" data-peran="' + x[0] + '" aria-pressed="' + (adm.peran === x[0]) + '">' + x[1] + '</button>';
        }).join('') + '</div><span class="adm-isi"></span>' +
        '<button class="btn ghost" id="adm-muat">' + ic('ulang') + 'Muat ulang</button><button class="btn soft" id="adm-csv">Unduh CSV</button></div>' +
        '<div class="tbl adm-tbl"><p class="mini">Memuat daftar pengguna…</p></div>' +
        '<p class="mini ak-cat">' + (bisaUbah ? 'Ubah peran lewat kolom Peran; perubahan langsung berlaku. ' : 'Instruktur hanya bisa melihat; perubahan peran dilakukan Admin. ') +
        'Menghapus akun dilakukan Admin lewat console Firebase (Authentication dan Firestore).</p>' +
        '</div>' + T.bottombar('#/akun', '', null) + '</div>');
      var root = T.view.querySelector('.adm .body');
      root.querySelector('#adm-q').addEventListener('input', function (e) { adm.cari = e.target.value; gambar(); });
      root.querySelectorAll('[data-peran]').forEach(function (b) {
        b.addEventListener('click', function () {
          adm.peran = b.dataset.peran;
          root.querySelectorAll('[data-peran]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
          gambar();
        });
      });
      root.querySelector('#adm-muat').addEventListener('click', muat);
      root.querySelector('#adm-csv').addEventListener('click', csv);
      function nilai(v) { return v === null || v === undefined ? '–' : String(v); }
      function cocok(x) {
        if (adm.peran && (x.peran || 'peserta') !== adm.peran) return false;
        var q = adm.cari.trim().toLowerCase(); if (!q) return true;
        return [x.nama, x.panggilan, x.email, x.lpk].join(' ').toLowerCase().indexOf(q) >= 0;
      }
      function waktu(ts) { return ts && ts.toDate ? ts.toDate().getTime() : ts && ts.seconds ? ts.seconds * 1000 : 0; }
      function gambar() {
        var w = root.querySelector('.adm-tbl'); if (!adm.data) return;
        var semua = adm.data, n = { peserta: 0, instruktur: 0, admin: 0 }, belum = 0;
        semua.forEach(function (x) { n[x.peran || 'peserta'] = (n[x.peran || 'peserta'] || 0) + 1; if (!x.terverifikasi) belum++; });
        root.querySelector('.adm-ringkas').innerHTML = '<div class="adm-angka"><b>' + semua.length + '</b><span>Terdaftar</span></div>' +
          '<div class="adm-angka"><b>' + n.peserta + '</b><span>Peserta</span></div><div class="adm-angka"><b>' + n.instruktur + '</b><span>Instruktur</span></div>' +
          '<div class="adm-angka"><b>' + n.admin + '</b><span>Admin</span></div><div class="adm-angka' + (belum ? ' awas' : '') + '"><b>' + belum + '</b><span>Belum verifikasi</span></div>';
        var a = semua.filter(cocok);
        root.querySelector('.adm-isi').textContent = a.length === semua.length ? '' : 'Menampilkan ' + a.length + ' dari ' + semua.length;
        if (!a.length) { w.innerHTML = '<p class="mini">' + (semua.length ? 'Tidak ada pengguna yang cocok.' : 'Belum ada pengguna terdaftar.') + '</p>'; return; }
        var saya = A.user() && A.user().uid;
        w.innerHTML = '<table><thead><tr><th>#</th><th>Nama</th><th>Email</th><th>Peran</th><th>Masuk lewat</th><th>Verifikasi</th><th>Asal LPK</th><th>Terdaftar</th><th>Terakhir aktif</th>' +
          '<th title="Nilai pre-test">Pre</th><th title="Stempel bab (dari 6)">Stempel</th><th title="Skor Simulasi">Simulasi</th><th title="Nilai post-test">Post</th></tr></thead><tbody>' +
          a.map(function (x, i) {
            var r = x.ringkas || {}, pr = x.peran || 'peserta';
            var sel = bisaUbah ? '<select class="adm-peran" data-uid="' + esc(x.uid) + '" data-lama="' + esc(pr) + '" aria-label="Peran ' + esc(x.nama) + '">' +
              ['peserta', 'instruktur', 'admin'].map(function (k) { return '<option value="' + k + '"' + (k === pr ? ' selected' : '') + '>' + PERAN[k] + '</option>'; }).join('') + '</select>' : lencanaPeran(pr);
            return '<tr' + (x.uid === saya ? ' class="saya"' : '') + '><td>' + (i + 1) + '</td><td class="adm-nm"><b>' + esc(x.nama) + '</b><small>' + esc(x.panggilan || '') + (x.uid === saya ? ' · kamu' : '') + '</small></td>' +
              '<td>' + esc(x.email) + '</td><td>' + sel + '</td><td>' + (x.metode === 'google' ? 'Google' : 'Email') + '</td>' +
              '<td>' + (x.terverifikasi ? '<span class="adm-ok">' + ic('check') + 'Ya</span>' : '<span class="adm-belum">Belum</span>') + '</td>' +
              '<td>' + esc(x.lpk || '–') + '</td><td>' + tgl(x.dibuat) + '</td><td>' + tgl(x.terakhir, true) + '</td>' +
              '<td class="adm-n">' + nilai(r.pre) + '</td><td class="adm-n">' + (r.stempel === undefined ? '–' : r.stempel + '/6') + '</td><td class="adm-n">' + nilai(r.sim) + '</td><td class="adm-n">' + nilai(r.post) + '</td></tr>';
          }).join('') + '</tbody></table>';
        w.querySelectorAll('.adm-peran').forEach(function (s) {
          s.addEventListener('change', function () {
            var uid = s.dataset.uid, baru = s.value, lama = s.dataset.lama;
            if (uid === saya && baru !== 'admin' && !window.confirm('Kamu akan melepas peran Admin dari akunmu sendiri dan tidak bisa mengubah peran lagi. Lanjutkan?')) { s.value = lama; return; }
            s.disabled = true;
            A.ubahPeran(uid, baru).then(function () {
              s.disabled = false; s.dataset.lama = baru;
              adm.data.forEach(function (x) { if (x.uid === uid) x.peran = baru; });
              toast('Peran diubah menjadi ' + PERAN[baru] + '.');
              if (uid === saya) location.reload(); else gambar();
            }).catch(function (e) { s.disabled = false; s.value = lama; toast(A.pesan(e)); });
          });
        });
      }
      function muat() {
        var w = root.querySelector('.adm-tbl'); w.innerHTML = '<p class="mini">Memuat daftar pengguna…</p>';
        A.daftarPengguna().then(function (a) {
          a.sort(function (x, y) { return waktu(y.terakhir) - waktu(x.terakhir); });
          adm.data = a; gambar();
        }).catch(function (e) { w.innerHTML = '<p class="ak-galat">' + esc(A.pesan(e)) + '</p>'; });
      }
      function csv() {
        if (!adm.data) return;
        var kol = ['Nama lengkap', 'Nama panggilan', 'Email', 'Peran', 'Masuk lewat', 'Terverifikasi', 'Asal LPK', 'Terdaftar', 'Terakhir aktif', 'Pre-test', 'Stempel', 'Simulasi', 'Post-test', 'Slide dibuka'];
        function sel(v) { v = v === null || v === undefined ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
        var baris = [kol.join(',')].concat(adm.data.filter(cocok).map(function (x) {
          var r = x.ringkas || {};
          return [x.nama, x.panggilan, x.email, PERAN[x.peran || 'peserta'], x.metode === 'google' ? 'Google' : 'Email', x.terverifikasi ? 'Ya' : 'Belum', x.lpk,
            tgl(x.dibuat), tgl(x.terakhir, true), r.pre, r.stempel, r.sim, r.post, r.slide].map(sel).join(',');
        }));
        var blob = new Blob(['﻿' + baris.join('\r\n')], { type: 'text/csv;charset=utf-8' }), url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = 'pengguna-mensetsu-navi-' + new Date().toISOString().slice(0, 10) + '.csv';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      }
      if (adm.data) gambar();
      muat();
    }

    return { mulai: mulai, masuk: masuk, lupa: lupa, verifikasi: verifikasi, lengkapi: lengkapi, akun: akun, privasi: privasi, admin: admin, sudahMasuk: sudahMasuk };
  };
})();
