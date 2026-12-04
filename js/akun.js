/* Mensetsu Navi — akun peserta (Firebase Authentication + Cloud Firestore, paket gratis Spark).
   - Masuk: Google (popup, cadangan redirect) atau email + kata sandi. Email wajib diverifikasi lewat tautan yang dikirim Firebase.
   - Email dulu: indeks emails/{sha256(email)} memberi tahu apakah email sudah terdaftar (masuk) atau belum (daftar),
     tanpa membuka daftar email (hanya baca satu dokumen per hash; daftar koleksi ditolak aturan).
   - Profil: users/{uid} = nama, panggilan, email, lpk, peran (peserta | instruktur | admin), metode, terverifikasi, dibuat,
     terakhir, setuju {versi, waktu}, ringkas {pre, post, stempel, sim, slide} untuk halaman Admin.
   - Progres: progres/{uid} = { data: JSON MN_STORE, diubah }. Diunggah 3 dtk setelah simpan terakhir; saat masuk, salinan yang
     lebih baru yang dipakai. Mode tamu (tanpa akun) tidak memuat Firestore sama sekali.
   - SDK dimuat dari vendor/ (firebase 13.4.0 compat) secara asinkron; Firestore baru dimuat setelah ada yang masuk.
   - Aturan keamanan: firestore.rules (ditempel pemilik di console Firebase → Firestore → Rules).
   API: window.MN_AKUN (lihat bagian akhir berkas). Konfigurasi web Firebase memang publik; keamanan dijaga aturan Firestore. */
(function () {
  var KONFIG = {
    apiKey: 'AIzaSyBmsxtqKyASGLcSiPHZ0o-b1Ja6LDpBM20',
    authDomain: 'mensetsu-navi.firebaseapp.com',
    projectId: 'mensetsu-navi',
    storageBucket: 'mensetsu-navi.firebasestorage.app',
    messagingSenderId: '55893810811',
    appId: '1:55893810811:web:1d836ecc3e4419adce0cde'
  };
  var VERSI_SETUJU = '2026-12-04';   /* ganti bila teks persetujuan di halaman Privasi berubah */
  var ST = window.MN_STORE;
  var A = null, DB = null, muatDB = null, user = null, profil = null, status = 'muat', mendaftar = false, siap = false, antri = [], pendengar = [], tunda = null;

  function muatSkrip(src) {
    return new Promise(function (ok, gagal) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = function () { ok(); }; s.onerror = function () { gagal(new Error('Gagal memuat ' + src)); };
      document.head.appendChild(s);
    });
  }
  function tandaSiap() { if (siap) return; siap = true; var a = antri; antri = []; a.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }
  function kabari() { pendengar.forEach(function (f) { try { f(user, profil); } catch (e) { console.error(e); } }); }
  function db() {
    return muatDB || (muatDB = muatSkrip('vendor/firebase-firestore-compat.js').then(function () { DB = firebase.firestore(); return DB; }));
  }
  function waktuServer() { return firebase.firestore.FieldValue.serverTimestamp(); }
  function hashEmail(email) {
    var data = new TextEncoder().encode(String(email).trim().toLowerCase());
    return crypto.subtle.digest('SHA-256', data).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  function simpanCache() { try { if (user && profil) localStorage.setItem('mn-profil', JSON.stringify({ uid: user.uid, p: bersihProfil(profil) })); else localStorage.removeItem('mn-profil'); } catch (e) { /* diblokir */ } }
  function bacaCache(uid) { try { var c = JSON.parse(localStorage.getItem('mn-profil')); return c && c.uid === uid ? c.p : null; } catch (e) { return null; } }
  function bersihProfil(p) { var o = {}; for (var k in p) if (p[k] === null || typeof p[k] !== 'object' || k === 'ringkas') o[k] = p[k]; return o; }   /* tanpa Timestamp */

  /* ringkasan progres untuk halaman Admin (tidak memuat jawaban) */
  function ringkas(S) {
    var slide = 0; for (var n in S.bab) if (S.bab[n] && S.bab[n].seen) slide += S.bab[n].seen.length;
    return { pre: S.pre && S.pre.done ? S.pre.score : null, post: S.post && S.post.done ? S.post.score : null, stempel: ST.stamps(),
      sim: S.sim && S.sim.done ? (S.sim.score === undefined ? 0 : S.sim.score) : null, slide: slide };
  }

  /* ---------- sinkron progres */
  function unggah() {
    if (!user || !DB || status !== 'aktif') return Promise.resolve();
    var S = ST.get(); if (S.uid !== user.uid) return Promise.resolve();
    var r = ringkas(S);
    return Promise.all([
      DB.collection('progres').doc(user.uid).set({ data: JSON.stringify(S), diubah: S.diubah || Date.now() }),
      DB.collection('users').doc(user.uid).update({ ringkas: r, terakhir: waktuServer() })
    ]).then(function () { if (profil) profil.ringkas = r; }).catch(function (e) { console.warn('Sinkron progres tertunda:', e.code || e.message); });
  }
  ST.onSave = function () {
    if (!user || status !== 'aktif') return;
    clearTimeout(tunda); tunda = setTimeout(unggah, 3000);
  };
  window.addEventListener('pagehide', function () { if (tunda) { clearTimeout(tunda); tunda = null; unggah(); } });
  function sinkronAwal(u) {
    return DB.collection('progres').doc(u.uid).get().then(function (snap) {
      var S = ST.get(), awan = null;
      if (snap.exists) { try { awan = JSON.parse(snap.data().data); } catch (e) { awan = null; } }
      if (awan) awan.uid = u.uid;
      if (S.uid === u.uid) {   /* perangkat yang sama: pakai salinan yang paling baru */
        if (awan && (awan.diubah || 0) > (S.diubah || 0)) ST.ganti(awan); else if (!awan || (S.diubah || 0) > (awan.diubah || 0)) return unggah();
      } else if (!S.uid) {     /* data tamu di perangkat ini: akun lama → progres akun; akun baru → progres tamu dibawa ke akun */
        if (awan) ST.ganti(awan); else { S.uid = u.uid; ST.ganti(S); return unggah(); }
      } else {                 /* perangkat ini sebelumnya dipakai akun lain */
        ST.ganti(awan || { uid: u.uid, started: Date.now() });
      }
    });
  }
  function terapkanNama() {
    var S = ST.get();
    if (profil && profil.panggilan && S.name !== profil.panggilan) { S.name = profil.panggilan; ST.ganti(S); }
  }

  /* ---------- status masuk */
  function setelahMasuk(u) {
    status = 'muat';
    return db().then(function () { return DB.collection('users').doc(u.uid).get(); }).then(function (snap) {
      profil = snap.exists ? snap.data() : null;
      if (!profil) { status = 'baru'; return; }   /* masuk Google pertama kali: perlu lengkapi profil */
      if (u.emailVerified && !profil.terverifikasi) { profil.terverifikasi = true; DB.collection('users').doc(u.uid).update({ terverifikasi: true }).catch(function () {}); }
      status = u.emailVerified ? 'aktif' : 'verifikasi';
      if (status === 'aktif') return sinkronAwal(u).then(terapkanNama);
    }).catch(function (e) {
      /* luring atau aturan belum dipasang: pakai profil tersimpan di perangkat bila ada, belajar tetap jalan */
      console.warn('Profil akun belum bisa dimuat:', e.code || e.message);
      profil = bacaCache(u.uid);
      status = profil ? (u.emailVerified ? 'aktif' : 'verifikasi') : 'luring';
    }).then(function () { simpanCache(); });
  }

  function mulai() {
    muatSkrip('vendor/firebase-app-compat.js').then(function () { return muatSkrip('vendor/firebase-auth-compat.js'); }).then(function () {
      firebase.initializeApp(KONFIG);
      A = firebase.auth(); A.languageCode = 'id';
      A.getRedirectResult().catch(function (e) { if (e && e.code) MN_AKUN.galatTerakhir = pesan(e); });
      A.onAuthStateChanged(function (u) {
        user = u;
        if (u && mendaftar) return;   /* sedang mendaftar: status diatur buatProfil, jangan dibaca sebelum profil tersimpan */
        if (!u) { profil = null; status = 'keluar'; simpanCache(); tandaSiap(); kabari(); return; }
        setelahMasuk(u).then(function () { tandaSiap(); kabari(); });
      });
    }).catch(function (e) {
      console.warn('Layanan akun tidak tersedia:', e.message);
      status = 'mati'; tandaSiap(); kabari();
    });
    setTimeout(tandaSiap, 6000);   /* jaringan sangat lambat: aplikasi tetap jalan, layar menyesuaikan saat akun siap */
  }

  /* ---------- pesan galat dalam Bahasa Indonesia */
  var PESAN = {
    'auth/invalid-credential': 'Email atau kata sandi salah.',
    'auth/wrong-password': 'Email atau kata sandi salah.',
    'auth/user-not-found': 'Email ini belum terdaftar. Daftar dulu, ya.',
    'auth/invalid-login-credentials': 'Email atau kata sandi salah.',
    'auth/email-already-in-use': 'Email ini sudah terdaftar. Silakan masuk.',
    'auth/weak-password': 'Kata sandi terlalu lemah. Pakai minimal 8 karakter.',
    'auth/invalid-email': 'Format email belum benar.',
    'auth/missing-password': 'Isi kata sandimu dulu.',
    'auth/too-many-requests': 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.',
    'auth/network-request-failed': 'Tidak ada koneksi internet. Periksa jaringanmu, lalu coba lagi.',
    'auth/popup-blocked': 'Jendela masuk Google diblokir peramban. Izinkan pop-up, lalu coba lagi.',
    'auth/unauthorized-domain': 'Masuk dengan Google belum diizinkan di alamat ini.',
    'auth/operation-not-allowed': 'Cara masuk ini belum diaktifkan oleh pengelola.',
    'auth/user-disabled': 'Akun ini dinonaktifkan. Hubungi pengelola.',
    'auth/requires-recent-login': 'Demi keamanan, keluar lalu masuk lagi sebelum melakukan ini.',
    'auth/unauthorized-continue-uri': 'Alamat ini belum diizinkan untuk tautan email.',
    'permission-denied': 'Akses ditolak. Aturan keamanan basis data belum dipasang atau kamu tidak berhak.',
    'unavailable': 'Server sedang tidak bisa dihubungi. Coba lagi sebentar.'
  };
  function pesan(e) { return PESAN[e && e.code] || ('Terjadi kesalahan' + (e && e.code ? ' (' + e.code + ')' : '') + '. Coba lagi.'); }
  function perluA() { if (!A) return Promise.reject({ code: 'auth/network-request-failed' }); return null; }
  function alamatKembali(hash) { return location.origin + location.pathname + (hash || '#/'); }

  /* ---------- tindakan */
  function buatProfil(u, o, metode) {
    var p = {
      nama: String(o.nama || u.displayName || '').trim().slice(0, 80),
      panggilan: String(o.panggilan || '').trim().slice(0, 20),
      email: String(u.email || '').toLowerCase(),
      lpk: String(o.lpk || '').trim().slice(0, 80),
      peran: 'peserta', metode: metode, terverifikasi: !!u.emailVerified,
      dibuat: waktuServer(), terakhir: waktuServer(),
      setuju: { versi: VERSI_SETUJU, waktu: waktuServer() },
      ringkas: ringkas(ST.get())
    };
    return db().then(function () {
      return DB.collection('users').doc(u.uid).set(p);
    }).then(function () {
      return hashEmail(p.email).then(function (h) { return DB.collection('emails').doc(h).set({ uid: u.uid }); }).catch(function (e) { console.warn('Indeks email:', e.code || e.message); });
    }).then(function () {
      profil = p; profil.dibuat = profil.terakhir = null; profil.setuju = { versi: VERSI_SETUJU };
      status = u.emailVerified ? 'aktif' : 'verifikasi';
      if (status === 'aktif') return sinkronAwal(u).then(terapkanNama);
    }).then(function () { simpanCache(); kabari(); });
  }
  function kirimVerifikasi(u) {
    return u.sendEmailVerification({ url: alamatKembali('#/verifikasi') }).catch(function (e) {
      if (e && /continue-uri|unauthorized/.test(e.code || '')) return u.sendEmailVerification();   /* alamat pratinjau: tanpa tautan kembali */
      throw e;
    });
  }

  window.MN_AKUN = {
    galatTerakhir: '',
    siap: function (f) { if (siap) f(); else antri.push(f); },
    dengar: function (f) { pendengar.push(f); },
    /* status: muat | mati (SDK gagal dimuat) | keluar | baru (perlu lengkapi profil) | verifikasi | aktif | luring */
    status: function () { return status; },
    tersedia: function () { return status !== 'mati' && !!A; },
    user: function () { return user; },
    profil: function () { return profil; },
    peran: function () { return status === 'aktif' && profil ? profil.peran || 'peserta' : null; },
    staf: function () { var p = this.peran(); return p === 'admin' || p === 'instruktur'; },
    pesan: pesan,
    versiSetuju: VERSI_SETUJU,

    /* true = sudah terdaftar, false = belum, null = tidak bisa dipastikan (aturan belum dipasang / luring) */
    cekEmail: function (email) {
      return db().then(function () { return hashEmail(email); }).then(function (h) { return DB.collection('emails').doc(h).get(); })
        .then(function (s) { return s.exists; }).catch(function () { return null; });
    },
    masukGoogle: function () {
      var t = perluA(); if (t) return t;
      var pv = new firebase.auth.GoogleAuthProvider(); pv.setCustomParameters({ prompt: 'select_account' });
      return A.signInWithPopup(pv).then(function () { return new Promise(function (ok) { MN_AKUN.siapSetelahMasuk(ok); }); }).catch(function (e) {
        if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return null;
        if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) return A.signInWithRedirect(pv);
        throw e;
      });
    },
    masukEmail: function (email, sandi) {
      var t = perluA(); if (t) return t;
      return A.signInWithEmailAndPassword(String(email).trim(), sandi).then(function () { return new Promise(function (ok) { MN_AKUN.siapSetelahMasuk(ok); }); });
    },
    daftar: function (o) {
      var t = perluA(); if (t) return t;
      mendaftar = true;
      return A.createUserWithEmailAndPassword(String(o.email).trim(), o.sandi).then(function (c) {
        var u = c.user; user = u;
        return u.updateProfile({ displayName: String(o.nama).trim() }).then(function () { return buatProfil(u, o, 'email'); })
          .then(function () { mendaftar = false; tandaSiap(); return kirimVerifikasi(u).catch(function (e) { console.warn('Email verifikasi:', e.code); }); });
      }).catch(function (e) {
        mendaftar = false;
        if (A.currentUser && A.currentUser !== user) user = A.currentUser;
        if (user) return setelahMasuk(user).then(function () { kabari(); throw e; });   /* akun dibuat tetapi profil gagal: baca ulang status */
        throw e;
      });
    },
    /* masuk Google pertama kali (atau profil daftar email yang gagal tersimpan): lengkapi nama panggilan, LPK, persetujuan */
    lengkapi: function (o) { if (!user) return Promise.reject({ code: 'auth/requires-recent-login' }); return buatProfil(user, o, (user.providerData || []).some(function (x) { return x.providerId === 'google.com'; }) ? 'google' : 'email'); },
    kirimUlang: function () { if (!user) return Promise.reject({ code: 'auth/requires-recent-login' }); return kirimVerifikasi(user); },
    /* setelah peserta mengeklik tautan di email: muat ulang status akun */
    cekVerifikasi: function () {
      if (!user) return Promise.resolve(false);
      return user.reload().then(function () {
        user = A.currentUser;
        if (!user.emailVerified) return false;
        return user.getIdToken(true).then(function () { return setelahMasuk(user); }).then(function () { kabari(); return true; });
      });
    },
    lupaSandi: function (email) { var t = perluA(); if (t) return t; return A.sendPasswordResetEmail(String(email).trim(), { url: alamatKembali('#/masuk') }).catch(function (e) { if (e && /continue-uri|unauthorized/.test(e.code || '')) return A.sendPasswordResetEmail(String(email).trim()); throw e; }); },
    ubahProfil: function (o) {
      if (!user || !profil) return Promise.reject({ code: 'auth/requires-recent-login' });
      var d = { nama: String(o.nama).trim().slice(0, 80), panggilan: String(o.panggilan).trim().slice(0, 20), lpk: String(o.lpk || '').trim().slice(0, 80) };
      return DB.collection('users').doc(user.uid).update(d).then(function () { for (var k in d) profil[k] = d[k]; simpanCache(); terapkanNama(); kabari(); });
    },
    keluar: function () {
      if (!A) return Promise.resolve();
      clearTimeout(tunda); tunda = null;
      return unggah().then(function () { return A.signOut(); }).then(function () { profil = null; simpanCache(); ST.ganti(null); });
    },
    sinkronSekarang: function () { clearTimeout(tunda); tunda = null; return unggah(); },
    /* dipanggil setelah masuk: tunggu profil dimuat (onAuthStateChanged) */
    siapSetelahMasuk: function (f) {
      var t0 = Date.now();
      (function cek() { if (user && status !== 'muat') return f(status); if (Date.now() - t0 > 15000) return f(status); setTimeout(cek, 80); })();
    },

    /* ---------- Admin / Instruktur */
    daftarPengguna: function () {
      return db().then(function () { return DB.collection('users').get(); }).then(function (q) {
        var a = []; q.forEach(function (d) { var x = d.data(); x.uid = d.id; a.push(x); }); return a;
      });
    },
    ubahPeran: function (uid, peran) {
      if (['peserta', 'instruktur', 'admin'].indexOf(peran) < 0) return Promise.reject({ code: 'invalid-argument' });
      return DB.collection('users').doc(uid).update({ peran: peran });
    }
  };

  mulai();
})();
