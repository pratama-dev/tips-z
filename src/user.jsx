import { useState } from 'react'
import { Lightbulb, Coins, Send, ChevronRight, Lock, Check, Star, Clock, MessageCircle, Users, Tag, Eye, EyeOff, CreditCard, ArrowDownLeft, ArrowUpRight, Video as Cam, Copy, CalendarClock, DoorOpen } from 'lucide-react'
import { useStore, LEVELS, rupiah, unlock, uid, liveVideos, mentorOf, mentorName, addTx, bookLiveSession, dateKey, dayLabel, notify } from './store.jsx'
import { Logo, Wrap, Reset, RoleSwitcher, Confirm, PromptModal } from './ui.jsx'
import { LessonPlayer } from './player.jsx'
import { LiveRoomModal, copyCode } from './liveroom.jsx'
import { PayModal, PAY_GROUPS, methodLabel } from './pay.jsx'
import { ApiKeyButton, askAI, followAnswer, localAnswer } from './ai.jsx'

const fmt = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const Split = ({ left, right, yellow }) => (
  <div className="min-h-screen grid md:grid-cols-2">
    <div className={`p-10 flex flex-col justify-between min-h-[260px] ${yellow ? 'bg-amber text-[#4a3000]' : 'bg-navy text-white'}`}>{left}</div>
    <div className="grid place-items-center p-8"><div className="w-full max-w-sm">{right}</div></div>
  </div>
)
export function Login() {
  const { s, set, go, say } = useStore()
  const d = s.loginDraft || { id: '', pw: '' }; const [show, setShow] = useState(false)
  const up = (k) => (e) => { const v = e.target.value; set((n) => { n.loginDraft = { ...n.loginDraft, [k]: v } }) }
  const submit = () => { if (!d.id.trim() || !d.pw) return say('Isi email/username dan kata sandi dulu.'); set((n) => { n.auth = true; n.loginDraft = { id: '', pw: '' }; n.page = n.level ? 'home' : 'jenjang' }) }
  return <Split left={<><Logo /><div><h1 className="text-5xl font-extrabold mb-3">Halo lagi.</h1><p className="opacity-80 mb-6">Masuk buat lanjut nyalain titik gelapmu.</p>
    <div className="bg-black/20 rounded-xl px-4 py-3 text-sm font-bold inline-flex gap-2 items-center"><Lightbulb size={16} className="text-amber" />Jangan sampai bohlam streak kamu padam.</div></div></>}
    right={<><h2 className="text-3xl font-extrabold">Masuk</h2><p className="text-sm text-mute mb-5">Pakai email, no. HP, atau username.</p>
      <label className="label" htmlFor="login-id">Email, no. HP, atau username</label><input id="login-id" className="input mb-4" placeholder="nama@email.com" value={d.id} onChange={up('id')} />
      <label className="label" htmlFor="login-pw">Kata sandi</label><div className="relative mb-2"><input id="login-pw" className="input !pr-12" type={show ? 'text' : 'password'} placeholder="Kata sandi kamu" value={d.pw} onChange={up('pw')} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        <button type="button" aria-label={show ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-mute rounded-lg">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
      <button type="button" onClick={() => go('reset')} className="block ml-auto text-xs font-bold text-brand mb-4">Lupa kata sandi?</button>
      <button type="button" onClick={submit} className="btn-b w-full">Masuk</button>
      <p className="text-center text-sm text-mute mt-4">Belum punya akun? <button type="button" onClick={() => go('register')} className="font-bold text-brand">Daftar</button></p>
      <div className="mt-6"><p className="label text-center mb-2">Switch Role: masuk sebagai</p><RoleSwitcher className="w-full justify-center" /></div><Reset /></>} />
}
export function Register() {
  const { set, go, say } = useStore()
  const [f, setF] = useState({ name: '', username: '', contact: '', pw: '' }); const [ok, setOk] = useState(true)
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = () => {
    if (!f.name || !f.username || !f.contact) return say('Lengkapi semua kolom dulu.')
    if (f.pw.length < 8) return say('Kata sandi minimal 8 karakter.')
    if (!ok) return say('Setujui syarat dan ketentuan dulu.')
    set((n) => { n.auth = true; n.user.name = f.name; n.user.username = f.username; n.page = 'jenjang' })
  }
  return <Split yellow left={<><Logo dark /><div><h1 className="text-5xl font-extrabold mb-3">Daftar, langsung hemat.</h1><p className="mb-6">Member baru bisa buka 3 video pertama dengan harga paket.</p>
    <div className="bg-white rounded-xl px-4 py-3 inline-flex items-center gap-3 text-ink"><Coins /><s className="text-mute">150 poin</s><b className="text-2xl">120 poin</b><span className="text-xs text-mute">untuk 3 video</span></div></div></>}
    right={<><h2 className="text-3xl font-extrabold">Bikin akun</h2><p className="text-sm text-mute mb-4">Cuma butuh satu menit.</p>
      {[['Nama panggilan', 'name', 'Nama yang mau dipanggil'], ['Username', 'username', 'Huruf kecil, tanpa spasi'], ['Email atau no. HP', 'contact', 'nama@email.com atau 08...'], ['Kata sandi', 'pw', 'Minimal 8 karakter']].map(([l, k, p]) => (
        <div key={k} className="mb-3"><label className="label">{l}</label><input className="input" type={k === 'pw' ? 'password' : 'text'} placeholder={p} value={f[k]} onChange={up(k)} /></div>))}
      <label className="flex gap-2 text-xs mb-4"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />Aku setuju sama syarat dan ketentuan Tips-Z</label>
      <button onClick={submit} className="btn-b w-full">Daftar</button>
      <p className="text-center text-sm text-mute mt-4">Sudah punya akun? <button onClick={() => go('login')} className="font-bold text-brand">Masuk</button></p></>} />
}
export function Jenjang() {
  const { set, s } = useStore()
  const pick = (l) => set((n) => { n.level = l; n.page = 'home' })
  return <div className="min-h-screen"><div className="px-8 h-16 flex items-center border-b border-line"><Logo /></div>
    <main className="max-w-5xl mx-auto px-8 py-14"><h1 className="text-5xl font-extrabold mb-2">Kamu lagi di jenjang mana?</h1><p className="text-mute mb-8">Tips-Z mulai dari materi yang pas buat kamu.</p>
      <div className="grid md:grid-cols-5 gap-5"><div className="md:col-span-3 space-y-3">{[['Kelas 10', 'Mulai dari fondasi SMA.', 'SMA Kelas 10'], ['Kelas 11', 'Lanjut ke topik menengah.', 'SMA Kelas 11'], ['Kelas 12', 'Siapkan ujian sekolah dan SNBT.', 'SMA Kelas 12']].map(([t, d, l], i) => (
        <button key={t} onClick={() => pick(l)} className="card w-full flex items-center gap-6 text-left !py-4"><b className="text-2xl text-brand w-10">{10 + i}</b><div className="flex-1"><b>{t}</b><div className="text-sm text-mute">{d}</div></div><ChevronRight size={18} /></button>))}</div>
        <div className="md:col-span-2 bg-navy text-white rounded-3xl p-7"><div className="text-5xl font-extrabold text-amber">S1</div><b className="block text-xl mt-3">Kuliah semester awal</b><p className="text-sm opacity-80 my-3">Nyalain materi SMA yang masih gelap sambil kejar materi kampus.</p><button onClick={() => pick('Kuliah S1')} className="btn-y">Pilih kuliah</button></div></div>
      <p className="text-xs text-mute mt-6">Jenjang bisa kamu ganti kapan saja.</p></main></div>
}
const isOpen = (s, id) => (s.unlocked[id] || 0) > Date.now()
const daysLeft = (s, id) => Math.max(1, Math.ceil((s.unlocked[id] - Date.now()) / 86400000))
function LevelFilter({ value, onChange }) {
  return <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter jenjang">{['Semua', ...LEVELS].map((l) => <button type="button" key={l} onClick={() => onChange(l)} aria-pressed={value === l} className={value === l ? 'btn-n !py-1.5' : 'btn-w !py-1.5'}>{l}</button>)}</div>
}
function Catalog({ list }) {
  const { s, go } = useStore()
  if (!list.length) return <p className="text-sm text-mute">Belum ada materi untuk filter ini.</p>
  return <div className="grid sm:grid-cols-2 gap-3">{list.map((v) => (
    <button type="button" key={v.id} onClick={() => go('video', { cur: v.id })} className="card text-left !p-4 flex flex-col gap-1">
      <div className="flex justify-between items-center text-xs text-mute"><span>{v.level} · {v.topic}</span>
        {isOpen(s, v.id) ? <span className="chip !py-0.5 !px-2 text-[10px] bg-green-100 text-green-800"><Clock size={11} />Terbuka · {daysLeft(s, v.id)} hari</span>
          : <span className="chip !py-0.5 !px-2 text-[10px] bg-[#fff0c2] text-[#4a3000]"><Lock size={11} />Terkunci</span>}</div>
      <b>{v.title}</b><div className="text-xs text-mute">oleh {mentorName(s, v)}</div><span className="chip bg-amber !py-1 text-xs w-fit mt-1"><Coins size={13} />{v.price} poin</span></button>))}</div>
}
export function Home() {
  const { s, set, go, say, busy } = useStore(); const [q, setQ] = useState('')
  const live = liveVideos(s); const [f, setF] = useState('Semua')
  const rec = live.filter((v) => v.level === s.level).slice(0, 4)
  const catalog = live.filter((v) => f === 'Semua' || v.level === f).sort((a, b) => (b.level === s.level) - (a.level === s.level))
  const ask = (text) => {
    const t = (text ?? q).trim(); if (!t) return say('Tulis soalnya dulu.')
    if (s.freeLeft <= 0) return say('Tanya gratis hari ini habis. Besok lagi ya.')
    busy('Mencari jawaban...', async () => {
      const res = await askAI(t, live)
      set((n) => { n.freeLeft -= 1; n.user.asked += 1; n.chat = { q: t, ...res }; n.page = 'chat' })
      say(res.src === 'ai' ? 'Dijawab AI pilihanmu.' : res.src === 'fallback' ? 'AI eksternal tidak terjangkau, memakai mesin lokal Tips-Z.' : 'Jawaban siap.')
    }, 300)
  }
  const xp = s.user.xp, lvl = s.user.streak
  const mis = [['Tanya 1 soal', s.user.asked > 0], ['Tonton 1 video', Object.keys(s.unlocked).length > 0], ['Jawab 3 soal latihan', false]]
  const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
  return <>
    {!s.promoUsed && <div className="bg-amber"><div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-3 text-sm"><span className="font-bold">Member baru: buka 3 video cuma 120 poin, biasanya 150. <span className="font-normal text-xs ml-1">Sisa 6 hari</span></span><button onClick={() => go('chat', { chat: s.chat || { q: 'Berapa limit (x² - 4) / (x - 2) saat x mendekati 2?', ...localAnswer('limit', live) } })} className="btn-n !py-1.5">Pakai promo</button></div></div>}
    <Wrap><div className="grid lg:grid-cols-3 gap-6"><div className="lg:col-span-2">
      <h1 className="text-6xl font-extrabold mb-3">Mentok di mana?</h1><p className="text-mute mb-6">Tulis soalnya. Aku cariin materi yang kamu butuhin.</p>
      <div className="card !p-4"><textarea value={q} onChange={(e) => setQ(e.target.value)} rows={4} placeholder="Tulis soal atau error kamu di sini" className="w-full resize-none outline-none text-sm" />
        <div className="flex justify-between items-end"><span className="text-xs text-mute">Sisa {s.freeLeft} dari 5 tanya gratis hari ini</span><button onClick={() => ask()} className="btn-b"><Send size={15} />Tanya</button></div></div>
      <p className="text-xs text-mute mt-4 mb-2">Coba tanya</p><div className="flex flex-wrap gap-2">{['Limit fungsi aljabar', 'Loop yang nggak berhenti', 'Hukum Newton 2', 'Present perfect tense'].map((t) => <button key={t} onClick={() => ask(t)} className="btn-w !py-1.5 !text-xs">{t}</button>)}</div>
      <div className="mt-5 bg-[#fff0c2] rounded-xl px-4 py-3 text-sm font-bold flex gap-2 items-center"><Coins size={16} />Satu video cuma 50 poin, alias Rp5.000. Bayar yang kamu buka aja.</div>
      <ApiKeyButton />
      <h2 className="text-xl font-extrabold mt-8 mb-1">Rekomendasi untuk {s.level || 'kamu'}</h2><p className="text-xs text-mute mb-3">Materi yang sudah tayang di jenjang pilihanmu.</p>
      {rec.length ? <Catalog list={rec} /> : <p className="text-sm text-mute">Belum ada materi tayang untuk jenjang ini.</p>}
      <h2 className="text-xl font-extrabold mt-8 mb-3">Katalog materi</h2><div className="mb-4"><LevelFilter value={f} onChange={setF} /></div><Catalog list={catalog} /></div>
      <aside className="space-y-4">
        <div className="bg-navy text-white rounded-3xl p-6"><div className="flex justify-between items-center"><b className="text-2xl">Level 3</b><span className="text-xs opacity-70">{xp} / 200 XP</span></div>
          <div className="h-2.5 rounded-full bg-[#b9d8f3] my-3 overflow-hidden"><div className="h-full bg-amber" style={{ width: xp / 2 + '%' }} /></div><p className="text-sm">{Math.max(0, Math.ceil((200 - xp) / 40))} titik gelap lagi ke Level 4</p></div>
        <div className="card"><div className="flex gap-4 items-center"><div className="w-12 h-12 bg-amber rounded-xl grid place-items-center"><Lightbulb /></div><div><b className="text-xl">{lvl} hari nyala</b><div className="text-xs text-mute">Belajar hari ini biar tetap nyala.</div></div></div>
          <div className="flex justify-between mt-4">{days.map((d, i) => <div key={d} className="text-center text-[10px] text-mute"><div className={`w-8 h-8 mx-auto mb-1 rounded-full grid place-items-center ${i < 5 ? 'bg-amber text-ink' : i === 5 ? 'border-2 border-dashed border-amber' : 'border-2 border-line'}`}>{i < 5 && <Check size={14} />}</div>{d}</div>)}</div></div>
        <div className="card"><div className="flex justify-between mb-3"><b>Misi hari ini</b><span className="text-xs text-mute">{mis.filter((m) => m[1]).length} dari 3 selesai</span></div>
          {mis.map(([t, d]) => <div key={t} className="flex items-center gap-3 py-1.5 text-sm"><span className={`w-6 h-6 rounded-full grid place-items-center ${d ? 'bg-green-600 text-white' : 'border-2 border-line'}`}>{d && <Check size={13} />}</span><span className="flex-1">{t}</span><span className="chip bg-[#d9eeff] !py-0.5 text-xs">+20 XP</span></div>)}</div>
      </aside></div></Wrap></>
}
export function Chat() {
  const { s, set, go, say, busy } = useStore(); const [q, setQ] = useState(''); const c = s.chat; const [confirming, setConfirming] = useState(false)
  if (!c) return <Wrap><button onClick={() => go('home')} className="btn-w">Kembali ke beranda</button></Wrap>
  const path = c.path.map((id) => s.videos.find((v) => v.id === id)).filter((v) => v && v.status === 'Tayang')
  const closed = path.filter((v) => !isOpen(s, v.id))
  const total = closed.length * 50
  const openAll = () => {
    if (s.promoUsed || closed.length < 3) return say('Promo hanya untuk 3 video pertama yang belum dibuka.')
    if (s.user.points < 120) return go('poin')
    setConfirming(true)
  }
  const doOpenAll = () => { setConfirming(false); busy('Membuka 3 materi...', () => { set((n) => { unlock(n, closed.map((v) => v.id), 120); n.promoUsed = true }); say('3 video terbuka dengan harga promo.') }) }
  const follow = (t) => {
    const text = (t ?? q).trim(); if (!text) return; if (s.freeLeft <= 0) return say('Tanya gratis habis.')
    setQ('')
    busy('Tips-Z sedang menjawab...', async () => {
      const a = await followAnswer(text, c, liveVideos(s))
      set((n) => { n.freeLeft -= 1; n.chat = { ...n.chat, follow: [...(n.chat.follow || []), { q: text, a }] } }); say('Jawaban lanjutan siap.')
    }, 300)
  }
  return <Wrap><Confirm open={confirming} onClose={() => setConfirming(false)} onConfirm={doOpenAll} tone="amber" icon={Coins}
      title="Buka 3 video sekaligus?" desc="Harga promo member baru, berlaku sekali." confirmLabel="Ya, buka 3 video"
      rows={[['Jumlah video', `${closed.length} video`], ['Harga promo', `120 poin (${rupiah(120)})`], ['Saldo sekarang', `${s.user.points} poin`], ['Sisa saldo setelah dibuka', `${Math.max(0, s.user.points - 120)} poin`]]} />
    <div className="grid lg:grid-cols-2 gap-8"><div>
    <button onClick={() => go('home')} className="text-sm font-bold text-brand mb-4">‹ Kembali ke beranda</button>
    <div className="flex justify-end mb-4"><div className="bg-brand text-white rounded-2xl px-5 py-3 text-sm max-w-md">{c.q}</div></div>
    <div className="card"><div className="flex items-center gap-2 text-sm font-bold mb-2"><span className="w-6 h-6 bg-amber rounded-md grid place-items-center"><Lightbulb size={13} /></span>Tips-Z{c.src && <span className="ml-auto chip !py-0.5 !px-2 text-[10px] bg-[#d9eeff]">{c.src === 'ai' ? 'Dijawab AI-mu' : 'Mesin lokal'}</span>}</div><p className="text-sm mb-3">{c.a}</p><p className="text-xl font-extrabold">{c.big}</p></div>
    <div className="bg-navy text-white rounded-2xl p-5 mt-4"><b className="text-amber flex gap-2 items-center"><Lightbulb size={15} />Ada titik gelap</b><p className="text-sm mt-1">{c.gap}</p></div>
    {(c.follow || []).map((f, i) => <div key={i} className="mt-4"><div className="flex justify-end mb-2"><div className="bg-brand text-white rounded-2xl px-4 py-2 text-sm">{f.q}</div></div><div className="card text-sm">{f.a}</div></div>)}
    <div className="flex flex-wrap gap-2 mt-4">{['Kenapa boleh dicoret?', 'Kasih soal yang mirip', 'Jelasin pakai grafik'].map((t) => <button key={t} onClick={() => follow(t)} className="btn-w !py-1.5 !text-xs !text-brand">{t}</button>)}</div>
    <div className="card !p-2 !rounded-xl flex items-center gap-2 mt-4"><input className="flex-1 px-3 outline-none text-sm" placeholder="Tanya lanjutan" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && follow()} /><span className="text-xs text-mute">Sisa {s.freeLeft} tanya gratis hari ini</span><button onClick={() => follow()} className="btn-b !py-2"><Send size={14} />Tanya</button></div></div>
    <div><h2 className="text-3xl font-extrabold">Jalurmu ke limit</h2><p className="text-mute text-sm mb-4">Nyalain dari dasar, naik sampai materi kuliah.</p>
      {path.length === 3 && !s.promoUsed && closed.length === 3 && <div className="bg-amber rounded-2xl p-4 mb-5" style={{ boxShadow: '0 4px 0 #c9920a' }}><div className="flex justify-between items-end"><div><b>Buka ketiganya</b><div className="text-xs">Promo member baru, sisa 6 hari</div></div><div><s className="text-sm mr-2">150</s><b className="text-2xl">120 poin</b></div></div><button onClick={openAll} className="btn-n w-full mt-3">Buka 3 video sekaligus</button></div>}
      {path.length === 0 && <p className="text-sm text-mute">Belum ada materi yang cocok. Coba <button className="text-brand font-bold" onClick={() => go('mentor')}>tanya Mentor</button>.</p>}
      <div className="space-y-4">{path.map((v, i) => <button key={v.id} onClick={() => go('video', { cur: v.id })} className="flex gap-4 items-start text-left w-full" style={{ marginLeft: i * 24 }}>
        <span className={`w-14 h-14 rounded-full grid place-items-center font-extrabold border-4 border-[#d9eeff] ${isOpen(s, v.id) ? 'bg-green-600 text-white' : i === 0 ? 'bg-amber' : 'bg-white text-mute'}`}>{isOpen(s, v.id) ? <Check /> : i === 0 ? 1 : <Lock size={17} />}</span>
        <span><b>{v.title}</b><span className="block text-xs text-mute">{v.level}{i === 0 ? ', ini titik gelapmu' : ''}</span><span className="chip bg-amber !py-1 text-xs mt-1"><Coins size={13} />{v.price} poin</span></span></button>)}</div></div></div></Wrap>
}
export function Materi() {
  const { s } = useStore(); const [f, setF] = useState('Semua')
  const list = liveVideos(s).filter((v) => f === 'Semua' || v.level === f).sort((a, b) => (b.level === s.level) - (a.level === s.level))
  return <Wrap><h1 className="text-4xl font-extrabold mb-2">Materi</h1>
    <p className="text-sm text-mute mb-4">Pilih materi sesuai jenjang, buka dengan poin, lalu akses videonya selama 7 hari.</p>
    <div className="flex flex-wrap items-center gap-2 mb-2">{['Semua', ...LEVELS].map((l) => <button key={l} onClick={() => setF(l)} className={f === l ? 'btn-n !py-1.5' : 'btn-w !py-1.5'}>{l}</button>)}</div>
    <div className="flex flex-wrap gap-2 mb-5 text-[11px] text-mute items-center"><span>Status:</span><span className="chip !py-0.5 !px-2 bg-[#fff0c2] text-[#4a3000] text-[10px]"><Lock size={11} />Terkunci</span><span className="chip !py-0.5 !px-2 bg-green-100 text-green-800 text-[10px]"><Clock size={11} />Sudah dibuka</span></div>
    <Catalog list={list} /></Wrap>
}
function VideoQA({ v }) {
  const { s, set, say, busy } = useStore(); const [t, setT] = useState('')
  const mName = mentorName(s, v)
  const list = s.questions.filter((q) => q.videoId === v.id).sort((a, b) => b.at - a.at)
  const send = () => {
    const text = t.trim(); if (!text) return say('Tulis pertanyaanmu dulu.')
    busy('Mengirim pertanyaan...', () => {
      set((n) => { n.questions.unshift({ id: uid(), from: n.user.name, topic: v.topic, videoId: v.id, videoTitle: v.title, mentorId: v.mentorId, mentorName: mName, text, at: Date.now(), reply: '', repliedBy: '' }); notify(n, { to: v.mentorId, type: 'question', title: 'Pertanyaan baru', text: `${n.user.name}: ${text.slice(0, 80)}`, page: 'm-konsul' }) })
      setT(''); say(`Pertanyaan terkirim ke ${mName}.`)
    })
  }
  return <div className="card mt-4"><div className="flex items-center justify-between gap-2"><b className="flex items-center gap-2"><MessageCircle size={17} />Tanya Mentor Materi Ini</b><span className="text-xs text-mute">{list.length} pertanyaan</span></div>
    <p className="text-xs text-mute mt-1 mb-3">Pertanyaanmu langsung masuk ke kotak konsultasi {mName}. Balasannya muncul di sini.</p>
    <div className="flex gap-3"><span className="w-9 h-9 shrink-0 rounded-full bg-brand text-white font-bold grid place-items-center">{s.user.name[0]}</span>
      <div className="flex-1"><label className="sr-only" htmlFor="vqa">Pertanyaan untuk mentor</label><textarea id="vqa" rows={2} className="input" placeholder="Tulis pertanyaan tentang materi ini" value={t} onChange={(e) => setT(e.target.value)} />
        <div className="flex justify-end mt-2"><button type="button" onClick={send} className="btn-b !py-2"><Send size={14} />Kirim ke mentor</button></div></div></div>
    <div className="mt-4 space-y-4">{list.map((q) => <div key={q.id} className="flex gap-3"><span className="w-9 h-9 shrink-0 rounded-full bg-[#d9eeff] font-bold grid place-items-center">{q.from[0]}</span>
      <div className="flex-1 min-w-0"><div className="text-xs text-mute"><b className="text-ink">{q.from === s.user.name ? 'Kamu' : q.from}</b> · {fmt(q.at)}</div><p className="text-sm mt-0.5">{q.text}</p>
        {q.reply ? <div className="mt-2 bg-[#d9eeff] rounded-xl p-3 text-sm"><div className="flex items-center gap-2 mb-1"><b>{q.repliedBy || q.mentorName}</b><span className="chip !py-0 !px-2 text-[10px] bg-navy text-amber">Mentor</span></div>{q.reply}</div>
          : <p className="text-xs text-mute mt-1.5">Menunggu balasan {mentorOf(s, q.mentorId)?.name || q.mentorName}.</p>}</div></div>)}
      {!list.length && <p className="text-sm text-mute text-center py-2">Belum ada pertanyaan di materi ini. Jadilah yang pertama.</p>}</div></div>
}
export function Video() {
  const { s, set, go, say, busy } = useStore(); const v = s.videos.find((x) => x.id === s.cur); const [done, setDone] = useState(false); const [confirming, setConfirming] = useState(false)
  if (!v || v.status !== 'Tayang') return <Wrap><p className="text-sm text-mute mb-3">Materi ini belum tersedia atau sedang ditinjau Admin.</p><button type="button" className="btn-w" onClick={() => go('materi')}>Kembali ke materi</button></Wrap>
  const open = isOpen(s, v.id); const enough = s.user.points >= v.price; const mName = mentorName(s, v)
  const buy = () => { if (!enough) return say('Poin kamu kurang.'); setConfirming(true) }
  const doBuy = () => { setConfirming(false); busy('Membuka materi...', () => { set((n) => unlock(n, [v.id], v.price)); setDone(true); say('Materi berhasil dibuka.') }) }
  return <Wrap><button type="button" onClick={() => go('materi')} className="text-sm font-bold text-brand mb-4">‹ Kembali ke materi</button>
    <Confirm open={confirming} onClose={() => setConfirming(false)} onConfirm={doBuy} tone="amber" icon={Coins}
      title="Buka materi ini?" desc="Poin akan langsung terpotong dan materi terbuka selama 7 hari."
      confirmLabel={`Ya, buka (${v.price} poin)`}
      rows={[['Materi', v.title], ['Mentor', mName], ['Harga', `${v.price} poin (${rupiah(v.price)})`], ['Saldo sekarang', `${s.user.points} poin`], ['Sisa saldo setelah dibuka', `${Math.max(0, s.user.points - v.price)} poin`]]} />
    <div className="grid lg:grid-cols-3 gap-6"><div className="lg:col-span-2">
      {open ? <><span className="chip text-xs bg-green-100 text-green-800 mb-3"><Clock size={13} />Akses {daysLeft(s, v.id)} hari lagi</span><LessonPlayer v={v} /></>
        : <div className="bg-[#0d2238] rounded-3xl aspect-video relative overflow-hidden grid place-items-center text-white text-center p-6"><span className="absolute top-4 left-4 chip text-xs bg-[#fff0c2] text-[#4a3000]"><Lock size={13} />Terkunci</span><div className="text-3xl md:text-4xl font-extrabold">{(v.note || v.title).slice(0, 70)}</div></div>}
      <h1 className="text-3xl font-extrabold mt-5">{v.title}</h1><p className="text-sm text-mute">{v.level} · {v.topic} · oleh {mName}</p>
      {open && <div className="card mt-4"><b>Catatan rangkuman</b><p className="text-sm mt-2 whitespace-pre-line">{v.note || 'Belum ada catatan.'}</p></div>}
      {open && <VideoQA v={v} />}</div>
      <div>{open ? <><div className="card mb-4"><b className="text-xl flex gap-2 items-center"><Coins />{done ? `${v.price} poin terpakai` : 'Video terbuka'}</b><p className="text-sm text-mute">Saldo kamu sekarang {s.user.points} poin.</p></div>
        {done && <div className="bg-navy text-white rounded-2xl p-5 mb-4 flex gap-3 items-center"><span className="w-11 h-11 rounded-full bg-amber text-ink grid place-items-center"><Star size={18} /></span><div><div className="text-xs opacity-70">Lencana baru</div><b className="text-lg">Nyalain Satu</b></div></div>}
        <button type="button" onClick={() => go('home')} className="btn-b w-full mb-3">Lanjut belajar</button><button type="button" onClick={() => go('poin')} className="btn-w w-full">Isi poin</button></>
        : <div className="card"><h2 className="text-2xl font-extrabold mb-3">Buka video ini?</h2>
          {[['Harga', `${v.price} poin (${rupiah(v.price)})`], ['Akses', '7 hari'], ['Saldo sekarang', `${s.user.points} poin`], ['Saldo setelah dibuka', `${Math.max(0, s.user.points - v.price)} poin`]].map(([a, b]) => <div key={a} className="flex justify-between text-sm py-2.5 border-b border-line"><span className="text-mute">{a}</span><b>{b}</b></div>)}
          {enough ? <button type="button" onClick={buy} className="btn-y w-full mt-4"><Coins size={16} />Buka dengan {v.price} poin</button> : <><p className="text-xs text-red-600 font-bold mt-3">Poin kamu belum cukup.</p><button type="button" onClick={() => go('poin')} className="btn-y w-full mt-2">Isi poin</button></>}
          <button type="button" onClick={() => go('materi')} className="btn-w w-full mt-3">Nanti dulu</button><p className="text-xs text-mute text-center mt-3">Tanpa langganan. Kamu cuma bayar video ini.</p></div>}</div></div></Wrap>
}
export function Mutasi({ limit }) {
  const { s } = useStore(); const list = limit ? s.pointTransactions.slice(0, limit) : s.pointTransactions
  if (!list.length) return <p className="text-sm text-mute">Belum ada mutasi poin.</p>
  const label = (t) => t.type === 'topup' ? `Top up ${t.points.toLocaleString('id-ID')} poin · ${t.method}` : t.type === 'booking' ? `Sesi Live 1 on 1 · ${t.mentorName}` : t.type === 'unlock' ? `Buka video: ${s.videos.find((v) => v.id === t.videoId)?.title || 'materi yang sudah dihapus'}` : t.label
  return <div className="card !p-0 overflow-hidden">{list.map((t) => { const inn = t.points > 0; return <div key={t.id} className="flex items-center gap-3 p-4 border-b border-line last:border-0">
    <span className={`w-9 h-9 rounded-full grid place-items-center shrink-0 ${inn ? 'bg-green-100 text-green-700' : 'bg-[#fff0c2] text-[#4a3000]'}`}>{inn ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}</span>
    <div className="flex-1 min-w-0"><b className="text-sm block truncate">{label(t)}</b><div className="text-xs text-mute">{fmt(t.at)}</div></div>
    <div className="text-right"><b className={inn ? 'text-green-700' : 'text-ink'}>{inn ? '+' : '-'}{Math.abs(t.points)} poin</b><div className="text-xs text-mute">Saldo {t.balanceAfter}</div></div></div> })}</div>
}
export function Poin() {
  const { s, set } = useStore(); const PK = s.topupPackages
  const [pk, setPk] = useState(PK[1]?.[0] ?? PK[0]?.[0]); const [group, setGroup] = useState('qris'); const [subs, setSubs] = useState({ bank: 'BCA', ewallet: 'GoPay' }); const [payOpen, setPayOpen] = useState(false)
  const cur = PK.find((p) => p[0] === pk) || PK[0]
  if (!cur) return <Wrap><h1 className="text-4xl font-extrabold mb-2">Isi poin</h1><p className="text-sm text-mute">Belum ada paket top up yang tersedia.</p></Wrap>
  const [pts, price] = cur; const sub = subs[group]; const m = methodLabel(group, sub); const g = PAY_GROUPS.find((x) => x.key === group)
  const paid = () => { setPayOpen(false); set((n) => { n.user.points += pts; addTx(n, { type: 'topup', points: pts, price, method: m }); n.lastTopup = { points: pts, price, method: m }; n.page = 'poin-ok' }) }
  return <Wrap><div className="grid lg:grid-cols-3 gap-6"><div className="lg:col-span-2"><h1 className="text-5xl font-extrabold mb-2">Isi poin</h1><p className="text-mute mb-6">Rp10.000 jadi 100 poin. Satu video 50 poin.</p>
    <div className="space-y-3">{PK.map(([p, r, v]) => <button type="button" key={p} onClick={() => setPk(p)} className={`card w-full flex justify-between items-center text-left ${pts === p ? '!bg-[#d9eeff] !border-brand' : ''}`}><div><b className="text-2xl">{p.toLocaleString('id-ID')} poin</b><div className="text-sm text-mute">Cukup untuk {v} video</div></div><b className="text-lg">Rp{r.toLocaleString('id-ID')}</b></button>)}</div>
    <h3 className="font-extrabold mt-6 mb-2">Cara bayar</h3><div className="grid grid-cols-3 gap-3">{PAY_GROUPS.map((x) => <button type="button" key={x.key} onClick={() => setGroup(x.key)} aria-pressed={group === x.key} className={`rounded-xl border-2 px-4 py-3 text-sm font-bold ${group === x.key ? 'bg-[#d9eeff] border-brand' : 'bg-white border-line'}`}>{x.label}</button>)}</div>
    {g.subs.length > 0 && <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label={g.label}>{g.subs.map((x) => <button type="button" key={x} onClick={() => setSubs({ ...subs, [group]: x })} aria-pressed={sub === x} className={sub === x ? 'btn-n !py-1.5' : 'btn-w !py-1.5'}>{x}</button>)}</div>}
    <h3 className="font-extrabold mt-8 mb-3">Mutasi poin</h3><Mutasi limit={6} /></div>
    <div className="card h-fit"><h2 className="text-xl font-extrabold mb-2">Ringkasan</h2>{[['Paket', pts + ' poin'], ['Harga', 'Rp' + price.toLocaleString('id-ID')], ['Cara bayar', m], ['Saldo setelah isi', s.user.points + pts + ' poin']].map(([a, b]) => <div key={a} className="flex justify-between text-sm py-2.5 border-b border-line"><span className="text-mute">{a}</span><b className="text-right">{b}</b></div>)}
      <button type="button" onClick={() => setPayOpen(true)} className="btn-b w-full mt-4"><CreditCard size={16} />Bayar Rp{price.toLocaleString('id-ID')}</button><p className="text-xs text-mute text-center mt-3">Tanpa langganan. Isi lagi kapan saja kamu butuh.</p></div></div>
    <PayModal key={payOpen ? 'on' : 'off'} open={payOpen} onClose={() => setPayOpen(false)} pkg={cur} group={group} sub={sub} onPaid={paid} /></Wrap>
}
export function PoinOk() {
  const { s, go } = useStore(); const t = s.lastTopup || { points: 0, price: 0, method: '-' }
  return <Wrap><div className="max-w-md pt-10"><div className="w-16 h-16 rounded-full bg-amber border-4 border-[#4a3000] grid place-items-center mb-4"><Coins /></div><h1 className="text-5xl font-extrabold">{t.points} poin masuk.</h1>
    <p className="text-mute my-4">Saldo kamu sekarang {s.user.points} poin, cukup untuk {Math.floor(s.user.points / 50)} video.</p>
    <div className="card mb-5">{[['Dibayar', 'Rp' + t.price.toLocaleString('id-ID')], ['Cara bayar', t.method]].map(([a, b]) => <div key={a} className="flex justify-between text-sm py-2"><span className="text-mute">{a}</span><b>{b}</b></div>)}</div>
    <div className="flex gap-3"><button onClick={() => go('materi')} className="btn-b">Kembali ke jalur belajar</button><button onClick={() => go('home')} className="btn-w">Ke beranda</button></div></div></Wrap>
}
const ACH = [['Hai, Tips-Z!', 'Tanya untuk pertama kali', 1, 1, MessageCircle], ['Nyalain Satu', 'Nyalain 1 titik gelap', 1, 1, Lightbulb], ['Penanya Rajin', 'Tanya 10 soal', 7, 10, MessageCircle], ['Terang Benderang', 'Nyalain 5 titik gelap', 1, 5, Lightbulb], ['Bohlam Nyala', 'Belajar 7 hari berturut-turut', 5, 7, Lightbulb], ['Teman Seperjuangan', 'Streak bareng teman 3 hari', 2, 3, Users], ['Juara Latihan', 'Skor sempurna di 3 latihan', 0, 3, Coins], ['Hemat Cermat', 'Pakai promo member baru', 0, 1, Tag]]
export function Profil() {
  const { s, go, set, say } = useStore(); const u = s.user; const tab = s.tab
  const myVids = s.videos.filter((v) => v.status === 'Tayang' && isOpen(s, v.id))
  const ach = ACH.map((a, i) => { let [t, d, c, m, I] = a; if (i === 3) c = Math.max(1, myVids.length); if (i === 7) c = s.promoUsed ? 1 : 0; if (i === 2) c = Math.min(10, u.asked); return [t, d, c, m, I] })
  const done = ach.filter((a) => a[2] >= a[3]).length
  const [editName, setEditName] = useState(false)
  return <Wrap><div className="flex justify-between items-center mb-6"><div className="flex items-center gap-5"><div className="w-24 h-24 rounded-full bg-brand text-white text-5xl font-extrabold grid place-items-center">{u.name[0]}</div><div><h1 className="text-4xl font-extrabold">{u.name}</h1><p className="text-sm text-mute">@{u.username}, {s.level === 'Kuliah S1' ? 'Kuliah semester awal' : s.level}</p></div></div>
    <button type="button" onClick={() => setEditName(true)} className="btn-w">Ubah profil</button></div>
    <PromptModal open={editName} onClose={() => setEditName(false)} title="Ubah profil" desc="Nama ini tampil di profil dan di pertanyaan ke mentor." label="Nama panggilan" initial={u.name} maxLength={30} confirmLabel="Simpan"
      onSubmit={(name) => { set((x) => { x.user.name = name }); setEditName(false); say('Profil diperbarui.') }} />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">{[[Star, 'Level 3', `${u.xp} / 200 XP`], [Lightbulb, `${u.streak} hari`, 'Streak nyala'], [Coins, `${done} lencana`, `Dari ${ACH.length} pencapaian`], [Coins, `${u.points} poin`, 'Saldo kamu']].map(([I, a, b]) => <div key={b} className="card flex gap-3 items-center !p-4"><I className="text-brand" /><div><b className="text-xl">{a}</b><div className="text-xs text-mute">{b}</div></div></div>)}</div>
    <div className="flex gap-6 border-b border-line mb-6 overflow-x-auto whitespace-nowrap">{['Ringkasan', 'Mutasi poin', 'Pencapaian', 'Teman dan streak'].map((t) => <button key={t} onClick={() => set((n) => { n.tab = t })} className={`pb-3 text-sm font-bold border-b-4 ${tab === t ? 'border-brand' : 'border-transparent text-mute'}`}>{t}</button>)}</div>
    {tab === 'Ringkasan' && <div className="grid lg:grid-cols-3 gap-6"><div className="lg:col-span-2"><h2 className="font-extrabold text-xl mb-3">Video yang kamu buka</h2>
      {myVids.map((v) => <div key={v.id} className="card flex items-center gap-4 mb-3 !p-4"><div className="w-12 h-12 rounded-xl bg-[#0d2238] text-white grid place-items-center font-bold">x²</div><div className="flex-1"><b>{v.title}</b><div className="text-xs text-mute">{v.level}, akses {daysLeft(s, v.id)} hari lagi</div></div><button onClick={() => go('video', { cur: v.id })} className="btn-w !py-1.5">Tonton</button></div>)}
      <p className="text-xs text-mute">Video lain yang kamu buka akan muncul di sini.</p></div>
      <div><h2 className="font-extrabold text-xl mb-3">Pengaturan</h2><div className="card !p-0 overflow-hidden text-sm font-semibold">
        <button onClick={() => go('jenjang')} className="w-full flex justify-between p-4 border-b border-line"><span>Ganti jenjang</span><span className="text-mute font-normal">{s.level === 'Kuliah S1' ? 'Kuliah semester awal' : s.level}</span></button>
        <button type="button" onClick={() => set((n) => { n.tab = 'Mutasi poin' })} className="w-full flex justify-between p-4 border-b border-line"><span>Mutasi poin</span><ChevronRight size={16} /></button>
        <button onClick={() => set((n) => { n.auth = false; n.page = 'login' })} className="w-full flex justify-between p-4 text-brand"><span>Keluar</span><ChevronRight size={16} /></button></div></div></div>}
    {tab === 'Mutasi poin' && <div className="max-w-2xl"><div className="flex justify-between items-end mb-3"><h2 className="font-extrabold text-xl">Mutasi poin</h2><span className="text-sm text-mute">Saldo {u.points} poin</span></div><Mutasi /></div>}
    {tab === 'Pencapaian' && <div className="grid md:grid-cols-2 gap-4">{ach.map(([t, d, c, m, I]) => <div key={t} className={`card flex gap-4 items-center ${c >= m ? '!bg-[#fff0c2] !border-amber' : ''}`}><div className={`w-14 h-14 rounded-xl grid place-items-center ${c >= m ? 'bg-amber' : 'bg-[#d9eeff]'}`}><I size={20} /></div><div className="flex-1"><b>{t}</b><div className="text-xs text-mute mb-1.5">{d}</div><div className="flex items-center gap-2"><div className="h-2 flex-1 rounded-full bg-[#d9eeff] overflow-hidden"><div className={`h-full ${c >= m ? 'bg-green-600' : 'bg-brand'}`} style={{ width: Math.min(100, c / m * 100) + '%' }} /></div><span className={`text-xs font-bold ${c >= m ? 'text-green-700' : ''}`}>{c >= m ? 'Selesai' : `${c}/${m}`}</span></div></div></div>)}</div>}
    {tab === 'Teman dan streak' && <div className="grid lg:grid-cols-2 gap-6"><div className="bg-navy text-white rounded-3xl p-7"><div className="flex gap-4 items-center"><div className="w-16 h-16 bg-amber text-ink rounded-2xl grid place-items-center"><Lightbulb size={30} /></div><div><b className="text-3xl">{u.streak} hari nyala</b><div className="text-sm opacity-70">Streak mandiri kamu</div></div></div><p className="text-sm mt-5 opacity-90">Tanya, nonton, atau latihan sekali aja hari ini biar bohlamnya tetap nyala.</p></div>
      <div><h2 className="text-2xl font-extrabold">Streak bareng</h2><p className="text-sm text-mute mb-3">Kalian harus sama-sama belajar tiap hari biar bohlam bareng tetap nyala.</p>
        <div className="card !p-0">{[['Ridho', 2, true], ['Saffana', 1, false]].map(([n, d, ok]) => <div key={n} className="flex items-center gap-3 p-4 border-b border-line last:border-0"><span className="w-10 h-10 rounded-full bg-[#d9eeff] grid place-items-center font-bold">{n[0]}</span><div className="flex-1"><b className="text-sm">Kamu dan {n}</b><div className="text-xs text-mute">{d} hari bareng. {n} {ok ? 'sudah' : 'belum'} belajar hari ini.</div></div>{ok ? <span className="chip bg-[#fff0c2] text-xs">Nyala</span> : <button onClick={() => say(`${n} sudah dicolek!`)} className="btn-y !py-1.5">Colek</button>}</div>)}</div>
        <div className="mt-4 bg-[#d9eeff] rounded-2xl p-4 flex items-center justify-between gap-3"><div><b>Ajak teman</b><div className="text-xs text-mute">Teman yang daftar pakai kode ini langsung jadi partner streak kamu.</div></div><span className="border-2 border-dashed border-brand rounded-xl px-3 py-2 font-extrabold bg-white">TAMA-5Z</span><button onClick={() => { navigator.clipboard?.writeText('TAMA-5Z'); say('Kode disalin.') }} className="btn-b !py-2">Salin kode</button></div></div></div>}
  </Wrap>
}
const DURATIONS = [[30, 100], [60, 180]]
const DATES = [['Hari ini', 0], ['Besok', 1], ['Lusa', 2]]
const SLOTS = ['16:00', '19:30', '20:30', '21:15']
const slotPassed = (offset, time) => { if (offset !== 0) return false; const [h, m] = time.split(':').map(Number); const d = new Date(); return h * 60 + m <= d.getHours() * 60 + d.getMinutes() }

function MentorCards({ mentors, value, onPick, live }) {
  if (!mentors.length) return <p className="text-sm text-mute mb-4">Belum ada mentor aktif saat ini.</p>
  return <div className="grid sm:grid-cols-2 gap-2 mb-4" role="radiogroup" aria-label="Pilih mentor">{mentors.map((m) => (
    <button type="button" role="radio" aria-checked={value === m.id} key={m.id} onClick={() => onPick(m.id)} className={`card !p-3 text-left flex items-center gap-3 ${value === m.id ? '!bg-[#d9eeff] !border-brand' : ''}`}>
      <div className="w-10 h-10 rounded-full bg-brand text-white font-bold grid place-items-center shrink-0">{m.name[0]}</div>
      <div className="flex-1 min-w-0"><b className="text-sm block truncate">{m.name}</b><div className="text-xs text-mute truncate">{m.specialty}</div>{live && <div className="text-xs font-bold text-brand">Mulai 100 poin / 30 menit</div>}</div>
      <span className="chip !py-0.5 !px-2 bg-[#fff0c2] text-[10px] shrink-0"><Star size={11} />{m.rating.toFixed(1)}</span></button>))}</div>
}

function LiveBooking({ mentors, mentorId, setMentorId, mentor }) {
  const { s, set, say, busy, go } = useStore()
  const [dur, setDur] = useState(30); const [dOff, setDOff] = useState(0); const [slotSel, setSlotSel] = useState(''); const [note, setNote] = useState(''); const [err, setErr] = useState('')
  const [confirm, setConfirm] = useState(false); const [room, setRoom] = useState(null)
  const price = DURATIONS.find(([d]) => d === dur)[1]
  const firstOk = SLOTS.find((t) => !slotPassed(dOff, t)) || ''
  const slot = slotSel && !slotPassed(dOff, slotSel) ? slotSel : firstOk
  const mySessions = (s.bookings || []).filter((b) => b.studentId === 'user')
  const roomBooking = (s.bookings || []).find((b) => b.id === room && b.status === 'Terjadwal')
  const jadwal = `${DATES[dOff][0]}, ${slot}`
  const start = () => {
    if (!mentor) return setErr('Belum ada mentor aktif saat ini.')
    if (!slot) return setErr('Semua slot hari ini sudah lewat. Pilih tanggal lain.')
    if (!note.trim()) return setErr('Tulis kendala atau topik yang ingin dibahas dulu.')
    if ((s.bookings || []).some((b) => b.status === 'Terjadwal' && b.mentorId === mentor.id && b.dateKey === dateKey(dOff) && b.time === slot)) return setErr(`${mentor.name} sudah punya sesi di jadwal itu. Pilih jam lain.`)
    setErr('')
    if (s.user.points < price) { say(`Poin tidak cukup. Butuh ${price} poin, saldo ${s.user.points} poin.`); return go('poin') }
    setConfirm(true)
  }
  const doBook = () => {
    setConfirm(false)
    const booking = { id: uid(), code: `TZ-${100 + Math.floor(Math.random() * 900)}-${100 + Math.floor(Math.random() * 900)}`, studentId: 'user', studentName: s.user.name, mentorId: mentor.id, mentorName: mentor.name,
      topic: mentor.specialty.split(',')[0].trim() || 'Umum', dateKey: dateKey(dOff), time: slot, duration: dur, price, note: note.trim(), status: 'Terjadwal', rating: 0, review: '', at: Date.now() }
    busy('Memproses booking...', () => {
      set((n) => { bookLiveSession(n, booking) })
      say('Sesi live berhasil dibooking. Cek Jadwal Sesi Live Kamu.'); setNote('')
    })
  }
  const Pill = ({ on, onClick, disabled, children }) => <button type="button" disabled={disabled} aria-pressed={on} onClick={onClick} className={`${on ? 'btn-n' : 'btn-w'} !py-1.5`}>{children}</button>
  return <>
    <Confirm open={confirm} onClose={() => setConfirm(false)} onConfirm={doBook} tone="amber" icon={Cam}
      title="Booking sesi live 1 on 1?" desc="Poin langsung dipotong dan sesi masuk ke Jadwal Sesi Live Kamu." confirmLabel="Ya, booking sesi"
      rows={[['Nama mentor', mentor?.name || '-'], ['Jadwal', jadwal], ['Durasi', `${dur} menit`], ['Biaya poin', `${price} poin`], ['Saldo sekarang', `${s.user.points} poin`], ['Sisa saldo', `${s.user.points - price} poin`]]} />
    {roomBooking && <LiveRoomModal open booking={roomBooking} mode="user" onClose={() => setRoom(null)} />}
    <div className="card mb-6">
      <label className="label">Pilih mentor</label>
      <MentorCards mentors={mentors} value={mentorId} onPick={setMentorId} live />
      <label className="label">Durasi sesi</label>
      <div className="flex flex-wrap gap-2 mb-4">{DURATIONS.map(([d, p]) => <Pill key={d} on={dur === d} onClick={() => setDur(d)}>{d} menit · {p} poin</Pill>)}</div>
      <label className="label">Tanggal</label>
      <div className="flex flex-wrap gap-2 mb-4">{DATES.map(([l, o]) => <Pill key={l} on={dOff === o} onClick={() => setDOff(o)}>{l}</Pill>)}</div>
      <label className="label">Slot jam belajar</label>
      <div className="flex flex-wrap gap-2 mb-4">{SLOTS.map((t) => <Pill key={t} on={slot === t} disabled={slotPassed(dOff, t)} onClick={() => setSlotSel(t)}>{t}</Pill>)}</div>
      <label className="label" htmlFor="lv-note">Kendala atau topik yang ingin dibahas</label>
      <textarea id="lv-note" className="input" rows={3} maxLength={300} placeholder="Contoh: Aku bingung cara menyelesaikan limit bentuk 0/0" value={note} onChange={(e) => { setNote(e.target.value); setErr('') }} />
      {err && <p className="text-xs text-red-600 font-bold mt-2" role="alert">{err}</p>}
      <button type="button" onClick={start} className="btn-y mt-3"><Cam size={16} />Booking Sesi Live</button></div>
    <h2 className="font-extrabold text-xl mb-3">Jadwal Sesi Live Kamu</h2>
    {!mySessions.length ? <p className="text-sm text-mute">Belum ada sesi live. Booking yang pertama di atas.</p> : <div className="space-y-3">{mySessions.map((b) => (
      <div key={b.id} className="card">
        <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><b className="block">{b.mentorName}</b>
          <div className="text-xs text-mute flex items-center gap-1 mt-0.5"><CalendarClock size={13} />{dayLabel(b.dateKey)}, {b.time} · {b.duration} menit · {b.price} poin</div></div>
          {b.status === 'Selesai' ? <span className="chip !py-0.5 !px-2 text-xs bg-[#fff0c2] text-[#4a3000]"><Star size={12} />Rating {b.rating}/5</span> : <span className="chip !py-0.5 !px-2 text-xs bg-green-100 text-green-800">{b.status}</span>}</div>
        {b.note && <p className="text-sm mt-2">{b.note}</p>}
        {b.status === 'Selesai' && b.review && <div className="mt-2 bg-[#d9eeff] rounded-xl p-3 text-sm"><b>Ulasanmu:</b> {b.review}</div>}
        {b.status === 'Terjadwal' && <div className="flex flex-wrap gap-2 mt-3"><button type="button" onClick={() => setRoom(b.id)} className="btn-y"><DoorOpen size={16} />Masuk Ruang Live</button>
          <button type="button" onClick={() => copyCode(b.code, say)} className="btn-w"><Copy size={15} />Salin Kode Room</button></div>}
      </div>))}</div>}
  </>
}

export function MentorAsk() {
  const { s, set, say, busy } = useStore(); const [t, setT] = useState(''); const [topic, setTopic] = useState(''); const [tab, setTab] = useState('live')
  const activeMentors = s.mentors.filter((m) => m.status === 'Aktif')
  const [mentorId, setMentorId] = useState(activeMentors[0]?.id || '')
  const mentor = activeMentors.find((m) => m.id === mentorId) || activeMentors[0]
  const mine = s.questions.filter((q) => q.from === s.user.name)
  const topics = (mentor?.specialty || '').split(',').map((x) => x.trim()).filter(Boolean); const tp = topics.includes(topic) ? topic : topics[0] || 'Umum'
  const send = () => {
    if (!t.trim()) return say('Tulis pertanyaanmu dulu.')
    if (!mentor) return say('Belum ada mentor aktif saat ini.')
    const text = t.trim()
    busy('Mengirim pertanyaan...', () => {
      set((n) => { n.questions.unshift({ id: uid(), from: n.user.name, topic: tp, videoId: null, videoTitle: '', mentorId: mentor.id, mentorName: mentor.name, text, at: Date.now(), reply: '', repliedBy: '' }); notify(n, { to: mentor.id, type: 'question', title: 'Pertanyaan baru', text: `${n.user.name}: ${text.slice(0, 80)}`, page: 'm-konsul' }) })
      setT(''); say('Pertanyaan terkirim ke mentor.')
    })
  }
  return <Wrap><h1 className="text-4xl font-extrabold mb-2">Tanya Mentor</h1><p className="text-mute mb-5">Booking sesi live 1 on 1 atau kirim pertanyaan teks, mentor akan membalas di sini.</p>
    <div className="flex gap-2 mb-5" role="tablist" aria-label="Mode konsultasi">{[['live', 'Booking Live 1 on 1'], ['text', 'Tanya Teks']].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={tab === k ? 'btn-n !py-1.5' : 'btn-w !py-1.5'}>{l}</button>)}</div>
    {tab === 'live' ? <LiveBooking mentors={activeMentors} mentorId={mentor?.id || ''} setMentorId={setMentorId} mentor={mentor} /> : <>
    <div className="card mb-6">
      <label className="label">Pilih mentor</label>
      <MentorCards mentors={activeMentors} value={mentorId} onPick={setMentorId} />
      <label className="label">Topik</label>
      <select className="input mb-3 !w-auto" value={tp} onChange={(e) => setTopic(e.target.value)}>{(topics.length ? topics : ['Umum']).map((x) => <option key={x}>{x}</option>)}</select>
      <textarea className="input" rows={3} placeholder="Tulis pertanyaanmu" value={t} onChange={(e) => setT(e.target.value)} /><button onClick={send} className="btn-b mt-3"><Send size={15} />Kirim ke {mentor?.name || 'mentor'}</button></div>
    {mine.length === 0 ? <p className="text-sm text-mute">Belum ada pertanyaan. Kirim yang pertama di atas.</p> : mine.map((q) => <div key={q.id} className="card mb-3">
      <div className="flex justify-between items-center text-xs text-mute mb-1.5"><span>Ditujukan ke <b className="text-ink">{mentorOf(s, q.mentorId)?.name || q.mentorName}</b></span><span className="chip !py-0.5 !px-2 text-[10px] bg-[#d9eeff]">{q.topic}</span></div>
      {q.videoId && <p className="text-xs text-brand font-bold mb-1">Dari materi: {s.videos.find((v) => v.id === q.videoId)?.title || q.videoTitle}</p>}<p className="text-sm font-bold">{q.text}</p>{q.reply ? <div className="mt-3 bg-[#d9eeff] rounded-xl p-3 text-sm"><b>{q.repliedBy || q.mentorName}:</b> {q.reply}</div> : <p className="text-xs text-mute mt-2">Menunggu balasan {q.mentorName}.</p>}</div>)}</>}</Wrap>
}
