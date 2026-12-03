/* Mensetsu Navi — tampilan teks Jepang + romaji + arti (revisi ahli media, 3 Des).
   Naskah menulis ungkapan sebagai 「日本語」 (romaji, "arti") dan beberapa variasinya. Modul ini mengurai pola itu
   lalu memberi warna dan jarak yang sama di semua layar (materi, kuis, pre/post-test, simulasi):
     huruf Jepang → tinta gelap (.tj), romaji → warna bab (.tr), arti → abu tinta (.ta).
   Bentuk yang dikenali (masukan sudah di-escape, boleh berisi <b>…</b> dari **tebal** naskah):
     A  「日本語」 (romaji, "arti")  ·  「日本語」 (romaji. Arti)  ·  「日本語」 (romaji)  ·  「日本語」 tanpa keterangan
     B  日本語。 (Romaji. Arti)  ·  敬礼 (keirei, ojigi 30°)  ·  御社 (onsha)  ·  kata Jepang tanpa keterangan
     C  (マナー, manaa)  ·  (先輩 senpai)
   Romaji dan arti dipisah memakai tanda kutip; bila tanpa kutip, memakai jumlah kalimat (。) atau koma (、) di teks
   Jepang, lalu dicek dengan pola suku kata romaji supaya keterangan berbahasa Indonesia tidak ikut berwarna romaji.

   API (window.MN_JP):
     sebaris(html, o)  di dalam kalimat: paragraf, butir, umpan balik. Kurung dibuat samar.
     tumpuk(html, o)   satuan mandiri: pilihan jawaban, judul kartu, sel tabel. Ungkapan jadi tiga baris berjarak
                       (Jepang / romaji / arti); teks lain pendek jadi label atau catatan. Prosa panjang tetap sebaris.
     kutipan(html, o)  soal: ungkapan menjadi blok kutipan bertumpuk di antara kalimat soal.
     o.tetap           tidak ikut tombol Romaji/Arti (kuis, tes, simulasi: soal tampil utuh sesuai naskah). */
(function () {
  var CJK = '\\u3005-\\u3007\\u3040-\\u30FF\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uFF10-\\uFF5A\\uFF66-\\uFF9F\\u25CB';
  var TANDA = '\\u3001\\u3002\\uFF01\\uFF1F\\u301C\\uFF5E\\u2026\\u30FB\\u300E\\u300F';
  var BTB = '\\uE000\\uE001';   /* pengganti sementara <b> dan </b> agar ikut terbaca sebagai bagian kata */
  var RUN = '[' + BTB + ']*[' + CJK + '][' + CJK + TANDA + BTB + 'A-Z0-9]*';
  var ISI = '[^()]*(?:\\([^()]*\\)[^()]*)*';   /* isi kurung, boleh berisi satu tingkat kurung lagi: "Permisi (bentuk lampau)." */
  var POLA = new RegExp(
    '\\((' + RUN + ')(\\s*,\\s*|\\s+)([^()\\u300C\\u300D]+?)\\)' +   /* 1-3  C: (マナー, manaa) */
    '|(\\u300C[^\\u300D]*\\u300D)(?:(\\s*)\\((' + ISI + ')\\))?' +        /* 4-6  A: 「…」 (…) */
    '|(' + RUN + ')(?:(\\s*)\\((' + ISI + ')\\))?', 'g');                 /* 7-9  B: 日本語 (…) */
  var KUTIP = /^([\s\S]*?)([,.]?\s+)(?:|“)([\s\S]+?)(?:|”)([\s\S]*)$/;
  var SUKU = /^(?:(?:ch|sh|ts|[kgsztdnhbpmrwfjvy])?y?[aeiouāīūēōâîûêô]|n|k(?=k)|s(?=s)|t(?=t|ch|s)|p(?=p)|c(?=ch)|g(?=g)|d(?=d)|b(?=b)|m(?=m))+$/;

  function tutup(h) { return String(h).replace(/<b>/g, '').replace(/<\/b>/g, '').replace(/&quot;/g, ''); }
  function buka(h) { return String(h).replace(//g, '<b>').replace(//g, '</b>').replace(//g, '&quot;'); }
  function polos(h) { return String(h).replace(/[]/g, ''); }
  function cacah(s, re) { return (polos(s).match(re) || []).length; }
  /* seberapa mirip romaji: bagian kata yang cocok pola suku kata Jepang (huruf kapital semua seperti PR dianggap cocok) */
  function skorRomaji(s) {
    var w = polos(s).replace(/[“”"'’]/g, '').replace(/[^A-Za-zāīūēōâîûêôĀĪŪĒŌ\s-]/g, ' ').split(/[\s-]+/).filter(Boolean);
    if (!w.length) return 0;
    return w.filter(function (x) { return /^[A-Z]{2,}$/.test(x) || SUKU.test(x.toLowerCase()); }).length / w.length;
  }
  /* isi kurung → { ro, sep, ar, sisa, kutip }; null bila isinya bukan romaji (mis. "(lalu duduk)") */
  function pecah(jp, isi) {
    var t = String(isi), m = KUTIP.exec(t), lbl;
    if (m && (lbl = /\s*\bArti:$/.exec(m[1]))) { m[2] = m[1].slice(lbl.index).replace(/^\s*Arti:/, '') + m[2]; m[1] = m[1].slice(0, lbl.index); }   /* "(romaji. Arti: "…")" */
    if (m && (!m[1].trim() || skorRomaji(m[1]) >= 0.75)) return { ro: m[1], sep: m[2], ar: m[3], sisa: m[4], kutip: true };
    if (/^\s*[“]/.test(t)) return null;
    var s = cacah(jp, /[。！？]/g), ro = t, ar = '', sep = '';
    if (s) {   /* romaji berisi kalimat sebanyak kalimat Jepang, sisanya arti */
      var re = /[.?!](\s+|$)/g, k = 0, j;
      while ((j = re.exec(t)) && ++k < s) { /* lompati kalimat romaji berikutnya */ }
      if (j && j.index + j[0].length < t.length) { ro = t.slice(0, j.index + 1); sep = j[1]; ar = t.slice(j.index + j[0].length); }
    } else {   /* kata: romaji berhenti di koma ke-(jumlah 、 + 1) */
      var c = cacah(jp, /[、,]/g), bag = t.split(/(,\s*)/);
      if (bag.length > 2 * c + 1) { ro = bag.slice(0, 2 * c + 1).join(''); sep = bag[2 * c + 1]; ar = bag.slice(2 * c + 2).join(''); }
    }
    if (skorRomaji(ro) < 0.75) return null;
    return { ro: ro, sep: sep, ar: ar, sisa: '', kutip: false };
  }
  function urai(h) {
    var src = tutup(h), out = [], last = 0, m;
    function teks(s) { if (s) out.push({ k: 't', h: s }); }
    POLA.lastIndex = 0;
    while ((m = POLA.exec(src))) {
      teks(src.slice(last, m.index)); last = POLA.lastIndex;
      if (m[1]) {
        var g = skorRomaji(m[3]) >= 0.75;
        out.push(g ? { k: 'j', bentuk: 'C', jp: m[1], ro: m[3], sep: m[2] } : { k: 'j', bentuk: 'D', jp: m[1], pre: '(', post: m[2] + m[3] + ')' });
        continue;
      }
      var jp = m[4] || m[7], sp = m[5] || m[8] || '', isi = m[4] ? m[6] : m[9], kurung = !!m[4];
      var p = isi != null && /^\s*[A-Za-z…“]/.test(isi) ? pecah(jp, isi) : null;
      if (!p) { out.push({ k: 'j', bentuk: 'D', jp: jp, kurung: kurung }); if (isi != null) teks(sp + '(' + isi + ')'); continue; }
      out.push({ k: 'j', bentuk: kurung ? 'A' : 'B', jp: jp, kurung: kurung, sp: sp, ro: p.ro, sep: p.sep, ar: p.ar, sisa: p.sisa, kutip: p.kutip,
        frasa: kurung || cacah(jp, /[。！？]/g) > 0 });
    }
    teks(src.slice(last));
    return out;
  }

  /* ------------------------------------------------------------ keluaran */
  function tj(s) { return '<span class="tj" lang="ja">' + s + '</span>'; }
  function satu(x, o) {
    if (x.k === 't') return x.h;
    var cls = 'tri' + (o && o.tetap ? ' tetap' : '');
    if (x.bentuk === 'D') return (x.pre || '') + tj(x.jp) + (x.post || '');
    if (x.bentuk === 'C') return '<span class="' + cls + '"><span class="tk">(</span>' + tj(x.jp) + '<span class="tg ro-saja"><span class="ts">' + x.sep + '</span><span class="tr">' + x.ro + '</span></span><span class="tk">)</span></span>';
    var ar = x.ar ? (x.kutip ? '“' + x.ar + '”' : x.ar) : '';
    var jenis = x.ro.trim() && ar ? '' : x.ro.trim() ? ' ro-saja' : ' ar-saja';
    return '<span class="' + cls + '">' + tj(x.jp) + x.sp + '<span class="tg' + jenis + '"><span class="tk">(</span>' +
      (x.ro.trim() ? '<span class="tr">' + x.ro + '</span>' : '') + (x.ro.trim() && ar ? '<span class="ts">' + x.sep + '</span>' : '') +
      (ar ? '<span class="ta">' + ar + '</span>' : '') + (x.sisa ? '<span class="tc">' + x.sisa + '</span>' : '') + '<span class="tk">)</span></span></span>';
  }
  function sebaris(h, o) { return buka(urai(h).map(function (x) { return satu(x, o); }).join('')); }

  /* satu ungkapan bertumpuk: Jepang tanpa 「」, romaji (titik akhir dikembalikan), arti tanpa kutip */
  function blok(x, o, kelas) {
    var jp = x.kurung ? x.jp.slice(1, -1) : x.jp, ro = x.ro.trim();
    if (ro && /^\./.test(x.sep || '') && !/[.?!]$/.test(ro)) ro += '.';
    var sisa = String(x.sisa || '').replace(/^[\s,;.]+/, '').trim();
    return '<span class="tri tumpuk' + (kelas ? ' ' + kelas : '') + (o && o.tetap ? ' tetap' : '') + '">' + tj(jp) +
      (ro ? '<span class="tr">' + ro + '</span>' : '') + (x.ar ? '<span class="ta">' + x.ar.trim() + '</span>' : '') +
      (sisa ? '<span class="tn">' + sisa + '</span>' : '') + '</span>';
  }
  function bersih(s) { return polos(s).replace(/&\w+;|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
  function tumpuk(h, o) {
    o = o || {};
    var t = urai(h), fr = t.filter(function (x) { return x.frasa; });
    if (!fr.length) {
      /* sel yang isinya hanya satu ungkapan 「…」 tanpa romaji/arti: tampil sebagai blok juga, supaya sejajar dengan sel lain */
      var isi = t.filter(function (x) { return x.k !== 't' || bersih(x.h); });
      if (isi.length === 1 && isi[0].bentuk === 'D' && isi[0].kurung) return buka('<span class="tri-unit">' + blok({ jp: isi[0].jp, kurung: true, ro: '', ar: '' }, o) + '</span>');
      return sebaris(h, o);
    }
    /* potongan teks di antara ungkapan harus pendek (label, "atau", catatan); bila prosa, tetap sebaris */
    var pot = [], cur = [];
    t.forEach(function (x) { if (x.frasa) { pot.push(cur); cur = []; } else cur.push(x); });
    pot.push(cur);
    var maks = o.maks || 48;
    if (pot.some(function (p) { return bersih(p.map(function (x) { return x.k === 't' ? x.h : x.jp + (x.ro || ''); }).join('')).length > maks; })) return sebaris(h, o);
    var html = '', k = 0;
    pot.forEach(function (p, i) {
      var isi = p.map(function (x) { return satu(x, o); }).join(''), s = bersih(isi);
      if (i === 0 && s) html += '<span class="tl">' + isi.trim() + '</span>';
      else if (i > 0 && i < pot.length - 1 && s) html += '<span class="tsep">' + isi.trim() + '</span>';
      else if (i === pot.length - 1 && i > 0 && s.replace(/^[,;.\s]+/, '')) html += '<span class="tn">' + isi.replace(/^[\s,;.]+/, '').trim() + '</span>';
      if (i < fr.length) html += blok(fr[k++], o);
    });
    return buka('<span class="tri-unit">' + html + '</span>');
  }
  /* soal: kalimat soal tetap mengalir, ungkapan tampil sebagai kutipan bertumpuk di barisnya sendiri */
  function kutipan(h, o) {
    var t = urai(h), html = '', habisBlok = false;
    t.forEach(function (x) {
      if (x.frasa) { html += blok(x, o, 'kutip'); habisBlok = true; return; }
      var s = satu(x, o);
      if (habisBlok && x.k === 't') s = s.replace(/^[\s,;.]+/, '');
      habisBlok = false; html += s;
    });
    return buka(html);
  }

  var API = { urai: urai, sebaris: sebaris, tumpuk: tumpuk, kutipan: kutipan, skorRomaji: skorRomaji };
  if (typeof window !== 'undefined') window.MN_JP = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})();
