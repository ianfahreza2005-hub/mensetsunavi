/* Mensetsu Navi — panggung layar pembuka (GLB-00): logo yang hidup dan latar yang menanggapi kursor.

   Logo berlapis assets/logo/logo-hidup.svg (dibuat sumber/logo/buat_logo.py) dipecah di sini menjadi elemen terpisah:
   alas, isi (maskot + seigaiha, di balik jendela bulat), cincin, bintang, cap 面, dan tiap huruf tulisan. Semua gerak
   hanya transform/opacity pada elemen itu, jadi dikerjakan GPU tanpa menggambar ulang path (60 fps di laptop biasa).

   - Intro sekali (±2,6 detik): alas muncul, cincin tergambar mengikuti komet cahaya, maskot naik ke jendela, bintang
     berkilat, cap 面 dihentak (emblem berguncang, tinta memercik), huruf naik satu per satu, tagline menyusul.
   - Loop diam (CSS, js/app.css bagian "Panggung pembuka"): emblem melayang dan berayun, maskot bernapas, bintang berkilau,
     kilau kaca menyapu, cap sesekali ditekan, huruf bergelombang, cahaya latar bergeser, garis ombak mengalir,
     bintang kecil berkelip, riak air sesekali muncul.
   - Kursor: emblem menoleh (miring 3D) ke arah kursor, lapisan bergeser menurut kedalaman (paralaks), pola seigaiha
     menyala di sekitar kursor, kilau kaca mengikuti kursor. Klik di panel: riak + percikan bintang. Kursor menyentuh
     emblem: maskot melompat, bintang berputar.
   - Nama panggilan diketik: maskot menyapa dalam balon (はじめまして！ lalu 〜さん、よろしく！).

   Level animasi (Pengaturan): Rendah = logo diam dan utuh, tanpa intro, paralaks, riak, loop. Sedang = intro + loop tenang
   (emblem melayang, cahaya latar), klik tetap beriak dan maskot tetap melompat, tanpa paralaks kursor dan riak sendiri.
   Tinggi = semua.
   Kalau logo berlapis gagal dimuat, gambar logo biasa (<img> di dalam <h1>) tetap dipakai. */
(function () {
  var teksSvg = null, muat = null;   /* isi logo-hidup.svg, diambil sekali */
  var aktif = null;                  /* panggung yang sedang terpasang */
  var mouse = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)');
  var BINTANG = 'M0-10C.9-2.6 2.6-.9 10 0 2.6.9.9 2.6 0 10-.9 2.6-2.6.9-10 0-2.6-.9-.9-2.6 0-10Z';

  function kurang() { return document.documentElement.classList.contains('gerak-kurang'); }
  function penuh() { return document.documentElement.classList.contains('gerak-tinggi'); }   /* paralaks kursor & riak sendiri: hanya Tinggi */
  function f(n) { return Math.round(n * 1000) / 1000; }

  function ambil() {
    if (teksSvg) return Promise.resolve(teksSvg);
    if (!muat) {
      muat = fetch('assets/logo/logo-hidup.svg').then(function (r) {
        if (!r.ok) throw new Error('logo-hidup ' + r.status);
        return r.text();
      }).then(function (t) { teksSvg = t; return t; }, function (e) { muat = null; throw e; });
    }
    return muat;
  }

  /* acak berbenih: susunan bintang latar sama di tiap kunjungan */
  function acak(benih) { var s = benih; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  function latarHTML() {
    var r = acak(7), lapis = ['', '', ''], n, x, y, s, i;
    var JUMLAH = [11, 8, 5], UKURAN = [[5, 8], [8, 12], [12, 18]];
    for (var d = 0; d < 3; d++) {
      for (n = 0; n < JUMLAH[d]; n++) {
        for (i = 0; i < 20; i++) {   /* hindari kolom tengah tempat logo berdiri */
          x = 4 + r() * 92; y = 5 + r() * 90;
          if (x < 27 || x > 73 || y < 7 || y > 93) break;
        }
        s = UKURAN[d][0] + r() * (UKURAN[d][1] - UKURAN[d][0]);
        lapis[d] += '<i class="ph-b' + (r() < 0.18 ? ' ph-merah' : '') + '" style="left:' + f(x) + '%;top:' + f(y) + '%;--s:' + f(s) + 'px;--t:' +
          f(3.2 + r() * 4) + 's;--d:-' + f(r() * 6) + 's"></i>';
      }
    }
    for (n = 0; n < 4; n++) {   /* bokeh: bulatan cahaya lembut di lapisan terjauh */
      x = n % 2 ? 78 + r() * 18 : 4 + r() * 18; y = 10 + r() * 80; s = 34 + r() * 40;
      lapis[0] += '<i class="ph-bk" style="left:' + f(x) + '%;top:' + f(y) + '%;--s:' + f(s) + 'px;--t:' + f(7 + r() * 5) + 's;--d:-' + f(r() * 8) + 's"></i>';
    }
    return '<div class="ph-cahaya-w"><i class="ph-cahaya ph-c1"></i><i class="ph-cahaya ph-c2"></i><i class="ph-cahaya ph-c3"></i></div>' +
      '<div class="ph-ombak"></div>' +
      '<div class="ph-sorot"><div class="ph-sorot-pola"></div></div>' +
      '<div class="ph-riak"></div>' +
      '<div class="ph-bt ph-d1">' + lapis[0] + '</div><div class="ph-bt ph-d2">' + lapis[1] + '</div><div class="ph-bt ph-d3">' + lapis[2] + '</div>';
  }

  /* ------------------------------------------------------------ menyusun logo berlapis */
  function kotak(g) { return g.getAttribute('data-kotak').split(' ').map(Number); }
  function gabung(ks) {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    ks.forEach(function (k) { x0 = Math.min(x0, k[0]); y0 = Math.min(y0, k[1]); x1 = Math.max(x1, k[0] + k[2]); y1 = Math.max(y1, k[1] + k[3]); });
    return [x0, y0, x1 - x0, y1 - y0];
  }
  function letak(k, ref) {   /* posisi kotak k di dalam kotak ref, dalam persen */
    return 'left:' + f((k[0] - ref[0]) / ref[2] * 100) + '%;top:' + f((k[1] - ref[1]) / ref[3] * 100) + '%;width:' +
      f(k[2] / ref[2] * 100) + '%;height:' + f(k[3] / ref[3] * 100) + '%';
  }
  function svg(isi, k) {
    return '<svg viewBox="' + k.join(' ') + '" aria-hidden="true" focusable="false">' + isi + '</svg>';
  }

  function susun(teks) {
    var doc = new DOMParser().parseFromString(teks, 'image/svg+xml');
    var akar = doc.documentElement, ser = new XMLSerializer();
    if (!akar || akar.nodeName !== 'svg' || !doc.getElementById('lh-teks')) throw new Error('logo-hidup tidak lengkap');
    var vb = akar.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);
    var G = {}, K = {};
    ['alas', 'isi', 'cincin', 'bintang', 'cap', 'teks'].forEach(function (n) {
      G[n] = doc.getElementById('lh-' + n); K[n] = kotak(G[n]); G[n].removeAttribute('id');
    });
    var j = G.isi.getAttribute('data-jendela').split(' ').map(Number);   /* pusat x, pusat y, jari-jari jendela */
    var emb = gabung([K.alas, K.isi, K.cincin, K.bintang, K.cap]);
    var rAlas = K.alas[2] / 2;
    var aura = [K.alas[0] - rAlas * 0.3, K.alas[1] - rAlas * 0.22, K.alas[2] + rAlas * 0.6, K.alas[3] + rAlas * 0.6];
    function lap(nama, isi) { return svg(ser.serializeToString(G[nama]), K[nama]); }
    var h = '<div class="lh" aria-hidden="true"><div class="lh-emb" style="' + letak(emb, vb) + '"><div class="lh-guncang">' +
      '<div class="lh-l lh-aura" style="' + letak(aura, emb) + '"></div>' +
      '<div class="lh-l lh-alas" style="' + letak(K.alas, emb) + '">' + lap('alas') + '</div>' +
      '<div class="lh-l lh-jendela" style="' + letak(K.isi, emb) + '"><div class="lh-isi"><div class="lh-i">' + lap('isi') + '</div></div></div>' +
      '<div class="lh-l lh-kaca" style="' + letak(K.isi, emb) + '"><i class="lh-sorot"></i><i class="lh-sapu"></i></div>' +
      '<div class="lh-l lh-cincin" style="' + letak(K.cincin, emb) + ';--cx:' + f((j[0] - K.cincin[0]) / K.cincin[2] * 100) + '%;--cy:' +
        f((j[1] - K.cincin[1]) / K.cincin[3] * 100) + '%">' + lap('cincin') + '</div>' +
      '<div class="lh-l lh-komet" style="' + letak(K.alas, emb) + ';--kt:' + f((rAlas - (rAlas + j[2]) / 2) / K.alas[3] * 100) + '%"><i></i></div>' +
      '<div class="lh-l lh-bintang" style="' + letak(K.bintang, emb) + '"><div class="lh-i">' + lap('bintang') + '</div></div>' +
      '<div class="lh-l lh-cap" style="' + letak(K.cap, emb) + '"><div class="lh-i">' + lap('cap') + '</div></div>' +
      '<div class="lh-l lh-sentuh" style="' + letak(K.alas, emb) + '"></div>' +
      '</div></div><div class="lh-teks" style="' + letak(K.teks, vb) + '">';
    /* tulisan: tiap baris jadi kotak (baris 1 dan 3 memotong huruf yang naik dari bawah), tiap huruf svg sendiri */
    var JEDA = [0, 0.55, 1.0], SELA = [0.06, 0.09, 0.07];
    Array.prototype.forEach.call(G.teks.children, function (b, nb) {
      var kb = kotak(b), tinggi = kb[3];
      var kbl = [kb[0] - 4, kb[1] - tinggi * 0.32, kb[2] + 8, kb[3] + tinggi * 0.36];   /* ruang untuk huruf bergelombang */
      h += '<div class="lh-baris lh-b' + (nb + 1) + '" style="' + letak(kbl, K.teks) + '">';
      Array.prototype.forEach.call(b.children, function (g, nh) {
        var kg = kotak(g);
        h += '<div class="lh-h" style="' + letak(kg, kbl) + ';--h:' + nh + ';--o:' + f(JEDA[nb] + nh * SELA[nb]) + 's"><div class="lh-i">' +
          svg(ser.serializeToString(g.firstElementChild), kg) + '</div></div>';
      });
      h += '</div>';
    });
    h += '</div><div class="lh-balon"><b class="jp"></b><span></span></div></div>';
    return h;
  }

  /* ------------------------------------------------------------ pasang & lepas */
  function pasang(hero) {
    lepas();
    if (!hero) return;
    var h1 = hero.querySelector('.hero-logo');
    if (!h1) return;
    var p = {
      hero: hero, h1: h1, siap: false, intro: false, cadang: false, raf: 0, last: 0, timer: [], dengar: [],
      tgt: { x: 0, y: 0, sx: 0, sy: 0 }, cur: { x: 0, y: 0, sx: 0, sy: 0 }, sorotOn: false, sapaT: 0
    };
    aktif = p;
    hero.classList.add('ph');
    var latar = document.createElement('div');
    latar.className = 'ph-latar'; latar.setAttribute('aria-hidden', 'true');
    latar.innerHTML = latarHTML();
    hero.insertBefore(latar, h1);
    var atas = document.createElement('div');
    atas.className = 'ph-atas'; atas.setAttribute('aria-hidden', 'true');
    hero.appendChild(atas);
    p.latar = latar; p.atas = atas; p.riak = latar.querySelector('.ph-riak');
    p.sorot = latar.querySelector('.ph-sorot'); p.sorotPola = latar.querySelector('.ph-sorot-pola');
    p.cahaya = latar.querySelector('.ph-cahaya-w');
    p.dalam = Array.prototype.slice.call(latar.querySelectorAll('.ph-bt'));
    if (!kurang()) hero.classList.add('ph-masuk');

    h1.classList.add('lh-tunggu');
    var batas = setTimeout(function () { if (aktif === p && !p.siap) { p.cadang = true; h1.classList.remove('lh-tunggu'); } }, 1500);
    p.timer.push(batas);
    ambil().then(function (t) {
      if (aktif !== p || !h1.isConnected) return;
      clearTimeout(batas);
      try { bangun(p, t); } catch (e) { h1.classList.remove('lh-tunggu'); }
    }, function () { if (aktif === p) h1.classList.remove('lh-tunggu'); });

    ukur(p);
    dengar(p, document, 'pointermove', function (e) { gerak(p, e); }, { passive: true });
    dengar(p, document, 'mouseout', function (e) { if (!e.relatedTarget) keluar(p); });
    dengar(p, window, 'blur', function () { keluar(p); });
    dengar(p, window, 'resize', function () { ukur(p); jalan(p); });
    dengar(p, hero, 'pointerdown', function (e) { klik(p, e); });
    dengar(p, window, 'hashchange', function () { if (aktif === p) lepas(); });
    var nm = document.getElementById('nm');
    if (nm) {
      var tunda = 0;
      dengar(p, nm, 'input', function () { clearTimeout(tunda); tunda = setTimeout(function () { balon(p, true); }, 320); });
      dengar(p, nm, 'focus', function () { balon(p, false); });
      dengar(p, nm, 'blur', function () { setTimeout(function () { balon(p, false); }, 120); });
      p.nm = nm;
    }
    riakSesekali(p);
  }

  function dengar(p, el, ev, fn, opt) { el.addEventListener(ev, fn, opt || false); p.dengar.push([el, ev, fn, opt || false]); }

  function lepas() {
    var p = aktif; if (!p) return;
    aktif = null;
    p.dengar.forEach(function (d) { d[0].removeEventListener(d[1], d[2], d[3]); });
    p.timer.forEach(clearTimeout);
    if (p.raf) cancelAnimationFrame(p.raf);
  }

  function bangun(p, teks) {
    var wadah = document.createElement('div');
    wadah.innerHTML = susun(teks);
    var lh = wadah.firstChild;
    p.lh = lh;
    p.el = {
      emb: lh.querySelector('.lh-emb'), isi: lh.querySelector('.lh-isi'), bintang: lh.querySelector('.lh-bintang'),
      cap: lh.querySelector('.lh-cap'), teks: lh.querySelector('.lh-teks'), sorot: lh.querySelector('.lh-sorot'),
      kaca: lh.querySelector('.lh-kaca'), balon: lh.querySelector('.lh-balon'), sentuh: lh.querySelector('.lh-sentuh')
    };
    var intro = !p.cadang && !kurang();
    lh.classList.add('lh-hidup');
    if (intro) lh.classList.add('lh-masuk');
    else lh.classList.add('lh-langsung');
    p.h1.appendChild(lh);
    p.h1.classList.remove('lh-tunggu');
    if (intro) p.h1.classList.add('lh-siap');
    else p.timer.push(setTimeout(function () { p.h1.classList.add('lh-siap'); }, 300));   /* logo biasa sudah tampil: silang pudar */
    p.siap = true;
    p.intro = intro;
    ukur(p);
    terapkan(p);
    p.timer.push(setTimeout(function () {
      p.intro = false;
      lh.classList.remove('lh-masuk');
      balon(p, false);
    }, intro ? 3400 : 0));
    dengar(p, p.el.sentuh, 'pointerenter', function (e) { if (e.pointerType === 'mouse') sapa(p); });
    dengar(p, p.el.sentuh, 'click', function (e) { sapa(p, true); tekan(p); e.stopPropagation(); });
  }

  /* ------------------------------------------------------------ kursor */
  function ukur(p) {
    p.r = p.hero.getBoundingClientRect();
    if (p.el) { p.kacaW = p.el.kaca.offsetWidth; }
    p.R = (p.sorot && p.sorot.offsetWidth / 2) || 230;
    if (p.sorotPola) { p.sorotPola.style.width = p.r.width + 'px'; p.sorotPola.style.height = p.r.height + 'px'; }
  }

  function gerak(p, e) {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    if (!penuh() || (mouse && !mouse.matches)) return;
    var r = p.r;
    if (!r || !r.width) return;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    p.tgt.x = Math.max(-1.1, Math.min(1.1, (e.clientX - cx) / (r.width / 2)));
    p.tgt.y = Math.max(-1.1, Math.min(1.1, (e.clientY - cy) / (r.height / 2)));
    var di = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    p.tgt.sx = e.clientX - r.left; p.tgt.sy = e.clientY - r.top;
    if (di && !p.sorotOn) { p.cur.sx = p.tgt.sx; p.cur.sy = p.tgt.sy; }   /* sorot muncul di tempat kursor masuk */
    if (di !== p.sorotOn) { p.sorotOn = di; p.sorot.classList.toggle('on', di); }
    jalan(p);
  }

  function keluar(p) {
    p.tgt.x = 0; p.tgt.y = 0;
    if (p.sorotOn) { p.sorotOn = false; p.sorot.classList.remove('on'); }
    jalan(p);
  }

  function jalan(p) {
    if (p.raf || aktif !== p) return;
    p.last = 0;
    p.raf = requestAnimationFrame(function langkah(t) {
      p.raf = 0;
      if (aktif !== p || !p.hero.isConnected) { lepas(); return; }
      var dt = p.last ? Math.min(64, t - p.last) : 16; p.last = t;
      var k = 1 - Math.exp(-dt / 170), ks = 1 - Math.exp(-dt / 70), c = p.cur, g = p.tgt;
      c.x += (g.x - c.x) * k; c.y += (g.y - c.y) * k;
      c.sx += (g.sx - c.sx) * ks; c.sy += (g.sy - c.sy) * ks;
      terapkan(p);
      var lagi = Math.abs(g.x - c.x) > 0.0008 || Math.abs(g.y - c.y) > 0.0008 || (p.sorotOn && (Math.abs(g.sx - c.sx) > 0.3 || Math.abs(g.sy - c.sy) > 0.3));
      if (lagi) p.raf = requestAnimationFrame(langkah);
    });
  }

  function tr(x, y) { return 'translate3d(' + f(x) + 'px,' + f(y) + 'px,0)'; }

  function terapkan(p) {
    var x = p.cur.x, y = p.cur.y, e = p.el;
    if (e) {
      e.emb.style.transform = 'rotateY(' + f(x * 11) + 'deg) rotateX(' + f(-y * 8) + 'deg) ' + tr(x * 7, y * 6);
      e.isi.style.transform = tr(-x * 9, -y * 7);
      e.bintang.style.transform = tr(x * 12, y * 9);
      e.cap.style.transform = tr(x * 8, y * 7);
      e.teks.style.transform = tr(x * 5, y * 3);
      var w = p.kacaW || 300;
      e.sorot.style.transform = tr((0.34 + x * 0.4) * w - w * 0.35, (0.3 + y * 0.4) * w - w * 0.35);   /* cahaya datang dari kiri atas */
    }
    var D = [[8, 6], [16, 12], [28, 20]];
    p.dalam.forEach(function (el, i) { el.style.transform = tr(-x * D[i][0], -y * D[i][1]); });
    p.cahaya.style.transform = tr(-x * 14, -y * 10);
    if (p.sorotOn || p.sorot.classList.contains('on')) {
      p.sorot.style.transform = tr(p.cur.sx - p.R, p.cur.sy - p.R);
      p.sorotPola.style.transform = tr(p.R - p.cur.sx, p.R - p.cur.sy);
    }
  }

  /* ------------------------------------------------------------ riak, percikan, sapaan */
  function riak(p, x, y, kecil) {
    if (!p.riak) return;
    var el = document.createElement('i');
    el.className = 'ph-gel' + (kecil ? ' kecil' : '');
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.innerHTML = '<b></b><b></b><b></b>';
    p.riak.appendChild(el);
    p.timer.push(setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2400));
  }

  function percik(p, x, y, n, jauh) {
    var frag = document.createDocumentFragment(), r = Math.random, i;
    for (i = 0; i < n; i++) {
      var el = document.createElement('i'), a = (i / n) * Math.PI * 2 + r() * 0.6, d = jauh * (0.6 + r() * 0.5);
      el.className = 'ph-pc' + (r() < 0.25 ? ' ph-merah' : '');
      el.style.left = x + 'px'; el.style.top = y + 'px';
      el.style.setProperty('--dx', f(Math.cos(a) * d) + 'px');
      el.style.setProperty('--dy', f(Math.sin(a) * d) + 'px');
      el.style.setProperty('--r', f((r() - 0.5) * 300) + 'deg');
      el.style.setProperty('--s', f(14 + r() * 12) + 'px');
      frag.appendChild(el);
      (function (el) { p.timer.push(setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1200)); })(el);
    }
    p.atas.appendChild(frag);
  }

  function klik(p, e) {
    if (kurang() || e.button > 0) return;
    var r = p.r = p.hero.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    riak(p, x, y, false);
    percik(p, x, y, 7, 46);
  }

  function pusatBintang(p) {
    var a = p.el.bintang.getBoundingClientRect(), r = p.hero.getBoundingClientRect();
    return [a.left + a.width / 2 - r.left, a.top + a.height / 2 - r.top];
  }

  function sapa(p, paksa) {
    if (!p.siap || p.intro || kurang()) return;
    var t = Date.now();
    if (!paksa && t - p.sapaT < 1400) return;
    p.sapaT = t;
    p.lh.classList.remove('lh-sapa');
    void p.lh.offsetWidth;   /* mulai ulang animasi */
    p.lh.classList.add('lh-sapa');
    p.timer.push(setTimeout(function () { if (p.lh) p.lh.classList.remove('lh-sapa'); }, 1000));
    var c = pusatBintang(p);
    percik(p, c[0], c[1], 6, 40);
  }

  function tekan(p) {
    if (!p.siap || p.intro || kurang()) return;
    p.lh.classList.remove('lh-tekan');
    void p.lh.offsetWidth;
    p.lh.classList.add('lh-tekan');
    p.timer.push(setTimeout(function () { if (p.lh) p.lh.classList.remove('lh-tekan'); }, 800));
  }

  /* balon sapaan maskot: muncul saat kolom nama disentuh atau sudah berisi */
  function balon(p, lompat) {
    if (aktif !== p || !p.siap || p.intro || !p.nm) return;
    var b = p.el.balon, v = p.nm.value.trim(), fokus = document.activeElement === p.nm;
    if (!v && !fokus) { b.classList.remove('on'); return; }
    var jp = v ? v + 'さん、よろしく！' : 'はじめまして！', id = v ? 'Salam kenal, ' + v + '!' : 'Siapa nama panggilanmu?';
    var ganti = b.firstChild.textContent !== jp;
    b.firstChild.textContent = jp; b.lastChild.textContent = id;
    var hr = p.hero.getBoundingClientRect(), lr = p.lh.getBoundingClientRect();
    b.style.maxWidth = Math.max(150, Math.min(230, hr.right - 14 - (lr.left + lr.width * 0.74))) + 'px';
    if (!b.classList.contains('on')) { b.classList.add('on'); sapa(p, true); }
    else if (ganti && lompat) {
      b.classList.remove('ganti'); void b.offsetWidth; b.classList.add('ganti');
      sapa(p);
    }
  }

  /* riak kecil sesekali di permukaan latar, seperti tetes air pada ombak */
  function riakSesekali(p) {
    var jeda = 5200 + Math.random() * 3800;
    p.timer.push(setTimeout(function () {
      if (aktif !== p) return;
      if (!document.hidden && penuh() && p.r && p.r.width) {
        var x = p.r.width * (Math.random() < 0.5 ? 0.06 + Math.random() * 0.2 : 0.74 + Math.random() * 0.2);
        riak(p, x, p.r.height * (0.12 + Math.random() * 0.76), true);
      }
      riakSesekali(p);
    }, jeda));
  }

  window.MN_PANGGUNG = { pasang: pasang, lepas: lepas };
})();
