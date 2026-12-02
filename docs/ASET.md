# Aset

## Maskot Navi

- `assets/mascot/*.png`: file asli resolusi penuh dari character sheet (±0,5 MB per file).
- `assets/navi/*.webp`: versi ringan untuk web (tinggi 480 px), dipakai aplikasi.

Awalan nama: `exp_` ekspresi, `pose_` pose seluruh badan, `act_` aktivitas. Bila menambah pose baru, simpan PNG di `assets/mascot/` lalu buat WebP-nya (tinggi 480 px) di `assets/navi/` dengan nama yang sama.
- `assets/navi/kepala_yakin.webp`, `kepala_senang.webp`: kepala Navi saja (tinggi 200 px, tepi stiker putih) untuk layar muat rak, dipotong dari `exp_percaya_diri` dan `exp_senang` mengikuti garis dagu. Buat ulang: `python3 sumber/maskot/buat_kepala.py` (butuh Pillow, numpy, scipy).

## Latar lokasi — `assets/bg/`

`kantor_eksterior`, `stasiun`, `lobi`, `koridor`, `ruang_wawancara`, `peta` (WebP 1672 × 941). Simulasi memakai eksterior (momen 1–2), koridor (3–5), dan ruang wawancara (6–13).

`rak_washitsu` (WebP 1586 × 992): latar rak bab 3D (`rak.html`), ruang Jepang bergaya anime dengan dinding tengah kosong tempat rak berdiri.
Garis lantai (dinding bertemu lantai kayu) di 79 % tinggi gambar; bila gambar diganti, sesuaikan `LATAR` di `rak.html`.

## Latar kuis bab — `assets/bg/kuis_b1` … `kuis_b5` (1 Des)

WebP 1672 × 941, dipakai layar kuis bab (`js/app.js` `KUIS_TEMA`). Bagian tengah-bawah tertutup papan soal; detail di tepi.

| File | Bab | Suasana | Hiasan jatuh (`js/hiasan.js`) |
|---|---|---|---|
| `kuis_b1.webp` | 1 面接 | plaza kantor modern, sakura, langit pagi | kelopak sakura |
| `kuis_b2.webp` | 2 報連相 | lantai pabrik rapi, jendela besar, papan informasi | debu cahaya + sedikit kelopak |
| `kuis_b3.webp` | 3 入室 | serambi kayu merah, pintu geser, torii dan sakura di luar | kelopak sakura |
| `kuis_b4.webp` | 4 自己紹介 | taman musim gugur, lentera batu, panggung kayu | daun momiji + cahaya hangat |
| `kuis_b5.webp` | 5 質疑応答 | jalan kota Jepang saat senja, lampion, pagoda | kelopak lembayung + cahaya lampion |
| *(belum ada)* `kuis_b6.webp` | 6 退室 | jalan setapak hutan bambu menuju gerbang, senja | daun hijau + kelopak |

Bab 6 sementara memakai gradasi senja-hijau dengan siluet bambu dari CSS (`.kj-gbr.kosong`). Bila gambarnya sudah ada, simpan
sebagai `assets/bg/kuis_b6.webp` lalu isi `bg: 'kuis_b6'` pada `KUIS_TEMA[6]`. Syarat gambar: lanskap 16:9, gaya sama dengan latar
lain, tanpa tulisan dan tanpa orang, tengah-bawah tenang.

## Asal aset

Catat setiap aset baru di sini: sumber dan dasar izin pakainya. Jangan memakai gambar dari mesin pencari, Pinterest, atau situs stok tanpa lisensi yang jelas.

| Aset | Sumber | Catatan |
|---|---|---|
| `assets/bg/kuis_b1`–`kuis_b5.webp` | Dibuat tim (1 Des) dengan ChatGPT (pembuat gambar), latar lain dan Navi sebagai acuan gaya | Diubah ke WebP kualitas 80 |
| `assets/bg/rak_washitsu.webp` | Dibuat tim (30 Nov) dengan ChatGPT (pembuat gambar), gambar Navi diunggah sebagai acuan gaya | Prompt: ruang Jepang gaya latar anime, tengah dinding kosong, tanpa orang/teks/logo, tanpa nama studio/seniman (lengkapnya di riwayat percakapan tim; ringkas di `docs/KEPUTUSAN.md`) |
| Rak kayu, buku, sampul di `rak.html` | Digambar dengan kode (Three.js MIT, kanvas) | Tidak memakai file gambar luar |
| Logo (`assets/logo/`) | Dibuat tim dengan generator gambar AI, divektorkan `sumber/logo/buat_logo.py` | |
| Suara Jepang video B2-09/B5-09 | VOICEVOX | Kredit "VOICEVOX:<nama karakter>" wajib tampil |

## Rekaman — nama file mengikuti kode slide

| Jenis | Lokasi | Contoh |
|---|---|---|
| Narasi narator (ID) | `assets/audio/narasi/` | `B3-08.mp3` |
| Ungkapan Jepang penutur asli | `assets/audio/jp/` | `B3-08_01.mp3` (kode + nomor urut) |
| Ucapan pewawancara simulasi | `assets/audio/sim/` | `SIM-04.mp3` (belum diputar aplikasi; sementara suara bawaan perangkat) |
| Kata Mutiara diucapkan Navi | `assets/audio/mutiara/` | `B1.mp3` … `B6.mp3` (sudah dicoba aplikasi lebih dulu; jika tidak ada, suara bawaan) |
| Video peragaan | `assets/video/` | `B3-05_benar.mp4`, `B3-05_salah1.mp4` |
| Video animasi (motion graphic) | `assets/video/` + sumber di `sumber/video/<kode>/` | `B2-09.mp4` + poster `B2-09.jpg` (contoh telepon renraku), `B5-09.mp4` + `B5-09.jpg` (saat tidak paham) |

Format disarankan: MP3 mono 64–96 kbps, video MP4 H.264 720p. Setelah menambah file, jalankan `python tools/build_sw.py`.

**Video animasi** dibuat dengan Remotion (React → MP4) di `sumber/video/<kode>/`; README di folder itu menjelaskan cara membuat ulang.
Ekspor web: H.264 1080p 60 fps, CRF 26, `-movflags +faststart` (B2-09: 42 dtk, 7,8 MB; B5-09: 51 dtk, 9,6 MB). Video tidak di-precache service worker;
salinan utuhnya disimpan saat pertama diputar sehingga bisa diputar offline. Daftarkan video baru di `VIDEO` (`js/interaktif.js`).
Suara Jepang memakai VOICEVOX; kredit "VOICEVOX:<nama karakter>" wajib tampil (kartu akhir video + keterangan pemutar).

## Ikon

`assets/icon-192.png`, `assets/icon-512.png` (emblem logo di kotak 鉄紺), `assets/favicon.svg` (emblem logo).

## Logo — `assets/logo/`

SVG tegak, mendatar, ringkas, dan emblem; versi putih (latar gelap) dan navy (latar terang). PNG transparan untuk dokumen di `sumber/logo/png/`. Daftar varian, aturan pakai, dan cara membuat ulang: `sumber/logo/README.md`.
