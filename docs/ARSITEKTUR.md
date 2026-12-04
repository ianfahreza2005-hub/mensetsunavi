# Arsitektur

Aplikasi satu halaman tanpa framework dan tanpa *build step*: HTML, CSS, dan JavaScript biasa.

## Rute (hash)

| Rute | Layar | Kode storyboard |
|---|---|---|
| `#/mulai` | Layar pembuka, isi nama | GLB-00 |
| `#/pre/0` … `#/pre/21` | Petunjuk, 20 soal, hasil pre-test | PRE-00–21 |
| `#/rak` | Rak bab 3D (beranda) | GLB-01 |
| `#/bab/N/K` | Slide ke-K Bab N (0 = sampul) | B1-01 … B6-11 |
| `#/kuis/N` | Kuis formatif Bab N | Bx-akhir |
| `#/sim/0` … `#/sim/15` | Simulasi Mensetsu | SIM-00–15 |
| `#/post/0` … | Post-test | POST-00–20 |
| `#/rapor` | Rapor Kesiapan | RAP-01–03 |
| `#/hal/GLB-0x` | Fitur global (GLB-03 Bank Kosakata, GLB-04 Latihan Pertanyaan Acak, GLB-05 Tips & Trik, dan GLB-07 Kata Mutiara sudah jadi) | GLB-03–05 |
| `#/atur` | Pengaturan, mode uji, hapus progres | GLB-06 |
| `#/panduan`, `#/panduan/<tab>` | Panduan alur, tombol, dan aktivitas (`alur`, `tombol`, `aktivitas`) | (revisi ahli media butir 1) |

## Layar pembuka hidup (GLB-00)

- `js/panggung.js` (`MN_PANGGUNG.pasang(hero)`, dipanggil `scrMulai()` di app.js; dimuat sebelum app.js). Melepas semua pendengar, timer, dan rAF sendiri saat alamat berganti.
- Logo berlapis diambil dari `assets/logo/logo-hidup.svg` (fetch sekali, di-precache). Tiap `<g>` lapisan membawa `data-kotak` (kotak batas dalam koordinat viewBox); panggung.js menyusunnya jadi elemen terpisah (`.lh-emb` › `.lh-guncang` › `.lh-l` …, `.lh-teks` › `.lh-baris` › `.lh-h`), masing-masing `<svg>` sendiri. Jadi semua gerak cukup transform/opacity di GPU, tanpa menggambar ulang path.
- `<img>` logo biasa tetap di `<h1>` sebagai penentu ukuran, nama aksesibel, dan cadangan: disembunyikan (visibility) saat lapisan siap; tampil lagi bila logo berlapis gagal dimuat atau belum datang setelah 1,5 dtk.
- Tiga sumber gerak tidak saling menimpa: pembungkus (`.lh-l`, `.lh-h`) = animasi intro (`.lh-masuk`, dilepas setelah 3,4 dtk) dan sapaan (`.lh-sapa`, `.lh-tekan`); isi (`.lh-i`) = loop diam (`.lh-hidup`); properti `transform` dari JS = kursor (miring 3D `.lh-emb`, paralaks lapisan). Animasi CSS memakai properti `translate`/`rotate`/`scale` sehingga tersusun dengan `transform`.
- Latar `.ph-latar` (di bawah logo): cahaya bergeser, garis ombak mengalir, sorot seigaiha (lingkaran bertopeng yang mengikuti kursor, polanya digeser balik agar tetap sejajar dengan pola dasar `.sg`), bintang kecil tiga kedalaman, riak. `.ph-atas` (di atas logo): percikan bintang.
- Animasi Rendah: tanpa `.lh-masuk` (lapisan langsung tampil), tanpa pendengar kursor/klik/riak; aturan `.gerak-kurang` di app.css menghentikan loop. Sedang: `penuh()` salah, jadi miring/sorot kursor dan riak sesekali tidak berjalan (klik dan lompat maskot tetap); blok "LEVEL ANIMASI" di app.css menyisakan intro, `lhApung`, cahaya, ombak, dan aura.
- Membuat ulang logo berlapis: `python3 sumber/logo/buat_logo.py` (lihat `sumber/logo/README.md`).

## Data

`js/data/kursus.js` berisi `window.MN_DATA`:

- `bab[]`: identitas bab (judul, kanji, warna, pelajaran, daftar kode slide) dan `kuis` (10 soal: stem, 4 pilihan, kunci, umpan balik, slide remedial).
- `slides{kode}`: judul, template (T01–T21), pelajaran, teks layar (`screen`), narasi, rencana visual.
- `pre[]`: bank 20 soal (post-test memakai semuanya). `preSub[]`: indeks 10 butir terpilih untuk pre-test (`PRE10` di gen_data.py); `scrTest` memakai `preSub` bila `kind === 'pre'`. N-gain di rapor dihitung pada butir yang sama (`skorSama()`). `sim[]`: 13 momen simulasi (situasi, 3 pilihan 10/5/0, jenis skor, acuan).

File ini dibuat otomatis oleh `tools/gen_data.py` dari naskah Bab 1–6, Evaluasi Sumatif, dan storyboard. Ubah isi di dokumen naskah, lalu jalankan ulang skripnya; jangan mengedit `kursus.js` secara manual.

## Progres

`js/store.js` menyimpan nama, hasil pre/post-test, slide yang sudah dilihat, skor kuis terbaik, stempel, dan hasil simulasi di `localStorage` (kunci `mensetsu-navi-v2`). Tamu: data tidak pernah dikirim ke server.

Aturan kunci: Bab 1–6 terbuka setelah pre-test; Simulasi setelah 6 stempel; Post-test setelah Simulasi; Rapor setelah Post-test. *Mode uji tim* di Pengaturan membuka semuanya.

## Akun (Firebase)

| Berkas | Isi |
|---|---|
| `js/akun.js` | `MN_AKUN`: muat SDK lokal (`vendor/firebase-*-compat.js`), status akun, masuk/daftar/verifikasi/lupa sandi, profil, sinkron progres, daftar pengguna & ubah peran |
| `js/masuk.js` | `MN_MASUK(alat)` → layar `#/mulai`, `#/masuk`, `#/lupa`, `#/verifikasi`, `#/lengkapi`, `#/akun`, `#/privasi`, `#/admin` |
| `firestore.rules` | Aturan keamanan; ditempel pemilik di console Firebase → Firestore → Rules → Publish |

Status `MN_AKUN.status()`: `muat` · `mati` (SDK gagal dimuat/luring pertama kali) · `keluar` · `baru` (Google pertama kali, perlu
lengkapi profil) · `verifikasi` (email belum diverifikasi) · `aktif` · `luring` (sudah masuk, profil tak bisa dimuat; pakai cache `mn-profil`).
Router (`gerbangAkun` di `js/app.js`) mengarahkan `verifikasi` ke `#/verifikasi` dan `baru` ke `#/lengkapi`; `#/privasi` selalu boleh.
`MN_AKUN.dengar` menggambar ulang layar akun/rak saat status berubah. Rute pertama menunggu status akun hanya bila cache
`mn-profil` ada dan belum terverifikasi; tamu dan akun terverifikasi langsung jalan.

Firestore: `users/{uid}` profil (`nama, panggilan, email, lpk, peran, metode, terverifikasi, dibuat, terakhir, setuju, ringkas`),
`progres/{uid}` = `{ data: JSON progres, diubah }`, `emails/{sha256(email huruf kecil)}` = `{ uid }` (hanya bisa dibaca per dokumen).
`MN_STORE.onSave` memicu unggah 3 detik setelah simpan terakhir (dan saat `pagehide`); `S.uid` menandai pemilik progres lokal.
Service worker tidak mencegat permintaan lintas asal selain Google Fonts.

## Rak bab 3D

`rak.html` dimuat di dalam iframe agar gaya dan *render loop*-nya terpisah. Rak membaca data dan status dari aplikasi induk (`window.parent.MN_DATA`, `MN_APP`) dan memanggil `MN_APP.open(no)` setelah animasi buku terbuka. Di laptop dengan gerak penuh, rak memakai jalur "selam":
`MN_APP.masukBuku(no)` saat Lanjutkan ditekan (alamat berganti, halaman tujuan disusun di `#view.dari-buku`, fixed di atas rak,
opacity 0,001, `inert`); 0,18 detik sebelum kamera menyelam ke halaman judul, rak memanggil `MN_APP.awanBuku()`. Aplikasi lalu
menutup layar dengan awan (`js/awan.js`, kanvas `#awan` di atas rak dan halaman) sementara latar rak memudar jadi kabut; saat awan
tertutup penuh, `#view` kembali ke alur biasa dan rak disembunyikan (`tukarBuku`), lalu awan tersibak. `MN_APP.tibaBuku()` di akhir
selaman hanya cadangan; bila rak tidak menyetir dalam 4 detik, aplikasi memulai awan sendiri. Rak membaca `MN_APP.gerakKurang()`
untuk memilih jalur singkat. Arah sebaliknya (kembali ke rak dari halaman sebuah buku): induk bertanya `MN_RAK.bisaKeluar(no)`
(rak sudah dimuat, intro selesai), menutup halaman materi dengan awan, lalu di balik awan penuh menyembunyikan halaman dan memanggil
`MN_RAK.keluar(no)` → `MN_RAK_KELUAR(no)` di rak (buku terbuka dekat kamera, lalu mundur, menutup, pulang ke rak) dan menyibakkan awan.
Bila rak belum siap, induk memakai transisi pudar biasa. `MN_AWAN.tutup(ms, arah)` / `MN_AWAN.buka(ms)` mengembalikan Promise
(true = sampai tujuan); tanpa WebGL awan diganti gradasi putih CSS yang memudar. Saat kembali ke rak, induk memanggil `MN_RAK_RESET()` (buku kembali ke rak, sampul diperbarui) dan `MN_RAK_PAUSE()` saat rak disembunyikan. Tanpa WebGL, rak menampilkan daftar bab biasa.

Adegan (30 Nov): dinding = gambar `assets/bg/rak_washitsu.webp` di bidang 3D tepat di belakang rak; `pasLatar()` (dipanggil `frameCamera()`)
mengatur ukurannya supaya menutup layar dan garis lantai gambar (79 % tinggi) tetap di `LATAR.lantai`. Rak = kotak-kotak kayu dengan
`bahanRak()` (warna datar per sisi, serat lukis) + kotak garis tepi (`BackSide`), dibangun di blok "rak kayu bergaya anime". Buku memakai
garis tepi yang sama (warna bab digelapkan) dan cahaya dari kiri atas. Saat buku dipegang/dibuka, latar digambar ke `rtTajam`, diperkecil
bertahap ke 1/4 lalu 1/8 (rata-rata kotak), diburamkan Gaussian terpisah 2 putaran, lalu dicampur tajam↔buram + redup tipis oleh `paduMat` (`gambarFokus()`); tanpa buku dipegang latar langsung
ke layar. Panel gambaran bab = `.detail` di atas kanvas `.lembar` (kertas sobek dari `buatLembar()`, digambar ulang hanya saat ukuran layar berubah).

## Offline

`sw.js` menyimpan semua file aplikasi saat pertama dibuka; font dan rekaman disimpan saat pertama dipakai. Versi cache dihitung dari isi file oleh `tools/build_sw.py`.

**Pembaruan versi** (agar perubahan langsung terlihat):
- Kode aplikasi (HTML/JS/CSS/manifest) memakai strategi **jaringan dulu**: saat online selalu diambil segar (`cache: 'no-cache'`), dan baru memakai cache bila offline atau lebih dari 4 detik. Gambar, font, vendor, dan audio tetap cache-dulu.
- Pemasangan versi baru mengambil berkas dengan `cache: 'reload'` (melewati cache HTTP GitHub Pages yang berlaku 10 menit), lalu `skipWaiting` + `clients.claim`.
- `build_sw.py` memberi alamat berversi pada berkas kode di `index.html` (`js/app.js?v=<hash>`; hash tidak menghitung tanda versinya sendiri sehingga stabil). Itu memaksa peramban mengambil berkas baru walau cache memori/HTTP masih menyimpan yang lama.
- `app.js` menampilkan spanduk "Versi baru tersedia. Muat ulang" saat service worker baru mengambil alih, dan mengecek pembaruan tiap tab kembali dibuka dan tiap 30 menit.
- Sebelumnya (cache-dulu) pengguna bisa terus melihat versi lama sampai muat ulang berikutnya.

## Suara

Tombol **Dengarkan** memutar `assets/audio/narasi/<KODE>.mp3` bila ada; jika belum ada, memakai suara bawaan peramban (bahasa Indonesia).

## Template interaktif

`js/interaktif.js` (`MN_IX.render(kode)`) membaca blok layar slide dari `kursus.js` dan mengganti tabel/daftar
yang cocok dengan widget. Pemilihan widget berdasarkan kode template dan judul kolom tabel naskah:

| Kondisi | Widget |
|---|---|
| T12 | cocokkan kartu Jepang ↔ arti |
| T09 + kolom Sudut | penggeser ojigi |
| kolom Pengecoh | pilih ungkapan benar (T11 tahap B) |
| kolom Pilihan, Hasil | kasus bercabang + indikator Kepercayaan |
| kolom Audio + Topik (B5-08 Bagian B) | dengar lalu pilih topik (`W.dengarTopik`): satu pertanyaan sekali waktu, teks muncul setelah jawaban tepat; pilihan topik dari paragraf naskah sebelum tabel |
| kolom Tepat/Kurang tepat/Salah atau Jawaban jujur | pilih jawaban terbaik |
| kolom Jawaban + Umpan balik | kelompokkan / pilih kategori |
| kolom Cara baca/Romaji + teks Jepang | kartu ungkapan + suara + Romaji/Arti |
| T04 | tabel bertahap |
| T03 + daftar bernomor ≥3 langkah (bukan berlabel) | stepper: langkah muncul satu per satu |
| T16 + tabel berjudul kolom Blok | penyusun jikoshoukai (`js/jikoshoukai.js`): 5 blok isian → kalimat Jepang + romaji + arti, durasi, salin/unduh |
| T03/T06/T07/T08 tabel, atau daftar berlabel `**Judul:**` | kartu buka (kolom pertama yang hanya nomor tidak dipakai sebagai judul; nomor "1." di awal label tidak diulang) |
| paragraf `Pop-up "Judul" …` + tabel | tombol buka-tutup berisi tabel itu (kartu ungkapan tanpa syarat selesai), mis. "Baca usiamu" di B4-06 |
| T11 + paragraf "urutkan … (Bx-xx)" | urutkan langkah dari slide rujukan |
| T02 | pilih dulu, penjelasan terbuka setelahnya |
| T15 + kode B4-15 / B5-13 | latihan lisan 3 lapis (`js/lisan.js`): rekam + analisis Lapis 1 + daftar periksa Lapis 2 + profil/unduh Lapis 3 |
| T15 (slide lain, mis. B3-07) | perekam suara + daftar periksa |

Jadi, **mengubah isi naskah cukup lewat `tools/gen_data.py`**; widget ikut menyesuaikan selama judul kolom tetap.
Slide dengan widget baru tercatat selesai setelah semua widget-nya tuntas.

Susunan di kolom isi yang lebar (Des): kartu buka ≥3 berlabel pendek tiga kolom, ≥4 dua kolom (`kolomKartu`); kartu ungkapan
dua kolom, sangat pendek tiga kolom, daftar sangat pendek ≥7 (usia) empat kolom; pilah situasi dua kolom, tiga kolom bila ≥6 kartu
bertombol pendek; urutkan langkah: slot di kiri, pilihan di kanan; penyusun jikoshoukai: blok dua kolom; rangkuman (T17) dua kolom.
Paragraf `**Bagian A, …**` / `**Tahap B, …**` (B3-12, B5-08, B6-09) memecah slide menjadi **tab bagian** (`.ix-tabs`/`.ix-tp`): judul tab dari teks
tebal setelah koma (atur lewat `js/data/tampilan.js`), tab bercentang bila semua widget di dalamnya selesai (bagian tanpa widget: saat dibuka),
tombol "Bagian berikutnya" di akhir tiap tab. Semua widget tetap ada di halaman, jadi syarat selesai slide tidak berubah.

## Panduan navigasi (revisi ahli media butir 1)

**Kotak tugas "Supaya bisa lanjut"** (`js/interaktif.js`):
- Kontrak widget: `{html, tugas:{ik, teks}, bind(el, done, prog)}`. `tugas.ik` = nama ikon di `IK_TUGAS` (ketuk, dengar, pilih,
  buka, urut, geser, cocok, rekam, isi, cari, selesai); `tugas.teks` = satu kalimat arahan. `prog(k, n)` boleh dipanggil widget
  untuk melaporkan kemajuan (misalnya 2 dari 4 kartu); selalu dijaga `if (prog)` karena widget juga dipakai di luar slide.
- `kotakTugas(ws)` membangun kotak dari widget wajib di slide; ditaruh sebelum bagian yang memuat widget wajib pertama, atau
  sebelum `.ix-tabs`. `ikatTugas(root)` → `{prog(id,k,n), beres(id)}` memperbarui hitungan dan status tiap langkah.
- `MN_IX.ingatkan(root)` (dipanggil saat Lanjut terkunci ditekan) menggetarkan kotak, menandai langkah pertama yang belum
  selesai, lalu `tunjuk()` membuka tab/`details` tempatnya, menggulir bila di luar layar, dan menyorot 1,7 dtk.
  `MN_IX.tandaiLama(root)` dipakai untuk slide yang sudah pernah selesai.
- Tombol Lanjut terkunci di `bottombar` (`js/app.js`): `.btn.btn-kunci[aria-disabled=true]` + ikon gembok; klik ditangkap satu
  pendengar terdelegasi → `ingatkanLanjut(btn)` (gelembung `.kunci-gel`, role=status). `bukaKunci(nx)` melepas kunci.
- **Kelas `.kunci` sudah dipakai** untuk kutipan Kata Mutiara (huruf serif + 「). Jangan dipakai untuk hal lain; tombol
  terkunci = `btn-kunci`, status di Panduan = `pd-st tutup`, tiruan tombol = `pg-btn gembok`.

**Tur otomatis** (`js/tur.js`, `MN_TUR`):
- `cobaRak()` dipanggil dari `MN_APP.rakSiap()`; `cobaBab()` dari `scrBab` di slide materi (bukan sampul/rangkuman). Tur hanya
  jalan sekali: tanda di `MN_STORE.get().tur = {rak:1, bab:1}`. `ulang(jenis, rute)` dipakai halaman Panduan.
- Langkah = `{sel | fungsi kotak, judul, teks, sisi, gulir?, tetap?, gbr?}`. Sorotan `.tur-sorot` adalah kotak berbayang
  raksasa (200vmax) di atas bagian yang dijelaskan; kartu `.tur-kartu` memakai `zoom: var(--z)` sehingga posisinya dibagi `--z`.
- Buku di rak: `rak.html` menyediakan `MN_RAK_KOTAK(i)` → kotak layar buku ke-i (proyeksi Box3 lewat kamera), dibaca lewat
  iframe.
- Esc/Lewati menghentikan tur dan menyimpan tanda; panah kiri/kanan/Enter berpindah langkah; Tab berputar di dalam kartu.
  Selama tur aktif, pintasan keyboard aplikasi dimatikan (`MN_TUR.aktif()`). Level Rendah: kelas `tur-rendah` tanpa transisi.

**Halaman Panduan** (`js/panduan.js`, `MN_PANDUAN.mount(el, c, tab)`): `c` berisi pembantu dari `app.js` (`esc`, `ic`,
`sampulMini`, `navi`, `slideLink`, `S`, `bab`, `status`, `ikTugas`, `kesBab`). Tab memakai role=tablist dan panah; tab aktif
ditulis ke hash lewat `history.replaceState` (tanpa menggambar ulang). Status tahap dan kunci tautan contoh membaca `ST.status`.

## Penyusun jikoshoukai (T16, B4-14)

`js/jikoshoukai.js` (`MN_JIKO.widget`) dipanggil dari `interaktif.js`. Kalimat **tidak ditulis ulang di kode**: blok 3 dibaca dari tabel B4-07,
blok 4 dari B4-08 (kelebihan + dua contoh bukti), blok 5 dari B4-09, daftar kota dari tabel B4-14, tempat kerja dari paragraf "Kosakata tempat kerja" B4-07.
Mengubah naskah lalu `gen_data.py` otomatis mengubah pilihan. Yang tetap di kode: kerangka kalimat blok 1, 2, 4; cara baca usia 18–25 dan 1–5 tahun;
nama kota berbahasa Indonesia (kolom arti); konverter katakana → romaji (gaya naskah: koukou, juu); rumus durasi 0,27 dtk/karakter (patokan contoh Rani ±40 dtk).
Isian dan hasil disimpan di `MN_STORE.get().jiko` (`f` = isian, `hasil` = teks akhir) supaya bisa dipakai B4-15.

## Kuis bab (layar Jepang)

`scrKuis(n)` di `js/app.js` menggambar layar penuh `.screen.kj` lewat `show(html, { imersif: true, kelas: 'kuis-j' })` (tanpa kerangka
sidebar; body berkelas `kuis-j`). Tema per bab di `KUIS_TEMA` (latar `assets/bg/kuis_bN.webp`, jenis sinar, lapisan hiasan).
Status kuis di variabel `quiz` (`qs`, `i`, `ans[]`, `pick[]`, `runtun`, `intro`, `done`). Soal diambil `ambilSoal(b)`: bank 15 soal per bab (`b.kuis`), 10 soal per percobaan dengan jumlah per indikator dari `b.kuisSusun`
(ditetapkan di `tools/gen_data.py`, `SUSUN`, sesuai naskah), lalu urutannya diacak. Skor = tepat ÷ jumlah soal × 100; stempel ≥ 80. Alur tanpa menggambar ulang layar:
`kjJawab` (kelas + cap; tepat: `MN_HIASAN.ledak` + `hujan`, salah: `svg.kj-coret` + `.kj-papan.goyah`; `.kj-kilat` untuk keduanya; lembar `.kj-lembar` di frame berikutnya), `kjLanjut` (papan `.keluar`, lalu `outerHTML` papan baru),
`kjHasil` (papan diganti papan hasil; memanggil `ST.quiz`). `show()` hanya dipanggil saat masuk / Ulangi. Pintasan: A–D, Enter/→,
tombol apa pun melewati pembuka. Perpindahan ke/dari kuis memakai transisi `silang`.
`js/hiasan.js` (`MN_HIASAN.mulai(lapisan, elParalaks)`, `ledak(x, y, n)`, `hujan(n)`, `hembus(arah)`, `berhenti()`): satu kanvas `#hiasan`
(z-index 40, di bawah awan 50), sprite 64 px per bentuk+warna, ±25 hiasan; loop yang sama menggeser `.kj-latar` (paralaks).
Berhenti sendiri bila `.screen.kj` tidak tampil, saat tab tersembunyi, dan tidak berjalan saat animasi Rendah. Sedang: separuh hiasan, tanpa dorongan kursor dan paralaks latar (`penuh()` = `html.gerak-tinggi`); kunci `mulai` memuat level sehingga hiasan disusun ulang bila level berganti.

## Bank Kosakata dan Kartu Hafalan (GLB-03)

`js/kosakata.js` (`MN_KOSA.mount`) dipasang oleh `scrHal('GLB-03')` di `app.js`. Data: `D.bab[i].glos[]` = `{jp, ro, ar, kat, k}` yang dibuat
`tools/gen_data.py` dari tabel "Glosarium" di akhir naskah tiap bab (`k` = indeks slide pertama di bab itu yang memuat istilah, -1 bila tidak ada;
`kat` = kategori dari daftar `KAT_*` di gen_data.py, bawaan `wawancara`). Istilah yang sama di beberapa bab digabung (68 unik dari 77 baris).

Kartu hafalan memakai Leitner tiga kotak: kotak 1 tiap sesi, kotak 2 tiap 2 sesi, kotak 3 tiap 4 sesi; satu sesi 10 kartu; paling banyak 4 slot
dicadangkan untuk kartu kotak 2/3 yang waktunya tiba (kotak 3 didahulukan) supaya tidak tersisih oleh kotak 1 yang banyak di awal; berbintang didahulukan.
"Sudah tahu" naik satu kotak, "Belum tahu" kembali ke kotak 1. Progres di `MN_STORE.get().kosa = { box:{istilah:1|2|3}, star:{istilah:1}, sesi:n }`
(hanya di perangkat; ikut terhapus oleh "Hapus semua data"). Suara memakai `MN_IX.sayJa` (suara ja-JP perangkat) sampai ada rekaman.

## Latihan Pertanyaan Acak (GLB-04) dan perekam suara

`js/latihan.js` (`MN_LATIH.mount`) dipasang oleh `scrHal` (cabang yang sama dengan GLB-03). Data: `D.latih[]` = `{no, g (A–D), q{jp,ro,ar}, topik, acuan, inti, a{jp,ro,ar}, dari, mirip}`,
dibuat `tools/gen_data.py` dari empat tabel bank di dokumen Fitur Global. Contoh jawaban `a` diambil dari slide (peta `SUMBER` di gen_data.py: B4-10, B5-03…08, B2-10);
`mirip` terisi bila contoh berasal dari soal serupa (varian nomor 10–17, soal 2, 4, 5, 23, 25), dan layar menampilkannya sebagai "Contoh dari soal serupa".

- **Dengar:** suara pertanyaan (teks disembunyikan) → pilih satu dari 12 topik → benar/salah, teks, romaji, arti, contoh jawaban.
- **Jawab-rekam:** suara → hitung mundur 5 dtk → rekam otomatis (maks. 60 dtk) → analisis Lapis 1 + pemutar rekaman + contoh jawaban → "Perlu latih lagi" / "Sudah cukup".
- Jumlah 5/10/25, kecepatan Normal (0,85) / Pelan (0,6). Tidak dinilai. Soal yang perlu diulang tersimpan di `MN_STORE.get().latih.ulang`. Rekaman tidak disimpan.
- Tanpa mikrofon: peserta menjawab keras lalu langsung ke contoh jawaban. Tanpa suara Jepang di perangkat: teks pertanyaan ditampilkan.

`js/suara.js` (`MN_SUARA`) = perekam (MediaRecorder + AnalyserNode, cuplikan level tiap 0,1 dtk) dan **analisis Lapis 1** (durasi bicara, jeda ≥ 1 dtk, volume, gelombang SVG).
Dibuat terpisah agar T15 (B4-15, B5-13) bisa memakainya. `MN_IX.sayJa(teks, rate, onend)` kini menerima kecepatan dan callback selesai.

## Latihan lisan 3 lapis (T15: B4-15, B5-13)

`js/lisan.js` (`MN_LISAN.widget(kode, env)`) dipanggil dari `interaktif.js` untuk B4-15 dan B5-13; slide T15 lain (B3-07) tetap memakai perekam sederhana `W.record`.
Daftar langkah storyboard di dua slide itu (Persiapan, Lapis 1–3) disembunyikan; widget menggantikannya.

- **B4-15** (jikoshoukai): mode panduan "Teks penuh" (jikoshoukai dari B4-14 bila ada, jika tidak contoh Rani B4-10) atau "Hanya nama blok"; target 30–60 dtk, berhenti otomatis di 90 dtk; Lapis 2 = contoh Rani per blok + daftar periksa 7 butir.
- **B5-13**: tiga pertanyaan acak dari `D.lisan5` (tabel B5-04..B5-07, dibuat `gen_data.py`); target 10–30 dtk, maks. 60 dtk; Lapis 2 = contoh jawaban Rani + 4 butir daftar periksa.
- **Lapis 1** memakai `MN_SUARA.analisis(level, target)`. **Lapis 3**: ringkasan profil, "Unduh rekaman" (tiap rekaman satu berkas) dan "Unduh lembar rubrik" (.txt: hasil Lapis 1, centang peserta, kolom skor instruktur).
- Yang tersimpan hanya angka di `MN_STORE.get().lisan` (`jiko` dan `jawab[]`: durasi, jeda, volume, jumlah centang). Rekaman hanya ada selama slide dibuka. Rapor menampilkan "Profil Kesiapan Lisan" (formatif).
- Tanpa mikrofon: Lapis 1 dilewati; peserta berlatih dengar-tirukan lalu menekan "Selesai berlatih". Lanjut aktif setelah minimal satu rekaman (atau setelah "Selesai berlatih" tanpa mikrofon).

## Tips & Trik (GLB-05)

`js/tips.js` (`MN_TIPS.mount`) dipasang oleh `scrHal` (cabang FITUR yang sama dengan GLB-03/04). Data `D.tips[]` = `{tahap, no, tips, acuan, alasan}` dari tabel GLB-05 di dokumen Fitur Global (via `gen_data.py`).
Delapan kartu dalam rel geser CSS scroll-snap; tab Sebelum/Saat/Sesudah melompat ke kartu pertama tiap tahap; titik, tombol sebelumnya/berikutnya, dan panah keyboard.
"Pelajari" membuka slide acuan (`#/bab/N/K`) atau halaman fitur (GLB-04); tombol terkunci bila bab acuan belum terbuka (sebelum pre-test).
Kolom `Alasan` opsional: bila ditambahkan ke tabel naskah, `gen_data.py` memuatnya dan kartu menampilkannya.

## Simulasi: Mode Latihan, suara pewawancara, rekaman SIM-06

- **Mode Latihan** (tombol di pengantar SIM-00): `sim.mode = 'latihan'`. Tanpa timer, tanpa nilai: tidak menulis `S.sim` (Post-test tetap terkunci), ringkasan tersendiri (`scrSimLatEnd`). Tombol **Petunjuk Navi** menunjuk slide acuan momen (`m.acuan`); setelah memilih tampil tindakan terbaik + tautan pelajari.
- **Suara pewawancara**: tombol di gelembung ucapan + putar otomatis saat momen tampil (`MN_IX.sayJa`, suara ja-JP bawaan perangkat).
- **SIM-06** (hanya simulasi resmi): setelah memilih, kartu rekaman opsional `js/simrek.js` (target 30–60 dtk, tidak dinilai, tidak lanjut otomatis). Angka masuk `MN_STORE.get().lisan.sim06` dan tampil di Profil Kesiapan Lisan pada rapor.

## Pengaturan global (GLB-02, GLB-06)

`MN_STORE.set()` = `{ ro, ar, kec, gerak }` (Romaji dan Arti menyala bawaan; kecepatan `normal` | `pelan`). Kelas `no-ro` / `no-ar` dipasang di `<body>` oleh `show()` dan berlaku di semua layar.

**Level animasi** (revisi ahli media butir 2): `gerak` = `rendah` | `sedang` | `tinggi`; kosong = otomatis (Rendah bila
prefers-reduced-motion, selain itu Sedang); nilai lama `kurang` = Rendah. `terapkanGerak()` (app.js) memasang satu kelas
`gerak-<level>` di `<html>` (+ `gerak-kurang` untuk Rendah) saat muat, saat pilihan berubah (`kartuGerak()`/`ikatGerak()` di
Pengaturan), dan saat setelan perangkat berubah. `MN_APP.tingkatGerak()` mengembalikan level aktif. Semua modul membaca kelas ini,
bukan media query:
- CSS: aturan `.gerak-kurang …` (pengganti semua blok `@media (prefers-reduced-motion)`) dan blok "LEVEL ANIMASI" di akhir app.css
  untuk `.gerak-sedang` (Navi melayang, poster/kilau video, latar adegan, paralaks `--px/--py`, loop pembuka).
- JS: `gerakKurang()` (app.js), `gerakDikurangi()` (interaktif.js), `diam()`/`tingkat()` (gerak.js, juga `MN_GERAK.tingkat`;
  paralaks sampul/pita hanya Tinggi), `kurang()`/`penuh()` (hiasan.js), `penuh()` (panggung.js), `hemat` (tips.js).
- `rak.html`: skrip awal di `<head>` memasang kelas dari `parent.MN_APP.tingkatGerak()` (untuk layar muat); `terapGerak()` (saat muat
  dan setiap `MN_RAK_RESET`) memulihkan `K` dari `K_DASAR` lalu Rendah = konstanta gerak dikurangi + `REDUCED` (tanpa selam), Sedang =
  orbit kamera (`orbitAz/orbitEl`) 40 %.
Teks Jepang + romaji + arti diurai satu modul, `js/teksjp.js` (`window.MN_JP`, juga `module.exports` untuk uji di Node), dan dipakai di
materi, kuis bab, pre/post-test, dan simulasi (revisi ahli media 3 Des, lihat `docs/KEPUTUSAN.md`). Masukan = HTML yang sudah di-escape
(boleh berisi `<b>` dari `**tebal**`). Bentuk yang dikenali:
- A `「日本語」 (romaji, "arti")`, `「…」 (romaji. Arti)`, `「…」 (romaji)`; B kalimat/kata Jepang tanpa 「」 + kurung (`日本語。 (Romaji. Arti)`,
  `敬礼 (keirei, ojigi 30°)`); C `(マナー, manaa)` / `(先輩 senpai)`; D Jepang saja.
- Romaji dan arti dipisah dengan kutip; tanpa kutip, dengan jumlah kalimat (。！？) atau koma (、) di teks Jepang, lalu dicek pola suku kata
  romaji (`skorRomaji` ≥ 0,75) supaya keterangan berbahasa Indonesia seperti "(lalu duduk)" atau "(30°)" tidak ikut diwarnai.
- Keluaran: `sebaris` (paragraf, butir, umpan balik; kurung samar), `tumpuk` (satuan mandiri: sel tabel, judul kartu buka, pilihan
  jawaban; tiap ungkapan tiga baris Jepang/romaji/arti, potongan teks pendek jadi `.tl` label / `.tsep` "atau" / `.tn` catatan, prosa
  > 48 huruf tetap sebaris), `kutipan` (batang soal: ungkapan jadi kartu kutipan `.tri.kutip` di antara kalimat soal).
- Kelas: `.tj` Jepang, `.tri` pembungkus, `.tg` kurung (`.ro-saja`/`.ar-saja`), `.tk` kurung, `.tr` romaji, `.ts` pemisah, `.ta` arti,
  `.tc` catatan dalam kurung, `.tri-unit` satuan bertumpuk. Warna: Jepang mewarisi tinta, romaji `var(--tr, var(--c))`, arti
  `var(--ta, var(--arti))`; permukaan gelap (simulasi, panel soal berwarna, panel video) mengisi `--tr/--ta/--tk`.
- `interaktif.js`: `md()` = sebaris, `mu()` = tumpuk (sel tabel, judul kartu buka, pilihan aktivitas). `app.js`: `fmtStem` (kutipan),
  `fmtOpsi` (tumpuk), `fmtTeks` (sebaris), semuanya `{ tetap: true }`: soal, tes, dan simulasi tidak ikut tombol Romaji/Arti.
Tombol Romaji/Arti menyembunyikan `.tr`/`.ta` di `.tri:not(.tetap)`. Kartu ungkapan dan kosakata (`.ix-ro`, `.ix-ar`) memakai warna yang sama. Tombol Romaji/Arti ada di setiap slide materi dan di Pengaturan, bersama kecepatan suara. `MN_STORE.ok()` false bila penyimpanan ditolak peramban; beranda menampilkan pesan.

## Pemandu Navi dan Kata Mutiara (GLB-07)

`js/navi.js` (`MN_NAVI`):
- **Saran di beranda** (`saran()`, kartu `#navi-saran`, bisa ditutup, diingat per sesi untuk saran yang sama): pre-test belum → mulai pre-test; ada bab sedang dipelajari → "Lanjutkan Bab N dari …?"; bab belum bertempel dengan hasil pre-test terendah → "Stempel Bab N belum ada. Coba bab itu dulu?"; enam stempel → Simulasi; Simulasi selesai → Post-test; semua selesai → Rapor.
- **Petunjuk Navi** (`hint()`): tombol di aktivitas slide materi bertemplate T08/T10/T11/T12 yang punya widget; satu petunjuk yang menunjuk slide terkait (kode slide yang dirujuk di teks aktivitas, atau slide materi sebelumnya; slide pemantik menunjuk slide berikutnya). Tidak muncul di kuis, pre/post-test, dan Simulasi resmi; di Mode Latihan simulasi memakai `m.acuan`.
- **Kata Mutiara**: `D.mutiara` (tabel GLB-07 via `gen_data.py`, dicocokkan dengan kutipan di slide rangkuman). Kartu di slide rangkuman bergambar Navi dan bisa diketuk; halaman koleksi `#/hal/GLB-07` membuka kartu seiring stempel bab (mode uji membuka semua). Suara: `assets/audio/mutiara/B<bab>.mp3` bila ada, jika belum suara bawaan peramban (id-ID).
- Layar hasil kuis memuat reaksi Navi (senang bila lulus, menyemangati bila belum).

## Tata letak responsif (HP, tablet, laptop, landscape)

Acuan: canvas interface v2 (`sumber/desain-canvas/`: D_* laptop, L_* HP landscape). Aturannya ada di akhir `css/app.css`.

| Ukuran | Tata letak |
|---|---|
| HP tegak (<700px) | satu kolom, bilah Kembali/Lanjut menempel di bawah |
| Tablet tegak (700–1023px) | satu kolom (maks. 760px) dengan teks dan padding sedikit lebih besar |
| **HP landscape** (landscape, tinggi ≤ 520px) | bilah atas dipipihkan (52px); **Lanjut/Kembali pindah ke kolom kanan 132px** (`.screen.has-bar > .bottombar` jadi `position: fixed`); isi memakai sisa lebar |
| Landscape ≥ 640px lebar (HP, tablet, laptop) | **Simulasi dua kolom** (`.screen.sim-split`): ilustrasi kiri, pilihan di panel kanan; teks lebih besar di ≥ 1100px |
| ≥ 1024px | **kerangka laptop** (lihat bawah): header penuh lebar + sidebar navigasi di semua layar isi; Rapor dua kolom (`.rapor`) |
| ≥ 1100px | halaman fitur (`.screen.fitur`) lebih lebar, daftar 3 kolom |
| (dihapus Des) | panel kanan Navi (`.rpanel`) di slide materi; lihat "Kerangka slide materi" di bawah |

`show()` menambahkan kelas `has-bar` pada `.screen` yang punya anak `.bottombar` (lewat JavaScript, bukan `:has()`, agar jalan di Chrome Android lama). Layar sim memakai `sim-split` di markup `scrSim`.

**Pintasan keyboard** (di `app.js`, tidak aktif saat mengetik atau menu ☰ terbuka): ← sebelumnya, → berikutnya (bila tidak terkunci), spasi memutar suara narasi, 1–3 memilih tindakan di Simulasi. Kartu geser (GLB-05) memakai panah sendiri.

## Kerangka laptop (≥1024px)

Semua layar isi (slide bab, kuis, Pre/Post-test, Rapor, halaman fitur, Pengaturan) dibungkus `div.with-side` oleh `show()` di `app.js`; pembuka, rak, dan simulasi (layar imersif) tidak.
`.with-side` adalah grid: baris 1 = `header.appbar` (penuh lebar), baris 2 = `aside.side` (lebar `--sbw`, 272px; 76px saat ditutup) + `.screen` (mengisi sisa lebar dengan celah `--celah`, lihat "Layar lebar"). Layar pendek (tinggi ≤ 820px) memakai sidebar lebih rapat. Ukuran acuan: laptop Windows 1920×1080 dengan skala 150% ≈ 1280×720 px CSS.
Di bawah 1024px `appbar` dan `side` disembunyikan CSS, jadi tampilan HP tidak berubah; `.topbar` kolom dipakai di HP, disembunyikan di laptop.

- **`appbar(ws)`**: brand, breadcrumb (diambil dari `.topbar .sub/.title`), progres kursus "n/10 bagian" (`bagianSelesai()`: pre-test + 6 stempel + Simulasi + Post-test + Rapor dilihat → `S.raporLihat`), tombol Romaji/Arti, tombol audio (memutar `[data-speak]` pertama), chip nama.
- **`sidebar(cur)`**: Beranda, enam bab (badge warna bab, 済 bila selesai, % bila berjalan, gembok bila terkunci); bab aktif membuka daftar isinya (`pelajaran()`, tanpa kode slide): sampul, lalu satu baris per pelajaran (nama + n/total slide dibuka); hanya pelajaran yang sedang dibuka yang memperlihatkan judul slidenya; Evaluasi (Simulasi, Post-test, Rapor; terkunci sesuai syarat); Sumber belajar; Pengaturan. `cur` = `{bab,k}` di slide, `{bab}` di kuis, `{page}` di layar lain (`curDariHash()`).
- Tombol `.gt` (Romaji/Arti) diikat sekali di `show()` (header laptop dan baris di slide HP); jangan mengikatnya lagi di tempat lain agar tidak berubah dua kali.
- Menu ☰ (HP) ikut tertutup saat halaman berganti (`route()`); ikon menu kini berukuran 22px.

### Layar lebar: skala kerangka dan kolom adaptif (3 Des, revisi ahli media butir 4)

- Acuan rancangan = layar **1440×900**. `aturSkala()` di `js/app.js` (saat muat dan `resize`) menulis `--z` di `<html>`:
  `min(lebar/1440, tinggi/900)`, dibatasi 1–1,4, dibulatkan ke bawah 0,01. `.with-side` memakai `zoom: var(--z)`, jadi appbar,
  sidebar, dan isi membesar seragam seperti zoom browser (1920×1080 → 1,2). Dibatasi tinggi: slide yang muat di 1440×900 tetap muat.
  Layar ≤ 1440×900 tetap `--z` 1.
- Lebar kolom (sejak 4 Des): `.screen` di dalam `.with-side` tanpa `max-width`, jadi selalu mengisi kolom grid di samping sidebar
  (272 px terbuka, 76 px rel). Celah isi `--celah` (16 px sebelum zoom) dipasang sebagai padding kiri-kanan `.body` dan
  `.bottombar`. Variabel lama `--kol`/`--kol-lebar` dihapus. Tombol `.sd-togel` 28 px, menonjol 8 px dari tepi sidebar.
- Di dalam elemen ber-zoom satuan `vh` ikut dikali zoom, jadi setiap tinggi berbasis layar dibagi `--z`:
  tinggi `.with-side`, sidebar, `.screen`, `.soal`, video/adegan 16:9, figur ojigi.
- Posisi kursor dan `getBoundingClientRect()` dalam px layar; nilai px yang ditulis ke elemen ber-zoom dibagi zoom efektif
  (`el.currentCSSZoom`, cadangan `rect.width / offsetWidth`): sorot dan riak di `js/gerak.js`, FLIP `terbang()` di `js/interaktif.js`.
  Nilai rasio (paralaks `--px/--py`) dan `--vt-dx/dy` (di `<html>`, tidak ber-zoom) tidak perlu dikoreksi.
- Kuis bab, simulasi, pembuka, dan rak tidak ber-zoom (layar imersif yang sudah memakai vw/vh sendiri).
- B3-08 ojigi: tinggi figur `max(320px, 100vh/--z − 545px)` supaya figur + penggeser selalu terlihat di atas bilah bawah (1276×675) dan
  kosakata ikut muat di 1440×900 ke atas. Jalur post-test: nomor soal dalam grid `repeat(min(N,10), 34px)` (20 soal = 2 baris).

### Kerangka slide materi (Des, `scrBab` di `js/app.js`)

- Tanpa panel kanan: kolom isi selebar area di samping sidebar (celah 16 px). Urutan: **pita progres bab** (`petaBab`: aksara bab · "Pelajaran n dari m" + nama
  pelajaran · jalur titik per slide · persen dipelajari; satu baris di semua tinggi layar) → **judul** (`.sl-head`; label Aktivitas di atasnya,
  tombol **Dengarkan** `[data-speak]` di kanan bila slide punya narasi) → **kartu materi** (`.card[data-tpl]`) → Petunjuk Navi (aktivitas T08/T10/T11/T12)
  → **Kosakata di slide ini** (`.kosa-sl`, dari `D.bab[].glos` dengan `k` = indeks slide; ikut tombol Romaji/Arti) → catatan Mode uji.
- **Sampul bab**: hero warna bab (aksara; 4 huruf disusun 2×2, romaji aksara, durasi, Dengarkan pengantar, judul, pengantar, Navi menyapa) + kartu
  tujuan dan kartu pelajaran (bar + n/total slide per pelajaran). Muat satu layar 1276×675 kecuali bab dengan tujuan sangat banyak.
- **Pembuka kuis bab**: tanpa gelembung Navi; aturan mengulang ditulis di kartu ("Kalau belum mencapai 80, …").
- Kotak catatan naskah (`para()` di `js/interaktif.js`) tampil dalam tiga jenis: catatan/tips/Tahukah kamu (`.callout.tip/.info`, emas, ikon
  lampu), Hindari (`.callout.warn`, merah, ikon silang), kalimat kunci (`.kunci`, warna bab); "Keterangan/Catatan:" = teks kecil `.note`.
- Video dan adegan 16:9 dibatasi lebarnya oleh tinggi layar (`max(540px, (100vh/--z − 360px) × 16/9)`) supaya muat bersama judulnya.

- **T02 tabel 3 kolom berkolom pertama kosong** (sekarang hanya B1-02) dirender `W.versus`: dua panel berdampingan (layar terbelah), kalimat "Pertanyaan: …" dipindah ke atas panel, pilihan di dalam panel membuka kunci Lanjut.
- **T02 dua kandidat ber-durasi** (`**Kandidat X (±N detik):** …` + paragraf "Pertanyaan 1 … Pertanyaan 2 … — opsi · opsi"; sekarang hanya B4-02) dirender `W.vsDengar`: layar terbelah yang sama (`ikatSisi`), tiap panel berisi bar durasi, teks yang diucapkan (kandidat yang merujuk slide lain, mis. B4-10, mengambil kolom Bahasa Jepang/Romaji/Arti dari tabel slide itu), dan tombol Dengarkan (suara perangkat per blok, blok yang sedang diucapkan disorot; berhenti bila suara dipotong pihak lain atau slide ditinggalkan). Pertanyaan 2 (pilih lebih dari satu) muncul setelah kandidat dipilih; kunci Lanjut terbuka setelah kandidat + minimal satu alasan.

- **T08 adegan** (`W.adegan`, konfigurasi `ADEGAN` per kode slide di `js/interaktif.js`): babak berlatar `assets/bg/*.webp`, satu titik per babak (posisi dalam % gambar), teks kesalahan diambil dari naskah slide. Dipakai B3-02 dan B6-02 (dengan pertanyaan Ya/Tidak).
- **T08 rekaman** (`W.rekaman`): tabel berkolom Isi | Kesalahan utama | Umpan balik → pilih kesalahan utama per rekaman (B4-13).
- **T09 ojigi** (`W.ojigi`): figur SVG, badan atas `rotate(sudut 150 150)` diperbarui per frame dengan pegas ringan; busur `pathLength=45`.
- **Gerak**: `gerakDikurangi()` (interaktif.js) dan `gerakKurang()` (app.js) membaca kelas `html.gerak-kurang` (animasi Rendah; lihat "Pengaturan global"). Perpindahan alamat memakai View Transitions: `jenisPindah()` memilih maju/mundur/pudar/buka/tutup/silang, `denganGeser()` memasang
  `html[data-geser]` (+ kelas `vt-isi` untuk transisi isi, `vt-larut` untuk layar gelap) dan `--vt-dx/--vt-dy` agar isi lama tetap di
  posisi gulirnya. Nama transisi (isi, atas, samping, pita, bawah, panel, adegan) hanya dipasang selama transisi isi.
