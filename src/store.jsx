import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
const KEY = 'tipsz-v3'
export const LEVELS = ['SMA Kelas 10', 'SMA Kelas 11', 'SMA Kelas 12', 'Kuliah S1']
export const rupiah = (p) => 'Rp' + (p * 100).toLocaleString('id-ID')
export const uid = () => Math.random().toString(36).slice(2, 9)
const day = 86400000
// kunci tanggal lokal (YYYY-MM-DD), dipakai jadwal sesi live agar label 'Hari ini/Besok/Lusa' tetap benar saat data lama dibuka lagi
export const dateKey = (offset = 0) => { const d = new Date(Date.now() + offset * day); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const dayLabel = (key) => {
  const i = [0, 1, 2].find((o) => dateKey(o) === key)
  if (i !== undefined) return ['Hari ini', 'Besok', 'Lusa'][i]
  const [y, m, d] = String(key).split('-').map(Number)
  return isNaN(y) ? '-' : new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}
// Relasi: videos.mentorId -> mentors.id | questions.videoId/mentorId | withdrawals.mentorId | pointTransactions.videoId | bookings.mentorId | pointTransactions.bookingId
// Akun mentor aktif disimpan sebagai s.mentorId saja (tanpa salinan objek), data mentor selalu dibaca dari s.mentors.
const seed = {
  role: 'user', page: 'login', auth: false, level: null, cur: null, tab: 'Ringkasan', lastTopup: null, chat: null, freeLeft: 5, promoUsed: false,
  loginDraft: { id: '', pw: '' }, mentorId: 'mentor-1',
  user: { name: 'Tama', username: 'tama.belajar', points: 250, xp: 120, streak: 5, asked: 7 },
  mentors: [
    { id: 'mentor-1', name: 'Mentor Demo', rating: 4.8, ratingCount: 24, earned: 1250, balance: 1250, status: 'Aktif', specialty: 'Matematika Dasar, Kalkulus' },
    { id: 'mentor-2', name: 'Mentor Rian Saputra', rating: 0, earned: 0, balance: 0, status: 'Pending', specialty: 'Pemrograman, Algoritma' },
    { id: 'mentor-3', name: 'Mentor Sari Wulandari', rating: 4.6, ratingCount: 10, earned: 430, balance: 430, status: 'Aktif', specialty: 'Fisika, Kimia' },
    { id: 'mentor-4', name: 'Mentor Budi Santoso', rating: 3.9, ratingCount: 4, earned: 90, balance: 90, status: 'Suspend', specialty: 'Bahasa Inggris' },
  ],
  // status: 'Tayang' (terlihat User) | 'Pending' (menunggu verifikasi Admin) | 'Ditolak' (rejectNote terlihat Mentor)
  videos: [
    { id: 'v1', title: 'Pemfaktoran bentuk aljabar', level: 'SMA Kelas 10', topic: 'Matematika Dasar', price: 50, url: '', note: 'x² - 4 = (x - 2)(x + 2). Selisih dua kuadrat.\nCari faktor persekutuan dulu. Lalu cek pola selisih kuadrat.', mentorId: 'mentor-1', mentorName: 'Mentor Demo', students: 12, status: 'Tayang', rejectNote: '' },
    { id: 'v2', title: 'Fungsi dan grafiknya', level: 'SMA Kelas 10', topic: 'Matematika Dasar', price: 50, url: '', note: 'Domain, range, dan membaca grafik fungsi.\nSetiap x punya tepat satu y. Gambar titik, lalu hubungkan.', mentorId: 'mentor-1', mentorName: 'Mentor Demo', students: 8, status: 'Tayang', rejectNote: '' },
    { id: 'v4', title: 'Hukum Newton dan penerapannya', level: 'SMA Kelas 11', topic: 'Fisika', price: 50, url: '', note: 'Hukum I: benda diam tetap diam bila resultan gaya nol.\nHukum II: ΣF = m × a.\nHukum III: aksi dan reaksi sama besar, berlawanan arah.', mentorId: 'mentor-3', mentorName: 'Mentor Sari Wulandari', students: 9, status: 'Tayang', rejectNote: '' },
    { id: 'v5', title: 'Stoikiometri: konsep mol', level: 'SMA Kelas 11', topic: 'Kimia', price: 50, url: '', note: 'Mol = massa / Mr. Koefisien reaksi menunjukkan perbandingan mol.\nUbah semua zat ke mol sebelum membandingkan.', mentorId: 'mentor-3', mentorName: 'Mentor Sari Wulandari', students: 6, status: 'Tayang', rejectNote: '' },
    { id: 'v6', title: 'Turunan fungsi aljabar', level: 'SMA Kelas 12', topic: 'Matematika Dasar', price: 50, url: '', note: 'Turunan xⁿ adalah n·xⁿ⁻¹.\nTurunkan suku demi suku. Konstanta menjadi nol.', mentorId: 'mentor-1', mentorName: 'Mentor Demo', students: 7, status: 'Tayang', rejectNote: '' },
    { id: 'v7', title: 'Listrik dinamis: Hukum Ohm', level: 'SMA Kelas 12', topic: 'Fisika', price: 50, url: '', note: 'V = I × R.\nPada rangkaian seri arus sama, tegangan terbagi.\nPada rangkaian paralel tegangan sama, arus terbagi.', mentorId: 'mentor-3', mentorName: 'Mentor Sari Wulandari', students: 4, status: 'Tayang', rejectNote: '' },
    { id: 'v3', title: 'Limit fungsi aljabar', level: 'Kuliah S1', topic: 'Kalkulus', price: 50, url: '', note: 'Limit dengan pemfaktoran dan substitusi.\nSubstitusi dulu. Jika hasilnya 0/0, faktorkan lalu coret.', mentorId: 'mentor-1', mentorName: 'Mentor Demo', students: 5, status: 'Tayang', rejectNote: '' },
    { id: 'v8', title: 'Integral tak tentu', level: 'Kuliah S1', topic: 'Kalkulus', price: 50, url: '', note: '∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C.\nJangan lupa konstanta C pada integral tak tentu.', mentorId: 'mentor-1', mentorName: 'Mentor Demo', students: 3, status: 'Tayang', rejectNote: '' },
    { id: 'v9', title: 'Termokimia: entalpi reaksi', level: 'SMA Kelas 11', topic: 'Kimia', price: 50, url: '', note: 'ΔH negatif berarti reaksi eksoterm.\nHitung ΔH dari selisih entalpi produk dan reaktan.', mentorId: 'mentor-3', mentorName: 'Mentor Sari Wulandari', students: 0, status: 'Pending', rejectNote: '' },
  ],
  unlocked: {},
  pointTransactions: [{ id: 'tx0', type: 'bonus', points: 250, balanceAfter: 250, at: Date.now() - 2 * day, label: 'Saldo awal akun' }],
  withdrawals: [],
  // notifikasi dalam aplikasi. to: 'user' | id mentor | 'admin'. page: halaman tujuan saat notifikasi diklik.
  notifs: [
    { id: 'nf0', to: 'user', type: 'info', title: 'Selamat datang di Tips-Z', text: 'Booking sesi live 1 on 1 lewat menu Mentor. Pengingat sesi akan muncul di sini.', page: 'mentor', at: Date.now() - 3600000, read: false },
    { id: 'nf1', to: 'mentor-1', type: 'booking', title: 'Sesi live baru dibooking', text: 'Tama membooking sesi live 1 on 1 hari ini pukul 19:30.', page: 'm-konsul', at: Date.now() - 3600000, read: false },
  ],
  prefs: { browserNotif: false },
  // status: 'Terjadwal' | 'Selesai' (rating 1-5 + review terisi). studentId 'user' = akun User demo.
  bookings: [
    { id: 'bk1', code: 'TZ-482-910', studentId: 'user', studentName: 'Tama', mentorId: 'mentor-1', mentorName: 'Mentor Demo', topic: 'Matematika Dasar', dateKey: dateKey(0), time: '19:30', duration: 30, price: 100, note: 'Mau bahas cara memfaktorkan soal limit yang hasilnya 0/0.', status: 'Terjadwal', rating: 0, review: '', at: Date.now() - 3600000 },
  ],
  topupPackages: [[250, 25000, 5], [500, 50000, 10], [1000, 100000, 20]],
  platformStudents: 182,
  txBase: 36, // baseline transaksi platform di luar akun demo; total = txBase + pointTransactions.length
  questions: [
    { id: 'q1', from: 'Ridho R', topic: 'Kalkulus', videoId: 'v3', videoTitle: 'Limit fungsi aljabar', mentorId: 'mentor-1', mentorName: 'Mentor Demo', text: 'Kak, kenapa faktor (x - 2) boleh dicoret saat menghitung limit?', at: Date.now() - 3 * 3600000, reply: '', repliedBy: '' },
    { id: 'q2', from: 'Saffana S', topic: 'Pemrograman', videoId: null, videoTitle: '', mentorId: 'mentor-1', mentorName: 'Mentor Demo', text: 'Loop while saya tidak berhenti, apa yang biasanya salah?', at: Date.now() - day, reply: '', repliedBy: '' },
    { id: 'q3', from: 'Ridho R', topic: 'Kalkulus', videoId: 'v3', videoTitle: 'Limit fungsi aljabar', mentorId: 'mentor-1', mentorName: 'Mentor Demo', text: 'Kalau substitusi langsung menghasilkan 0/0, itu berarti limitnya tidak ada?', at: Date.now() - 2 * day, reply: 'Belum tentu. 0/0 itu bentuk tak tentu, bukan jawaban. Faktorkan dulu, coret faktor yang sama, lalu substitusi lagi.', repliedBy: 'Mentor Demo' },
  ],
}
const load = () => { try { const parsed = JSON.parse(localStorage.getItem(KEY)); return { ...seed, ...parsed, bookings: Array.isArray(parsed?.bookings) ? parsed.bookings : seed.bookings, notifs: Array.isArray(parsed?.notifs) ? parsed.notifs : seed.notifs, prefs: { ...seed.prefs, ...(parsed?.prefs || {}) } } } catch { return seed } }
const Ctx = createContext()
export const useStore = () => useContext(Ctx)
export function StoreProvider({ children }) {
  const [s, setS] = useState(load)
  const [toast, setToast] = useState(null) // { text, spin }
  const [show, setShow] = useState(false)
  // kata sandi draft login hanya hidup di memori, tidak ikut disimpan ke localStorage
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ ...s, loginDraft: { id: s.loginDraft?.id || '', pw: '' } })) } catch {} }, [s])
  useEffect(() => {
    const t = setInterval(() => setS((p) => p.withdrawals.some((w) => w.status === 'Diproses' && Date.now() - w.at > 8000)
      ? { ...p, withdrawals: p.withdrawals.map((w) => (w.status === 'Diproses' && Date.now() - w.at > 8000 ? { ...w, status: 'Berhasil' } : w)) } : p), 2000)
    return () => clearInterval(t)
  }, [])
  const set = useCallback((fn) => setS((p) => { const n = structuredClone(p); fn(n); return n }), [])
  // pengingat sesi live: 60 menit dan 15 menit sebelum mulai, untuk User dan Mentor tujuan (cek tiap 20 detik selama tab terbuka)
  const sRef = useRef(s); sRef.current = s
  useEffect(() => {
    const check = () => {
      const cur = sRef.current; const now = Date.now(); const due = []
      ;(cur.bookings || []).forEach((b) => {
        if (b.status !== 'Terjadwal') return
        const left = startAt(b) - now
        if (left > 0 && left <= 15 * 60000 && !b.rem15) due.push([b.id, 15, left])
        else if (left > 15 * 60000 && left <= 60 * 60000 && !b.rem60) due.push([b.id, 60, left])
      })
      if (!due.length) return
      set((n) => due.forEach(([id, kind, left]) => {
        const b = n.bookings.find((x) => x.id === id); if (!b) return
        if (kind === 15) { b.rem15 = true; b.rem60 = true } else b.rem60 = true
        const mins = Math.max(1, Math.ceil(left / 60000))
        notify(n, { to: 'user', type: 'reminder', title: `Sesi live mulai ${mins} menit lagi`, text: `Sesi dengan ${b.mentorName} pukul ${b.time}. Siapkan kendalamu lalu masuk ruang live.`, page: 'mentor' })
        notify(n, { to: b.mentorId, type: 'reminder', title: `Sesi live mulai ${mins} menit lagi`, text: `Sesi dengan ${b.studentName} pukul ${b.time}. Buka Konsultasi untuk masuk ruang live.`, page: 'm-konsul' })
      }))
      if (cur.prefs?.browserNotif && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        due.forEach(([id, , left]) => { const b = cur.bookings.find((x) => x.id === id); try { new Notification(`Tips-Z: sesi live ${Math.max(1, Math.ceil(left / 60000))} menit lagi`, { body: `Sesi pukul ${b.time}. Buka Tips-Z untuk masuk ruang live.` }) } catch {} })
      }
    }
    check(); const t = setInterval(check, 20000); return () => clearInterval(t)
  }, [set])
  const go = useCallback((page, extra = {}) => { set((n) => { n.page = page; Object.assign(n, extra) }); window.scrollTo(0, 0) }, [set])
  const say = useCallback((m) => {
    setToast({ text: m, spin: false }); setShow(true)
    setTimeout(() => setShow(false), 2200)
    setTimeout(() => setToast((t) => (t && t.text === m ? null : t)), 2600)
  }, [])
  const busy = useCallback((m, cb, ms = 550) => {
    setToast({ text: m, spin: true }); setShow(true)
    setTimeout(() => { cb && cb() }, ms)
  }, [])
  const reset = () => { localStorage.removeItem(KEY); setS(seed) }
  const landing = (role, n) => role === 'user' ? (n.auth ? 'home' : 'login') : role === 'mentor' ? 'm-dash' : 'a-dash'
  const switchRole = () => set((n) => { n.role = n.role === 'user' ? 'mentor' : 'user'; n.page = landing(n.role, n) })
  const setRole = (role) => set((n) => { n.role = role; n.page = landing(role, n) })
  const setMentor = (id) => set((n) => { if (n.mentors.some((m) => m.id === id)) { n.mentorId = id; if (n.role === 'mentor' && !n.page.startsWith('m-')) n.page = 'm-dash' } })
  const me = s.mentors.find((m) => m.id === s.mentorId) || s.mentors[0]
  return <Ctx.Provider value={{ s, me, set, go, say, busy, reset, switchRole, setRole, setMentor }}>{children}
    {toast && <div role="status" className={`toast fixed bottom-6 left-1/2 -translate-x-1/2 bg-navy text-white font-bold text-sm px-5 py-3 rounded-xl z-[80] flex items-center gap-2.5 ${show ? 'toast-show' : ''}`}>
      {toast.spin && <span className="spinner" />}{toast.text}</div>}
  </Ctx.Provider>
}
// ---- selector & helper relasional ----
export const liveVideos = (s) => s.videos.filter((v) => v.status === 'Tayang')
export const mentorOf = (s, id) => s.mentors.find((m) => m.id === id)
export const mentorName = (s, v) => mentorOf(s, v.mentorId)?.name || v.mentorName || 'Mentor'
// catat mutasi poin; panggil SETELAH n.user.points diubah agar balanceAfter akurat
export function addTx(n, tx) { n.pointTransactions.unshift({ id: uid(), at: Date.now(), balanceAfter: n.user.points, ...tx }) }
// buka video: potong poin user, kreditkan pendapatan ke mentor pemilik tiap video, catat mutasi & transaksi platform
export function unlock(n, ids, cost) {
  const per = cost / ids.length
  ids.forEach((id) => {
    n.unlocked[id] = Date.now() + 7 * day
    n.user.points -= per
    const v = n.videos.find((x) => x.id === id)
    if (v) {
      v.students += 1
      const m = n.mentors.find((x) => x.id === v.mentorId)
      if (m) { m.earned += per; m.balance += per }
    }
    addTx(n, { type: 'unlock', points: -per, videoId: id })
  })
  n.user.xp = Math.min(200, n.user.xp + 20)
}
// tambah notifikasi dalam aplikasi (maksimal 60 terbaru)
export function notify(n, { to, type = 'info', title, text, page }) {
  if (!Array.isArray(n.notifs)) n.notifs = []
  n.notifs.unshift({ id: uid(), to, type, title, text, page, at: Date.now(), read: false })
  if (n.notifs.length > 60) n.notifs.length = 60
}
// notifikasi yang ditujukan ke peran/akun aktif
export const notifsFor = (s, me) => (s.notifs || []).filter((x) => x.to === (s.role === 'mentor' ? me?.id : s.role))
// waktu mulai sesi live (ms) dari tanggal + jam lokal
export const startAt = (b) => { const [y, m, d] = String(b.dateKey).split('-').map(Number); const [h, mi] = String(b.time).split(':').map(Number); return new Date(y, m - 1, d, h, mi).getTime() }
// booking sesi live 1 on 1 (atomik): potong poin user, kreditkan ke mentor tujuan, catat mutasi, simpan sesi. Mengembalikan false bila saldo kurang.
export function bookLiveSession(n, booking) {
  if (n.user.points < booking.price) return false
  const m = n.mentors.find((x) => x.id === booking.mentorId)
  if (!m) return false
  n.user.points -= booking.price
  m.earned += booking.price
  m.balance += booking.price
  addTx(n, { type: 'booking', points: -booking.price, bookingId: booking.id, mentorName: booking.mentorName })
  if (!Array.isArray(n.bookings)) n.bookings = []
  n.bookings.unshift(booking)
  notify(n, { to: 'user', type: 'booking', title: 'Booking sesi live berhasil', text: `Sesi dengan ${booking.mentorName}, ${dayLabel(booking.dateKey)} pukul ${booking.time}. Kode room ${booking.code}.`, page: 'mentor' })
  notify(n, { to: booking.mentorId, type: 'booking', title: 'Sesi live baru dibooking', text: `${booking.studentName} membooking sesi ${booking.duration} menit, ${dayLabel(booking.dateKey)} pukul ${booking.time} (+${booking.price} poin).`, page: 'm-konsul' })
  return true
}
// selesaikan sesi live: simpan rating & ulasan, perbarui rata-rata rating mentor secara proporsional (rata-rata lama x jumlah penilai + rating baru)
export function finishLiveSession(n, bookingId, rating, review) {
  const b = (n.bookings || []).find((x) => x.id === bookingId)
  if (!b || b.status === 'Selesai') return false
  const r = Math.min(5, Math.max(1, Math.round(Number(rating) || 0)))
  b.status = 'Selesai'; b.rating = r; b.review = (review || '').trim()
  const m = n.mentors.find((x) => x.id === b.mentorId)
  if (m) {
    const cnt = m.ratingCount ?? (m.rating ? 10 : 0)
    m.rating = Math.round(((m.rating * cnt + r) / (cnt + 1)) * 100) / 100
    m.ratingCount = cnt + 1
  }
  notify(n, { to: b.mentorId, type: 'rating', title: 'Penilaian sesi live masuk', text: `${b.studentName} memberi rating ${r}/5${b.review ? ': ' + b.review.slice(0, 80) : '.'}`, page: 'm-konsul' })
  return true
}
// hanya link YouTube yang di-embed; selain itu pemutar animasi yang dipakai
export const ytEmbed = (u) => {
  if (!u || !/youtu/.test(u)) return null
  const m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)
  return m ? 'https://www.youtube.com/embed/' + m[1] : null
}
