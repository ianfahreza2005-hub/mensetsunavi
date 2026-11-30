/* Mensetsu Navi 面接ナビ — transisi awan (masuk ke buku dan keluar dari buku)
   Satu kanvas tetap di atas rak 3D dan halaman materi. Awan putih bertekstur kapas menebal dari tepi layar sampai
   menutup penuh, halaman berganti di baliknya, lalu awan tersibak dari tengah. Awan tidak pernah diam: saat masuk ia
   mendekat (membesar), saat keluar ia menjauh, dan lajunya paling cepat ketika awan paling tebal. Jadi tidak ada jeda
   yang terlihat di tengah transisi, dan pergantian halaman tidak pernah tampil.
   - Digambar WebGL 1 (derau fbm: gumpalan besar + gumpalan kapas kecil + cahaya dari kiri atas) pada setengah resolusi
     CSS. Awan memang lembut, jadi tidak perlu tajam, dan GPU kelas bawah tetap ringan.
   - Tepi awan berupa gradasi lebar (tidak bergaris). Awan menutup dengan laju makin cepat (ease-in) dan tersibak mulai
     cepat lalu melambat (ease-out): laju tertinggi tepat di titik tertutup penuh, jadi layar putih polos hanya sekejap
     (bila awan diperlambat sampai berhenti di titik itu, layar putih diam beberapa ratus ms dan terasa sebagai jeda).
   - Tutupan 1 tepat = tertutup penuh, dan sudut layar sudah berawan tipis sejak awal: tidak ada rentang waktu yang
     tidak menampakkan perubahan.
   - Tanpa WebGL atau konteks hilang: gradasi putih CSS yang memudar (tetap halus, hanya tanpa tekstur).
   - Di luar transisi kanvas disembunyikan (display: none) dan loop berhenti: tidak ada biaya saat diam.
   API: MN_AWAN.tutup(ms, arah) → Promise<boolean> (true = layar tertutup penuh; arah 1 masuk, -1 keluar)
        MN_AWAN.buka(ms)        → Promise<boolean> (true = awan habis)
        MN_AWAN.aktif()         → true selama awan tampil */
(function () {
  'use strict';
  var SKALA = 0.5;      /* resolusi kanvas dibanding piksel CSS */
  var TAHAN = 2600;     /* jaga-jaga: awan yang menutup penuh tanpa pernah dibuka, tersibak sendiri setelah ini (ms) */
  var el = null, gl = null, U = {}, cadangan = false;
  var P = 0, pDari = 0, pKe = 0, tMulai = 0, durasi = 1, kurva = null, tunggu = [];
  var arah = 1, jalan = 0, waktu = 0, lalu = 0, raf = 0, jaga = 0;

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}';
  var FS = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform vec2 uRes;',
    'uniform float uP, uZ, uT;',
    'float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }',
    'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);',
    '  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x),u.y); }',
    'float fbm(vec2 p){ float s=0.0, a=0.5; mat2 r=mat2(0.80,0.60,-0.60,0.80);',
    '  for(int k=0;k<5;k++){ s+=a*noise(p); p=r*p*2.03+vec2(3.1,1.7); a*=0.5; }',
    '  return s/0.96875; }',
    'void main(){',
    '  vec2 p=(gl_FragCoord.xy-0.5*uRes)/uRes.y;',                         /* tengah layar (0,0), tinggi layar 1 */
    '  vec2 q=p*exp(-0.55*uZ)*2.0+vec2(0.021,-0.013)*uT;',                  /* uZ > 0: awan mendekat; < 0: menjauh */
    '  float m=fbm(q);',                                                    /* gumpalan besar */
    '  float s=fbm(q*2.7+vec2(4.7,-2.1)+vec2(-0.04,0.025)*uT);',            /* gumpalan kecil: tekstur kapas */
    '  float c=0.62*m+0.38*s;',
    '  float d=length(p*vec2(0.80,1.0))/0.87+(c-0.5)*1.15;',                /* jarak dari tengah, tepinya dibentuk derau */
    '  float R=mix(1.16,-0.50,uP);',                                        /* garis depan awan: dari sudut ke tengah */
    '  float a=smoothstep(R-0.04,R+0.30,d);',                               /* tepi awan: gradasi lebar, bukan garis */
    '  a=mix(a,1.0,smoothstep(0.96,1.0,uP))*smoothstep(0.0,0.03,uP);',      /* 0 = bersih, 1 = tertutup penuh, pasti */
    '  float m2=fbm(q+vec2(-0.05,0.065));',                                 /* cahaya dari kiri atas */
    '  float lit=clamp(0.62+(m-m2)*4.2,0.0,1.0);',
    '  float tebal=smoothstep(R+0.02,R+0.55,d);',                           /* makin dalam, gumpalan makin berbayang */
    '  vec3 col=mix(vec3(0.885,0.882,0.92),vec3(1.0),lit);',                /* bayang lembayung-kelabu (sewarna 月白) */
    '  col=mix(vec3(1.0),col,0.25+0.75*tebal);',                            /* tepi tipis: putih bercahaya */
    '  gl_FragColor=vec4(col*a,a);',
    '}'
  ].join('\n');

  function siapkanGL() {
    try {
      var o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false };
      gl = el.getContext('webgl', o) || el.getContext('experimental-webgl', o);
      if (!gl) return false;
      var pr = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) {
        var sh = gl.createShader(x[0]); gl.shaderSource(sh, x[1]); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
        gl.attachShader(pr, sh);
      });
      gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   /* satu segitiga menutup layar */
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      U = { res: gl.getUniformLocation(pr, 'uRes'), p: gl.getUniformLocation(pr, 'uP'), z: gl.getUniformLocation(pr, 'uZ'), t: gl.getUniformLocation(pr, 'uT') };
      return true;
    } catch (e) { gl = null; return false; }
  }
  function pakaiCadangan() { gl = null; cadangan = true; if (el) el.classList.add('cadangan'); }
  function siapkan() {
    if (el) return;
    el = document.getElementById('awan');
    if (!el) { el = document.createElement('canvas'); el.id = 'awan'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); }
    if (!siapkanGL()) { pakaiCadangan(); return; }
    el.addEventListener('webglcontextlost', function (e) { e.preventDefault(); pakaiCadangan(); gambar(); });
    ukur(); gambar();   /* gambar pertama (tak terlihat) memaksa shader dikompilasi sekarang, bukan di awal transisi */
  }
  function ukur() {
    if (!el || cadangan) return;
    var w = Math.max(2, Math.round(innerWidth * SKALA)), h = Math.max(2, Math.round(innerHeight * SKALA));
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
  }
  function gambar() {
    if (!el) return;
    if (cadangan || !gl) { el.style.opacity = (P * P * (3 - 2 * P)).toFixed(4); return; }
    gl.viewport(0, 0, el.width, el.height);
    gl.uniform2f(U.res, el.width, el.height); gl.uniform1f(U.p, P); gl.uniform1f(U.z, jalan); gl.uniform1f(U.t, waktu);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function selesaikan(penuh) { var t = tunggu; tunggu = []; t.forEach(function (f) { f(penuh); }); }
  function langkah(now) {
    raf = 0;
    var dt = Math.min(0.05, Math.max(0, (now - lalu) / 1000)); lalu = now;
    var t = Math.min(1, Math.max(0, (now - tMulai) / durasi));
    P = pDari + (pKe - pDari) * kurva(t);
    waktu += dt;
    jalan += dt * arah * (0.22 + 1.05 * P);   /* paling cepat saat awan paling tebal: gerak tidak pernah berhenti */
    gambar();
    if (t >= 1 && tunggu.length) selesaikan(true);
    if (t >= 1 && pKe <= 0) { el.classList.remove('on'); P = 0; return; }   /* awan habis: kanvas disembunyikan, loop berhenti */
    raf = requestAnimationFrame(langkah);
  }
  /* menutup: makin cepat sampai tertutup penuh · tersibak: mulai cepat lalu melambat, ekor panjang yang lembut */
  function masuk(t) { return t * t; }
  function keluar(t) { return 1 - Math.pow(1 - t, 2.5); }
  function mulai(ke, ms) {
    siapkan(); ukur();
    if (tunggu.length) selesaikan(false);   /* animasi sebelumnya disela: janjinya selesai tanpa hasil */
    pDari = P; pKe = ke; durasi = Math.max(1, ms || 1); tMulai = performance.now(); kurva = ke > P ? masuk : keluar;
    el.classList.add('on');
    if (!raf) { lalu = performance.now(); raf = requestAnimationFrame(langkah); }
    return new Promise(function (res) { tunggu.push(res); });
  }

  window.MN_AWAN = {
    tutup: function (ms, ar) {
      if (P <= 0.001) { jalan = 0; waktu = Math.random() * 40; }   /* transisi baru: awan berbeda setiap kali */
      arah = ar === -1 ? -1 : 1;
      clearTimeout(jaga);
      jaga = setTimeout(function () { if (pKe >= 1) MN_AWAN.buka(700); }, (ms || 0) + TAHAN);
      return mulai(1, ms);
    },
    buka: function (ms) { clearTimeout(jaga); return mulai(0, ms); },
    aktif: function () { return !!el && el.classList.contains('on'); },
    /* untuk uji: keadaan sekarang, dan membekukan satu keadaan untuk tangkapan layar */
    _keadaan: function () { return { p: +P.toFixed(4), z: +jalan.toFixed(3), on: MN_AWAN.aktif() }; },
    _bekukan: function (p, z, t) {
      siapkan(); ukur(); if (raf) { cancelAnimationFrame(raf); raf = 0; }
      P = p; jalan = z || 0; waktu = t || 0; el.classList.toggle('on', p > 0); gambar();
    }
  };
  addEventListener('resize', function () { if (el && el.classList.contains('on')) { ukur(); gambar(); } });
  /* siapkan saat peramban senggang setelah halaman dimuat, supaya transisi pertama tidak tersendat */
  addEventListener('load', function () {
    var f = function () { try { siapkan(); } catch (e) { /* abaikan: dicoba lagi saat transisi */ } };
    if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 1200);
  });
})();
