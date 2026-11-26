# Tips-Z
npm install && npm run dev

## Ringkasan fitur (v0.3)
- Data relasional di `src/store.jsx`: `videos.mentorId`, `questions.videoId/mentorId`, `withdrawals.mentorId`, `pointTransactions.videoId`. Akun mentor aktif hanya `s.mentorId` (data dibaca dari `s.mentors`).
- Switch Akun Mentor di bar bawah header (mode Mentor) dan di layar akun disuspend/pending.
- Moderasi video: materi baru dari Mentor berstatus `Pending`, tampil di katalog User setelah Admin klik Setujui Tayang. Penolakan wajib beralasan dan terlihat oleh Mentor.
- Pemutar: link YouTube di-embed, selain itu Animated Interactive Lesson Player (`src/player.jsx`). Q&A di bawah catatan rangkuman masuk ke Konsultasi mentor pembuat video.
- Top up: modal pembayaran QRIS / Virtual Account / E-Wallet (`src/pay.jsx`, simulasi). Mutasi poin di halaman Poin dan tab Profil.
- BYOK AI (`src/ai.jsx`): API Key disimpan di sessionStorage; tanpa kunci atau saat error jaringan, dipakai mesin jawaban lokal.
- Data tersimpan di localStorage key `tipsz-v3` (kata sandi login tidak pernah disimpan). Reset lewat "Reset data demo" di halaman Masuk.
- Harga: 100 poin = Rp10.000. Penarikan dana Diproses -> Berhasil otomatis ~8 detik (simulasi).

## Fitur v0.4
- Sesi live 1 on 1 (`src/liveroom.jsx`), booking di menu Mentor, jadwal di dashboard Mentor.
- Notifikasi dalam aplikasi (`src/notif.jsx`): lonceng di header per peran/akun mentor aktif; tandai dibaca, hapus, klik untuk menuju halaman terkait. Pengingat otomatis 60 dan 15 menit sebelum sesi live (dicek tiap 20 detik selama tab terbuka) plus opsi notifikasi browser.
- Reset kata sandi simulasi (`src/auth.jsx`): akun, kode OTP 6 digit (tampil di layar, berlaku 5 menit, maksimal 5 percobaan), kata sandi baru dengan indikator kekuatan. Tidak ada email sungguhan dan kata sandi tidak disimpan.

## Deploy ke Vercel
1. Push proyek ke GitHub (`node_modules` dan `dist` sudah diabaikan lewat `.gitignore`).
2. Di vercel.com pilih **Add New > Project**, impor repositori. Framework Vite terdeteksi otomatis (lihat `vercel.json`): build `npm run build`, output `dist`.
3. Klik **Deploy**. Tanpa variabel environment; semua data tersimpan di localStorage browser.
Alternatif CLI: `npm i -g vercel && vercel --prod`.
Catatan: pengingat dan notifikasi hanya berjalan selama tab terbuka karena belum ada backend.
