/* Service worker Mensetsu Navi: menyimpan aplikasi agar bisa dipakai tanpa internet.
   Daftar dan VERSION diperbarui oleh tools/build_sw.py setiap kali isi berubah. */
var VERSION = 'mn-fc7b06613d';
var PRECACHE = [
 "./",
 "index.html",
 "rak.html",
 "manifest.webmanifest",
 "css/app.css",
 "js/app.js",
 "js/interaktif.js",
 "js/jikoshoukai.js",
 "js/kosakata.js",
 "js/suara.js",
 "js/lisan.js",
 "js/simrek.js",
 "js/latihan.js",
 "js/tips.js",
 "js/navi.js",
 "js/panggung.js",
 "js/awan.js",
 "js/hiasan.js",
 "js/gerak.js",
 "js/store.js",
 "js/akun.js",
 "js/masuk.js",
 "js/teksjp.js",
 "js/panduan.js",
 "js/tur.js",
 "js/data/kursus.js",
 "js/data/tampilan.js",
 "vendor/three.module.min.js",
 "vendor/three.core.min.js",
 "vendor/firebase-app-compat.js",
 "vendor/firebase-auth-compat.js",
 "assets/favicon.svg",
 "assets/icon-192.png",
 "assets/icon-512.png",
 "assets/logo/logo-tegak-putih.svg",
 "assets/logo/logo-hidup.svg",
 "assets/logo/logo-ringkas-putih.svg",
 "assets/logo/logo-ringkas-navy.svg",
 "assets/logo/logo-emblem-navy.svg",
 "assets/navi/act_berbicara.webp",
 "assets/navi/act_memberi_salam.webp",
 "assets/navi/act_presentasi.webp",
 "assets/navi/act_smartphone.webp",
 "assets/navi/exp_berpikir.webp",
 "assets/navi/exp_bingung.webp",
 "assets/navi/exp_gugup.webp",
 "assets/navi/exp_menangis.webp",
 "assets/navi/exp_netral.webp",
 "assets/navi/exp_percaya_diri.webp",
 "assets/navi/exp_sedih.webp",
 "assets/navi/exp_senang.webp",
 "assets/navi/kepala_senang.webp",
 "assets/navi/kepala_yakin.webp",
 "assets/navi/pose_berdiri.webp",
 "assets/navi/pose_berlari.webp",
 "assets/navi/pose_dagu.webp",
 "assets/navi/pose_duduk.webp",
 "assets/navi/pose_jempol.webp",
 "assets/navi/pose_melambai.webp",
 "assets/navi/pose_melompat.webp",
 "assets/navi/pose_menunduk.webp",
 "assets/navi/pose_menunjuk.webp",
 "assets/navi/pose_menyilang.webp",
 "assets/navi/pose_semangat.webp",
 "assets/bg/kantor_eksterior.webp",
 "assets/bg/koridor.webp",
 "assets/bg/kuis_b1.webp",
 "assets/bg/kuis_b2.webp",
 "assets/bg/kuis_b3.webp",
 "assets/bg/kuis_b4.webp",
 "assets/bg/kuis_b5.webp",
 "assets/bg/lobi.webp",
 "assets/bg/peta.webp",
 "assets/bg/rak_washitsu.webp",
 "assets/bg/ruang_wawancara.webp",
 "assets/bg/stasiun.webp"
];

self.addEventListener('install', function (e) {
  /* cache: 'reload' = lewati cache HTTP peramban/GitHub Pages (max-age 10 menit) supaya yang tersimpan benar-benar berkas versi ini */
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) { return c.add(new Request(u, { cache: 'reload' })); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('mn-') === 0 && k !== VERSION && k !== VERSION + '-rt' && k !== CACHE_VIDEO; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Kode aplikasi (HTML/JS/CSS/manifest; termasuk vendor/firebase-firestore-compat.js yang dimuat setelah masuk akun): jaringan dulu supaya pembaruan langsung terpakai saat online; bila offline atau lebih dari 4 detik, pakai cache. */
function jaringanDulu(req, url) {
  var net = fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }).then(function (res) {
    if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
    return res;
  });
  var batas = new Promise(function (_, tolak) { setTimeout(tolak, 4000); });
  return Promise.race([net, batas]).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || net.catch(function () { return req.mode === 'navigate' ? caches.match('index.html') : Response.error(); });
    });
  });
}

/* video (assets/video/*.mp4). Dulu: setiap putar pertama memicu unduhan salinan penuh 8–10 MB di latar BERSAMAAN dengan pemutaran,
   setiap potongan dari cache dibaca utuh ke memori (arrayBuffer), dan cache video ikut dihapus setiap versi baru, sehingga
   pemutaran sering macet di 0:00 sampai halaman dimuat ulang. Sekarang:
   - video yang belum tersimpan TIDAK dicegat sama sekali: peramban memutarnya langsung dari jaringan (paling andal);
   - halaman mengirim pesan { simpanVideo } setelah video selesai ditonton; baru saat itu salinan utuh diunduh ke cache
     tetap 'mn-video-1' (tidak terhapus saat versi aplikasi berganti; naikkan angkanya bila isi video diganti);
   - video tersimpan dilayani per potongan lewat Blob.slice (tidak membaca seluruh berkas), jadi bisa diputar offline. */
var CACHE_VIDEO = 'mn-video-1', videoSiap = {};
caches.open(CACHE_VIDEO).then(function (c) { return c.keys(); }).then(function (ks) { ks.forEach(function (r) { videoSiap[new URL(r.url).pathname] = 1; }); }).catch(function () {});
function layaniVideo(req, url) {
  return caches.open(CACHE_VIDEO).then(function (c) { return c.match(url.origin + url.pathname); }).then(function (hit) {
    if (!hit) { delete videoSiap[url.pathname]; return fetch(req); }
    return hit.blob().then(function (blob) {
      var range = req.headers.get('range'), n = blob.size;
      if (!range) return new Response(blob, { status: 200, headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(n), 'Accept-Ranges': 'bytes' } });
      var m = /bytes=(\d*)-(\d*)/.exec(range) || [], awal = m[1] ? +m[1] : 0, akhir = m[2] ? Math.min(+m[2], n - 1) : n - 1;
      if (awal >= n) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
      return new Response(blob.slice(awal, akhir + 1), { status: 206, statusText: 'Partial Content', headers: {
        'Content-Type': 'video/mp4', 'Content-Range': 'bytes ' + awal + '-' + akhir + '/' + n, 'Content-Length': String(akhir - awal + 1), 'Accept-Ranges': 'bytes' } });
    });
  }).catch(function () { return fetch(req); });
}
self.addEventListener('message', function (e) {
  var d = e.data || {}; if (!d.simpanVideo) return;
  var url = new URL(d.simpanVideo, self.location.href), kunci = url.origin + url.pathname;
  if (videoSiap[url.pathname] || !/\/assets\/video\/[^/]+\.mp4$/.test(url.pathname)) return;
  e.waitUntil(fetch(kunci, { cache: 'no-store' }).then(function (res) {
    if (!res.ok || res.status !== 200) return;
    return caches.open(CACHE_VIDEO).then(function (c) { return c.put(kunci, res); }).then(function () { videoSiap[url.pathname] = 1; });
  }).catch(function () {}));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  /* layanan akun (Firebase: googleapis, firebaseapp, gstatic selain font) tidak dicegat: langsung ke jaringan */
  if (url.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  if (url.origin === location.origin && /\/assets\/video\/[^/]+\.mp4$/.test(url.pathname)) {
    if (videoSiap[url.pathname]) e.respondWith(layaniVideo(req, url));   /* belum tersimpan: tidak dicegat, langsung dari jaringan */
    return;
  }
  if (url.origin === location.origin && (req.mode === 'navigate' || /\.(html|js|css|webmanifest)$/.test(url.pathname) || /\/$/.test(url.pathname))) {
    e.respondWith(jaringanDulu(req, url));
    return;
  }
  // font Google & rekaman audio: simpan saat pertama dipakai
  var runtime = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || url.pathname.indexOf('/assets/audio/') >= 0 || url.pathname.indexOf('/assets/video/') >= 0;   /* video di sini = poster .jpg */
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      if (runtime && (res.ok || res.type === 'opaque')) {
        var copy = res.clone(); caches.open(VERSION + '-rt').then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      if (req.mode === 'navigate') return caches.match('index.html');
    });
  }));
});
