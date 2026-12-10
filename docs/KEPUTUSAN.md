# Keputusan Desain — Mensetsu Navi (Kelompok 2, Kelas A)

Catatan keputusan yang sudah dikunci. Semua dokumen T1/T2 harus mengikuti ini.

**Status (24 Nov 2026):** rancangan T1 + materi difiksasi; GBIM, JM, flowchart berkode, dan storyboard selesai, dan semua rancangan sudah tersedia sebagai file Word (paket 00–13). Storyboard resmi = file Word format Pak Imbar (T2_Storyboard_Mensetsu_Navi_Format_Imbar.docx). Interface versi 2 di canvas Design (HP tegak, HP landscape, laptop). Layar pemilihan bab = rak buku 3D. Web v0.4 (kerangka + template interaktif + tampilan dirapikan) online di https://ianfahreza2005-hub.github.io/mensetsunavi/. Proyek dilanjutkan di Claude Code dari repo ini. Maskot resmi tim = Navi (ada di repo). Perubahan materi hanya dari masukan SME/dosen.

## Keputusan dasar
- **Judul:** Pengembangan Multimedia Pembelajaran Interaktif "Mensetsu Navi" sebagai Pelatihan Mandiri Wawancara Kerja Bahasa Jepang bagi Peserta LPK Tingkat N4
- **Sasaran (satu):** Peserta pelatihan LPK/PPKD calon pekerja ke Jepang, 18–25 tahun, lulusan SMA/SMK, bahasa Jepang setara N4.
- **Tujuan (satu, ABCD):** Diberikan simulasi wawancara kerja berbahasa Jepang dalam multimedia, peserta pelatihan LPK tingkat N4 mampu menerapkan tahapan mensetsu, mulai dari masuk ruangan, jikoshoukai, menjawab pertanyaan pewawancara, hingga menutup wawancara, sesuai etika dan budaya komunikasi kerja Jepang dengan capaian skor minimal 75.
- **Struktur:** Layar pembuka (GLB-00) → Pre-test → Bab 1–6 → Simulasi → Post-test → Rapor; fitur global GLB-01–07.
- **Output:** web PWA (GitHub Pages, bisa dipasang di HP dan dipakai offline setelah dibuka sekali), slide per slide, pola LMS, tanpa server sendiri; progres di localStorage, dan bila peserta masuk akun juga di Firebase (lihat "Akun & keamanan"). Zip tetap bisa jadi cadangan untuk laptop.
- Produk umum lintas bidang kerja; materi dikembangkan dari rancangan awal kelompok (T2 PMP 7: Modul 0–5).

## GBIM & JM (22 Nov)
- GBIM: format rancangan awal (No · TIK · Indikator · Pokok bahasan · Metode · Evaluasi · Pustaka). TIK 1–6 = Bab 1–6 (enam capaian T1); TIK 7 = penerapan utuh (pre-test, SIM-01–13, post-test, rapor). + komponen pendukung GLB-00–07 + ringkasan isi media.
- JM: format rancangan awal (No · Pokok bahasan · Judul · Uraian materi · Latihan/evaluasi), satu baris per pelajaran (P1–P5) dengan kode slide; dikelompokkan per TIK 1–7.
- Butir bank (post-test, 20 butir): Bab1 no.1–2, Bab2 3–5, Bab3 6–9, Bab4 10–13, Bab5 14–17, Bab6 18–20.
- **Pre-test dipersingkat jadi 10 butir (24 Nov, permintaan tim)**: butir no. **1, 3, 5, 6, 8, 12, 13, 15, 16, 18** (Bab 1:1, 2:2, 3:2, 4:2, 5:2, 6:1). Alasan pemilihan: semua bab terwakili proporsional; butir berdiri sendiri (tanpa audio/gambar; butir 14 = soal menyimak tidak dipakai); ragam jenis (situasi, konsep/fakta, penerapan, mendeteksi kesalahan); kunci seimbang (A3 B2 C3 D2). Post-test tetap 20 butir dan memuat 10 butir yang sama; **N-gain dihitung pada 10 butir yang sama** (pre-test lama 20 butir dihitung ulang pada 10 butir itu). Daftar butir ada di `tools/gen_data.py` (`PRE10`). Karena satu butir per bab (Bab 1 dan 6), peta kemampuan bab itu hanya 0% atau 100%.
  **Diputuskan tim: cukup 10 butir, tidak perlu menunggu persetujuan dosen/SME.** Dokumen rancangan (T1/GBIM/JM/Storyboard/Flowchart/Evaluasi Sumatif, naskah di `sumber/naskah/` dan paket Word) masih menyebut pre-test 20 soal (PRE-01–20); scene PRE-11–20 tidak lagi dipakai di aplikasi. Perbarui dokumen-dokumen itu bila perlu (dan buat ulang paket Word yang bersangkutan).

## Flowchart berkode (22 Nov)
- Isi: tabel simbol + tabel kode, flowchart utama, flowchart per bab (Bab 1–6, per pelajaran dalam kontainer), flowchart evaluasi, flowchart fitur global.
- Pola tiap bab: Menu → Sampul → P1…Pn → Rangkuman → Kuis → Hasil → "Skor ≥ 80?" ya: Stempel → Menu; tidak: slide remedial → ulangi kuis (10 soal acak baru).
- Kode scene evaluasi baru: PRE-00 petunjuk, PRE-01–20 soal, PRE-21 hasil; SIM-00 pengantar, SIM-01–13 momen (Fase A 01–02, B 03–05, C 06, D 07–12, E 13), SIM-14 transisi penilaian, SIM-15 pembahasan; POST-00, POST-01–20; RAP-01–03. Mode Latihan simulasi tanpa timer/nilai.
- Fitur global: menu ☰ → GLB-01/03/04/05/Pengaturan (GLB-02, 06) → kembali ke slide asal.
- Kotak garis putus = layer/kartu dalam slide (B3-07, B6-08).

## Storyboard (23 Nov, format Pak Imbar)
- Wajib mengikuti template dosen (Kunto Imbar), sama dengan susunan di T2 PMP 7 / Versi 3: tabel identitas, judul "STORYBOARD - NON LINEAR", lalu kartu per scene: Scene | Treatment, Visual, Narasi/Dialog, Suara | Interaksi (Normal/Hover/Hit/Swipe/Drag/Drop/Show), Catatan; kotak biru muda, label biru.
- File resmi: T2_Storyboard_Mensetsu_Navi_Format_Imbar.docx (±105 hlm A4, 114 scene, kode sama dengan flowchart), kartu urut alur peserta. Narasi/Dialog lengkap dari naskah; kuis memuat kisi-kisi + pokok soal; SIM-01–13 punya tabel "Pilihan tindakan".
- **Versi 3.0 (10 Des 2026):** `sumber/rancangan/04_T2_Storyboard_Mensetsu_Navi_Format_Imbar.docx` disesuaikan dengan produk v0.4 (±134 hlm, 119 scene). Format Pak Imbar tetap; isi materi tidak berubah. Ditambah tabel "Ketentuan umum tampilan dan interaksi" (berlaku untuk semua scene), kolom Swipe "-" (khusus laptop), Suara memuat status rekaman, PRE-01 s.d. PRE-10, rapor satu halaman (RAP-01–03 = bagian dasbor), SIM-14/15 satu layar hasil, dan scene baru GLB-08 Masuk/Daftar, GLB-09 Akun & Privasi, GLB-10 Admin, GLB-11 Panduan, GLB-12 Tur (belum ada di flowchart 03). Skrip pembuatnya tidak disimpan di repo; untuk revisi berikutnya edit Word-nya langsung.
- Doc Claude storyboard (https://claude.ai/artifact/2JqbRfuDNc9ffXL4FfxD32) = arsip kerja (Sketsa Visual T01–T21, 13 butir cek SME).
- Simulasi: さくら食品, 田中さん; Trust Meter mulai 50 (+10/0/−10, hanya visual); ekspresi akhir ≥70/40–69/<40; pembahasan di SIM-15. SIM-01–13 tanpa Kembali/Lanjut.
- Kartu hafalan GLB-03 = panel khusus, bukan T12.

## Paket Word rancangan (24 Nov)
- 14 file, nama berurut: 00 T1 · 01 GBIM · 02 JM · 03 Flowchart · 04 Storyboard · 05–10 Materi Bab 1–6 · 11 Evaluasi Sumatif · 12 Fitur Global · 13 Pola Penyajian LMS (+ zip Rancangan_Mensetsu_Navi_Word.zip).
- Format: A4, margin 2,5 cm, Times New Roman 12 (tabel 10), huruf Jepang MS Mincho, judul tengah + baris "Kelompok 2 · Kelas A · Pengembangan Multimedia Pembelajaran · tanggal", nomor halaman; GBIM dan JM landscape. Isi sama persis dengan doc Claude masing-masing; tautan antar-doc Claude jadi teks biasa, tautan rujukan luar tetap aktif.
- Flowchart memakai ekspor Word bawaan doc (gambar diagram ikut); T1 dan Storyboard = file Word yang sudah ada.

## Interface (23 Nov, versi 2)
- Canvas Design: https://claude.ai/artifact/8FStnVa3AWxDQ3a2inisis
- Isi canvas: panduan gaya v2 + komponen maskot; 12 layar HP tegak 390×844; 3 layar HP landscape 844×390 (L1 kartu ungkapan, L2 video peragaan B3-04, L3 momen simulasi); 5 layar laptop Windows/Mac 1440×900, layout fluid (D0 pembuka, D1 beranda, D2 slide materi B3-07 dengan sidebar daftar isi + panel kosakata, D3 simulasi, D4 rapor lengkap).
- Gaya v2: indigo 藍 #2A4B8D, tinta #16213E, latar washi #F7F3EC, sakura #E07A93, emas #F2B84B; tepat/kurang tepat/salah hijau/kuning tua/merah; hanko #C0392B "済". Pola ombak seigaiha + kelopak sakura sebagai ciri khas; kartu putih sudut 22 px dengan bayangan lembut; tombol ≥48 px sudut 16 px. Ilustrasi kantor (pintu, jendela, tanaman, meja Tanaka-san) di sampul bab dan simulasi.
- Warna per bab: 1 indigo #2A4B8D, 2 teal #0E7470, 3 mawar #B0436A, 4 jingga tua #A8650F, 5 ungu #5B46A8, 6 hijau #23784A; Simulasi #1E2A47; Post-test & Rapor #7B3F2B.
- Laptop: sidebar daftar isi per bab/pelajaran, pintasan keyboard (← → spasi; 1–3 di simulasi). Landscape: tombol Lanjut/Kembali pindah ke kolom kanan.
- Maskot di canvas masih komponen sementara (Mascot.dc.html); maskot resmi tim = **Navi** (cowok chibi berjas biru tua, dasi merah, rambut ungu; 23 pose/ekspresi di repo assets/mascot: exp_*, pose_*, act_*). Canvas perlu diganti ke Navi.

## Gaya v3 (24 Nov, menggantikan warna Gaya v2)
- Arah: kalem, Jepang, rapi modern. Palet dari warna tradisional: 漆黒 shikkoku #14171F (teks), 月白 geppaku #EEECF1 (latar), 茜 akane #B3282F (hanko 済, aksen), 藍 ai #0F4C81 (warna utama), 鉄紺 tetsukon #0E2A47 (permukaan gelap: bilah atas laptop, pembuka, simulasi).
- Warna bab: 1 藍 #0F4C81 · 2 青碧 #17706B · 3 茜 #B3282F · 4 黄土 #9A5A12 · 5 江戸紫 #5E4391 · 6 千歳緑 #2D6A45; Simulasi 鉄紺 #0E2A47; Post-test & Rapor 弁柄 #7E3420. Semua lolos WCAG AA (teks putih di atas warna ≥5,4:1; warna di atas latar ≥4,6:1).
- Huruf: judul Poppins, isi Plus Jakarta Sans, teks Jepang Zen Kaku Gothic New, kanji besar Shippori Mincho.
- Pola 波 (garis ombak) di permukaan gelap. Gerak halus (`js/gerak.js`): isi layar muncul bertahap, judul terisi warna, angka skor menghitung naik, sorot cahaya mengikuti kursor di kartu, riak saat tombol ditekan, Navi melayang. Banyaknya diatur level animasi di Pengaturan (lihat Revisi ahli media butir 2): Rendah mematikan semuanya, Navi melayang hanya di Tinggi.
- Dokumen T2/storyboard dan canvas interface masih memakai warna v2; perbarui saat ekspor gambar berikutnya.

## Logo (25 Nov)
- Nama produk tetap **Mensetsu Navi 面接ナビ** (tanpa nama tambahan).
- Logo: Navi setengah badan (jempol + map CV) di lingkaran bermotif seigaiha, bintang kompas di atas cincin (Navi = penunjuk arah), cap merah 面 di kanan bawah (sama dengan cap 済 aplikasi). Tulisan MENSETSU / NAVI / 面接ナビ tebal, tanpa huruf tipis. Gaya vektor satu warna; warna 鉄紺 #0E2A47, putih, 茜 #B3282F.
- Dua model: **tegak** (emblem di atas, tulisan di bawah) dan **mendatar** (emblem di kiri, tulisan di kanan), plus **ringkas** (mendatar dengan tulisan setinggi emblem, untuk ukuran kecil) dan emblem saja. Masing-masing versi putih (latar gelap) dan navy (latar terang).
- Penempatan: tegak di layar pembuka (menggantikan judul teks dan Navi melambai), ringkas putih di bilah atas, ringkas navy di header rak, favicon, dan ikon aplikasi 192/512.
- Sumber dan cara membuat ulang: `sumber/logo/README.md`.

## Layar pembuka hidup (30 Nov)
- Permintaan pemilik: layar pembuka (GLB-00) jangan diam; logo, maskot, dan latar bergerak berulang dan bereaksi ke kursor.
- Dibuat sebagai **animasi langsung (SVG + CSS + JS), bukan file video**: bisa bereaksi ke kursor, tetap tajam di layar Retina, ringan untuk PWA offline (±96 KB), dan bisa dimatikan lewat animasi Rendah. Kalau perlu versi video (presentasi/promosi), rekam dari animasi yang sama.
- Logo tegak dipecah jadi lapisan (`assets/logo/logo-hidup.svg`, dibuat `sumber/logo/buat_logo.py`): alas, isi maskot di balik jendela bulat, cincin, bintang, cap 面, dan 16 huruf. Saat diam susunannya sama persis dengan `logo-tegak-putih.svg`.
- Urutan: **intro sekali** ±2,6 dtk (cincin tergambar komet cahaya → maskot naik ke jendela → bintang berkilat → cap 面 dihentak, emblem berguncang → huruf naik → tagline) lalu **loop diam** (emblem melayang dan berayun, maskot bernapas, bintang berkilau tiap ±5 dtk, kilau kaca menyapu tiap ±8,5 dtk, huruf bergelombang tiap 9 dtk, cap ditekan tiap 11 dtk, cahaya latar bergeser, garis ombak mengalir, bintang kecil berkelip, riak air sesekali).
- Reaksi: emblem menoleh (miring 3D) ke arah kursor dan lapisan bergeser menurut kedalaman; pola seigaiha menyala di sekitar kursor; klik di panel = riak + percikan bintang; kursor menyentuh emblem = maskot melompat + bintang berputar; klik emblem = cap ikut ditekan. Kolom nama disentuh/diisi: maskot menyapa dalam balon (「はじめまして！」 → 「Raniさん、よろしく！」 + "Salam kenal, Rani!"). Balon bersifat hiasan (aria-hidden).
- Pengecualian prinsip "gerak berulang dibatasi": hanya layar pembuka yang punya gerak sekitar terus-menerus, dibuat pelan dan samar. Animasi Rendah mematikan semuanya: logo diam utuh, tanpa intro, paralaks, riak, atau loop. Sedang: intro, emblem melayang, cahaya dan ombak saja; Tinggi: semua loop, kursor, dan riak.
- Kinerja (diukur 30 Nov, 1440×900 @2x): saat diam ±1 % waktu utas utama; saat kursor bergerak ±2 ms/frame. Semua gerak transform/opacity; lapisan yang digeser JS memakai `will-change: transform` supaya tidak di-raster ulang.

## Khusus laptop & Mac (24 Nov)
- Atas permintaan pemilik repo, semua tampilan HP, tablet, dan HP landscape dihapus sementara. Tata letak laptop
  (bilah atas, sidebar) berlaku di semua lebar; `html { min-width: 1024px }`, dan `index.html` memakai
  viewport `width=1280` sehingga HP menampilkan versi laptop yang diperkecil.
- Uji tampilan cukup di laptop: 1276×675 (laptop Windows 150%) dan 1440×900.

## Video & sidebar (1 Des)
- Video macet di 0:00 sampai halaman dimuat ulang: penyebabnya service worker (unduhan salinan penuh bersamaan dengan pemutaran,
  potongan dari cache dibaca utuh lewat arrayBuffer, cache video terhapus tiap versi). Kini video yang belum tersimpan tidak dicegat;
  salinan offline diunduh setelah video selesai ditonton ke cache tetap `mn-video-1` (naikkan angkanya bila isi video diganti) dan
  dilayani per potongan lewat Blob.slice. Pemutar memuat ulang sekali bila 7 dtk belum berjalan; gagal lagi: Coba lagi / tab baru.
- Sidebar: sampul buku mini per bab (+ bilah progres, cap 済, gembok), sampul buku Simulasi (模擬面接) dan Post-test/Rapor (修了/成績),
  ubin ikon berwarna untuk sumber belajar.
- Sidebar bisa ditutup (rel 76 px: sampul & ikon, judul lewat title) lewat tombol bulat di tepi sidebar atau tombol [; disimpan di
  localStorage `mn-sisi`, kelas `html.side-tutup`; perpindahan memakai View Transitions.
- Petunjuk pre/post-test (dirombak 3 Des atas permintaan pemilik repo): panggung pembuka yang mengajak, dengan chip "Langkah 1"
  (post-test: "Langkah terakhir"), judul besar berstabilo kuning, kalimat hook ("Seberapa siap kamu menghadapi mensetsu?" /
  "Saatnya menunjukkan hasil belajarmu!"), tombol Mulai putih berdenyut, chip info (jumlah soal, menit, pengaruh ke nilai), dan
  "Perjalanan belajarmu" empat langkah dengan penanda "Kamu di sini". Di bawahnya "Yang diukur" dua kolom, cara mengerjakan dalam
  tiga kartu ikon, dan Navi dalam kotak dialog bergaya visual novel (papan nama Navi ナビ, teks dan tombol Mulai kedua sebaris;
  tombol Dengarkan dihapus atas permintaan pemilik repo karena teksnya sudah tertulis).
  Muat satu layar di 1276×675 (sidebar terbuka maupun tertutup). Teks naskah PRE-00/POST-00 diganti kalimat hook; faktanya sama.

## Layar muat rak (2 Des, revisi atas contoh video pemilik)
- Meniru layar muat kartun: tokoh terbang di atas bilah progres dan ikut maju bersama isinya. Tokohnya kepala Navi saja
  (`assets/navi/kepala_yakin.webp` saat memuat, `kepala_senang.webp` saat selesai), dipotong di garis dagu dan diberi tepi
  stiker putih supaya tidak ada potongan kasar; dibuat ulang dengan `sumber/maskot/buat_kepala.py`.
- Latar langit biru muda (bukan krem) dengan awan dan kelopak bergerak ke kiri: kesan Navi terbang ke kanan.
- Bilah: pil bergaris tepi 藍 #0F4C81, isi bergaris miring yang bergerak; tanpa angka persen, tulisan status + tiga titik.
- Progres lewat transisi CSS: saat menunggu huruf (0→0,18, 2,6 dtk) dan gambar latar (→0,95, 1,8 dtk) Navi terus merayap,
  buku per buku 0,22→0,80. Selesai: wajah senang + percikan kelopak, jeda 380 ms, Navi melesat keluar, layar memudar.
- Kartu saran Navi di beranda ditahan sampai rak memanggil `MN_APP.rakSiap()` (cadangan 9 dtk), supaya tidak menutupi layar muat.
- Animasi Rendah: awan, kelopak, garis angin, dan goyangan mati; bilah dan Navi tetap, perpindahan progres 0,2 dtk.

## Akun & keamanan (4 Des)
Permintaan pemilik: peserta bisa masuk dengan Google atau email, email dibuktikan lewat email verifikasi, email terdaftar
langsung masuk, email baru wajib daftar dulu, dan ada daftar semua pengguna beserta perannya. Keputusan (pemilik "ikut saran"):
- **Layanan:** Firebase (proyek `mensetsu-navi`, paket Spark gratis), Authentication + Cloud Firestore lokasi Jakarta
  (asia-southeast2). SDK compat 13.4.0 disimpan lokal di `vendor/`; Firestore baru dimuat setelah masuk. Konfigurasi web
  Firebase memang publik; keamanan dijaga `firestore.rules`. Kunci rahasia/akun layanan tidak pernah dipakai atau disimpan.
- **Cara masuk:** Google, atau email + kata sandi (min. 8 karakter). Alur email: tulis email → bila sudah terdaftar langsung
  kata sandi, bila belum formulir daftar. Pengecekan "sudah terdaftar?" lewat indeks `emails/{sha256(email)}` (Auth
  menyembunyikannya karena perlindungan enumerasi email). Ada Lupa kata sandi.
- **Verifikasi email wajib:** akun email yang belum verifikasi hanya bisa melihat layar Cek emailmu (diperiksa otomatis tiap
  5 detik, kirim ulang dengan jeda 60 detik). Akun Google sudah terverifikasi, tetapi masuk pertama kali wajib melengkapi profil.
- **Data daftar:** nama lengkap, nama panggilan, email, kata sandi, asal LPK (opsional), dan centang persetujuan data yang
  menautkan halaman Data & privasi (`#/privasi`). Versi persetujuan disimpan (`setuju.versi`).
- **Peran:** Peserta (data sendiri), Instruktur (melihat semua profil & progres), Admin (melihat semua + mengubah peran).
  Admin pertama = akun Google pemilik, diatur manual di console Firestore (`users/{uid}.peran = "admin"`) supaya tidak ada
  email di repo. Halaman Admin `#/admin`: ringkasan jumlah, cari, saring peran, tabel (nama, email, peran, cara masuk,
  verifikasi, LPK, tanggal daftar, terakhir aktif, pre, stempel, simulasi, post), unduh CSV. Hapus akun lewat console.
- **Tanpa akun tetap ada** ("Coba tanpa akun"): progres hanya di perangkat. Saat membuat akun, progres tamu ikut dipindah.
- **Sinkron progres:** salinan lokal tetap utama (bisa offline); dikirim ke akun 3 detik setelah perubahan terakhir dan saat
  halaman ditutup. Saat masuk, salinan yang lebih baru menang. Keluar: progres disimpan ke akun lalu dihapus dari perangkat.

## Revisi ahli media (3 Des)
Masukan ahli media (4 butir) dikerjakan berurutan 3 → 4 → 2 → 1; setiap butir diterbitkan lalu dicek pemilik sebelum lanjut.
Jawaban pemilik: tangkapan layarnya diambil pada zoom 100% (±1920×1080, jadi ukuran ini ikut diuji); tur panduan tampil otomatis
sekali; animasi bawaan **Sedang** dengan tiga pilihan (Rendah/Sedang/Tinggi); arti memakai abu tinta asal kontrasnya pas. Semua
harus rapi, menarik, nyaman, dan tidak membebani kognitif peserta.

1. **Teks Jepang, romaji, arti (butir 3, selesai).** Satu aturan di semua layar (materi, kuis bab, pre/post-test, simulasi),
   dibuat oleh `js/teksjp.js`:
   - Jepang = tinta gelap tebal (Zen Kaku Gothic New 700); romaji = warna bab, tebal 600; arti = abu tinta `--arti` #5A6072,
     tebal 500; kurung dan pemisah samar. Kontras romaji minimal 4,6:1 (Bab 4 di atas warna muda bab), arti minimal 5,0:1.
   - Di dalam kalimat, ungkapan tetap sebaris. Di satuan mandiri (pilihan jawaban, sel tabel, judul kartu buka) ungkapan ditumpuk
     tiga baris tanpa 「」 dan tanpa kutip. Di batang soal, ungkapan menjadi kartu kutipan di antara kalimat soal.
   - Permukaan gelap: simulasi (romaji biru langit #9CC8F2, arti #C3C6D0), panel soal pre/post-test (kartu kutipan putih; romaji
     di luar kartu memakai warna bab yang dimudakan), panel video VS.
   - Soal, tes, dan simulasi selalu tampil utuh (tidak ikut tombol Romaji/Arti) karena ungkapannya bagian dari soal.
   - Kosakata soal dan kartu kosakata ikut aturan yang sama (sebelumnya Jepang berwarna bab dan romaji hitam).
   - Layar pendek: setelah menjawab kuis, papan digulir sehingga semua pilihan terlihat di atas lembar penjelasan.
2. **Tata letak layar lebar dan sidebar adaptif (butir 4, selesai).**
   - Acuan tampilan = 1440×900 (yang sudah disetujui). Di layar lebih besar seluruh kerangka belajar (bilah atas, sidebar, isi)
     diperbesar seragam seperti zoom browser, dibatasi tinggi layar supaya slide yang muat di 1440×900 tetap muat:
     1920×1080 = 1,2×. Huruf, kartu, dan aktivitas ikut membesar; tidak ada lagi isi kecil yang mengambang.
   - **Revisi lanjutan (4 Des, permintaan pemilik):** kolom isi selalu mengisi seluruh area di samping sidebar, baik sidebar
     terbuka maupun rel, di semua ukuran laptop. Celah isi ke tepi sidebar dan ke tepi kanan layar hanya 16 px (1920×1080: ±19 px
     layar; sebelumnya 98–118 px). Bilah bawah selebar kolom, tombol Kembali/Lanjut sejajar tepi isi. Tombol bulat buka/tutup
     sidebar diperkecil (28 px) dan hanya menonjol 8 px supaya tidak menempel ke pita atau kartu. Ukuran huruf tidak berubah;
     paragraf panjang tetap dibatasi 80 karakter per baris supaya nyaman dibaca.
   - Kuis bab, simulasi, pembuka, dan rak tidak ikut (layar imersif yang sudah memenuhi layar).
   - B3-08: figur ojigi dibatasi tinggi layar sehingga figur dan penggesernya selalu terlihat di atas bilah bawah (1276×675;
     sejak kotak "Supaya bisa lanjut" figur di layar setinggi ≤ 700 px diperkecil lagi supaya kakinya tidak tertutup);
     di 1440×900 ke atas kosakata slide ikut muat tanpa gulir.
   - Jalur post-test: 20 nomor soal disusun dua baris berisi 10 sehingga catatan di kanan tidak terjepit.
3. **Pengaturan animasi Rendah/Sedang/Tinggi (butir 2, selesai).**
   - Kartu "Animasi" di Pengaturan: tiga pilihan (bisa dipilih dengan panah), keterangan level terpilih di bawahnya, berlaku
     langsung di semua halaman termasuk rak. Bawaan **Sedang**; bila perangkat meminta gerak dikurangi (prefers-reduced-motion)
     dan peserta belum memilih, otomatis **Rendah**. Pilihan peserta selalu menang. Setelan lama "Kurangi gerak" terbaca Rendah.
   - **Rendah**: tanpa geser, membesar, melayang, denyut, dan hiasan bergerak; pindah halaman dan masuk buku cukup pudar singkat;
     kamera rak diam; kuis tanpa kelopak; pembuka diam utuh. Pudar dan perubahan warna tetap supaya isi tidak meloncat.
   - **Sedang**: gerak yang memberi umpan balik dan kesinambungan tetap (geser antarslide dan sidebar, masuk buku selam 3D + awan,
     isi muncul bertahap, sorot kursor, riak, angka menghitung, denyut ajakan, pembuka dan efek jawaban kuis). Hiasan yang terus
     bergerak di sekitar isi dikurangi supaya tidak membebani: Navi diam, poster video dan latar adegan diam, tanpa paralaks
     kursor, kamera rak 40 %, kelopak kuis separuh tanpa menghindar kursor dan latar kuis tidak mengikuti kursor, pembuka hanya
     intro + emblem melayang + cahaya dan ombak.
   - **Tinggi**: semua efek seperti sebelum 4 Des (Navi melayang, poster dan kilau video, latar adegan bergerak pelan, paralaks
     kursor, kamera rak penuh, kelopak penuh yang menghindar kursor, pembuka dengan semua loop, kursor, dan riak).
4. **Panduan navigasi dan materi (butir 1, selesai).** Tiga lapis, dari yang paling dekat dengan peserta:
   - **Kotak "Supaya bisa lanjut"** di setiap slide beraktivitas (menggantikan baris arahan kecil): ikon jenis aktivitas
     (ketuk, dengar, pilih, buka, urutkan, geser, cocokkan, rekam, isi, cari) + langkah yang harus dikerjakan. Slide dengan
     beberapa aktivitas memberi nomor per langkah; menekan langkah menggulir dan menyorot bagiannya. Hitungan berjalan
     (misalnya 2/4) diisi dari widget lewat `prog(k, n)`. Selesai: kotak berubah hijau, cap centang, "Selesai! Tombol Lanjut
     sudah terbuka." Slide yang pernah diselesaikan menampilkan "sudah kamu selesaikan, boleh dicoba lagi".
   - **Tombol Lanjut terkunci** bergembok dan tetap bisa ditekan: bila ditekan (atau panah kanan) sebelum aktivitas selesai,
     tombol bergoyang, gelembung "Belum bisa lanjut. Selesaikan dulu bagian yang disorot" + sisa hitungan muncul 3,6 dtk, kotak
     tugas bergetar, dan langkah pertama yang belum selesai disorot. Di pre/post-test: "Pilih satu jawaban dulu." Saat aktivitas
     selesai, gembok lepas dan tombol berdenyut sekali.
   - **Tur otomatis sekali** (`js/tur.js`): rak (6 langkah: sapaan Navi, buku Bab 1, daftar bab, stempel, saran Navi, menu)
     saat rak pertama kali siap, dan bab (6 langkah: daftar isi, pita progres, Romaji/Arti/suara/Panduan, kotak tugas, Kembali
     dan Lanjut, kuis dan stempel 済) saat pertama kali membuka slide materi. Layar digelapkan kecuali bagian yang dijelaskan;
     kartu tur berpanah ke bagian itu, ilustrasi kecil di langkah kotak tugas dan kuis. Bisa dilewati (Esc atau "Lewati"),
     dikendalikan panah/Enter, fokus tidak keluar kartu. Tanda sudah dilihat disimpan di progres (`tur.rak`, `tur.bab`).
   - **Halaman Panduan** (`#/panduan`, `js/panduan.js`): dibuka dari tombol ? di bilah atas, sidebar, dan menu. Tiga tab:
     **Alur belajar** (empat tahap Pre-test → Bab 1–6 → Simulasi → Post-test dan Rapor dengan sampul mini dan status peserta
     saat ini, lalu isi satu bab dalam 4 langkah bergambar); **Tombol dan layar** (14 tombol dengan tiruan kecilnya + pintasan
     keyboard); **Aktivitas** (sepuluh jenis aktivitas dengan ikonnya, cara mengerjakan, dan tautan contoh ke slide; terkunci
     bila babnya belum terbuka). Dua tombol mengulang tur rak dan tur bab kapan saja.
   - Beban kognitif dijaga: tur maksimal 6 langkah satu kalimat pendek tiap kartu; panduan per tab, bukan satu halaman panjang;
     kotak tugas hanya di slide yang memang terkunci. Level animasi Rendah: tur tanpa geser, gembok tanpa goyang (kedip warna).

5. **Tujuan pembelajaran dan JP (8 Des, dari catatan konsultasi resmi).** Catatan konsultasi ahli media (Kamis, 3 Des) memuat lima
   masukan: (a) panduan penggunaan multimedia, (b) kursor rak buku jangan terlalu sensitif, (c) hiragana, romaji, dan arti diberi jarak,
   (d) kalkulasikan JP Mensetsu Navi, (e) tujuan pembelajaran dimasukkan. (a) = butir 1, (c) = butir 3, (b) sebagian lewat kamera rak
   yang lebih lembut di animasi Sedang/Rendah (butir 2). Butir 4 (layar lebar) berasal dari pemilik repo, bukan ahli media.
   (d) dan (e) dikerjakan sebagai tab pertama halaman Panduan, **Tujuan dan waktu** (bawaan saat `#/panduan` dibuka):
   - Tujuan umum (ABCD) dan TIK 1–7 disalin apa adanya dari GBIM (`sumber/naskah/gbim.md`), tiap TIK dengan sampul mini bab;
     kartu nilai minimal lulus 75 (50% Simulasi + 50% Post-test). Bila GBIM berubah, ubah juga konstanta di `js/panduan.js`.
   - Alokasi waktu: **1 JP = 45 menit**, total ±111 menit = 3 JP. JP 1: pre-test ±8 + Bab 1–3 (±40); JP 2: Bab 4–6 (±41);
     JP 3: simulasi ±15 + post-test dan rapor ±15 (±30). Durasi bab dibaca dari `dur` di data; pre-test ±8 sesuai petunjuk tes
     (10 soal), simulasi dan post-test dari GBIM. Ditulis sebagai contoh pembagian; urutan bab tetap bebas.

## Panduan, tab Tentang (9 Des)
Arahan dosen Pertemuan 11: Panduan memuat peta konsep, referensi, dan identitas pengembang. Dikerjakan sebagai tab kelima
halaman Panduan (`#/panduan/tentang`, `js/panduan.js`):
- **Peta konsep**: akar Mensetsu → tiga kelompok menurut urutan wawancara (Dasar: Bab 1–2; Saat wawancara: Bab 3–5;
  Penutup: Bab 6) → tiap bab dengan pelajarannya (dibaca dari `lessons` di data) → Simulasi Mensetsu → Post-test dan Rapor.
- **Referensi**: rujukan materi dan rujukan pengembangan media, APA 7, sama dengan Daftar Pustaka laporan akhir. Rujukan
  "Mariana, Malihah, dan Sukmayadi (2026)" tidak dicantumkan karena sumbernya belum ditemukan (9 Des); tambahkan bila tim
  menemukan sumber aslinya. Judul Goji (2018), JETRO (2019), dan JETRO (t.t.) disesuaikan dengan dokumen aslinya.
- **Identitas pengembang**: Kelompok 2 Kelas TP A 2024 dengan **nama dan NIM tiga anggota** (keputusan pemilik repo, 9 Des;
  pengecualian dari aturan privasi umum, hanya untuk identitas pengembang), dosen pengampu, mata kuliah, institusi, model
  pengembangan, dan sasaran. Nama responden dan ahli media tetap tidak dicantumkan di produk atau repo.

## Kuis bab 10 soal (2 Des)
Permintaan pemilik repo: setiap kuis bab ditambah 5 soal baru yang sesuai materi tim, jadi kuis berisi 10 soal.
- Bank soal tiap bab 15 butir (Soal 1–10 lama + Soal 11–15 baru); setiap percobaan menampilkan 10 soal acak dengan jumlah per indikator
  dua kali komposisi lama: Bab 1 4/2/4 · Bab 2 2/4/4 · Bab 3 2/2/4/2 · Bab 4 2 per indikator 4.1–4.5 · Bab 5 2/4/2/2 · Bab 6 4/4/2.
  Lulus tetap skor 80 (8 dari 10 benar). Ulangi kuis = 10 soal acak baru dari bank 15.
- Soal baru mengikuti prinsip penyusunan naskah: situasi nyata, pengecoh dari kesalahan umum, panjang pilihan setara, tanpa soal
  negatif; kunci bank tersebar A4 B4 C4 D3. Dicek silang supaya batang soal baru tidak membocorkan jawaban soal lama.
- Soal dan umpan baliknya ditulis di naskah (doc Bab 1–6 → `tools/xml.json`, `sumber/naskah/`), storyboard (`tools/sb.json`: kisi-kisi
  dan pokok soal), GBIM ("Kuis 10 soal"), Evaluasi Sumatif ("bank 15"), dan paket Word. Ungkapan Jepang baru yang bukan dari slide
  masuk daftar "Perlu dicek ke SME" di Bab 2, 4, dan 5.
- Layar hasil: jejak 10 ema dipindah dari kolom skor (230 px, tidak muat) ke satu baris "Jejak jawabanmu" selebar papan di bawah.

## Kuis bab bernuansa Jepang (1 Des)
Permintaan pemilik repo: kuis terasa seperti masuk ke halaman lain bernuansa Jepang-anime, berbeda tiap bab, dengan gerak yang
halus dan kelopak sakura berguguran.
- Layar penuh tanpa sidebar (seperti Simulasi). Latar ilustrasi per bab (lihat `docs/ASET.md`) yang "bernapas" pelan (skala 1 → 1,07
  dalam 60 dtk) dan bergeser sedikit mengikuti kursor; hiasan jatuh 60 fps di kanvas (`js/hiasan.js`): sakura (Bab 1, 3), debu
  cahaya (Bab 2), momiji (Bab 4), kelopak lembayung + cahaya lampion (Bab 5), daun hijau (Bab 6). Kelopak menghindar dari kursor.
- Pembuka 1,5 dtk: aksara bab besar + judul (klik/tombol apa pun melewatinya). Soal di papan ema kayu yang tergantung tali dan
  berayun saat masuk; nomor soal 第一問…第五問; pilihan di kartu fuda A–D (huruf A–D di keyboard). Bilah atas: keluar, judul bab,
  lima penanda soal berbentuk ema (hijau tepat, merah kurang tepat), skor, penanda 連続 (beruntun), tombol efek suara.
- Menjawab tidak menggambar ulang layar (penyebab kedip): kelas ditambahkan di tempat. Navi tidak ditampilkan di kuis (pemilik:
  mengganggu); benar/salah ditandai efek. Tepat: cap 正解, semburan kelopak dari kartu, hujan kelopak dari atas (lebih deras saat
  beruntun ≥3), cahaya hangat di kartu, lonceng dua nada (Web Audio, tanpa file). Kurang tepat: tanda silang merah tegas di sisi kanan kartu
  yang dipilih (teks tetap terbaca), kilat merah di tepi layar, papan bergetar, nada turun; jawaban tepat ikut dicap. Penjelasan muncul di lembar bawah;
  papan naik secukupnya agar tidak tertutup.
- Panel progres (bilah atas): lima ema kayu tergantung di tali merah; ema soal aktif berwarna bab, menyala, dan berayun; ema yang
  dijawab hijau bercap 正 atau abu bercap ×. Skor 得点 dengan bilah menuju 80 dan lencana 済 yang menyala saat tercapai.
- Pindah soal: papan terlepas ke kiri, angin menyapu kelopak, papan baru berayun masuk. Hasil: papan 結果 dengan cincin skor,
  stempel 済 dan hujan kelopak bila lulus, materi yang perlu diulang, Ulangi / Lanjut.
- Soal dengar Bab 5: tombol "Putar pertanyaan" (suara perangkat); transkrip baru tampil setelah menjawab, sesuai naskah
  ("ditampilkan setelah menjawab"; sebelumnya langsung terlihat).
- Kinerja: hanya transform/opacity per frame; klik jawaban ±10 ms di Chrome tanpa GPU (sebelumnya 88 ms: AudioContext dibuat di
  dalam klik dan restart animasi dengan `offsetWidth` memaksa tata letak; kini AudioContext dibuat saat senggang dan animasi diulang
  lewat dua frame). Animasi Rendah: tanpa pembuka, napas, ayun, getar, dan hiasan; perubahan cukup memudar singkat.
- Belum: latar Bab 6 (hutan bambu) belum dikirim; sementara gradasi CSS.

## Tata letak materi v4 (Des)
Pemilik repo: tampilan materi kurang rapi, kurang menarik, dan padat (sebelumnya 69 dari 82 slide lebih panjang dari layar laptop,
terpanjang ±3,7 layar). Disepakati: panel Navi yang tidak penting untuk belajar dihapus, progres tetap terlihat.
- Panel Navi di kanan slide materi dihapus (balonnya mengulang materi dan menyempitkan kolom isi ke ±640 px). Narasi tetap bisa diputar:
  tombol **Dengarkan** di samping judul, tombol audio di bilah atas, atau spasi. Navi tetap ada di tempat yang membantu: Petunjuk Navi di
  aktivitas, Kata Mutiara, saran di rak, sampul bab (ilustrasi), petunjuk pre/post-test, layar soal, dan Rapor.
- Progres tetap terlihat di tiga tingkat: kursus ("n/10 bagian" di bilah atas), bab (pita satu baris di atas slide: pelajaran, jalur titik
  per slide, persen dipelajari; % di sidebar; bar per pelajaran di sampul dan pembuka kuis), dan posisi slide ("4 / 12" di bilah bawah).
- Kolom isi selebar layar (maks. 1040 px); kosakata slide pindah ke bawah materi sebagai kartu kecil.
- Sidebar: hanya pelajaran yang sedang dibuka yang memperlihatkan judul slidenya; pelajaran lain satu baris (nama + n/total).
- Isi yang memanjang dibuat berkolom (kartu buka, kartu ungkapan, pilah situasi, urutkan, penyusun jikoshoukai, rangkuman).
- Slide berbagian di naskah (B3-12 & B6-09 Tahap A/B, B5-08 Bagian A/B) memakai tab, satu layar per bagian.
- Kotak catatan diseragamkan jadi tiga jenis (catatan/tips emas, hindari merah, kalimat kunci warna bab); emoji diganti ikon.
- Hanya penyajian yang berubah, bukan isi naskah: semua kode slide tetap; arahan storyboard yang tampil ke peserta ditulis ulang di
  `js/data/tampilan.js` (B5-08, judul tab B3-12/B6-09). Dua hal mengikuti naskah yang sebelumnya belum diterapkan: daftar usia B4-06
  menjadi pop-up "Baca usiamu" (tidak wajib didengar semua), dan B5-08 Bagian B menjadi latihan dengar (teks disembunyikan sampai topik
  tepat dipilih); sebelumnya kartunya berjudul angka 1–5 dan teksnya langsung terlihat.
- Belum dikerjakan (perlu SME): B3-12 Tahap B di naskah adalah aktivitas "lengkapi ucapan" pada empat langkah; langkah mana yang kosong
  belum ditentukan, jadi sementara tampil sebagai daftar ungkapan.
- Kotak "Hindari" yang di naskah diikuti daftar (B5-11) kini memuat daftar itu di dalamnya (sebelumnya kotak kosong + daftar terpisah).
- Hasil di 1276×675 (70 slide isi): slide lebih dari dua layar 12 → 2, lebih dari 1,5 layar 24 → 18, terpanjang 2421 → 1540 px,
  rata-rata 980 → 892 px (kosakata kini ikut di halaman, sebelumnya di panel samping). Sampul bab muat satu layar. Aktivitas di slide
  yang widgetnya berubah tetap bisa diselesaikan (uji otomatis di 1276×675 dan 1440×900).
- Versi responsif terakhir (HP/tablet/landscape) ada di commit `64fc85a` (main, 24 Nov). Dibahas lagi setelah tampilan laptop rapi;
  peserta LPK kebanyakan memakai HP, jadi ini perlu diputuskan sebelum uji coba ke peserta.
- Pratinjau di panel kanan aplikasi Claude memuat aplikasi selebar 1280 px lalu memperkecilnya (`tools/pratinjau.py`).

## Video animasi B2-09 (24 Nov)
- Blok "Contoh telepon" di B2-09 diganti video motion graphic 42 detik (1080p, 60 fps), atas permintaan pemilik repo. Teks Jepang,
  romaji, dan arti tetap tersedia di bawah video ("Lihat teks percakapan"). Menonton video tidak diwajibkan untuk membuka Lanjut.
- Isi tanpa tambahan materi: situasi + tiga pilihan dari Kasus 3 (B2-11); kalimat telepon + lima unsur (nama, jadwal wawancara,
  alasan singkat, perkiraan tiba, permintaan maaf) dari B2-09. Gaya gerak mengikuti video referensi tim.
- Suara dialog: VOICEVOX:雀松朱司 (sintetis, bukan penutur asli; kredit wajib). Bila nanti ada rekaman penutur asli, ganti
  `public/audio/k1–k4.wav` di `sumber/video/b2-09/` lalu render ulang; animasi mengikuti waktu frasa.

## Video animasi B5-09 (24 Nov)
- Paragraf "Langkah bila tetap tidak paham…", kotak "Hindari", dan kotak "Gugup di tengah wawancara?" di B5-09 diganti video
  motion graphic 51 detik (1080p, 60 fps) dengan gaya gerak yang sama seperti B2-09, atas permintaan pemilik repo. Tabel ungkapan
  penyelamat di atasnya tetap. Teks yang diganti tetap ada di bawah video ("Lihat teks lengkap"). Menonton tidak diwajibkan.
- Isi tanpa tambahan materi: dua ungkapan dari tabel B5-09 (bertanya dua kali), empat hal yang dihindari, kalimat
  申し訳ありません。まだ分からないところがあります。, langkah saat gugup + 少し考えてもいいですか。, narasi Navi, dan judul slide.
  Ucapan pewawancara digambarkan sebagai celoteh tanpa makna (tidak tertangkap), bukan kalimat Jepang baru.
- Warna aksen ungu Bab 5. Suara: VOICEVOX:雀松朱司 (kredit wajib). Sumber dan cara membuat ulang: `sumber/video/b5-09/`.

## Prinsip gerak (24 Nov)
- Gerak = umpan balik dan kesinambungan, bukan hiasan. Respons klik 100–250 ms; masuk melambat (ease-out), keluar cepat (ease-in).
- Hanya transform dan opacity yang beranimasi per frame (60 fps). Ukuran berubah → scaleX/FLIP; tinggi isi → grid 0fr → 1fr.
- Gerak berulang dibatasi: ajakan (mis. panah adegan berikutnya) maksimal tiga kali; yang terus berulang hanya penanda kecil (titik aktif, titik kesalahan).
- Level animasi (Pengaturan; Rendah otomatis bila prefers-reduced-motion dan peserta belum memilih). Rendah bertingkat, bukan mati total: geser/membesar/melayang/denyut dibuang, kemunculan isi jadi pudar ≤ 200 ms, pindah slide jadi pudar. Sedang (bawaan) membuang hiasan yang terus bergerak di sekitar isi; Tinggi = semua.
- Transisi halaman (View Transitions, `denganGeser()` di app.js + bagian "Transisi halaman" di app.css), pola pudar-lewat:
  isi lama hilang dulu (±0,12 s), baru isi baru masuk, supaya teks lama dan baru tidak pernah tampil bertumpuk.
  - antar-slide, antar-soal, dan antar-momen simulasi: isi bergeser; bilah atas, sidebar, pita bab, bilah bawah, dan foto adegan diam;
  - antarhalaman bersidebar: pudar;
  - dari rak: halaman mendekat; ke rak: halaman menjauh;
  - pembuka dan awal/akhir simulasi: pudar silang (larut silang bila salah satu layar gelap, supaya tidak berkedip terang).
- Tanpa `backdrop-filter` di bilah atas/bawah: blur kaca membuat geseran slide turun ke ±30 fps (diukur 24 Nov), padahal latarnya sudah 97 % padat.
- Aktivitas "Temukan kesalahan" memakai latar foto yang ada (koridor, ruang wawancara) sampai video peragaan Bab 3/6 tersedia.

## Pemilihan bab = rak buku 3D (24 Nov)
- Referensi tim: ThreeUI "Ashen Press" (Meng To, Three.js r181). Diambil gerak & interaksinya, bukan gambarnya; isi, sampul, dan warna dibuat ulang.
- Ganti aset rak (30 Nov, permintaan pemilik repo, khawatir hak cipta template): latar diganti **ruang Jepang (washitsu) bergaya anime**
  (`assets/bg/rak_washitsu.webp`, dibuat tim dengan ChatGPT, lihat `docs/ASET.md`), rak kayu ek diganti **rak hinoki bergaya anime**
  (warna datar per sisi, garis tepi gelap, sekat tengah, laci dengan pegangan besi) yang berdiri di lantai ruangan; buku diberi garis tepi
  dan cahaya dari kiri atas mengikuti gambar. Panel gambaran bab tetap **lembar kertas sobek** dari kiri (sempat diganti kartu washi;
  pemilik lebih suka lembar sobek), kini digambar dengan kode sendiri (`buatLembar`) dan masuk/keluar lewat transform CSS. Blur latar diganti
  **buram Gaussian ringan sendiri** (diperkecil bertahap ke 1/8) + redup hangat tipis, hanya dihitung saat buku dipegang.
  Tepi sobek mengikuti versi awal yang disukai pemilik: kertas pecah perlahan menjadi serat halus yang tembus pandang (kerapatan serat per piksel,
  butir acak halus), kelok sobekan besar, bayangan lembut; ditulis ulang sendiri (`buatLembar`). Kamera dimundurkan (offset 1,25 → 1,5) agar ruangan terlihat di sekeliling rak.
  Yang masih berasal dari adaptasi template: mekanik buku 3D (angkat, pegang, putar, buka) dan shader sampul/punggung buku.
- Gerak buku dihaluskan (30 Nov, keluhan pemilik: terang-gelap "kaku, tidak sinkron"): satu cahaya bersama `CAHAYA` (kiri atas) untuk sampul, punggung, dan halaman,
  kontras rendah tanpa batas tajam; angkat/turun buku memakai `Pegas` (pegas teredam, kecepatan bersambung) menggantikan tween berdurasi;
  goyang ke arah kursor diredam (ζ ±0,8); buku yang dipegang melayang pelan; garis tepi buku terkunci abu netral.
- Bayangan buku di panel belakang rak (1 Des, keluhan pemilik dari rekaman: bayangan bergerak patah-patah saat kursor digerakkan):
  bahan rak transparan (memudar saat muncul), jadi three.js mengurutkannya bersama bayangan menurut jarak ke kamera; saat kamera
  mengikuti kursor, panel belakang kadang tergambar setelah bayangan dan menimpanya, sehingga bayangan hilang-muncul. Urutan gambar
  kini dikunci (latar −3, rak −2, bayangan −1, buku 0): bayangan selalu ada, jatuh ke kanan-bawah searah cahaya kiri-atas, dan
  hanya bergeser halus mengikuti paralaks kamera.
- Prototipe: https://claude.ai/artifact/HcEfFzfnaz414uPJ3Wus6A (sumber: rak-bab-mensetsu-navi.html); versi produk = rak.html di repo.
- Rak 2 susun × 4 buku: Bab 1–4 atas; Bab 5, Bab 6, Simulasi, Post-test & Rapor bawah. Sampul = warna bab + seigaiha + kanji (面接, 報連相, 入室, 自己紹介, 質疑応答, 退室, 模擬面接, 修了). Sampul belakang = isi bab (P1–Pn + kuis).
- Alur: hover/ketuk → buku terangkat → pilih → buku keluar ke depan, rak blur, panel sobekan kertas dari kiri (label bab, judul, kanji, status, gambaran umum, daftar pelajaran) + tombol **Buka** dan **Tutup**. Tutup = buku kembali ke rak. Buka = sampul depan terbuka di engsel punggung → halaman judul mendekat memenuhi layar → berganti ke Sampul Bab (T01).
- Masuk ke buku (revisi 24 Nov, atas permintaan pemilik repo: potongan dari buku ke materi terasa patah):
  - halaman materi disusun saat tombol Lanjutkan ditekan, sebelum buku bergerak;
  - sampul membuka, lalu kamera menyelam ke halaman judul tanpa berhenti (skala logaritmik, titik bidik sepertiga atas: aksara bab dan judul);
  - begitu halaman judul setinggi layar, halaman materi muncul sebagai kartu tepat di atas kartu isi halaman judul (pudar 0,2 dtk) dan membesar bersama halaman 3D (skala dihitung dari zoom yang sama tiap frame) sampai memenuhi layar, lalu berhenti melambat;
  - kamera tidak lagi meloncat saat buku dipilih/dibuka; latar rak berhenti digambar begitu tertutup halaman judul.
  Animasi Rendah, HP, dan tanpa WebGL tetap memakai jalur lama (buka singkat + pudar).
- Keluar dari buku (24 Nov, kebalikan selam): kembali ke rak dari halaman bab/kuis/simulasi/post-test/rapor →
  halaman materi menjadi kartu yang mengecil kembali ke kartu isi halaman judul lalu memudar, teks halaman judul muncul lagi,
  kamera mundur, sampul menutup, buku terbang kembali ke tempatnya (±1,5 dtk; halaman materi hilang dalam ±0,5 dtk).
  Halaman yang sudah digulir tetap di posisinya. Rak belum dimuat/masih intro, animasi Rendah, HP: pudar biasa.
- Transisi awan (30 Nov, keluhan pemilik dari rekaman layar: masuk/keluar buku masih terlihat jeda; halaman judul dan halaman
  materi sempat bertumpuk setengah tembus lalu kartu membesar, dan saat keluar blur latar hilang mendadak). Kartu yang menempel di
  halaman judul (dua butir di atas) diganti awan putih bertekstur kapas (`js/awan.js`: WebGL, derau fbm, setengah resolusi):
  - masuk: 0,18 dtk sebelum kamera menyelam, latar rak memudar jadi kabut senada awan dan awan menebal dari tepi layar, makin cepat;
    buku tetap tajam di tengah sampai awan menutup penuh (±0,86 dtk setelah klik); halaman berganti di balik awan; awan tersibak
    dari tengah, cepat lalu melambat (0,82 dtk);
  - keluar: awan menutup halaman materi (0,52 dtk); di baliknya rak muncul dengan buku terbuka dekat kamera; awan tersibak sambil
    kamera mundur cepat lalu melambat, sampul menutup, buku pulang ke rak. Latar rak tidak diburamkan selama keluar (blur + redup
    yang tampak di celah awan terlihat seperti noda cokelat);
  - laju awan tertinggi tepat di titik tertutup penuh, jadi layar putih polos hanya ±0,15–0,2 dtk. Bila awan diperlambat sampai
    berhenti di titik itu, layar putih diam ±0,6 dtk dan justru terasa sebagai jeda. Awan terus bergerak: mendekat saat masuk,
    menjauh saat keluar;
  - kartu kosong di halaman judul dihapus: teks halaman judul tetap tampil sampai tertutup awan;
  - tanpa WebGL di aplikasi: gradasi putih CSS yang memudar. Animasi Rendah dan HP tetap pudar biasa. Tombol Kembali peramban di
    tengah transisi membatalkan dengan rapi (awan mundur, layar tujuan tampil).
- Perbaikan: buku yang dikembalikan ke rak dulu tetap berotasi seperti "dipegang" (miring); sekarang kembali ke pose semula.
- Status: terkunci = sampul abu + gembok, diklik bergetar + toast alasan; selesai = stempel hanko 済 di sampul + punggung + rel (animasi cap); sedang dipelajari = bilah progres di sampul + cincin %; disarankan pre-test = label kuning (bab dengan skor pre-test terendah).
- HP (<768 px): tumpukan buku digeser vertikal, bar bawah Detail/Buka; landscape & laptop: rak penuh + rel katalog bawah. Tanpa WebGL: daftar bab 2D.
- Kartu "Yang diukur" di petunjuk pre-test/post-test (30 Nov, permintaan pemilik repo): tata letak baris warna bab tetap (label bab, judul, jumlah soal), hanya kotak kanji yang diganti **sampul buku mini** bergaya sampul rak (warna bab, punggung berbayang, seigaiha, bingkai tipis, cincin, kanji Mincho krem; 報連相 ditulis tegak agar terbaca, 自己紹介/質疑応答 2×2). Datar (2D); disentuh kursor, baris naik dan sampulnya membesar sedikit. Judul "Yang diukur" ditandai stabilo emas + satu kalimat penjelasan ("Pre-test ini berisi 10 soal dari 6 bab berikut."). Di layar laptop pendek (tinggi ≤ 700 px) baris dan sampul sedikit diringkas agar kartu tidak tertutup bilah bawah. (Sempat dicoba sebagai rak mini 3×2 dengan efek 3D; dibatalkan pemilik: terlalu berat dan bukan yang dimaksud.)

## Web (24 Nov, v0.4)
- Repo: github.com/ianfahreza2005-hub/mensetsunavi (branch main, GitHub Pages via Actions setiap push). Prototipe lama (Modul 1–5, 16:9 lanskap, palet merah-teal) diganti; disimpan di branch `arsip/prototipe-lama`.

- Teknologi: HTML/CSS/JS biasa tanpa build; index.html (router hash) + rak.html (iframe, Three.js r181 lokal di vendor/); js/data/kursus.js dibuat otomatis dari naskah + storyboard (tools/gen_data.py); js/interaktif.js memilih widget dari kode template + judul kolom tabel naskah; progres localStorage kunci `mensetsu-navi-v2`; sw.js + manifest (tools/build_sw.py memperbarui versi cache).
- Sudah jalan: pembuka, pre-test 10 soal terpilih (dari bank 20) + peta kemampuan, rak, semua slide Bab 1–6, kuis bab (bank 15, tampil 10, stempel ≥80, remedial), simulasi 13 momen (timer 20 dtk, Trust Meter, pembahasan), post-test, rapor (sumatif, kategori, komunikasi/etika, N-gain, rekomendasi), menu ☰, pengaturan + mode uji tim.
- Template interaktif (v0.3, 54 slide): kartu buka T03/T06/T08/T16; kartu ungkapan + suara Jepang + tombol Romaji/Arti T05/T15; tabel bertahap T04; pemantik pilih-dulu T02; kelompokkan T10; kasus bercabang + indikator Kepercayaan dan pilih jawaban terbaik T13; urutkan + lengkapi ungkapan T11; penggeser ojigi T09; cocokkan kartu T12; rekam suara + daftar periksa T15. Syarat selesai per slide: Lanjut aktif setelah aktivitas tuntas (mode uji melewati).
- Tampilan v0.4: arahan storyboard disembunyikan/ditulis ulang (js/data/tampilan.js); kotak Tahukah kamu/Hindari/Tips/Kalimat kunci bergaya; kode slide & treatment hanya di Mode uji; sampul bab berisi capaian + jalur pelajaran; pembuka dua kolom di laptop; pengantar Simulasi baru.
- Suara: tombol Dengarkan memutar assets/audio/narasi/<KODE>.mp3 bila ada, jika belum pakai suara bawaan peramban; ungkapan Jepang memakai suara ja-JP perangkat sampai rekaman ada.
- Berikutnya: video T07/T08, T14 Dengar & Tebak, gambar panel komik T13, analisis otomatis Lapis 1 T15; fitur global (latihan pertanyaan acak GLB-04); aset audio/video.

## Pola penyajian LMS
- Kursus → Modul → Pelajaran (3–5 per bab) → Slide berkode → Layer/kartu; prasyarat, syarat selesai, progres, remedial, stempel/Kata Mutiara/rapor.
- 19 template slide (T01–T19) + T20 Simulasi + T21 Rapor; 82 slide dipetakan; data JSON per slide; nama file aset = kode slide.

## Data angket
- n=4 (3 peserta, 1 instruktur), 4 LPK, 5–7 Okt 2026; anonim R1–R4. Kesulitan nyata: pertanyaan spontan, menyimak, kosakata, gugup; fitur dibutuhkan: audio, video peragaan, latihan jikoshoukai, pelafalan (4,67), simulasi bervariasi & umpan balik (4,33).

## Perapian materi (22 Nov)
- Bab 1: B1-09 4 tab (+ Mental); Kuis Soal 3 komitmen; "hire for attitude"; jikoshoukai 30–60 dtk; aturan teks Jepang & tata letak; tautan LMS.
- Bab 2: B2-11 komik 4 kasus + indikator Kepercayaan; ±12 menit.
- Bab 3 & 6: video peragaan tim; B3-07 layer B3-06; B6-08 kartu B6-07.
- Bab 4: B4-06 pop-up, B4-10 per blok. Bab 5: kartu per pertanyaan, B5-08 pertanyaan tak terduga + latihan acak, kotak gugup.
- Rangkuman Bab 1–6: kartu Kata Mutiara.
- T1 final: pola LMS (B2 no.5), maskot & komik (tools), ±75 menit, jawaban temuan terbuka (B5 no.1); Word diperbarui.

## Evaluasi
- Nilai Sumatif = 50% Simulasi + 50% Post-test; lulus ≥75; kategori ≥85 / 75–84 / <75.
- Simulasi 13 momen, 10/5/0, 20 dtk, maks 130; Komunikasi SIM-06, 07, 08, 10, 11, 12 (60); Etika SIM-01–05, 09, 13 (70).
- Kuis bab: bank 15, tampil 10 (jumlah per indikator sesuai naskah), ≥80 stempel. Lisan 3 lapis (B4-15, B5-13, SIM-06 opsional, GLB-04).

## Dokumen
- T1 (final): https://claude.ai/artifact/7UorqxhPoLmEhWmNrXJrz4 · Word: T1_Analisis_Kebutuhan_Kelompok2_KelasA.docx
- T2 GBIM: https://claude.ai/artifact/MTZdFdHJ1kCKnsCRPjShFd
- T2 JM: https://claude.ai/artifact/69XJcaW29xx2ok2mprMbCA
- T2 Flowchart berkode: https://claude.ai/artifact/Hv4sqzNP8JgpGaDUaz5Tkg
- T2 Storyboard (resmi, Word format Imbar): T2_Storyboard_Mensetsu_Navi_Format_Imbar.docx · arsip kerja: https://claude.ai/artifact/2JqbRfuDNc9ffXL4FfxD32
- T2 Interface (canvas): https://claude.ai/artifact/8FStnVa3AWxDQ3a2inisis
- Prototipe rak bab 3D: https://claude.ai/artifact/HcEfFzfnaz414uPJ3Wus6A
- Repo web: https://github.com/ianfahreza2005-hub/mensetsunavi
- Bab 1: https://claude.ai/artifact/1Z4sqqm68kXFz8Tfoy9ajn
- Bab 2: https://claude.ai/artifact/MpxCSdeCPELfpp9uywBnd4
- Bab 3: https://claude.ai/artifact/SFFV9RiSF3btQk1nSLNjaF
- Bab 4: https://claude.ai/artifact/CAq7ZaTgv2tPhBqWvTq3vk
- Bab 5: https://claude.ai/artifact/XvazSM1e3Hg67LauZ9H46E
- Bab 6: https://claude.ai/artifact/BQPJbSEujKsC75do6pR1xN
- Evaluasi Sumatif: https://claude.ai/artifact/TFKVvRn9MbjhECAEUrXTwv
- Fitur Global: https://claude.ai/artifact/GgiNrEJknALHAvywPUUzsX
- Pola Penyajian LMS: https://claude.ai/artifact/293X7A3KqoBSqZg9B1x9HV
- Paket Word semua rancangan: Rancangan_Mensetsu_Navi_Word.zip (00–13)
- Prototipe penilaian lisan: prototipe-penilaian-lisan.html

## Belum dikerjakan / menunggu pihak lain
- Web: uji coba internal tim di HP, kumpulkan temuan.
- Rak bab: masukan tim atas gerak; Beranda di canvas (03 & D1) diganti rak, storyboard GLB-01 disesuaikan.
- Layar pembuka hidup: masukan tim atas intensitas gerak. Gerak maskot yang lebih hidup (kedip, melambai, bicara) butuh gambar varian dari tim (lihat Layar pembuka hidup).
- Interface: ganti maskot sementara di canvas dengan Navi; masukan tim atas v2; lalu ekspor gambar ke dokumen T2.
- Konfirmasi SME tambahan (T16): cara baca 十八歳 juuhassai, 十九歳 juukyuusai, dan 四年 yonen di penyusun B4-14 (二十歳 hatachi sudah ada di glosarium Bab 4).
- Bank Kosakata (GLB-03): glosarium naskah = 77 baris / **68 istilah unik** (spesifikasi menyebut ±75). Naskah belum punya kategori (ditetapkan di `tools/gen_data.py`; kategori "angka dan usia" baru berisi 歳) dan contoh kalimat per istilah (belum tampil). Rekaman audio istilah belum ada (memakai suara bawaan perangkat).
- Latihan Pertanyaan Acak (GLB-04): ambang analisis Lapis 1 di `js/suara.js` adalah perkiraan sementara (naskah hanya menetapkan target durasi 10–30 dtk, B5-13): jeda = diam ≥ 1 dtk (panjang ≥ 2,5 dtk), volume pelan/cukup/keras dari level mikrofon, "mulai lambat" > 3 dtk. Perlu dikonfirmasi SME/dosen dan dikalibrasi di beberapa HP. Contoh jawaban soal varian/serupa memakai jawaban soal inti; soal 23 (mesin berhenti) memakai contoh B2-10 (prinsip 報告) karena naskah belum punya contoh khusus.
- Latihan lisan (B4-15, B5-13): **daftar periksa 7 butir B4-15 adalah DRAF** (naskah hanya menyebut "7 butir"; prototipe penilaian lisan tidak ada di repo), diturunkan dari lima blok dan daftar "Hindari" Bab 4. Lembar rubrik (.txt) dan kriteria skor instruktur 1–4 juga draf. Ambang Lapis 1 sama dengan GLB-04 (perkiraan). Perlu dicek SME/dosen.
- Tips & Trik (GLB-05): spesifikasi menyebut "alasan singkat" di tiap kartu, tetapi tabel naskah hanya berisi Tahap, No, Tips, Acuan. Kartu kini menampilkan tips + judul slide acuan + tombol Pelajari. Bila tim menambah kolom "Alasan" di dokumen Fitur Global, ekspor ulang lalu jalankan `gen_data.py`; alasan tampil otomatis.
- GLB-07 / Mode Latihan: tombol Petunjuk Navi menunjuk "slide terkait" yang **dihitung otomatis** (naskah hanya menyebut "menunjuk slide terkait", tanpa daftar). Aktivitas: B1-10→B1-09, B2-08→B2-07, B3-12→B3-03, B4-11→B4-10, B4-13→B4-12, B6-09→B6-03; pemantik (B3-02) menunjuk slide berikutnya. Tim boleh menggantinya bila ada acuan yang lebih tepat. Di Mode Latihan simulasi petunjuk memakai kolom Acuan tiap momen.
- GLB-02: pembungkus romaji/arti inline mengenali arti tanpa tanda kutip lewat kata awal bahasa Indonesia (Saya, Jika, Tidak, Kalau, …); bila kelak ada pola penulisan baru di naskah, cek tampilannya dengan tombol Romaji/Arti dimatikan.
- Kata Mutiara: kartu terbuka per stempel bab (spesifikasi: "enam kartu terbuka seiring stempel"); suara Navi memakai suara bawaan peramban sampai ada rekaman.
- Tampilan (v0.5): tata letak laptop, tablet, dan HP landscape mengikuti canvas v2 secara pragmatis (CSS di akhir `css/app.css`). Header laptop penuh lebar (brand + breadcrumb + progres n/10 + Romaji/Arti + audio + avatar) dan sidebar navigasi lengkap sudah dibuat (D2/D4). Belum dibuat: layar Beranda kartu bab (D1; Beranda tetap rak 3D) dan tampilan video peragaan landscape (L2, menunggu video). Belum diuji di perangkat nyata.
- Konfirmasi SME (13 butir di doc storyboard): sudut ojigi, 参りました vs 来ました, ucapan keluar ruangan, ungkapan simulasi, bank 25 pertanyaan GLB-04; dosen: bobot 50:50.
- Default Claude: Bab 1–6 bebas setelah pre-test; slide dalam bab berurutan.
- Diisi tim: pembagian tugas anggota di T1; di storyboard: tanggal terbit, SME, klien, PM, DI, nota validasi.
- Jika doc Claude diubah lagi, file Word yang bersangkutan perlu dibuat ulang.
