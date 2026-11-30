/* Penyesuaian teks layar untuk peserta.
   Naskah (kursus.js) memuat arahan storyboard seperti "tiga kartu yang bisa dibalik."
   yang tidak perlu dibaca peserta. Di sini paragraf itu disembunyikan (null) atau
   ditulis ulang. Kunci: kode slide → { nomor blok layar (mulai 0): teks baru }.
   Paragraf berawalan huruf kecil yang tidak ada di daftar ini otomatis dikapitalkan. */
window.MN_TAMPIL = {
  'B1-05': { 0: null },
  'B1-06': { 0: 'Kesan pertama (第一印象 daiichi inshou) terbentuk sebelum wawancara dimulai. Ketuk setiap tempat di lobi kantor:' },
  'B1-07': { 0: null },
  'B1-08': { 0: '身だしなみ (midashinami) = kerapian penampilan. Ketuk setiap bagian untuk melihat yang perlu diperhatikan.' },
  'B1-09': { 0: null },
  'B2-02': {
    0: 'ほうれん草 (hourensou) artinya bayam. Di kantor Jepang, atasan sering berpesan **"Jangan lupa hourensou!"** Apa maksudnya?',
    3: 'Jawabannya: **報**告 (houkoku, melapor) + **連**絡 (renraku, mengabari) + **相**談 (soudan, berkonsultasi) = 報連相 (hourensou), bunyinya sama dengan bayam.'
  },
  'B2-07': { 0: null },
  'B2-11': { 0: 'Empat kasus pendek: dua di tempat kerja, dua di hari wawancara. Pilih tindakanmu, lalu lihat indikator Kepercayaan (信頼, shinrai) naik atau turun.' },
  'B3-02': { 0: 'Dimas masuk ruang wawancara. Ada tiga kesalahan. Ketuk setiap titik untuk melihat apa yang salah.' },
  'B3-03': { 0: 'Tujuh langkah dari pintu ke kursi:' },
  'B3-08': { 0: 'お辞儀 (ojigi) = membungkuk untuk memberi hormat. Geser untuk melihat tiga jenis ojigi.' },
  'B3-09': { 8: 'Kesalahan yang sering terjadi: berbicara sambil membungkuk; hanya menunduk dengan leher; membungkuk terlalu cepat tanpa berhenti.' },
  'B3-11': { 0: 'Ketuk setiap bagian tubuh untuk melihat posisi duduk yang benar.' },
  'B3-12': { 0: null, 1: '**Tahap A, susun langkah:** urutkan tujuh langkah dari pintu ke kursi.', 2: '**Tahap B, ungkapan saat masuk:** ungkapan yang dipakai saat masuk ruangan:' },
  'B4-02': { 0: 'Dengarkan dua jikoshoukai berikut.' },
  'B4-05': { 0: 'Lima blok jikoshoukai. Cara mudah mengingat: **Siapa → Dari mana → Pernah apa → Bisa apa → Mau apa.**' },
  'B4-10': { 0: 'Jikoshoukai lengkap Rani (±40 detik), blok demi blok. Dengarkan, lalu tirukan.' },
  'B4-11': { 0: null },
  'B4-12': { 0: 'Enam tips pelafalan:' },
  'B4-13': { 0: 'Empat rekaman jikoshoukai. Ketuk setiap rekaman untuk melihat kesalahan utamanya.' },
  'B4-15': { 0: 'Rekam jikoshoukai-mu, dengarkan ulang, lalu periksa dengan daftar di bawah.' },
  'B5-02': {
    0: 'Pewawancara berbicara cepat dan kamu tidak menangkap pertanyaannya. Apa yang kamu lakukan?',
    5: 'Pertanyaan tadi: 「志望動機を教えていただけますか。」 (Shibou douki o oshiete itadakemasu ka. "Bolehkah Anda menceritakan alasan melamar?")'
  },
  'B5-04': { 0: null },
  'B5-08': { 1: '**Bagian A, contoh pertanyaan tak terduga:** ketuk setiap pertanyaan untuk melihat contoh jawabannya.', 8: '**Bagian B, latihan pertanyaan acak:** dengarkan lima pertanyaan dalam urutan acak, lalu pilih topik setiap pertanyaan dari sembilan kartu.' },
  'B5-10': { 0: 'Dua situasi. Pilih jawaban jujur atau jawaban "menyelamatkan diri", lalu lihat akibatnya.' },
  'B5-12': { 0: 'Empat pertanyaan pewawancara. Pilih jawaban yang paling tepat.' },
  'B5-13': { 0: 'Jawab pertanyaan pewawancara dengan suaramu sendiri memakai pola **Jawab → Alasan → Semangat**.' },
  'B4-15': { 0: 'Latihan ini tidak masuk batas lulus. Rekam jikoshoukai-mu, lihat analisisnya, bandingkan dengan contoh Rani, lalu periksa dirimu sendiri.' },
  'B5-13': { 0: 'Tiga pertanyaan acak dari Bab 5. Jawab dengan suaramu memakai pola Jawab → Alasan → Semangat. Latihan ini tidak masuk batas lulus.' },
  'B4-14': { 0: 'Isi lima blok di bawah. Kalimat Jepangnya dirangkai dari materi Bab 4, lengkap dengan romaji dan arti.', 2: null },
  'B6-02': { 0: 'Wawancara Dimas berjalan lancar. Lihat apa yang ia lakukan setelahnya, lalu temukan tiga hal yang perlu diperhatikan.' },   /* kesalahan tidak disebut di depan: peserta menemukannya di adegan */
  'B6-03': { 0: 'Lima langkah dari kursi ke pintu:' },
  'B6-09': { 0: null, 1: '**Tahap A, susun langkah:** urutkan lima langkah keluar ruangan.', 2: '**Tahap B, lengkapi ucapan:** pilih ungkapan yang tepat untuk langkah 2–4.' },
  'PRE-00': { 0: 'Pre-test berisi ' + (window.MN_DATA && MN_DATA.preSub ? MN_DATA.preSub.length : 10) + ' soal pilihan ganda, satu soal per layar, sekitar 8 menit. Jawab sesuai yang kamu ketahui sekarang; hasilnya dipakai untuk melihat kemampuan awalmu, bukan untuk menentukan lulus.' }, 'SIM-00': {}
};
