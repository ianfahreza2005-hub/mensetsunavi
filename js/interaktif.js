/* Mensetsu Navi — template interaktif slide (Tahap 2).
   Membaca blok layar dari naskah (p, li, table) lalu mengganti bagian yang cocok
   dengan widget interaktif sesuai kode template (T02–T16). Slide dengan widget
   dianggap selesai setelah semua widget-nya tuntas; tombol Lanjut baru aktif saat itu.

   API: MN_IX.render(code) -> { html, gated, bind(root, onDone) }            */
(function () {
  var D = window.MN_DATA;
  var CJK = /[぀-ヿ一-鿿]/;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* GLB-02 + revisi ahli media (3 Des): teks Jepang, romaji, dan arti diwarnai dan diberi jarak oleh js/teksjp.js (MN_JP).
     md(): di dalam kalimat (sebaris). mu(): satuan mandiri seperti sel tabel, judul kartu, dan pilihan; ungkapan ditumpuk tiga baris.
     Tombol Romaji/Arti menyembunyikan bagian .tr/.ta. */
  function roWrap(h) { return window.MN_JP ? MN_JP.sebaris(h) : h; }
  /* kode slide di naskah ("pakai ungkapan di B5-09") diganti judul slidenya dalam tanda petik: peserta tidak melihat kode slide */
  function judulKode(h) {
    return h.replace(/\b(B\d-\d\d)\b/g, function (m, kode) { var sl = D.slides[kode]; return sl ? '“' + esc(sl.title.replace(/^Aktivitas:\s*/, '')) + '”' : m; });
  }
  function md(s) { return roWrap(judulKode(esc(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')); }
  function mu(s) { var h = judulKode(esc(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); return window.MN_JP ? MN_JP.tumpuk(h) : h; }
  function plain(s) { return String(s || '').replace(/\*\*/g, ''); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function hdr(t, re) { for (var i = 0; i < t[0].length; i++) if (re.test(t[0][i])) return i; return -1; }

  /* suara Jepang: rekaman bila kelak ada, sementara suara bawaan perangkat (ja-JP) */
  function sayJa(text, rate, onend) {
    var t = String(text || '').replace(/[「」]/g, '').replace(/[〇○]+/g, '').replace(/\(.*?\)|（.*?）/g, '').trim();
    if (!t || !window.speechSynthesis) return false;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t); u.lang = 'ja-JP'; u.rate = rate || (window.MN_STORE && MN_STORE.set().kec === 'pelan' ? 0.6 : 0.85);
    if (onend) { u.onend = onend; u.onerror = onend; }
    try { var v = speechSynthesis.getVoices().filter(function (x) { return /^ja/i.test(x.lang); })[0]; if (v) u.voice = v; } catch (e) { /* pakai suara bawaan */ }
    speechSynthesis.speak(u); return true;
  }
  var SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';

  /* ---------------------------------------------------- pemecah blok */
  function groups(list) {
    var out = [], cur = null;
    (list || []).forEach(function (b, i) {
      if (b.li != null) { if (!cur) { cur = { li: [] }; out.push(cur); } cur.li.push(b); return; }
      cur = null; var c = {}; for (var k in b) c[k] = b[k]; c.i = i; out.push(c);
    });
    return out;
  }
  /* paragraf naskah → teks untuk peserta (lihat js/data/tampilan.js) */
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function para(code, i, p) {
    var o = (window.MN_TAMPIL || {})[code];
    if (o && Object.prototype.hasOwnProperty.call(o, i)) { if (o[i] === null) return ''; p = o[i]; }
    p = String(p).trim();
    if (/^"[^"]+"$/.test(p)) p = p.slice(1, -1);
    if (/^[a-z]/.test(p)) p = cap(p);
    var m;
    if ((m = /^Kotak "([^"]+)":\s*/.exec(p))) {
      var kind = /hindari/i.test(m[1]) ? 'warn' : /tahukah/i.test(m[1]) ? 'tip' : 'info';
      return '<aside class="callout ' + kind + '"><b class="ct">' + esc(m[1]) + '</b><p>' + md(cap(p.slice(m[0].length))) + '</p></aside>';
    }
    if ((m = /^Tips:\s*/.exec(p))) return '<aside class="callout tip"><b class="ct">Tips</b><p>' + md(cap(p.slice(m[0].length))) + '</p></aside>';
    if ((m = /^(Kalimat kunci|Kata Mutiara):\s*/.exec(p))) {
      var kt = p.slice(m[0].length).replace(/\*\*/g, '').replace(/^"|"$/g, '');
      /* GLB-07: Kata Mutiara = kartu bergambar Navi; ketuk untuk mendengar (app.js .km) */
      if (m[1] === 'Kata Mutiara') return '<blockquote class="kunci km" role="button" tabindex="0" data-bab="' + esc((/^B(\d)/.exec(code) || [0, ''])[1]) + '" data-say="' + esc(kt) + '"><img class="km-navi" src="assets/navi/exp_senang.webp" alt="Navi">' +
        '<span class="km-body"><span class="km-q">' + md(kt) + '</span><span class="km-say">' + SPK + 'Dengarkan Navi</span></span></blockquote>';
      return '<blockquote class="kunci">' + md(kt) + '</blockquote>';
    }
    if ((m = /^(Keterangan kecil|Keterangan|Catatan kecil|Catatan kosakata|Catatan):\s*/.exec(p))) return '<p class="note"><b>' + esc(m[1].replace(/ kecil$/, '')) + ':</b> ' + md(p.slice(m[0].length)) + '</p>';
    return '<p>' + md(p) + '</p>';
  }
  function blocksFor(code, list) {
    return gabungKotak(groups(list).map(function (g) { return g.li ? staticLi(g.li) : g.table ? staticTable(g.table) : para(code, g.i, g.p); }).join(''));
  }
  /* naskah 'Kotak "Hindari":' tanpa isi yang langsung diikuti daftar (B5-11): daftarnya masuk ke dalam kotak, bukan kotak kosong + daftar terpisah */
  function gabungKotak(h) {
    return h.replace(/<aside class="callout (\w+)"><b class="ct">([^<]*)<\/b><p><\/p><\/aside>(<ul class="items">[\s\S]*?<\/ul>)/g, function (_, k, t, ul) {
      return '<aside class="callout ' + k + '"><b class="ct">' + t + '</b>' + ul.replace('<ul class="items">', '<ul class="ct-li">') + '</aside>';
    });
  }
  function staticLi(items) {
    return '<ul class="items">' + items.map(function (b) {
      return '<li class="l' + (b.lvl || 0) + '">' + (b.num ? '<span class="n">' + esc(b.num.replace('.', '')) + '</span>' : '') + '<span>' + md(b.li) + '</span></li>';
    }).join('') + '</ul>';
  }
  function staticTable(t) {
    return '<div class="tbl"><table>' + t.map(function (r, i) {
      return '<tr>' + r.map(function (c) { return i === 0 ? '<th>' + md(c) + '</th>' : '<td>' + mu(c) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table></div>';
  }
  function staticBlock(g) { return g.li ? staticLi(g.li) : g.table ? staticTable(g.table) : '<p>' + md(g.p) + '</p>'; }

  /* li berlabel "**Judul:** isi" → kartu; li tingkat 1 ikut kartu sebelumnya */
  function labeledCards(items) {
    var cards = [], ok = 0;
    items.forEach(function (b) {
      var m = (b.lvl || 0) === 0 && /^\*\*(.+?):?\*\*:?\s*(.*)$/.exec(b.li);
      if ((b.lvl || 0) === 0) {
        if (m) ok++;
        cards.push({ label: m ? m[1].replace(/:$/, '') : plain(b.li).slice(0, 60), body: m ? md(m[2]) : md(b.li), sub: [] });
      } else if (cards.length) cards[cards.length - 1].sub.push(b.li);
    });
    if (cards.length < 2 || ok < cards.length) return null;
    return cards.map(function (c) { return { label: c.label, body: (c.body ? '<p>' + c.body + '</p>' : '') + (c.sub.length ? '<ul>' + c.sub.map(function (s) { return '<li>' + md(s) + '</li>'; }).join('') + '</ul>' : '') }; });
  }

  /* ---------------------------------------------------- widget
     Setiap widget = { html, bind(el, done, prog), tugas? }.
     tugas = { ik, teks }: yang harus dilakukan peserta supaya widget selesai (revisi ahli media butir 1). Kotak "Supaya bisa
     lanjut" di atas aktivitas disusun dari tugas semua widget wajib; prog(k, n) melaporkan kemajuan (mis. 2/5 kartu dibuka).
     Widget tanpa tugas (video, ungkapan tambahan di pop-up) tidak wajib dan langsung dianggap selesai. */
  var W = {};

  /* susunan kartu buka di kolom isi yang lebar: ≥3 kartu berlabel pendek → tiga kolom, ≥4 kartu → dua kolom, sisanya satu kolom */
  function kolomKartu(cards) {
    var maks = Math.max.apply(null, cards.map(function (c) { return plain(c.label).length; }));
    return cards.length >= 3 && maks <= 34 ? ' ix-grid ix-grid3' : cards.length >= 4 ? ' ix-grid' : '';
  }
  /* T03/T06/T08: kartu yang dibuka satu per satu */
  W.open = function (cards, hint) {
    return {
      html: '<div class="ix-open' + kolomKartu(cards) + '" role="list">' + cards.map(function (c, i) {
        var lab = String(c.label).replace(new RegExp('^' + (i + 1) + '[.)]\\s+'), '');   /* "1. Masuk ruangan" di kartu bernomor 1: nomor tidak diulang */
        return '<div class="ix-card" role="listitem"><button class="ix-head" aria-expanded="false" data-i="' + i + '"><span class="ix-n">' + (i + 1) + '</span><span class="ix-l">' + mu(lab) + '</span><span class="ix-ck" aria-hidden="true"></span></button><div class="ix-lipat"><div class="ix-body">' + c.body + '</div></div></div>';
      }).join('') + '</div><p class="ix-hint ix-arah">' + esc(hint || 'Ketuk setiap kartu untuk membukanya.') + ' <span class="ix-count"></span></p>',
      tugas: { ik: 'ketuk', teks: hint || 'Buka semua kartu: ketuk setiap kartu untuk membaca isinya.' },
      bind: function (el, done, prog) {
        var seen = {}, n = cards.length, cnt = el.querySelector('.ix-count');
        function upd() { var k = Object.keys(seen).length; cnt.textContent = k + '/' + n; if (prog) prog(k, n); if (k === n) done(); }
        el.querySelectorAll('.ix-head').forEach(function (b) {
          b.addEventListener('click', function () {
            var open = b.getAttribute('aria-expanded') !== 'true';
            b.setAttribute('aria-expanded', open);   /* .ix-lipat membuka/menutup lewat kelas .on (grid 0fr → 1fr) */
            b.parentNode.classList.toggle('on', open);
            if (open) { seen[b.dataset.i] = 1; b.parentNode.classList.add('seen'); upd(); }
          });
        });
        upd();
      }
    };
  };
  function tableCards(t, labelCols) {
    var head = t[0];
    return t.slice(1).map(function (r) {
      var lab = labelCols.map(function (c) { return r[c]; }).filter(Boolean).join(' · ');
      var body = r.map(function (c, i) {
        if (labelCols.indexOf(i) >= 0 || !c) return '';
        return '<p>' + (head[i] && !/pop-?up|isi/i.test(head[i]) ? '<b class="ix-k">' + md(head[i]) + '</b> ' : '') + mu(c) + '</p>';
      }).join('');
      return { label: lab, body: body };
    });
  }

  /* T05/T15: kartu ungkapan dengan suara, Romaji dan Arti. Ungkapan pendek tersusun dua kolom; sangat pendek tiga kolom
     (daftar panjang seperti usia: empat).
     o.lepas: isi tambahan (pop-up naskah) yang tidak wajib didengar semua dan tanpa tombol Romaji/Arti sendiri. */
  W.phrase = function (t, o) {
    o = o || {};
    var jp = -1, ro = hdr(t, /cara baca|romaji/i), ar = hdr(t, /^arti|pasangan/i);
    for (var c = 0; c < t[0].length; c++) { if (c !== ro && t.slice(1).some(function (r) { return CJK.test(r[c]); })) { jp = c; break; } }
    var rest = t[0].map(function (_, i) { return i; }).filter(function (i) { return i !== jp && i !== ro && i !== ar; });
    var rows = t.slice(1), rata = rows.reduce(function (a, r) { return a + plain(r[jp]).length; }, 0) / Math.max(1, rows.length);
    var kolom = rows.length < 3 ? '' : rata <= 8 ? (rows.length >= 7 ? ' ix-grid ix-g4' : ' ix-grid ix-g3') : rata <= 40 ? ' ix-grid' : '';
    return {
      html: '<div class="ix-phr' + kolom + '">' + (o.lepas ? '' : '<div class="ix-tog"><button class="btn soft on" data-t="ro" aria-pressed="true">Romaji</button><button class="btn soft on" data-t="ar" aria-pressed="true">Arti</button></div>') +
        rows.map(function (r, i) {
          return '<div class="ix-pc" data-i="' + i + '">' +
            (rest.length ? '<div class="ix-meta">' + rest.map(function (c) { return r[c] ? '<span>' + md(r[c]) + '</span>' : ''; }).join('') + '</div>' : '') +
            '<div class="ix-jrow"><span class="jp ix-j">' + md(r[jp]) + '</span><button class="ix-sp" aria-label="Dengarkan ungkapan" data-i="' + i + '">' + SPK + '</button></div>' +
            (ro >= 0 ? '<div class="ix-ro">' + md(r[ro]) + '</div>' : '') + (ar >= 0 ? '<div class="ix-ar">' + md(r[ar]) + '</div>' : '') + '</div>';
        }).join('') + '<p class="ix-hint">' + (o.lepas ? 'Ketuk tombol suara untuk mendengar.' : 'Tirukan setiap ungkapan setelah mendengarnya. Matikan Romaji atau Arti untuk menguji diri.') + ' <span class="ix-count" hidden></span></p></div>',
      tugas: o.lepas ? null : { ik: 'dengar', teks: 'Dengarkan semua ungkapan: ketuk tombol suara di setiap kartu.' },
      bind: function (el, done, prog) {
        var heard = {}, cnt = el.querySelector('.ix-count');
        function upd() { var k = Object.keys(heard).length; cnt.textContent = o.lepas ? '' : k + '/' + rows.length; if (prog && !o.lepas) prog(k, rows.length); if (k === rows.length || o.lepas) done(); }
        el.querySelectorAll('.ix-sp').forEach(function (b) {
          b.addEventListener('click', function () {
            var r = rows[+b.dataset.i]; if (!sayJa(r[jp])) toast2(el, 'Suara Jepang belum tersedia di perangkat ini.');
            heard[b.dataset.i] = 1; b.closest('.ix-pc').classList.add('seen'); upd();
          });
        });
        el.querySelectorAll('.ix-tog button').forEach(function (b) {
          b.addEventListener('click', function () {
            var on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
            el.querySelector('.ix-phr').classList.toggle('no-' + b.dataset.t, !on);
          });
        });
        el.querySelectorAll('.ix-ro,.ix-ar').forEach(function (d) { d.addEventListener('click', function () { d.classList.toggle('peek'); }); });
        upd();
      }
    };
  };
  function toast2(el, msg) {
    if (window.MN_APP && MN_APP.toast) { if (el.dataset.w !== '1') { el.dataset.w = '1'; MN_APP.toast(msg); } return; }
    var p = el.querySelector('.ix-hint'); if (p && p.dataset.w !== '1') { p.dataset.w = '1'; p.insertAdjacentHTML('afterbegin', '<b>' + esc(msg) + '</b> '); }
  }

  /* T10 dan T13 (kolom Jawaban + Umpan balik): pilih kategori setiap kartu */
  W.sort = function (t) {
    var ja = hdr(t, /^jawaban$/i), fb = hdr(t, /umpan balik/i), rows = t.slice(1);
    var cats = []; rows.forEach(function (r) { if (cats.indexOf(r[ja]) < 0) cats.push(r[ja]); });
    var many = cats.length > 4;
    var order = shuffle(rows.map(function (_, i) { return i; }));
    /* banyak kartu dengan tombol pendek (報告/連絡/相談, Siap/Belum siap): tiga kolom */
    var tiga = rows.length >= 6 && !many && cats.every(function (c) { return plain(c).length <= 12; });
    return {
      html: '<div class="ix-sort' + (tiga ? ' ix-sort3' : '') + '">' + order.map(function (i) {
        var r = rows[i], opts = many ? shuffle([r[ja]].concat(shuffle(cats.filter(function (c) { return c !== r[ja]; })).slice(0, 2))) : cats;
        return '<div class="ix-sc" data-i="' + i + '"><p class="ix-q">' + mu(r[0]) + '</p><div class="ix-opts">' + opts.map(function (c) { return '<button class="ix-o" data-v="' + esc(c) + '">' + mu(c) + '</button>'; }).join('') + '</div><p class="ix-fb" hidden></p></div>';
      }).join('') + '<p class="ix-hint ix-arah">Pilih jawaban untuk setiap kartu. <span class="ix-count"></span></p></div>',
      tugas: { ik: 'pilih', teks: 'Jawab semua kartu dengan tepat: pilih satu jawaban di setiap kartu. Salah boleh dicoba lagi.' },
      bind: function (el, done, prog) {
        var ok = {}, cnt = el.querySelector('.ix-count');
        function upd() { var k = Object.keys(ok).length; cnt.textContent = k + '/' + rows.length + ' tepat'; if (prog) prog(k, rows.length); if (k === rows.length) done(); }
        el.querySelectorAll('.ix-sc').forEach(function (card) {
          var r = rows[+card.dataset.i], f = card.querySelector('.ix-fb');
          card.querySelectorAll('.ix-o').forEach(function (b) {
            b.addEventListener('click', function () {
              if (ok[card.dataset.i]) return;
              var right = b.dataset.v === r[ja];
              b.classList.add(right ? 'good' : 'bad');
              f.hidden = false; f.className = 'ix-fb ' + (right ? 'good' : 'bad');
              f.innerHTML = right ? '<b>Tepat.</b> ' + (fb >= 0 && rows.length && !/jika salah/i.test(t[0][fb]) ? md(r[fb]) : '') : '<b>Belum tepat.</b> ' + (fb >= 0 ? md(r[fb]) : 'Coba lagi.');
              if (right) { ok[card.dataset.i] = 1; card.classList.add('done'); card.querySelectorAll('.ix-o').forEach(function (x) { x.disabled = true; }); upd(); }
              else { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
            });
          });
        });
        upd();
      }
    };
  };

  /* T13 kasus bercabang (Pilihan | Hasil | Umpan balik) */
  W.cases = function (t) {
    var rows = t.slice(1), ord = shuffle(rows.map(function (_, i) { return i; }));
    return {
      html: '<div class="ix-case"><div class="ix-opts col">' + ord.map(function (i) { return '<button class="ix-o" data-i="' + i + '">' + mu(rows[i][0]) + '</button>'; }).join('') + '</div><p class="ix-fb" hidden></p></div>',
      tugas: { ik: 'pilih', teks: 'Pilih tindakan yang tepat. Kalau belum tepat, baca umpan baliknya lalu coba pilihan lain.' },
      bind: function (el, done) {
        var f = el.querySelector('.ix-fb');
        el.querySelectorAll('.ix-o').forEach(function (b) {
          b.addEventListener('click', function () {
            var r = rows[+b.dataset.i], res = r[1], good = /^tepat/i.test(res), mid = /kurang/i.test(res);
            el.querySelectorAll('.ix-o').forEach(function (x) { x.classList.remove('good', 'bad', 'mid'); });
            b.classList.add(good ? 'good' : mid ? 'mid' : 'bad');
            f.hidden = false; f.className = 'ix-fb ' + (good ? 'good' : mid ? 'mid' : 'bad');
            f.innerHTML = '<b>' + md(res) + '.</b> ' + md(r[2]) + (good ? '' : ' <i>Coba pilihan lain.</i>');
            var meter = el.closest('.card') && el.closest('.card').querySelector('.ix-trust i');
            if (meter) { var nv = Math.max(5, Math.min(100, (+meter.dataset.v || 50) + (good ? 12 : mid ? -4 : -12))); meter.dataset.v = nv; meter.style.transform = 'scaleX(' + nv / 100 + ')'; }
            if (good) done();
          });
        });
      }
    };
  };

  /* T13 komik kasus (B2-11): beberapa "Kasus N (tempat): situasi" + tabel Pilihan|Hasil digabung jadi satu
     panggung bertab. Satu kasus tampil sekali waktu (panel situasi berwarna + pilihan), pindah kasus bergeser halus,
     panel penutup terbuka setelah semua kasus dijawab tepat. Pilihan per kasus tetap memakai W.cases. */
  W.kasus = function (cases, penutup) {
    var ws = cases.map(function (c) { return W.cases(c.table); });
    var POSE = ['exp_berpikir', 'exp_bingung', 'exp_gugup', 'exp_berpikir'];
    function tempat(t) { return /wawancara/i.test(t) ? 'iv' : 'kerja'; }
    var tabs = cases.map(function (c, i) {
      return '<button class="kk-tab" data-k="' + i + '" role="tab" aria-selected="' + (i === 0) + '"><b>' + (i + 1) + '</b><span>' + esc(cap(c.tempat)) + '</span><i class="kk-ok" aria-hidden="true">✓</i></button>';
    }).join('');
    var panes = cases.map(function (c, i) {
      return '<section class="kk-case kk-' + tempat(c.tempat) + '" data-k="' + i + '" role="tabpanel"' + (i ? ' hidden' : '') + '>' +
        '<div class="kk-scene"><img src="assets/navi/' + POSE[i % POSE.length] + '.webp" alt="" class="kk-navi"><div class="kk-sit">' +
        '<span class="kk-tag">Kasus ' + (i + 1) + ' · ' + esc(cap(c.tempat)) + '</span><p>' + md(c.teks.replace(/^"|"$/g, '')) + '</p></div></div>' +
        '<p class="kk-q">Apa yang kamu lakukan?</p><div class="kk-opsi">' + ws[i].html + '</div></section>';
    }).join('');
    return {
      html: '<div class="kk" data-k="0"><div class="kk-tabs" role="tablist">' + tabs + '</div><div class="kk-stage">' + panes + '</div>' +
        '<div class="kk-nav"><button class="btn ghost kk-prev" disabled>' + '‹ Sebelumnya</button><span class="kk-no">Kasus 1 dari ' + cases.length + '</span><button class="btn kk-next" disabled>Kasus berikutnya ›</button></div>' +
        (penutup ? '<div class="kk-end" hidden><span class="jp">信頼</span><p>' + md(penutup) + '</p></div>' : '') + '</div>',
      tugas: { ik: 'pilih', teks: 'Selesaikan semua kasus: pilih tindakan yang tepat, lalu tekan Kasus berikutnya.' },
      bind: function (el, done, prog) {
        var at = 0, ok = {}, n = cases.length, root = el.querySelector('.kk');
        var tabsEl = el.querySelectorAll('.kk-tab'), panesEl = el.querySelectorAll('.kk-case');
        var prev = el.querySelector('.kk-prev'), next = el.querySelector('.kk-next'), no = el.querySelector('.kk-no');
        function upd() {
          prev.disabled = at === 0;
          next.disabled = !ok[at] || at === n - 1;
          next.hidden = at === n - 1;
          no.textContent = 'Kasus ' + (at + 1) + ' dari ' + n + (Object.keys(ok).length === n ? ' · semua tepat' : '');
          if (prog) prog(Object.keys(ok).length, n);
          tabsEl.forEach(function (t, i) { t.setAttribute('aria-selected', i === at); t.classList.toggle('on', i === at); t.classList.toggle('ok', !!ok[i]); });
        }
        function ke(i) {
          if (i === at || i < 0 || i >= n) return;
          var arah = i > at ? 'kanan' : 'kiri';
          panesEl[at].hidden = true;
          panesEl[i].hidden = false; panesEl[i].classList.remove('kk-in-kanan', 'kk-in-kiri'); void panesEl[i].offsetWidth; panesEl[i].classList.add('kk-in-' + arah);
          at = i; root.dataset.k = i; upd();
        }
        tabsEl.forEach(function (t) { t.addEventListener('click', function () { ke(+t.dataset.k); }); });
        prev.addEventListener('click', function () { ke(at - 1); });
        next.addEventListener('click', function () { ke(at + 1); });
        panesEl.forEach(function (p, i) {
          ws[i].bind(p, function () {
            ok[i] = 1; upd();
            if (Object.keys(ok).length === n) {
              var end = el.querySelector('.kk-end'); if (end) { end.hidden = false; end.classList.add('ix-in'); }
              done();
            }
          });
        });
        upd();
      }
    };
  };

  /* T13 pilihan dengan kolom benar/salah (Tepat|Kurang tepat|Salah atau jujur/tidak jujur) */
  /* sel "Jawaban Rani di B5-05 (…)" diganti contoh jawaban asli dari slide yang dirujuk */
  function resolveRef(cell, question) {
    var m = /^Jawaban Rani di (B\d-\d\d)/.exec(cell || ''); if (!m || !D.slides[m[1]]) return cell;
    var q = (/「(.+?)」/.exec(question) || [])[1], found = null;
    D.slides[m[1]].screen.forEach(function (b) {
      if (!b.table || found) return;
      var ca = hdr(b.table, /contoh jawaban/i); if (ca < 0) return;
      var tail = q && q.split('、').pop();
      b.table.slice(1).forEach(function (r) { if (!found && q && r[0].indexOf(q) >= 0) found = r[ca]; });
      b.table.slice(1).forEach(function (r) { if (!found && tail && r[0].indexOf(tail) >= 0) found = r[ca]; });
    });
    return found || cell;
  }
  /* sel "「JP」 (romaji. "arti")catatan" → bagian terpisah; null bila sel bukan kalimat Jepang */
  function pecahJp(cell) {
    var m = /^「([^」]+)」\s*\(([^()]*)\)\s*([\s\S]*)$/.exec(String(cell || '').trim());
    if (!m) return null;
    var ro = m[2], ar = '', ekor = '';
    var q = /^([\s\S]*?)\s*["“]([\s\S]+?)["”]\s*(?:,\s*([\s\S]*))?$/.exec(m[2]);
    if (q) { ro = q[1]; ar = q[2]; ekor = q[3] || ''; }
    var cat = [ekor, m[3].replace(/^[:,;]\s*/, '')].filter(function (x) { return x && x.trim(); }).join(', ');
    return { jp: '「' + m[1] + '」', ro: ro.replace(/,\s*$/, '').trim(), ar: ar, cat: cat };
  }
  var IKON_PW = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15" r="7" fill="currentColor"/><path d="M6 36c1.5-8 7-12 14-12s12.5 4 14 12z" fill="currentColor"/></svg>';
  var CENTANG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var SILANG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  /* T13 pilihan dengan kolom benar/salah (B5-10 jujur/tidak jujur, B5-12 Tepat/Kurang tepat/Salah, B6-09 lewat W.fill).
     Satu situasi sekali waktu (tab). Pertanyaan = gelembung pewawancara; jawaban = kartu berhuruf dengan Jepang, romaji,
     dan arti di baris sendiri, sehingga soal dan pilihan tidak tercampur. */
  W.pick = function (t) {
    var head = t[0], rows = t.slice(1).map(function (r) { return r.map(function (c, i) { return i ? resolveRef(c, r[0]) : c; }); });
    var good = hdr(t, /^tepat$|^jawaban jujur/i), why = hdr(t, /mengapa/i);
    var optCols = head.map(function (_, i) { return i; }).filter(function (i) { return i > 0 && i !== why; });
    var label = String(head[0] || 'Situasi');
    /* kolom Tepat/Kurang tepat/Salah: catatan di sel ("terlalu singkat", "tidak jujur") adalah penilaian, jadi baru tampil setelah dipilih.
       B5-10 (jujur/tidak jujur): catatannya fakta situasi ("padahal belum pernah"), tetap tampil. */
    var catNanti = good >= 0 && /^tepat$/i.test(head[good]);
    function opsi(cell) {
      var p = pecahJp(cell);
      if (!p) return '<span class="pk-teks">' + md(cell) + '</span>';
      return '<span class="jp pk-jp">' + esc(p.jp) + '</span>' + (p.ro ? '<span class="pk-ro">' + esc(p.ro) + '</span>' : '') +
        (p.ar ? '<span class="pk-ar">“' + esc(p.ar) + '”</span>' : '') + (p.cat ? '<span class="pk-cat' + (catNanti ? ' nanti' : '') + '">' + esc(cap(p.cat)) + '</span>' : '');
    }
    function tanya(cell) {
      var p = pecahJp(cell);
      if (!p) return '<div class="pk-tanya polos"><span class="pk-siapa">' + esc(label) + '</span><p class="pk-qteks">' + md(cell) + '</p></div>';
      return '<div class="pk-tanya"><span class="pk-ava">' + IKON_PW + '</span><div class="pk-gel"><span class="pk-siapa">Pewawancara bertanya</span>' +
        '<div class="pk-jrow"><p class="jp pk-qjp">' + esc(p.jp) + '</p><button class="ix-sp pk-sp" type="button" data-say="' + esc(p.jp) + '" aria-label="Dengarkan pertanyaan">' + SPK + '</button></div>' +
        (p.ro ? '<p class="ix-ro">' + esc(p.ro) + '</p>' : '') + (p.ar ? '<p class="ix-ar">“' + esc(p.ar) + '”</p>' : '') + '</div></div>';
    }
    function namaTab(r, i) { return pecahJp(r[0]) ? label + ' ' + (i + 1) : label + ' ' + plain(r[0]); }
    return {
      html: '<div class="pk">' + (rows.length > 1 ? '<div class="pk-tabs">' + rows.map(function (r, i) {
        return '<button class="pk-tab' + (i ? '' : ' on') + '" type="button" data-i="' + i + '"><b>' + (i + 1) + '</b><span>' + esc(namaTab(r, i)) + '</span></button>';
      }).join('') + '</div>' : '') + rows.map(function (r, i) {
        return '<div class="pk-panel" data-i="' + i + '"' + (i ? ' hidden' : '') + '>' + tanya(r[0]) + '<p class="pk-label">Pilih jawabanmu</p><div class="pk-opsi">' +
          shuffle(optCols).map(function (c, k) {
            return '<button class="ix-o pk-o" type="button" data-c="' + c + '"><span class="pk-L">' + 'ABCD'.charAt(k) + '</span><span class="pk-isi">' + opsi(r[c]) + '</span></button>';
          }).join('') + '</div><div class="pk-fb" hidden></div></div>';
      }).join('') + '<div class="pk-kaki"><span class="pk-hit"></span><button class="btn soft pk-next" type="button" hidden>' + esc(label) + ' berikutnya</button></div></div>',
      tugas: { ik: 'pilih', teks: rows.length > 1 ? 'Jawab setiap ' + label.toLowerCase() + ' (tab bernomor): pilih jawaban yang tepat, lalu tekan ' + label + ' berikutnya.' : 'Pilih jawaban yang tepat.' },
      bind: function (el, done, prog) {
        var ok = {}, hit = el.querySelector('.pk-hit'), next = el.querySelector('.pk-next'), kini = 0;
        var tabs = el.querySelectorAll('.pk-tab'), panels = el.querySelectorAll('.pk-panel');
        function buka(i) {
          kini = i;
          panels.forEach(function (p, k) { p.hidden = k !== i; if (k === i) { p.classList.remove('ix-in'); void p.offsetWidth; p.classList.add('ix-in'); } });
          tabs.forEach(function (b, k) { b.classList.toggle('on', k === i); });
          upd();
        }
        function sisa() { for (var k = 1; k <= rows.length; k++) { var j = (kini + k) % rows.length; if (!ok[j]) return j; } return -1; }
        function upd() {
          var n = Object.keys(ok).length;
          hit.textContent = n + ' dari ' + rows.length + ' selesai'; if (prog) prog(n, rows.length);
          next.hidden = !(ok[kini] && sisa() >= 0);
          if (n === rows.length) done();
        }
        tabs.forEach(function (b) { b.addEventListener('click', function () { buka(+b.dataset.i); }); });
        next.addEventListener('click', function () { var j = sisa(); if (j >= 0) buka(j); });
        el.querySelectorAll('.pk-sp').forEach(function (b) { b.addEventListener('click', function () { sayJa(b.dataset.say); }); });
        el.querySelectorAll('.ix-ro,.ix-ar').forEach(function (d) { d.addEventListener('click', function () { d.classList.toggle('peek'); }); });
        panels.forEach(function (panel) {
          var i = +panel.dataset.i, r = rows[i], f = panel.querySelector('.pk-fb');
          panel.querySelectorAll('.pk-o').forEach(function (b) {
            b.addEventListener('click', function () {
              if (ok[i] || b.disabled) return;
              var c = +b.dataset.c, right = c === good, lab = head[c].replace(/^jawaban /i, ''), mid = /kurang/i.test(lab);
              b.classList.add(right ? 'good' : mid ? 'mid' : 'bad');
              b.querySelector('.pk-L').innerHTML = right ? CENTANG : SILANG;
              f.hidden = false; f.className = 'pk-fb ix-in ' + (right ? 'good' : mid ? 'mid' : 'bad');
              f.innerHTML = '<span class="pk-fbi">' + (right ? CENTANG : SILANG) + '</span><p><b>' + esc(cap(lab)) + '.</b> ' +
                (why >= 0 && r[why] ? md(r[why]) : right ? '' : 'Coba pilih jawaban lain.') + '</p>';
              var kurang = document.documentElement.classList.contains('gerak-kurang');
              setTimeout(function () { f.scrollIntoView({ block: 'nearest', behavior: kurang ? 'auto' : 'smooth' }); }, 60);
              if (right) {
                ok[i] = 1; panel.classList.add('done');
                panel.querySelectorAll('.pk-o').forEach(function (x) { x.disabled = true; });
                if (tabs[i]) { tabs[i].classList.add('ok'); tabs[i].querySelector('b').innerHTML = CENTANG; }
                upd();
              } else {
                b.disabled = true; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
              }
            });
          });
        });
        upd();
      }
    };
  };

  /* T04: tabel bertahap, baris muncul satu per satu */
  W.reveal = function (t) {
    return {
      html: '<div class="ix-rev"><div class="tbl"><table><tr>' + t[0].map(function (c) { return '<th>' + md(c) + '</th>'; }).join('') + '</tr>' +
        t.slice(1).map(function (r, i) { return '<tr' + (i ? ' hidden' : '') + '>' + r.map(function (c) { return '<td>' + mu(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</table></div><button class="btn soft ix-more">Tampilkan berikutnya</button></div>',
      tugas: { ik: 'buka', teks: 'Tampilkan semua baris tabel: tekan Tampilkan berikutnya sampai tombolnya hilang.' },
      bind: function (el, done, prog) {
        var b = el.querySelector('.ix-more'), n = t.length - 1;
        function chk() { if (prog) prog(n - el.querySelectorAll('tr[hidden]').length, n); if (!el.querySelector('tr[hidden]')) { b.hidden = true; done(); } }
        b.addEventListener('click', function () { var tr = el.querySelector('tr[hidden]'); if (tr) { tr.hidden = false; tr.classList.add('ix-in'); } chk(); });
        chk();
      }
    };
  };

  /* T03: daftar langkah bernomor, tampil satu per satu (stepper) */
  W.steps = function (items) {
    var n = items.length;
    return {
      html: '<div class="ix-steps"><ol>' + items.map(function (b, i) {
        return '<li' + (i ? ' hidden' : ' class="cur"') + '><span class="ix-sn">' + (i + 1) + '</span><span class="ix-st">' + md(b.li) + '</span></li>';
      }).join('') + '</ol><div class="ix-sbar"><span class="ix-count" aria-live="polite"></span><button class="btn soft ix-more">Berikutnya</button></div></div>',
      tugas: { ik: 'buka', teks: 'Baca semua langkah: tekan Berikutnya sampai langkah terakhir.' },
      bind: function (el, done, prog) {
        var lis = el.querySelectorAll('li'), b = el.querySelector('.ix-more'), c = el.querySelector('.ix-count'), at = 0;
        function upd() {
          c.textContent = (at + 1) + ' / ' + n; if (prog) prog(at + 1, n);
          lis.forEach(function (li, i) { li.classList.toggle('cur', i === at); li.classList.toggle('past', i < at); });
          if (at === n - 1) { b.hidden = true; c.textContent = n + ' / ' + n + ' · lengkap'; done(); }
        }
        b.addEventListener('click', function () {
          if (at < n - 1) { at++; lis[at].hidden = false; lis[at].classList.add('ix-in'); upd(); try { lis[at].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* peramban lama */ } }
        });
        upd();
      }
    };
  };

  /* T02: pemantik, pilih dulu lalu penjelasan terbuka */
  W.choice = function (opts) {
    return {
      html: '<div class="ix-opts col ix-ch">' + opts.map(function (o, i) { return '<button class="ix-o" data-i="' + i + '">' + mu(o) + '</button>'; }).join('') + '</div>',
      tugas: { ik: 'pilih', teks: 'Pilih satu jawaban menurutmu. Tidak ada jawaban salah; penjelasannya muncul setelah kamu memilih.' },
      bind: function (el, done) {
        el.querySelectorAll('.ix-o').forEach(function (b) {
          b.addEventListener('click', function () {
            el.querySelectorAll('.ix-o').forEach(function (x) { x.classList.remove('sel'); });
            b.classList.add('sel');
            var after = el.closest('.card').querySelector('.ix-after'); if (after) { after.hidden = false; after.classList.add('ix-in'); }
            done();
          });
        });
      }
    };
  };

  /* layar terbelah W.versus/W.vsDengar: sisi yang disentuh kursor/diketuk melebar, gambar huruf bergeser mengikuti kursor */
  function ikatSisi(vs) {
    var jenis = 'mouse';
    vs.addEventListener('pointerdown', function (e) { jenis = e.pointerType; });
    function fokus(s) { if (vs.dataset.pilih == null) vs.dataset.f = s; }
    vs.querySelectorAll('.vs-p').forEach(function (p) {
      var s = p.dataset.s === '0' ? 'a' : 'b';
      p.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') fokus(s); });
      /* sentuh: ketuk untuk melebarkan/menutup; mouse: sudah melebar lewat hover, klik tidak menutupnya */
      p.addEventListener('click', function (e) { if (!e.target.closest('button, summary')) fokus(jenis !== 'mouse' && vs.dataset.f === s ? '' : s); });
      p.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = p.getBoundingClientRect();
        p.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
        p.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
      });
    });
    vs.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') fokus(''); });
  }

  /* T02 tabel perbandingan 3 kolom (B1-02 "Siapa yang Lolos?"): dua panel berdampingan.
     Sisi yang disentuh kursor/diketuk melebar (layar terbelah), baris muncul bergantian, peserta memilih di panelnya. */
  W.versus = function (t) {
    var rows = t.slice(1), sisi = [1, 2];
    function huruf(l) { var m = /\s([A-Z0-9])$/.exec(l); return m ? m[1] : l.charAt(0); }
    /* "Pilih Kandidat A"; di HP sempit kata depan disembunyikan menjadi "Pilih A" */
    function pilihTeks(j) { var l = t[0][j + 1], h = huruf(l); return 'Pilih <span class="vs-pl">' + esc(l.slice(0, l.length - h.length)) + '</span>' + esc(h); }
    function panel(k, j) {
      var lab = t[0][k];
      return '<div class="vs-p vs-' + (j ? 'b' : 'a') + '" data-s="' + j + '" style="--rows:' + (rows.length + 2) + '">' +
        '<div class="vs-h"><span class="vs-big" aria-hidden="true">' + esc(huruf(lab)) + '</span><span class="vs-lab">' + md(lab) + '</span></div>' +
        rows.map(function (r, i) { return '<div class="vs-r" style="--d:' + (i * 2 + j) + '"><small>' + md(r[0]) + '</small><span>' + md(r[k]) + '</span></div>'; }).join('') +
        '<button class="vs-pilih" data-i="' + j + '">' + pilihTeks(j) + '</button></div>';
    }
    return {
      html: '<div class="vs" style="--n:' + (rows.length + 2) + '">' + panel(1, 0) + '<span class="vs-knob" aria-hidden="true"><i>‹</i>VS<i>›</i></span>' + panel(2, 1) + '</div>' +
        '<p class="ix-hint vs-hint" aria-live="polite"></p>',
      tugas: { ik: 'pilih', teks: 'Bandingkan kedua kandidat (arahkan kursor ke tiap sisi), lalu tekan Pilih di kandidat yang menurutmu lolos.' },
      bind: function (el, done) {
        var vs = el.querySelector('.vs'), hint = el.querySelector('.vs-hint');
        ikatSisi(vs);
        el.querySelectorAll('.vs-pilih').forEach(function (b) {
          b.addEventListener('click', function () {
            var j = +b.dataset.i;
            vs.dataset.pilih = j; vs.dataset.f = j ? 'b' : 'a';
            el.querySelectorAll('.vs-pilih').forEach(function (x) { x.classList.toggle('sel', x === b); x.innerHTML = x === b ? '✓ Pilihanmu' : pilihTeks(+x.dataset.i); });
            hint.textContent = 'Kamu memilih ' + t[0][j + 1] + '. Lanjut ke slide berikutnya untuk melihat pembahasannya. Kamu masih bisa mengganti pilihan.';
            done();
          });
        });
      }
    };
  };

  /* T02 pemantik dengar (B4-02 "Mana yang Lebih Meyakinkan?"): penyajian sama dengan W.versus (layar terbelah, VS),
     isinya dua kandidat "**Kandidat X (±N detik):** …": bar durasi, teks yang diucapkan, dan tombol Dengarkan
     (suara perangkat, kalimat yang sedang diucapkan disorot). Setelah kandidat dipilih, Pertanyaan 2 (alasan, boleh
     lebih dari satu) muncul di bawah panel. Selesai setelah memilih kandidat dan minimal satu alasan. */
  var RX_KD = /^\*\*(Kandidat\s+([A-Z]))\s*\(±\s*(\d+)\s*detik\):?\*\*:?\s*(.*)$/;
  function dengarCfg(gs) {
    var liAt = -1, pAt = -1, cands = null;
    gs.forEach(function (g, gi) {
      if (g.li && g.li.length === 2 && g.li.every(function (b) { return RX_KD.test(b.li); })) { liAt = gi; cands = g.li.map(function (b) { return RX_KD.exec(b.li); }); }
      if (g.p && /Pertanyaan 1/.test(g.p) && /Pertanyaan 2/.test(g.p)) pAt = gi;
    });
    if (liAt < 0 || pAt < 0) return null;
    var p = gs[pAt].p, q1 = /Pertanyaan 1:\s*"([^"]+)"/.exec(p), q2 = /Pertanyaan 2[^:]*:\s*"([^"]+)"/.exec(p), opsi = p.split(/\s—\s/)[1];
    if (!q1 || !q2 || !opsi) return null;
    var ok = true;
    cands = cands.map(function (m) {
      var isi = m[4], kal = /「([^」]+)」\s*\(([^"“]*?)\s*["“]([^"”]+)["”]\)/.exec(isi), ref = /\b(B\d-\d\d)\b/.exec(isi), blok = [];
      if (kal) blok = [{ jp: kal[1], ro: kal[2].trim(), ar: kal[3] }];
      else if (ref && D.slides[ref[1]]) {
        D.slides[ref[1]].screen.forEach(function (b) {
          if (!b.table) return;
          var t = b.table, ij = hdr(t, /bahasa jepang|^jepang$/i), ir = hdr(t, /romaji/i), ia = hdr(t, /^arti$/i);
          if (ij >= 0) blok = t.slice(1).map(function (r) { return { jp: r[ij], ro: ir >= 0 ? r[ir] : '', ar: ia >= 0 ? r[ia] : '' }; });
        });
      }
      if (!blok.length) ok = false;
      return { label: m[1], huruf: m[2], detik: +m[3], blok: blok, ref: !kal && ref ? ref[1] : null };
    });
    return ok ? { liAt: liAt, pAt: pAt, cands: cands, q1: q1[1], q2: q2[1], opsi: opsi.split(/\s*·\s*/).map(function (o) { return o.replace(/[.\s]+$/, ''); }).filter(Boolean) } : null;
  }
  var EQ = '<span class="vd-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  W.vsDengar = function (cfg) {
    var C = cfg.cands, maks = Math.max.apply(null, C.map(function (c) { return c.detik; }));
    function gro(b) { return b.ro || b.ar ? '<span class="tri"><span class="tg"><span class="tk">(</span><span class="tr">' + esc(b.ro) + '</span><span class="ts"> </span><span class="ta">“' + esc(b.ar) + '”</span><span class="tk">)</span></span></span>' : ''; }
    function pilihTeks(j) { return 'Pilih <span class="vs-pl">Kandidat </span>' + esc(C[j].huruf); }
    function panel(c, j) {
      var teks = '<span class="vd-jp" lang="ja">' + c.blok.map(function (b, i) { return '<span class="vd-k" data-k="' + i + '">' + esc(b.jp) + '</span>'; }).join('') + '</span>';
      if (c.blok.length === 1) teks += '<span class="vd-gro">' + gro(c.blok[0]) + '</span>';
      else teks += '<details class="vd-teks"><summary>Romaji dan arti</summary>' + c.blok.map(function (b) { return '<p><span class="tj" lang="ja">' + esc(b.jp) + '</span> ' + gro(b) + '</p>'; }).join('') + '</details>';
      var rows = [
        ['Durasi', '<b class="vd-dt">±' + c.detik + ' detik</b><span class="vd-bar" aria-hidden="true"><i style="--w:' + (c.detik / maks).toFixed(3) + '"></i></span>'],
        ['Yang diucapkan', teks],
        ['Dengarkan', '<button class="vd-play" type="button" data-j="' + j + '" aria-label="Dengarkan ' + esc(c.label) + '"><span class="vd-ic"><span class="pt">' + PUTAR + '</span><span class="jd"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6h3.5v12H7zM13.5 6H17v12h-3.5z" fill="currentColor"/></svg></span></span>' + EQ + '<span class="vd-lb">Dengarkan</span></button>']
      ];
      return '<div class="vs-p vs-' + (j ? 'b' : 'a') + '" data-s="' + j + '">' +
        '<div class="vs-h"><span class="vs-big" aria-hidden="true">' + esc(c.huruf) + '</span><span class="vs-lab">' + esc(c.label) + '</span></div>' +
        rows.map(function (r, i) { return '<div class="vs-r" style="--d:' + (i * 2 + j) + '"><small>' + r[0] + '</small><span>' + r[1] + '</span></div>'; }).join('') +
        '<button class="vs-pilih" data-i="' + j + '">' + pilihTeks(j) + '</button></div>';
    }
    return {
      html: '<p class="vd-q1">Pertanyaan 1: <b>' + esc(cfg.q1) + '</b></p>' +
        '<div class="vs vd" style="--n:5">' + panel(C[0], 0) + '<span class="vs-knob" aria-hidden="true"><i>‹</i>VS<i>›</i></span>' + panel(C[1], 1) + '</div>' +
        '<div class="vd-q2" hidden><p class="vd-q2t">Pertanyaan 2: <b>' + esc(cfg.q2) + '</b> <small>Boleh pilih lebih dari satu.</small></p>' +
        '<div class="vd-opsi">' + cfg.opsi.map(function (o, i) { return '<button class="vd-o" type="button" aria-pressed="false" data-o="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div></div>' +
        '<p class="ix-hint vs-hint" aria-live="polite"></p>',
      tugas: { ik: 'dengar', teks: 'Dengarkan kedua kandidat, tekan Pilih di yang lebih meyakinkan, lalu pilih minimal satu alasan di Pertanyaan 2.' },
      bind: function (el, done, prog) {
        var vs = el.querySelector('.vs'), hint = el.querySelector('.vs-hint'), q2 = el.querySelector('.vd-q2'), sesi = 0, main = -1;
        ikatSisi(vs);
        function henti(diam) {   /* diam: suara sudah dipotong pihak lain (narasi, tombol dengar lain), jangan dibatalkan lagi */
          sesi++; main = -1;
          if (!diam && window.speechSynthesis) speechSynthesis.cancel();
          el.querySelectorAll('.vd-play.on').forEach(function (b) { b.classList.remove('on'); b.querySelector('.vd-lb').textContent = 'Dengarkan'; });
          el.querySelectorAll('.vd-k.now').forEach(function (k) { k.classList.remove('now'); });
        }
        el.querySelectorAll('.vd-play').forEach(function (b) {
          b.addEventListener('click', function () {
            var j = +b.dataset.j, baru = main !== j; henti(); if (!baru) return;
            var c = C[j], ks = el.querySelectorAll('.vs-p')[j].querySelectorAll('.vd-k'), my = sesi;
            main = j; b.classList.add('on'); b.querySelector('.vd-lb').textContent = 'Berhenti';
            (function blok(i) {
              if (my !== sesi) return;
              if (!el.isConnected) { sesi++; return; }   /* slide sudah ditinggalkan */
              ks.forEach(function (k, x) { k.classList.toggle('now', x === i); });
              if (i >= c.blok.length) { henti(); return; }
              var ok = sayJa(c.blok[i].jp, null, function (e) {
                if (my !== sesi) return;
                if (e && e.type === 'error') { henti(true); return; }
                setTimeout(function () { blok(i + 1); }, 260);
              });
              if (!ok) { henti(); hint.textContent = 'Suara Jepang belum tersedia di perangkat ini. Baca teksnya, lalu pilih kandidat.'; }
            })(0);
          });
        });
        function cek() {
          var n = el.querySelectorAll('.vd-o[aria-pressed="true"]').length;
          if (prog) prog((vs.dataset.pilih == null ? 0 : 1) + (n && vs.dataset.pilih != null ? 1 : 0), 2);
          if (vs.dataset.pilih == null) return;
          if (!n) { hint.textContent = 'Kamu memilih ' + C[+vs.dataset.pilih].label + '. Sekarang jawab Pertanyaan 2 di bawah.'; return; }
          hint.textContent = 'Jawabanmu tersimpan. Lanjut ke slide berikutnya untuk mempelajari isi jikoshoukai. Kamu masih bisa mengubah pilihan.';
          done();
        }
        el.querySelectorAll('.vs-pilih').forEach(function (b) {
          b.addEventListener('click', function () {
            var j = +b.dataset.i, pertama = vs.dataset.pilih == null;
            vs.dataset.pilih = j; vs.dataset.f = j ? 'b' : 'a';
            el.querySelectorAll('.vs-pilih').forEach(function (x) { x.classList.toggle('sel', x === b); x.innerHTML = x === b ? '✓ Pilihanmu' : pilihTeks(+x.dataset.i); });
            if (pertama) { q2.hidden = false; q2.classList.add('ix-in'); try { q2.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* peramban lama */ } }
            cek();
          });
        });
        el.querySelectorAll('.vd-o').forEach(function (o) {
          o.addEventListener('click', function () { o.setAttribute('aria-pressed', o.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); cek(); });
        });
      }
    };
  };

  /* Video animasi pengganti blok teks tertentu (dibuat di sumber/video/<kode>/, lihat docs/ASET.md).
     ganti = paragraf naskah yang menjadi tempat video; paragraf sesudahnya (teks Jepang, romaji, arti) tetap ada sebagai transkrip. */
  var VIDEO = {
    'B2-09': { ganti: /^Contoh telepon/i, src: 'assets/video/B2-09.mp4', poster: 'assets/video/B2-09.jpg', durasi: '0:42',
      judul: 'Contoh telepon renraku: terlambat karena kereta', kredit: 'Suara: VOICEVOX:雀松朱司' },
    /* simpan: paragraf yang diganti tetap ada di transkrip (di sini paragraf langkah, kotak Hindari, dan kotak Gugup) */
    'B5-09': { ganti: /^Langkah bila tetap tidak paham/i, simpan: true, src: 'assets/video/B5-09.mp4', poster: 'assets/video/B5-09.jpg', durasi: '0:51',
      judul: 'Saat tetap tidak paham: jujur dengan sopan', kredit: 'Suara: VOICEVOX:雀松朱司', teks: 'Lihat teks lengkap (langkah, hal yang dihindari, saat gugup)' }
  };
  var PUTAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  /* video animasi di slide (B2-09, B5-09). Sampul mengajak menonton (poster bergerak pelan, tombol putar berdenyut, kilau lewat);
     pemutar pulih sendiri: bila 7 dtk setelah ditekan video belum berjalan (atau galat), sumbernya dimuat ulang sekali; bila
     masih gagal, tampil pesan dengan tombol Coba lagi dan tautan membuka video di tab baru. Selesai ditonton: tanda "Sudah ditonton"
     dan service worker diminta menyimpan salinan untuk offline. Menonton tidak diwajibkan untuk membuka Lanjut. */
  var ULANG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>';
  function sudahDitonton(src, set) {
    try { var d = JSON.parse(localStorage.getItem('mn-video-ditonton') || '{}'); if (set) { d[src] = 1; localStorage.setItem('mn-video-ditonton', JSON.stringify(d)); } return !!d[src]; } catch (e) { return false; }
  }
  W.video = function (v) {
    var lihat = sudahDitonton(v.src);
    return {
      html: '<figure class="vid' + (lihat ? ' dilihat' : '') + '"><div class="vid-bingkai">' +
        '<video class="vid-el" playsinline preload="metadata" poster="' + v.poster + '" src="' + v.src + '"></video>' +
        '<div class="vid-sampul" aria-hidden="true"><img class="vid-gbr" src="' + v.poster + '" alt=""></div>' +
        '<button class="vid-main" type="button" aria-label="Putar video: ' + esc(v.judul) + '">' +
          '<span class="vid-atas"><span class="vid-lencana"><i class="vid-titik"></i>Video animasi</span><span class="vid-dur">' + esc(v.durasi) + '</span></span>' +
          '<span class="vid-pusat"><i class="vid-cincin"></i><i class="vid-cincin"></i><span class="vid-ikon">' + PUTAR + ULANG + '</span></span>' +
          '<span class="vid-bawah"><b class="vid-judul">' + esc(v.judul) + '</b>' +
            '<span class="vid-info"><span class="vid-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Suara Jepang · teks Indonesia</span>' +
            '<span class="vid-ajak"><span class="a1">Tonton sekarang</span><span class="a2">Tonton lagi</span>' + '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span>' +
        '</button>' +
        '<div class="vid-muat" aria-live="polite"><span class="vid-spin"></span><span class="vid-muat-t">Memuat video…</span></div>' +
        '<div class="vid-gagal" role="alert"><b>Video belum bisa diputar.</b><span>Periksa koneksi, lalu coba lagi.</span>' +
          '<span class="vid-gagal-aksi"><button class="btn vid-coba" type="button">Coba lagi</button><a class="btn ghost" href="' + v.src + '" target="_blank" rel="noopener">Buka di tab baru</a></span></div>' +
        '</div><figcaption><span class="vid-kredit">' + esc(v.kredit) + '</span><span class="vid-cek">✓ Sudah ditonton</span></figcaption></figure>',
      bind: function (el, done) {
        var fig = el.querySelector('.vid'), vid = el.querySelector('.vid-el'), main = el.querySelector('.vid-main'), muatT = el.querySelector('.vid-muat-t');
        var jaga = 0, coba = 0, jalan = false;
        function status(s) { fig.classList.remove('muat', 'main', 'gagal', 'selesai'); if (s) fig.classList.add(s); }
        function hentiJaga() { clearTimeout(jaga); jaga = 0; }
        function pantau() {
          hentiJaga();
          jaga = setTimeout(function () {
            if (jalan) return;
            if (coba < 1) { coba++; muatT.textContent = 'Masih memuat… mencoba lagi'; muatUlang(); }
            else { status('gagal'); try { vid.pause(); } catch (e) { /* abaikan */ } }
          }, 7000);
        }
        function muatUlang() {
          var t = vid.currentTime || 0;
          vid.src = v.src + '?r=' + Date.now(); vid.load();
          if (t) vid.addEventListener('loadedmetadata', function f() { vid.removeEventListener('loadedmetadata', f); try { vid.currentTime = t; } catch (e) { /* abaikan */ } });
          putar();
        }
        function putar() {
          jalan = false; status('muat'); vid.controls = true; pantau();
          var p = vid.play();
          if (p && p.catch) p.catch(function (e) { if (e && e.name === 'AbortError') return; if (coba < 1) { coba++; muatUlang(); } else { hentiJaga(); status('gagal'); } });
        }
        main.addEventListener('click', function () { coba = 0; muatT.textContent = 'Memuat video…'; if (fig.classList.contains('selesai')) { try { vid.currentTime = 0; } catch (e) { /* abaikan */ } } putar(); });
        el.querySelector('.vid-coba').addEventListener('click', function () { coba = 0; muatT.textContent = 'Memuat video…'; muatUlang(); });
        vid.addEventListener('playing', function () { jalan = true; hentiJaga(); status('main'); try { window.speechSynthesis.cancel(); } catch (e) { /* tanpa TTS */ } });
        vid.addEventListener('waiting', function () { if (fig.classList.contains('main')) fig.classList.add('tunggu'); });
        vid.addEventListener('playing', function () { fig.classList.remove('tunggu'); });
        vid.addEventListener('error', function () { if (!fig.classList.contains('muat') && !fig.classList.contains('main')) return; jalan = false; if (coba < 1) { coba++; muatUlang(); } else { hentiJaga(); status('gagal'); } });
        vid.addEventListener('ended', function () {
          hentiJaga(); status('selesai'); fig.classList.add('dilihat'); sudahDitonton(v.src, true);
          try { if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ simpanVideo: v.src }); } catch (e) { /* tanpa SW */ }
        });
        done();
      }
    };
  };

  /* T11 tahap A: urutkan langkah */
  /* T06 Bagian B (B5-08): latihan dengar. Satu pertanyaan sekali waktu: putar suaranya, pilih topiknya. Teks pertanyaan
     (Jepang · romaji · arti) baru tampil setelah jawaban tepat, sesuai naskah "teks disembunyikan". Pilihan topik diambil
     dari paragraf naskah sebelum tabel (sembilan kartu); bila tidak ada, dari kolom Topik. */
  W.dengarTopik = function (t, topik) {
    var au = hdr(t, /audio/i), tp = hdr(t, /^topik/i), rows = shuffle(t.slice(1)), n = rows.length;
    var sama = function (a, b) { return plain(a).trim().toLowerCase() === plain(b).trim().toLowerCase(); };
    var opsi = (topik && topik.length >= 3 && rows.every(function (r) { return topik.some(function (x) { return sama(x, r[tp]); }); })) ? topik : rows.map(function (r) { return r[tp]; });
    var bagi = rows.map(function (r) { return pecahJp(r[au]) || { jp: r[au], ro: '', ar: '' }; });
    return {
      html: '<div class="dt"><div class="dt-atas"><span class="dt-no">Pertanyaan <b>1</b> dari ' + n + '</span><span class="dt-titik">' + rows.map(function (_, i) { return '<i' + (i ? '' : ' class="now"') + '></i>'; }).join('') + '</span></div>' +
        '<div class="dt-panggung"><button class="dt-main" aria-label="Putar pertanyaan">' + SPK + '</button><div class="dt-teks"><p class="dt-ajak">Putar pertanyaannya, lalu pilih topiknya.</p></div></div>' +
        '<div class="ix-opts dt-opsi">' + opsi.map(function (x) { return '<button class="ix-o" data-v="' + esc(plain(x)) + '">' + md(cap(String(x).trim())) + '</button>'; }).join('') + '</div>' +
        '<p class="ix-fb" hidden></p><div class="dt-bar"><button class="btn soft dt-lanjut" hidden>Pertanyaan berikutnya</button></div>' +
        '<p class="ix-hint">Teks pertanyaan muncul setelah kamu memilih topik yang tepat. <span class="ix-count" hidden></span></p></div>',
      tugas: { ik: 'dengar', teks: 'Untuk setiap pertanyaan: putar suaranya, pilih topiknya dengan tepat, lalu tekan Pertanyaan berikutnya.' },
      bind: function (el, done, prog) {
        var at = 0, ok = 0, beres = false, no = el.querySelector('.dt-no b'), titik = el.querySelectorAll('.dt-titik i'), teks = el.querySelector('.dt-teks'),
          fb = el.querySelector('.ix-fb'), lanjut = el.querySelector('.dt-lanjut'), cnt = el.querySelector('.ix-count'), main = el.querySelector('.dt-main');
        function putar() {
          main.classList.remove('on'); void main.offsetWidth; main.classList.add('on');
          if (!sayJa(plain(bagi[at].jp).replace(/[「」]/g, ''), 0.9, function () { main.classList.remove('on'); })) {
            main.classList.remove('on');
            teks.innerHTML = '<p class="dt-ajak"><b>Suara Jepang belum tersedia di perangkat ini.</b> Baca pertanyaannya:</p><p class="jp dt-jp">' + md(bagi[at].jp) + '</p>';
          }
        }
        function tampil() {
          no.textContent = at + 1; fb.hidden = true; lanjut.hidden = true; beres = false;
          titik.forEach(function (x, i) { x.className = i < at ? 'ok' : i === at ? 'now' : ''; });
          teks.innerHTML = '<p class="dt-ajak">Putar pertanyaannya, lalu pilih topiknya.</p>';
          el.querySelectorAll('.dt-opsi .ix-o').forEach(function (b) { b.disabled = false; b.classList.remove('good', 'bad'); });
          cnt.textContent = ok + '/' + n + ' tepat'; if (prog) prog(ok, n);
        }
        main.addEventListener('click', putar);
        el.querySelectorAll('.dt-opsi .ix-o').forEach(function (b) {
          b.addEventListener('click', function () {
            if (beres) return;
            var r = rows[at], q = bagi[at];
            if (sama(b.dataset.v, r[tp])) {
              beres = true; ok++; b.classList.add('good');
              el.querySelectorAll('.dt-opsi .ix-o').forEach(function (x) { x.disabled = true; });
              teks.innerHTML = '<p class="jp dt-jp">' + md(q.jp) + '</p>' + (q.ro ? '<div class="ix-ro">' + md(q.ro) + '</div>' : '') + (q.ar ? '<div class="ix-ar">“' + md(q.ar) + '”</div>' : '');
              fb.hidden = false; fb.className = 'ix-fb good'; fb.innerHTML = '<b>Tepat.</b> Topiknya: ' + md(cap(String(r[tp]).trim())) + '.';
              cnt.textContent = ok + '/' + n + ' tepat'; if (prog) prog(ok, n);
              titik[at].className = 'ok';
              if (at < n - 1) lanjut.hidden = false; else { lanjut.hidden = true; done(); }
            } else {
              b.classList.add('bad'); b.disabled = true;
              fb.hidden = false; fb.className = 'ix-fb bad'; fb.innerHTML = '<b>Belum tepat.</b> Dengarkan sekali lagi, lalu pilih topik lain.';
              b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
            }
          });
        });
        lanjut.addEventListener('click', function () { if (at < n - 1) { at++; tampil(); putar(); } });
        tampil();
      }
    };
  };
  /* daftar topik dari paragraf naskah: "... dari sembilan kartu: a · b · c." */
  function topikDari(p) {
    var m = /:\s*([^:]+·[^:]+)$/.exec(plain(p || '')); if (!m) return null;
    return m[1].split('·').map(function (x) { return x.replace(/[.;]\s*$/, '').trim(); }).filter(Boolean);
  }

  W.order = function (steps) {
    var ord = shuffle(steps.map(function (_, i) { return i; }));
    return {
      html: '<div class="ix-ord"><ol class="ix-slots">' + steps.map(function () { return '<li class="empty"></li>'; }).join('') + '</ol><div class="ix-pool">' + ord.map(function (i) { return '<button class="ix-o" data-i="' + i + '">' + md(steps[i]) + '</button>'; }).join('') + '</div><p class="ix-hint ix-arah">Ketuk langkah sesuai urutannya, dari yang pertama. <span class="ix-count"></span></p></div>',
      tugas: { ik: 'urut', teks: 'Susun semua langkah: ketuk langkah sesuai urutannya, mulai dari yang pertama.' },
      bind: function (el, done, prog) {
        var next = 0, slots = el.querySelectorAll('.ix-slots li'), cnt = el.querySelector('.ix-count');
        function upd() { cnt.textContent = next + '/' + steps.length; if (prog) prog(next, steps.length); if (next === steps.length) done(); }
        el.querySelectorAll('.ix-pool .ix-o').forEach(function (b) {
          b.addEventListener('click', function () {
            if (+b.dataset.i === next) {
              var r0 = b.getBoundingClientRect(), slot = slots[next];
              slot.innerHTML = md(steps[next]); slot.className = 'isi'; b.remove();
              terbang(slot, r0);
              next++; upd();
            }
            else { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake', 'bad'); setTimeout(function () { b.classList.remove('bad'); }, 600); }
          });
        });
        upd();
      }
    };
  };

  /* T11 tahap B (B6-09): pilih ungkapan yang benar per langkah */
  W.fill = function (t) {
    var ok = hdr(t, /ungkapan yang benar/i), oj = hdr(t, /ojigi/i), bad = hdr(t, /pengecoh/i), rows = t.slice(1);
    var tt = [['Langkah', 'Tepat', 'Salah', 'Mengapa']].concat(rows.map(function (r) { return [r[0], r[ok], r[bad], oj >= 0 ? 'Ojigi: ' + r[oj] : '']; }));
    return W.pick(tt);
  };

  /* T09: penggeser sudut ojigi */
  W.ojigi = function (t) {
    /* figur tampak samping (menghadap kanan), badan atas berputar di pinggul P(150,150); busur sudut berjari-jari 132 */
    var sd = hdr(t, /sudut/i), rows = t.slice(1).map(function (r) { return { deg: parseFloat(String(r[sd]).replace(/[^\d.]/g, '')), r: r }; });
    var P = 'rotate(0 150 150)', R = 132;
    var titik = function (d, r) { var a = d * Math.PI / 180; return [(150 + r * Math.sin(a)).toFixed(1), (150 - r * Math.cos(a)).toFixed(1)]; };
    var busur = 'M150 ' + (150 - R) + ' A' + R + ' ' + R + ' 0 0 1 ' + titik(45, R).join(' ');
    var atas = '<rect x="144" y="70" width="12" height="16" rx="4" fill="#F1CDB2"/>' +
      '<rect x="128" y="82" width="44" height="76" rx="15" fill="#25345A"/>' +
      '<path d="M140 84 L150 108 L160 84 Z" fill="#fff"/><path d="M150 92 L146 98 L150 120 L154 98 Z" fill="#B3282F"/>' +
      '<rect x="159" y="92" width="13" height="62" rx="6.5" fill="#1B2744"/><circle cx="165.5" cy="157" r="6" fill="#F1CDB2"/>' +
      '<circle cx="150" cy="54" r="22" fill="#F6D8C3"/><path d="M128 54 C126 30 150 24 164 34 C170 38 172 44 171 49 C160 44 148 46 140 52 C137 58 134 64 131 66 Z" fill="#45397A"/>' +
      '<circle cx="162" cy="56" r="2.4" fill="#14171F"/>';
    var hantu = rows.map(function (x) { return '<g class="oj-hantu" data-d="' + x.deg + '" transform="rotate(' + x.deg + ' 150 150)">' + atas + '</g>'; }).join('');
    var tik = rows.map(function (x) {
      var a = titik(x.deg, R - 9), b = titik(x.deg, R + 9), l = titik(x.deg, R + 26);
      return '<line class="oj-tik" data-d="' + x.deg + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/><text class="oj-tl" data-d="' + x.deg + '" x="' + l[0] + '" y="' + l[1] + '">' + x.deg + '°</text>';
    }).join('');
    return {
      html: '<div class="oj"><div class="oj-panggung"><svg viewBox="0 -24 340 286" class="oj-fig" aria-hidden="true">' +
          '<path class="oj-jalur" d="' + busur + '"/><path class="oj-busur" d="' + busur + '" pathLength="45" stroke-dasharray="45" stroke-dashoffset="45"/>' + tik + hantu +
          '<line x1="52" y1="238" x2="292" y2="238" class="oj-lantai"/>' +
          '<rect x="136" y="148" width="15" height="86" rx="7" fill="#1B2744"/><rect x="149" y="148" width="15" height="86" rx="7" fill="#25345A"/>' +
          '<ellipse cx="162" cy="235" rx="17" ry="6" fill="#14171F"/><ellipse cx="148" cy="235" rx="15" ry="5.5" fill="#14171F"/>' +
          '<g class="oj-atas" transform="' + P + '">' + atas + '</g></svg>' +
          '<div class="oj-baca"><b class="oj-deg">0°</b><span class="oj-jenis">Berdiri tegak</span></div></div>' +
        '<div class="oj-kontrol"><input type="range" min="0" max="45" value="0" step="1" aria-label="Sudut ojigi">' +
          '<div class="oj-pilih">' + rows.map(function (x) { return '<button class="ix-o" data-d="' + x.deg + '">' + md(x.r[0]) + ' · ' + x.deg + '°</button>'; }).join('') + '</div>' +
          '<div class="oj-kartu"><p class="oj-kosong">Geser ke 15°, 30°, atau 45°, atau ketuk salah satu jenis di atas.</p></div>' +
          '<p class="ix-hint ix-arah">Lihat ketiga jenis ojigi. <span class="ix-count"></span></p></div></div>',
      tugas: { ik: 'geser', teks: 'Lihat ketiga jenis ojigi: geser penggeser ke ' + rows.map(function (x) { return x.deg + '°'; }).join(', ').replace(/, ([^,]+)$/, ', dan $1') + ', atau ketuk tiap jenis.' },
      bind: function (el, done, prog) {
        var inp = el.querySelector('input'), g = el.querySelector('.oj-atas'), bus = el.querySelector('.oj-busur'), deg = el.querySelector('.oj-deg'), jenis = el.querySelector('.oj-jenis');
        var kartu = el.querySelector('.oj-kartu'), cnt = el.querySelector('.ix-count'), seen = {}, kini = 0, target = 0, jalan = false, aktif = null;
        function gambar(v) {
          g.setAttribute('transform', 'rotate(' + v.toFixed(2) + ' 150 150)');
          bus.setAttribute('stroke-dashoffset', (45 - v).toFixed(2));
          deg.textContent = Math.round(v) + '°';
        }
        /* pegas ringan: badan mengejar sudut sasaran dengan perlambatan, bukan melompat */
        function langkah() {
          var beda = target - kini;
          if (Math.abs(beda) < 0.05 || gerakDikurangi()) { kini = target; gambar(kini); jalan = false; return; }
          kini += beda * 0.2; gambar(kini); requestAnimationFrame(langkah);
        }
        function upd() {
          target = +inp.value;
          if (!jalan) { jalan = true; requestAnimationFrame(langkah); }
          var hit = rows.filter(function (x) { return Math.abs(x.deg - target) <= 2; })[0];
          el.querySelectorAll('.oj-pilih .ix-o').forEach(function (b) { b.classList.toggle('sel', !!hit && +b.dataset.d === hit.deg); });
          el.querySelectorAll('.oj-tik, .oj-tl').forEach(function (x) { x.classList.toggle('on', !!hit && +x.getAttribute('data-d') === hit.deg); });
          jenis.innerHTML = hit ? md(hit.r[0]) : target === 0 ? 'Berdiri tegak' : 'Teruskan…';
          if (hit && aktif !== hit.deg) {
            aktif = hit.deg; seen[hit.deg] = 1;
            var h = el.querySelector('.oj-hantu[data-d="' + hit.deg + '"]'); if (h) h.classList.add('on');
            kartu.innerHTML = '<div class="oj-info"><b class="jp">' + md(hit.r[0]) + '</b><span class="oj-sudut">' + md(hit.r[sd]) + '</span>' +
              t[0].map(function (hd, i) { return i > 1 ? '<p><b class="ix-k">' + md(hd) + '</b> ' + md(hit.r[i]) + '</p>' : ''; }).join('') + '</div>';
          } else if (!hit && aktif !== null) { aktif = null; }
          var k = Object.keys(seen).length; cnt.textContent = k + '/' + rows.length; if (prog) prog(k, rows.length); if (k === rows.length) done();
        }
        inp.addEventListener('input', upd);
        /* lepas di dekat salah satu sudut → menempel ke sudut itu */
        inp.addEventListener('change', function () {
          var v = +inp.value, dekat = rows.filter(function (x) { return Math.abs(x.deg - v) <= 4; })[0];
          if (dekat && dekat.deg !== v) { inp.value = dekat.deg; upd(); }
        });
        el.querySelectorAll('.oj-pilih .ix-o').forEach(function (b) { b.addEventListener('click', function () { inp.value = b.dataset.d; upd(); }); });
        upd();
      }
    };
  };

  /* T12: cocokkan kartu Jepang dengan artinya */
  W.match = function (t) {
    var ro = hdr(t, /romaji/i), ar = hdr(t, /pasangan|arti/i), rows = t.slice(1);
    var L = shuffle(rows.map(function (_, i) { return i; })), R = shuffle(rows.map(function (_, i) { return i; }));
    return {
      html: '<div class="ix-match"><div class="col">' + L.map(function (i) { return '<button class="ix-o" data-s="L" data-i="' + i + '"><span class="jp">' + md(rows[i][0]) + '</span>' + (ro >= 0 ? '<small>' + md(rows[i][ro]) + '</small>' : '') + '</button>'; }).join('') +
        '</div><div class="col">' + R.map(function (i) { return '<button class="ix-o" data-s="R" data-i="' + i + '">' + md(rows[i][ar]) + '</button>'; }).join('') +
        '</div></div><p class="ix-hint ix-arah">Ketuk kartu Jepang, lalu ketuk artinya. <span class="ix-count"></span></p>',
      tugas: { ik: 'cocok', teks: 'Cocokkan semua pasangan: ketuk kartu Jepang di kiri, lalu ketuk artinya di kanan.' },
      bind: function (el, done, prog) {
        var sel = null, got = 0, cnt = el.querySelector('.ix-count');
        function upd() { cnt.textContent = got + '/' + rows.length + ' pasang'; if (prog) prog(got, rows.length); if (got === rows.length) done(); }
        el.querySelectorAll('.ix-match .ix-o').forEach(function (b) {
          b.addEventListener('click', function () {
            if (b.classList.contains('good')) return;
            if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); if (b.dataset.s === 'L') sayJa(rows[+b.dataset.i][0]); return; }
            if (sel.dataset.i === b.dataset.i) { sel.classList.remove('sel'); sel.classList.add('good'); b.classList.add('good'); sel.disabled = b.disabled = true; got++; upd(); }
            else { var a = sel; [a, b].forEach(function (x) { x.classList.add('bad', 'shake'); }); setTimeout(function () { [a, b].forEach(function (x) { x.classList.remove('bad', 'shake', 'sel'); }); }, 600); }
            sel = null;
          });
        });
        upd();
      }
    };
  };

  /* T15: rekam suara sendiri lalu dengarkan ulang (Lapis 2: centang daftar periksa) */
  W.record = function () {
    var can = !!(navigator.mediaDevices && window.MediaRecorder);
    return {
      html: '<div class="ix-rec"><div class="ix-rrow"><button class="btn ix-r"' + (can ? '' : ' disabled') + '>● Rekam</button><span class="ix-tm">0:00</span><audio controls hidden></audio></div>' +
        '<div class="ix-chk"><b>Periksa rekamanmu</b>' + ['Suara jelas, tidak bergumam', 'Tempo tenang, ada jeda', 'Ungkapan diucapkan lengkap', 'Akhir kalimat turun dengan mantap'].map(function (c, i) { return '<label><input type="checkbox" data-i="' + i + '"> ' + c + '</label>'; }).join('') + '</div>' +
        '<p class="ix-hint">' + (can ? 'Rekaman hanya disimpan sementara di perangkatmu.' : 'Perangkat ini belum mendukung perekaman.') + ' <button class="linkbtn ix-skip">Lewati</button></p></div>',
      tugas: { ik: 'rekam', teks: can ? 'Tekan Rekam, ucapkan ungkapannya, tekan Berhenti, lalu centang minimal dua butir periksa. Tanpa mikrofon: tekan Lewati.' : 'Perangkat ini belum bisa merekam: ucapkan ungkapannya dengan lantang, lalu tekan Lewati.' },
      bind: function (el, done) {
        var btn = el.querySelector('.ix-r'), tm = el.querySelector('.ix-tm'), au = el.querySelector('audio'), rec = null, chunks = [], t0 = 0, tick = null, stream = null;
        el.querySelector('.ix-skip').addEventListener('click', done);
        el.querySelectorAll('.ix-chk input').forEach(function (c) { c.addEventListener('change', function () { if (el.querySelectorAll('.ix-chk input:checked').length >= 2 && !au.hidden) done(); }); });
        if (!can) return;
        btn.addEventListener('click', function () {
          if (rec && rec.state === 'recording') { rec.stop(); return; }
          navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
            stream = s; chunks = []; rec = new MediaRecorder(s);
            rec.ondataavailable = function (e) { chunks.push(e.data); };
            rec.onstop = function () {
              clearInterval(tick); stream.getTracks().forEach(function (x) { x.stop(); });
              au.src = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); au.hidden = false;
              btn.textContent = '● Rekam ulang'; btn.classList.remove('live');
            };
            rec.start(); t0 = Date.now(); btn.textContent = '■ Berhenti'; btn.classList.add('live');
            tick = setInterval(function () { var s2 = Math.floor((Date.now() - t0) / 1000); tm.textContent = Math.floor(s2 / 60) + ':' + ('0' + s2 % 60).slice(-2); if (s2 >= 90) rec.stop(); }, 250);
          }).catch(function () { tm.textContent = 'Izin mikrofon ditolak'; });
        });
      }
    };
  };

  /* ---------------------------------------------------- penyusun slide */
  var NOINT = ['T01', 'T17', 'T18', 'T19', 'T20', 'T21', ''];
  /* FLIP: elemen tampak berangkat dari posisi lama (r0) lalu meluncur ke posisi barunya — hanya transform, halus 60 fps */
  function terbang(el, r0) {
    if (!el.animate || gerakDikurangi()) return;
    var r1 = el.getBoundingClientRect(), z = el.currentCSSZoom || (el.offsetWidth ? r1.width / el.offsetWidth : 1) || 1;   /* kolom ber-zoom di layar lebar: geser dalam px sebelum zoom */
    el.animate([
      { transformOrigin: 'top left', transform: 'translate(' + (r0.left - r1.left) / z + 'px,' + (r0.top - r1.top) / z + 'px) scale(' + (r0.width / r1.width) + ',' + (r0.height / r1.height) + ')' },
      { transformOrigin: 'top left', transform: 'none' }
    ], { duration: 380, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
  }
  function gerakDikurangi() {
    return document.documentElement.classList.contains('gerak-kurang');   /* level animasi Rendah (app.js terapkanGerak) */
  }

  /* T08 adegan bergambar ("Temukan kesalahan"): beberapa babak berlatar foto, satu titik kesalahan per babak.
     Ketuk titik → kesalahan + umpan balik, tersusun di daftar temuan. cfg = { tanya?, babak: [{ bg, x, y, aksi, judul, isi?, efek? }] } */
  W.adegan = function (cfg) {
    var n = cfg.babak.length;
    var babak = cfg.babak.map(function (b, i) {
      return '<div class="adg-babak" data-k="' + i + '"' + (i ? ' hidden' : '') + '><div class="adg-bg" style="background-image:url(assets/bg/' + b.bg + '.webp)"></div>' +
        (b.efek === 'ketuk' ? '<span class="adg-tok" style="left:' + (b.x + 6) + '%;top:' + (b.y - 16) + '%">tok</span><span class="adg-tok d2" style="left:' + (b.x + 11) + '%;top:' + (b.y - 6) + '%">tok</span>' : '') +
        '<p class="adg-aksi"><span>Adegan ' + (i + 1) + ' dari ' + n + '</span>' + md(b.aksi) + '</p>' +
        '<button class="adg-titik" style="left:' + b.x + '%;top:' + b.y + '%" aria-label="Periksa bagian ini (adegan ' + (i + 1) + ')"><span class="adg-cincin"></span><span class="adg-inti">!</span></button>' +
        '<div class="adg-pop" role="status"><span class="adg-pop-l">Kesalahan ' + (i + 1) + '</span><b>' + md(b.judul) + '</b>' + (b.isi ? '<p>' + md(b.isi) + '</p>' : '') + '</div></div>';
    }).join('');
    return {
      html: (cfg.tanya ? '<div class="adg-tanya"><p class="adg-q">' + md(cfg.tanya.teks) + '</p><div class="adg-opsi">' + cfg.tanya.opsi.map(function (o, i) { return '<button class="ix-o" data-i="' + i + '">' + mu(o) + '</button>'; }).join('') +
          '</div><p class="ix-hint adg-catat" hidden>' + md(cfg.tanya.catat) + '</p></div>' : '') +
        '<div class="adg' + (cfg.tanya ? ' kunci' : '') + '"><div class="adg-layar">' + babak +
        '<span class="adg-hitung" aria-live="polite">Ditemukan <b>0</b>/' + n + '</span>' +
        '<button class="adg-nav kiri" aria-label="Adegan sebelumnya">‹</button><button class="adg-nav kanan" aria-label="Adegan berikutnya">›</button>' +
        '<div class="adg-tutup"><span>Pilih jawabanmu dulu</span></div></div>' +
        '<div class="adg-bawah"><span class="adg-dots">' + cfg.babak.map(function (_, i) { return '<button data-k="' + i + '" aria-label="Adegan ' + (i + 1) + '"></button>'; }).join('') + '</span>' +
        '<span class="ix-hint">Ketuk tanda <b>!</b> di setiap adegan.</span></div><ol class="adg-temuan"></ol></div>',
      tugas: { ik: 'cari', teks: (cfg.tanya ? 'Jawab pertanyaan Ya/Tidak dulu, lalu temukan ' : 'Temukan ') + 'semua kesalahan: ketuk tanda ! di setiap adegan, pindah adegan dengan tombol ›.' },
      bind: function (el, done, prog) {
        var at = 0, found = {}, root = el.querySelector('.adg'), list = el.querySelector('.adg-temuan'), hitung = el.querySelector('.adg-hitung b');
        var bb = el.querySelectorAll('.adg-babak'), dots = el.querySelectorAll('.adg-dots button');
        var kiri = el.querySelector('.adg-nav.kiri'), kanan = el.querySelector('.adg-nav.kanan');
        function upd() {
          kiri.disabled = at === 0; kanan.disabled = at === n - 1;
          kanan.classList.toggle('ajak', !!found[at] && at < n - 1 && !found[at + 1]);
          dots.forEach(function (d, k) { d.classList.toggle('on', k === at); d.classList.toggle('ok', !!found[k]); });
          hitung.textContent = Object.keys(found).length; if (prog) prog(Object.keys(found).length, n);
        }
        function ke(i) {
          if (i < 0 || i >= n || i === at) return;
          var maju = i > at;
          bb[at].hidden = true; bb[i].hidden = false;
          bb[i].classList.remove('dari-kanan', 'dari-kiri'); void bb[i].offsetWidth; bb[i].classList.add(maju ? 'dari-kanan' : 'dari-kiri');
          at = i; upd();
        }
        bb.forEach(function (b, k) {
          b.querySelector('.adg-titik').addEventListener('click', function () {
            if (found[k]) return;
            found[k] = 1; b.classList.add('ketemu');
            var c = cfg.babak[k], li = document.createElement('li'), sesudah = null;
            li.className = 'adg-item'; li.dataset.k = k;
            li.innerHTML = '<span class="adg-no">' + (k + 1) + '</span><span><b>' + md(c.judul) + '</b>' + (c.isi ? '<span>' + md(c.isi) + '</span>' : '') + '</span>';
            list.querySelectorAll('.adg-item').forEach(function (x) { if (!sesudah && +x.dataset.k > k) sesudah = x; });
            list.insertBefore(li, sesudah);
            upd();
            if (Object.keys(found).length === n) { root.classList.add('selesai'); done(); }
          });
        });
        kiri.addEventListener('click', function () { ke(at - 1); });
        kanan.addEventListener('click', function () { ke(at + 1); });
        dots.forEach(function (d) { d.addEventListener('click', function () { ke(+d.dataset.k); }); });
        if (cfg.tanya) el.querySelectorAll('.adg-opsi .ix-o').forEach(function (o) {
          o.addEventListener('click', function () {
            el.querySelectorAll('.adg-opsi .ix-o').forEach(function (x) { x.classList.toggle('sel', x === o); });
            el.querySelector('.adg-catat').hidden = false; root.classList.remove('kunci');
          });
        });
        upd();
      }
    };
  };
  /* konfigurasi adegan per slide; teks kesalahan diambil dari naskah slide (tabel B3-02, paragraf B6-02) */
  var ADEGAN = {
    'B3-02': function (s) {
      var t = (s.screen.filter(function (b) { return b.table; })[0] || {}).table || [], r = t.slice(1);
      if (r.length < 3) return null;
      var isi = function (x) { return String(x).replace(/^"|"$/g, ''); };
      return { babak: [
        { bg: 'koridor', x: 47, y: 40, efek: 'ketuk', aksi: 'Dimas tiba di depan pintu ruang wawancara.', judul: r[0][1], isi: isi(r[0][2]) },
        { bg: 'koridor', x: 55.5, y: 51, aksi: 'Dimas memegang gagang pintu.', judul: r[1][1], isi: isi(r[1][2]) },
        { bg: 'ruang_wawancara', x: 50, y: 75, aksi: 'Dimas sudah berada di dalam ruangan.', judul: r[2][1], isi: isi(r[2][2]) }
      ] };
    },
    'B6-02': function (s) {
      var q = (s.screen[1] || {}).p || '', m = /\*\*"?(.+?)"?\*\*/.exec(q);
      return {
        tanya: { teks: m ? m[1] : 'Apakah penilaian sudah selesai saat Dimas keluar ruangan?', opsi: ['Ya', 'Tidak'], catat: 'Jawabannya dibahas di slide berikutnya. Sekarang temukan tiga hal yang dilakukan Dimas.' },
        babak: [
          { bg: 'ruang_wawancara', x: 50, y: 70, aksi: 'Wawancara baru saja selesai.', judul: 'Berdiri tanpa salam' },
          { bg: 'koridor', x: 47, y: 42, aksi: 'Dimas keluar dari ruangan.', judul: 'Menutup pintu keras' },
          { bg: 'koridor', x: 17, y: 60, aksi: 'Dimas berada di lorong.', judul: 'Di lorong menghela napas keras, melonggarkan dasi, lalu langsung menelepon temannya sambil tertawa' }
        ]
      };
    }
  };

  /* T08 rekaman (B4-13): setiap rekaman → pilih kesalahan utamanya; umpan balik membuka halus. Rekaman berteks Jepang bisa diputar (suara perangkat). */
  W.rekaman = function (t) {
    var iI = hdr(t, /^isi$/i), iK = hdr(t, /kesalahan utama/i), iU = hdr(t, /umpan balik/i), rows = t.slice(1);
    var opsi = rows.map(function (r) { return r[iK]; });
    var gel = Array.apply(null, Array(14)).map(function (_, k) { return '<i style="--h:' + (0.3 + 0.7 * Math.abs(Math.sin(k * 1.7 + 0.4))).toFixed(2) + '"></i>'; }).join('');
    return {
      html: '<div class="rk">' + rows.map(function (r, i) {
        var jp = (/「[^」]+」/.exec(r[iI]) || [''])[0];
        return '<div class="rk-kartu" data-i="' + i + '"><div class="rk-kepala">' +
          (jp ? '<button class="rk-putar" data-t="' + esc(jp) + '" aria-label="Putar rekaman ' + (i + 1) + '">' + PUTAR + '</button>' : '<span class="rk-putar rk-teks" aria-hidden="true">' + (i + 1) + '</span>') +
          '<b>Rekaman ' + esc(r[0]) + '</b><span class="rk-gel" aria-hidden="true">' + gel + '</span></div>' +
          '<p class="rk-isi">' + md(r[iI]) + '</p><p class="rk-tanya">Kesalahan utamanya?</p><div class="rk-opsi">' +
          shuffle(opsi.map(function (_, k) { return k; })).map(function (k) { return '<button class="ix-o" data-k="' + k + '">' + mu(opsi[k]) + '</button>'; }).join('') + '</div>' +
          '<div class="rk-umpan"><div><p><b>Tepat.</b> ' + md(r[iU]) + '</p></div></div></div>';
      }).join('') + '</div><p class="ix-hint ix-arah">Pilih kesalahan utama setiap rekaman. <span class="ix-count"></span></p>',
      tugas: { ik: 'pilih', teks: 'Untuk setiap rekaman: baca atau putar isinya, lalu pilih kesalahan utamanya.' },
      bind: function (el, done, prog) {
        var ok = {}, cnt = el.querySelector('.ix-count');
        function upd() { var k = Object.keys(ok).length; cnt.textContent = k + '/' + rows.length; if (prog) prog(k, rows.length); if (k === rows.length) done(); }
        el.querySelectorAll('.rk-kartu').forEach(function (kartu) {
          var i = +kartu.dataset.i, putar = kartu.querySelector('button.rk-putar');
          if (putar) putar.addEventListener('click', function () {
            kartu.classList.add('main');
            if (!sayJa(putar.dataset.t, null, function () { kartu.classList.remove('main'); })) { kartu.classList.remove('main'); if (window.MN_APP && MN_APP.toast) MN_APP.toast('Suara Jepang belum tersedia di perangkat ini.'); }
          });
          kartu.querySelectorAll('.rk-opsi .ix-o').forEach(function (b) {
            b.addEventListener('click', function () {
              if (ok[i]) return;
              if (+b.dataset.k === i) {
                ok[i] = 1; b.classList.add('good'); kartu.classList.add('beres');
                kartu.querySelectorAll('.rk-opsi .ix-o').forEach(function (x) { if (x !== b) x.disabled = true; });
                upd();
              } else { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake', 'bad'); setTimeout(function () { b.classList.remove('bad'); }, 700); }
            });
          });
        });
        upd();
      }
    };
  };

  /* ---------------------------------------------------- kotak "Supaya bisa lanjut" (revisi ahli media butir 1, 4 Des)
     Disusun dari tugas widget wajib di slide, di atas aktivitas. Satu langkah: ikon + kalimat + hitungan (2/5). Beberapa
     langkah: daftar bernomor; mengetuk langkah menuju widget-nya (membuka tab bagiannya bila perlu). Semua selesai: kotak
     hijau "Selesai! Tombol Lanjut sudah terbuka." Saat Lanjut ditekan sebelum selesai, app.js memanggil ingatkan(): kotak
     bergoyang dan widget yang belum selesai disorot (digulir ke layar bila tidak terlihat). */
  var IK_TUGAS = {
    ketuk: '<path d="M9 11.5V5a1.6 1.6 0 0 1 3.2 0v5.5"/><path d="M12.2 10V8.6a1.6 1.6 0 0 1 3.2 0V11"/><path d="M15.4 10.6a1.6 1.6 0 0 1 3.2 0V15a6 6 0 0 1-6 6h-1.2a5.4 5.4 0 0 1-4.3-2.2l-2.5-3.4a1.7 1.7 0 0 1 2.6-2.2L9 15"/>',
    dengar: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
    pilih: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9"/>',
    buka: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    urut: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 5l1.5-1v5"/><path d="M3.5 14.2a1.6 1.6 0 1 1 2.6 1.6L3.5 19h3"/>',
    geser: '<path d="M3 12h18"/><circle cx="9" cy="12" r="3"/><path d="M15 9v6M18.5 10v4"/>',
    cocok: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    rekam: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    isi: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    cari: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    selesai: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  function ikTugas(n, k) { return '<svg class="' + (k || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IK_TUGAS[n] || IK_TUGAS.ketuk) + '</svg>'; }
  var JUDUL_TUGAS = { belum: 'Supaya bisa lanjut', selesai: 'Selesai! Tombol Lanjut sudah terbuka.', lama: 'Aktivitas ini sudah kamu selesaikan. Boleh dicoba lagi.' };
  function kotakTugas(ws) {
    var t = ws.map(function (w, i) { return w.tugas ? { i: i, ik: w.tugas.ik, teks: w.tugas.teks } : null; }).filter(Boolean);
    if (!t.length) return '';
    var satu = t.length === 1;
    return '<div class="tugas' + (satu ? ' satu' : '') + '"><span class="tg-ik">' + ikTugas(t[0].ik, 'tg-i1') + ikTugas('selesai', 'tg-i2') + '</span>' +
      '<div class="tg-isi"><p class="tg-jdl" aria-live="polite"><b>' + JUDUL_TUGAS.belum + (satu ? '' : ', selesaikan ' + t.length + ' langkah ini') + '</b></p>' +
      '<ol class="tg-list">' + t.map(function (x, k) {
        var isi = (satu ? '' : '<i class="tg-no" aria-hidden="true">' + (k + 1) + '</i>') + '<span class="tg-t">' + esc(x.teks) + '</span><span class="tg-hit" hidden></span>';
        return '<li class="tg-l" data-w="' + x.i + '">' + (satu ? '<span class="tg-b">' + isi + '</span>' : '<button type="button" class="tg-b" title="Tunjukkan bagian ini">' + isi + '</button>') + '</li>';
      }).join('') + '</ol></div></div>';
  }
  /* bawa widget ke layar: buka tab bagian / lipatan tempatnya, gulir bila di luar layar, lalu sorot sebentar */
  function tunjuk(root, id) {
    var el = root.querySelector('.ix[data-w="' + id + '"]'); if (!el) return;
    var tp = el.closest('.ix-tp');
    if (tp && tp.hidden) { var tab = root.querySelector('.ix-tab[data-t="' + tp.dataset.t + '"]'); if (tab) tab.click(); }
    var dt = el.closest('details'); if (dt && !dt.open) dt.open = true;
    var r = el.getBoundingClientRect(), bawah = innerHeight - 96;
    if (r.top < 70 || r.top > bawah - 80) try { el.scrollIntoView({ block: r.height > bawah - 70 ? 'start' : 'center', behavior: gerakDikurangi() ? 'auto' : 'smooth' }); } catch (e) { el.scrollIntoView(); }
    el.classList.remove('ix-sorot'); void el.offsetWidth; el.classList.add('ix-sorot');
    clearTimeout(el._sorot); el._sorot = setTimeout(function () { el.classList.remove('ix-sorot'); }, 1700);
  }
  function ikatTugas(root) {
    var box = root.querySelector('.tugas');
    function li(id) { return box && box.querySelector('.tg-l[data-w="' + id + '"]'); }
    if (box) box.querySelectorAll('button.tg-b').forEach(function (b) { b.addEventListener('click', function () { tunjuk(root, b.parentNode.dataset.w); }); });
    return {
      prog: function (id, k, n) {
        var l = li(id); if (!l || l.classList.contains('ok')) return;
        var h = l.querySelector('.tg-hit'); h.hidden = !n; h.textContent = k + '/' + n; h.style.setProperty('--p', n ? (k / n).toFixed(3) : 0);
      },
      beres: function (id) {
        var l = li(id); if (!l) return;
        l.classList.add('ok'); l.classList.remove('kini'); var h = l.querySelector('.tg-hit'); h.hidden = false; h.textContent = 'Selesai'; h.style.setProperty('--p', 1);
        if (!box.querySelector('.tg-l:not(.ok)')) { box.classList.add('selesai'); box.classList.remove('lama'); box.querySelector('.tg-jdl b').textContent = JUDUL_TUGAS.selesai; }
      }
    };
  }
  /* dipanggil app.js saat Lanjut ditekan sebelum aktivitas selesai: kotak bergoyang, langkah pertama yang belum selesai
     disorot dan widget-nya dibawa ke layar. Mengembalikan { hit: '2/5' } (hit kosong bila langkah itu tanpa hitungan). */
  function ingatkan(root) {
    var box = root && root.querySelector('.tugas'); if (!box) return null;
    box.classList.remove('goyang'); void box.offsetWidth; box.classList.add('goyang');
    clearTimeout(box._g); box._g = setTimeout(function () { box.classList.remove('goyang'); }, 900);
    var l = box.querySelector('.tg-l:not(.ok)'); if (!l) return { hit: '' };
    box.querySelectorAll('.tg-l.kini').forEach(function (x) { x.classList.remove('kini'); }); l.classList.add('kini');
    tunjuk(root, l.dataset.w);
    var h = l.querySelector('.tg-hit');
    return { hit: h && !h.hidden ? h.textContent : '' };
  }
  /* slide yang sudah pernah diselesaikan: Lanjut terbuka sejak awal, kotak memberi tahu bahwa aktivitas boleh diulang */
  function tandaiLama(root) {
    var box = root && root.querySelector('.tugas'); if (!box || box.classList.contains('selesai')) return;
    box.classList.add('lama'); box.querySelector('.tg-jdl b').textContent = JUDUL_TUGAS.lama;
  }

  function render(code) {
    var s = D.slides[code], tpl = s.tpl || '', gs = groups(s.screen), parts = [], ws = [];
    if (NOINT.indexOf(tpl) >= 0) return null;
    /* adegan bergambar (T08 B3-02, B6-02): pengantar + satu widget; paragraf/tabel naskah lainnya sudah ada di dalam widget */
    var cfgAdegan = ADEGAN[code] && ADEGAN[code](s);
    if (cfgAdegan) {
      var wa = W.adegan(cfgAdegan), pengantar = gs.filter(function (g) { return g.p; }).slice(0, 1).map(function (g) { return para(code, g.i, g.p); }).join('');
      return { html: kotakTugas([wa]) + pengantar + '<div class="ix" data-w="0">' + wa.html + '</div>', gated: true, bind: function (root, onDone) {
        var tg = ikatTugas(root);
        wa.bind(root.querySelector('.ix[data-w="0"]'), function () { tg.beres(0); onDone(); }, function (k, n) { tg.prog(0, k, n); });
      } };
    }
    function add(w) { var id = ws.length; ws.push(w); parts.push('<div class="ix" data-w="' + id + '">' + w.html + '</div>'); }

    var choiceAt = -1, choiceLabels = null, vsAt = -1, vidBuka = false, bagian = [], RX_BAG = /^\*\*(Bagian|Tahap)\s+([A-Z])\b[^*]*\*\*/;
    /* B4-02: dua kandidat ber-durasi + "Pertanyaan 1 … Pertanyaan 2 …" → layar terbelah dengan suara (W.vsDengar) */
    var dg = tpl === 'T02' ? dengarCfg(gs) : null;
    /* komik kasus: ≥2 pasangan "Kasus N (tempat): …" + tabel Pilihan|Hasil → satu panggung bertab (W.kasus) */
    var kasus = [], pakai = {}, penutup = null, RX_K = /^\**Kasus\s+\d+\s*\(([^)]+)\):?\**:?\s*/;
    gs.forEach(function (g, gi) {
      var nx = gs[gi + 1];
      if (g.p && RX_K.test(g.p) && nx && nx.table && /^pilihan\|hasil/i.test(nx.table[0].join('|'))) {
        kasus.push({ tempat: RX_K.exec(g.p)[1], teks: g.p.replace(RX_K, ''), table: nx.table, at: gi }); pakai[gi] = pakai[gi + 1] = 1;
      }
      if (g.p && /^Panel penutup:/i.test(g.p)) { var pm = /"([^"]+)"/.exec(g.p); penutup = pm ? pm[1] : null; if (kasus.length >= 2) pakai[gi] = 1; }
    });
    if (kasus.length < 2) { pakai = {}; kasus = []; }
    /* paragraf naskah 'Pop-up "Judul" (dibuka lewat tombol ...)' + tabel → tombol buka-tutup berisi tabel itu (tidak wajib) */
    var pop = {}, RX_POP = /^Pop-up\s+"([^"]+)"/i;
    gs.forEach(function (g, gi) { var nx = gs[gi + 1]; if (g.p && RX_POP.test(g.p) && nx && nx.table) pop[gi] = RX_POP.exec(g.p)[1]; });
    gs.forEach(function (g, gi) {
      if (pakai[gi]) { if (kasus.length && gi === kasus[0].at) add(W.kasus(kasus, penutup)); return; }
      if (pop[gi] != null) return;
      if (g.table && pop[gi - 1] != null) {
        var wp = W.phrase(g.table, { lepas: true }), idp = ws.length; ws.push(wp);
        parts.push('<details class="ix-pop"><summary><span>' + md(pop[gi - 1]) + '</span><small>Buka</small></summary><div class="ix" data-w="' + idp + '">' + wp.html + '</div></details>');
        return;
      }
      if (dg && gi === dg.liAt) return add(W.vsDengar(dg));
      if (dg && gi === dg.pAt) return;
      if (g.table) {
        var t = g.table, h = t[0].join('|');
        if (tpl === 'T12') return add(W.match(t));
        if (tpl === 'T09' && /sudut/i.test(h)) return add(W.ojigi(t));
        if (/pengecoh/i.test(h)) return add(W.fill(t));
        if (/^pilihan\|hasil/i.test(h)) return add(W.cases(t));
        if (hdr(t, /audio/i) >= 0 && hdr(t, /^topik/i) >= 0) return add(W.dengarTopik(t, topikDari(gi > 0 && gs[gi - 1].p)));
        if (/\|tepat\|kurang tepat\|salah|jawaban jujur/i.test(h)) return add(W.pick(t));
        if (hdr(t, /^jawaban$/i) >= 0 && hdr(t, /umpan balik/i) >= 0) return add(W.sort(t));
        if (hdr(t, /cara baca|romaji/i) >= 0 && t.slice(1).some(function (r) { return r.some(function (c) { return CJK.test(c); }); })) return add(W.phrase(t));
        if (tpl === 'T04') return add(W.reveal(t));
        if (tpl === 'T02' && t[0].length === 3 && !t[0][0]) { vsAt = parts.length; return add(W.versus(t)); }
        if (tpl === 'T02' && t[0].length >= 3) { parts.push(staticTable(t)); choiceAt = parts.length; return; }
        if (tpl === 'T16' && /^blok$/i.test(t[0][0]) && window.MN_JIKO) {
          var jw = window.MN_JIKO.widget({ sayJa: sayJa, spk: SPK, md: md, esc: esc });
          if (jw) return add(jw);
        }
        if (tpl === 'T08' && hdr(t, /kesalahan utama/i) >= 0 && hdr(t, /^isi$/i) >= 0) return add(W.rekaman(t));
        if (/^T0[3678]$|^T16$/.test(tpl)) {
          var lc = [0]; if (t[0].length >= 4 && t.slice(1).every(function (r) { return String(r[1]).length < 40; })) lc = [0, 1];
          if (/pertanyaan/i.test(t[0][1]) && /^no$/i.test(t[0][0])) lc = [1];
          if (t[0].length >= 2 && t.slice(1).every(function (r) { return /^\d+$/.test(String(r[0]).trim()); })) lc = [1];   /* kolom pertama hanya nomor: nomor sudah tampil di lencana kartu */
          return add(W.open(tableCards(t, lc), tpl === 'T08' ? 'Ketuk setiap titik untuk melihat kesalahannya.' : null));
        }
        return parts.push(staticTable(t));
      }
      if (g.li) {
        /* B4-15, B5-13: daftar langkah storyboard (Persiapan, Lapis 1–3) tidak ditampilkan; widget lisan menggantikannya */
        if (tpl === 'T15' && window.MN_LISAN && window.MN_LISAN.KONF[code]) return;
        var lab = tpl === 'T02' && labeledCards(g.li);
        if (lab) { parts.push(staticLi(g.li)); choiceAt = parts.length; choiceLabels = lab.map(function (c) { return c.label.replace(/\s*\(.*\)$/, ''); }); return; }
        if (tpl === 'T02' && g.li.length >= 2 && g.li.length <= 5 && g.li.every(function (b) { return (b.lvl || 0) === 0; })) {
          var opts = g.li.map(function (b) { return b.li.replace(/^Pilihan \d+:\s*/i, '').replace(/^"(.*)"$/, '$1'); });
          add(W.choice(opts)); parts.push('<div class="ix-after" hidden>'); choiceAt = -2; return;
        }
        var cards = /^T0[3567]$|^T15$/.test(tpl) ? labeledCards(g.li) : null;
        if (cards) return add(W.open(cards));
        if (tpl === 'T03' && g.li.length >= 3 && g.li.every(function (b) { return (b.lvl || 0) === 0 && b.num; })) return add(W.steps(g.li));
        return parts.push(staticLi(g.li));
      }
      /* paragraf */
      if (VIDEO[code] && VIDEO[code].ganti.test(g.p) && !vidBuka) {
        var vd = VIDEO[code];
        add(W.video(vd)); parts.push('<details class="vid-teks"><summary>' + esc(vd.teks || 'Lihat teks percakapan (Jepang · romaji · arti)') + '</summary>'); vidBuka = true;
        if (vd.simpan) parts.push(para(code, g.i, g.p));
        return;
      }
      var ref = tpl === 'T11' && /urutkan/i.test(g.p) && /\((B\d-\d\d)\)/.exec(g.p);
      /* paragraf "**Bagian A, …**" / "**Tahap B, …**": awal satu bagian slide (nanti jadi tab). Judul tab dari teks tebal setelah koma;
         di dalam tab, awalan tebal itu tidak diulang. */
      var mb = RX_BAG.exec(g.p);
      if (mb && tpl !== 'T02') {
        var tampil = para(code, g.i, g.p), tb = /^<p><b>([^<]*)<\/b>\s*/.exec(tampil), jud = tb ? tb[1].split(',').slice(1).join(',').replace(/[:.\s]+$/, '').trim() : '';
        bagian.push({ jenis: mb[1], huruf: mb[2], judul: jud ? cap(jud) : '', at: parts.length });
        if (tb) { tampil = tampil.slice(tb[0].length); tampil = '<p>' + tampil.charAt(0).toUpperCase() + tampil.slice(1); }
        parts.push(tampil);
      } else parts.push(para(code, g.i, g.p));
      if (ref && D.slides[ref[1]]) {
        var steps = D.slides[ref[1]].screen.filter(function (b) { return b.li != null && (b.lvl || 0) === 0; }).map(function (b) { return b.li; });
        if (steps.length >= 3) add(W.order(steps));
      }
    });
    if (vidBuka) parts.push('</details>');
    /* perbandingan: kalimat "Pertanyaan: …" dipindah ke atas panel agar dibaca sebelum membandingkan */
    if (vsAt >= 0) for (var pi = vsAt + 1; pi < parts.length; pi++) if (/Pertanyaan/.test(parts[pi]) && parts[pi].indexOf('class="ix"') < 0) { parts.splice(vsAt, 0, parts.splice(pi, 1)[0]); break; }
    if (choiceAt === -2) parts.push('</div>');
    if (choiceAt > 0) {
      var cand = choiceLabels || gs.filter(function (g) { return g.table; })[0].table[0].filter(Boolean);
      var w = W.choice(cand); var id = ws.length; ws.push(w);
      parts.push('<div class="ix" data-w="' + id + '">' + w.html + '</div>');
    }
    if (tpl === 'T15') {
      var lw = window.MN_LISAN && window.MN_LISAN.KONF[code] ? window.MN_LISAN.widget(code, { sayJa: sayJa, spk: SPK, esc: esc, toast: function (m) { if (window.MN_APP && window.MN_APP.toast) window.MN_APP.toast(m); } }) : null;
      add(lw || W.record());
    }
    if (tpl === 'T09' && !ws.length) return null;
    if (/Kepercayaan/.test((s.screen[0] || {}).p || '')) parts.unshift('<div class="ix-trust" aria-label="Indikator kepercayaan"><span>信頼 Kepercayaan</span><b><i data-v="50" style="transform:scaleX(.5)"></i></b></div>');
    if (!ws.length) return null;
    /* dua bagian atau lebih (B3-12 Tahap A/B, B5-08 Bagian A/B): satu tab per bagian, jadi satu layar per bagian.
       Semua widget tetap ada di halaman (tab lain hanya disembunyikan), jadi syarat selesai slide tidak berubah. */
    if (bagian.length >= 2 && !vidBuka && choiceAt === -1) {
      var awal = parts.slice(0, bagian[0].at).join('');
      var panel = bagian.map(function (bg, bi) {
        var isi = parts.slice(bg.at, bi + 1 < bagian.length ? bagian[bi + 1].at : parts.length).join('');
        var nx = bagian[bi + 1];
        return '<div class="ix-tp" role="tabpanel" id="tp-' + code + '-' + bi + '" data-t="' + bi + '"' + (bi ? ' hidden' : '') + '>' + isi +
          (nx ? '<div class="ix-tp-bar"><button class="btn soft ix-tp-lanjut" data-ke="' + (bi + 1) + '">' + esc(nx.jenis + ' ' + nx.huruf) + (nx.judul ? ': ' + esc(nx.judul) : '') + ' ' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></button></div>' : '') + '</div>';
      }).join('');
      parts = [awal + '<div class="ix-tabs" role="tablist">' + bagian.map(function (bg, bi) {
        return '<button class="ix-tab' + (bi ? '' : ' on') + '" role="tab" aria-selected="' + (bi ? 'false' : 'true') + '" aria-controls="tp-' + code + '-' + bi + '" data-t="' + bi + '">' +
          '<b>' + esc(bg.huruf) + '</b><span><small>' + esc(bg.jenis + ' ' + bg.huruf) + '</small>' + esc(bg.judul || bg.jenis + ' ' + bg.huruf) + '</span><i class="ix-tab-ok" aria-hidden="true"></i></button>';
      }).join('') + '</div>' + panel];
    }
    /* kotak "Supaya bisa lanjut" tepat di atas aktivitas wajib pertama (di atas tab bila slide bertab) */
    var kotak = kotakTugas(ws);
    if (kotak) {
      var di = parts.length === 1 && parts[0].indexOf('<div class="ix-tabs"') >= 0 ? -1 : 0, wajib = ws.map(function (w, i) { return w.tugas ? i : -1; }).filter(function (i) { return i >= 0; })[0];
      if (di < 0) parts[0] = parts[0].replace('<div class="ix-tabs"', kotak + '<div class="ix-tabs"');
      else {
        for (di = 0; di < parts.length; di++) if (parts[di].indexOf('data-w="' + wajib + '"') >= 0) break;
        parts.splice(Math.min(di, parts.length), 0, kotak);
      }
    }
    return {
      html: gabungKotak(parts.join('')),
      gated: true,
      bind: function (root, onDone) {
        var left = ws.length, fired = {}, tg = ikatTugas(root);
        function bukaTab(i) {
          root.querySelectorAll('.ix-tab').forEach(function (b) { var on = b.dataset.t === String(i); b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
          root.querySelectorAll('.ix-tp').forEach(function (p) {
            var on = p.dataset.t === String(i); p.hidden = !on; if (!on) return;
            p.classList.add('ix-in');
            if (!p.querySelector('.ix[data-w]')) { var tb = root.querySelector('.ix-tab[data-t="' + p.dataset.t + '"]'); if (tb) tb.classList.add('ok'); }   /* bagian tanpa aktivitas: selesai saat dibaca */
          });
        }
        root.querySelectorAll('.ix-tab').forEach(function (b) { b.addEventListener('click', function () { bukaTab(b.dataset.t); }); });
        root.querySelectorAll('.ix-tp-lanjut').forEach(function (b) {
          b.addEventListener('click', function () { bukaTab(b.dataset.ke); var t = root.querySelector('.ix-tabs'); if (t) try { t.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* peramban lama */ } });
        });
        root.querySelectorAll('.ix[data-w]').forEach(function (el) {
          var id = +el.dataset.w;
          ws[id].bind(el, function () {
            if (fired[id]) return; fired[id] = 1; tg.beres(id);
            var tp = el.closest('.ix-tp');   /* tab bagian: centang bila semua widget di bagian itu selesai */
            if (tp && Array.prototype.every.call(tp.querySelectorAll('.ix[data-w]'), function (w) { return fired[+w.dataset.w]; })) {
              var tab = root.querySelector('.ix-tab[data-t="' + tp.dataset.t + '"]'); if (tab) tab.classList.add('ok');
            }
            if (--left === 0) onDone();
          }, function (k, n) { tg.prog(id, k, n); });
        });
      }
    };
  }

  window.MN_IX = { render: render, sayJa: sayJa, blocks: blocksFor, para: para, roWrap: roWrap, ingatkan: ingatkan, tandaiLama: tandaiLama, ikTugas: function (n) { return ikTugas(n); } };
})();
