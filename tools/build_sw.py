"""Perbarui daftar file dan VERSION di sw.js. Jalankan dari akar repo: python tools/build_sw.py"""
import glob, hashlib, json, re
files = ['./', 'index.html', 'rak.html', 'manifest.webmanifest', 'css/app.css', 'js/app.js', 'js/interaktif.js', 'js/jikoshoukai.js', 'js/kosakata.js', 'js/suara.js', 'js/lisan.js', 'js/simrek.js', 'js/latihan.js', 'js/tips.js', 'js/navi.js', 'js/panggung.js', 'js/awan.js', 'js/hiasan.js', 'js/gerak.js', 'js/store.js', 'js/akun.js', 'js/masuk.js', 'js/teksjp.js', 'js/panduan.js', 'js/tur.js', 'js/data/kursus.js', 'js/data/tampilan.js',
         'vendor/three.module.min.js', 'vendor/three.core.min.js', 'vendor/firebase-app-compat.js', 'vendor/firebase-auth-compat.js', 'assets/favicon.svg', 'assets/icon-192.png', 'assets/icon-512.png',
         'assets/logo/logo-tegak-putih.svg', 'assets/logo/logo-hidup.svg', 'assets/logo/logo-ringkas-putih.svg', 'assets/logo/logo-ringkas-navy.svg', 'assets/logo/logo-emblem-navy.svg']   # logo yang dipakai aplikasi; varian lain hanya untuk dokumen
files += sorted(glob.glob('assets/navi/*.webp')) + sorted(glob.glob('assets/bg/*.webp'))
# jaga-jaga: setiap skrip/gaya lokal yang dipanggil index.html dan rak.html wajib ikut di-precache (offline + pratinjau)
for hal in ('index.html', 'rak.html'):
    for m in re.findall(r'(?:src|href)="((?:js|css|vendor)/[^"?]+)', open(hal, encoding='utf8').read()):
        assert m in files, '%s dipanggil %s tetapi belum ada di daftar precache tools/build_sw.py' % (m, hal)
h = hashlib.sha1()
for f in files:
    if f == './': continue
    data = open(f, 'rb').read()
    if f == 'index.html': data = re.sub(rb'\?v=[0-9a-f]+', b'', data)   # tanda versi di index.html tidak ikut dihitung agar hasilnya stabil
    h.update(data)
for f in sorted(glob.glob('assets/video/*')):   # video tidak di-precache (disimpan saat pertama diputar), tetapi ikut menentukan VERSION
    h.update(open(f, 'rb').read())
ver = h.hexdigest()[:10]
# alamat berkas kode diberi ?v=<hash>: peramban wajib mengambil berkas baru saat versi berganti (tidak memakai cache memori/HTTP yang usang)
idx = open('index.html', encoding='utf8').read()
idx = re.sub(r'(src|href)="((?:js|css)/[^"?]+)(?:\?v=[0-9a-f]+)?"', lambda m: '%s="%s?v=%s"' % (m.group(1), m.group(2), ver), idx)
open('index.html', 'w', encoding='utf8').write(idx)
sw = open('sw.js').read()
sw = re.sub(r"var VERSION = '[^']+';", "var VERSION = 'mn-%s';" % h.hexdigest()[:10], sw)
sw = re.sub(r"var PRECACHE = \[[^\]]*\];", 'var PRECACHE = ' + json.dumps(files, indent=1) + ';', sw, flags=re.S)
open('sw.js', 'w').write(sw)
print('sw.js diperbarui:', h.hexdigest()[:10], len(files), 'file')
