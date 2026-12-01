# Aset

## Maskot Navi

- `assets/mascot/*.png`: file asli resolusi penuh dari character sheet (±0,5 MB per file).
- `assets/navi/*.webp`: versi ringan untuk web (tinggi 480 px), dipakai aplikasi.

Awalan nama: `exp_` ekspresi, `pose_` pose seluruh badan, `act_` aktivitas. Bila menambah pose baru, simpan PNG di `assets/mascot/` lalu buat WebP-nya (tinggi 480 px) di `assets/navi/` dengan nama yang sama.

## Latar lokasi — `assets/bg/`

`kantor_eksterior`, `stasiun`, `lobi`, `koridor`, `ruang_wawancara`, `peta` (WebP 1672 × 941). Simulasi memakai eksterior (momen 1–2), koridor (3–5), dan ruang wawancara (6–13).

`rak_washitsu` (WebP 1586 × 992): latar rak bab 3D (`rak.html`), ruang Jepang bergaya anime dengan dinding tengah kosong tempat rak berdiri.
Garis lantai (dinding bertemu lantai kayu) di 79 % tinggi gambar; bila gambar diganti, sesuaikan `LATAR` di `rak.html`.

## Rencana: latar kuis bab bernuansa Jepang (menunggu aset, 1 Des)

Kuis bab akan jadi layar tersendiri (tanpa sidebar, seperti Simulasi) dengan latar ilustrasi berbeda tiap bab. Yang perlu dibuat tim hanya
enam latar; papan soal (ema), kartu pilihan (fuda), stempel, kelopak/daun berjatuhan, dan efek suara digambar dengan kode.

| File | Bab | Suasana | Warna dominan |
|---|---|---|---|
| `assets/bg/kuis_b1.webp` | 1 面接 Mengenal Mensetsu | pagi cerah di depan gedung kantor Jepang modern, sakura muda | biru 藍 #0F4C81 |
| `assets/bg/kuis_b2.webp` | 2 報連相 Hou-Ren-Sou | ruang kerja pabrik yang rapi, papan informasi, cahaya siang | hijau toska #17706B |
| `assets/bg/kuis_b3.webp` | 3 入室 Nyuushitsu & Ojigi | lorong kayu tradisional menuju pintu geser, torii merah di luar jendela | merah 茜 #B3282F |
| `assets/bg/kuis_b4.webp` | 4 自己紹介 Jikoshoukai | taman musim gugur dengan momiji dan panggung kayu kecil | jingga-amber #9A5A12 |
| `assets/bg/kuis_b5.webp` | 5 質疑応答 Menjawab Pertanyaan | jalan kota Jepang saat senja dengan lampion, langit ungu | ungu #5E4391 |
| `assets/bg/kuis_b6.webp` | 6 退室 Taishitsu | jalan setapak hutan bambu menuju gerbang saat matahari terbenam | hijau #2D6A45 |

Syarat: lanskap 16:9 (minimal 1920 × 1080), gaya sama dengan `rak_washitsu` (unggah gambar Navi dan `rak_washitsu` sebagai acuan),
tanpa tulisan dan tanpa orang, bagian tengah dan bawah tenang/kosong (tempat papan soal), detail di tepi kiri dan kanan. Kirim PNG;
WebP dibuat saat dipasang. Catat sumbernya di tabel "Asal aset".

## Asal aset

Catat setiap aset baru di sini: sumber dan dasar izin pakainya. Jangan memakai gambar dari mesin pencari, Pinterest, atau situs stok tanpa lisensi yang jelas.

| Aset | Sumber | Catatan |
|---|---|---|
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
