import { useState } from 'react'
import { Coins, Users, Video, Star, Pencil, Trash2, Plus, Send, Wallet, ShieldAlert, Clock3, AlertTriangle, Info, CalendarClock, DoorOpen } from 'lucide-react'
import { useStore, LEVELS, rupiah, uid, dayLabel, notify } from './store.jsx'
import { Wrap, Stat, Empty, Confirm } from './ui.jsx'
import { LiveRoomModal } from './liveroom.jsx'

const mine = (s, me) => s.videos.filter((v) => v.mentorId === me.id)
const specs = (m) => m.specialty.split(',').map((x) => x.trim()).filter(Boolean)
const STATUS = { Tayang: 'bg-green-100 text-green-800', Pending: 'bg-[#fff0c2] text-[#4a3000]', Ditolak: 'bg-red-100 text-red-700' }
const ACC = { Aktif: 'bg-green-100 text-green-800', Pending: 'bg-[#fff0c2] text-[#4a3000]', Suspend: 'bg-red-100 text-red-700' }
const fmt = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
// ditampilkan di tempat dashboard mentor saat akun belum/tidak aktif (diverifikasi/disuspend Admin)
export function MSuspended() {
  const { s, me, setMentor, setRole } = useStore(); const pending = me.status === 'Pending'
  const others = [...s.mentors.filter((m) => m.id !== me.id)].sort((a, b) => (b.status === 'Aktif') - (a.status === 'Aktif'))
  return <Wrap><div className="card max-w-lg mx-auto text-center !py-10">
    <div className={`w-16 h-16 rounded-full mx-auto grid place-items-center mb-4 ${pending ? 'bg-[#fff0c2]' : 'bg-red-100'}`}>{pending ? <Clock3 className="text-[#4a3000]" /> : <ShieldAlert className="text-red-600" />}</div>
    <h1 className="text-2xl font-extrabold mb-2">{pending ? `Akun ${me.name} menunggu verifikasi` : `Akun ${me.name} dinonaktifkan`}</h1>
    <p className="text-sm text-mute mb-5">{pending ? 'Admin Tips-Z sedang meninjau akun ini. Dashboard akan terbuka begitu akun disetujui.' : 'Admin menonaktifkan sementara akun ini. Hubungi Admin Tips-Z untuk info lebih lanjut.'}</p>
    <div className="text-left mb-5"><p className="label">Pindah ke akun mentor lain</p><div className="space-y-2">{others.map((m) => <button type="button" key={m.id} onClick={() => setMentor(m.id)} className="card !p-3 w-full flex items-center gap-3 text-left">
      <span className="w-9 h-9 rounded-full bg-brand text-white font-bold grid place-items-center shrink-0">{m.name[0]}</span><span className="flex-1 min-w-0"><b className="text-sm block truncate">{m.name}</b><span className="text-xs text-mute block truncate">{m.specialty}</span></span><span className={`chip !py-0.5 !px-2 text-[10px] ${ACC[m.status]}`}>{m.status}</span></button>)}</div></div>
    <button type="button" onClick={() => setRole('user')} className="btn-w">Kembali ke Mode User</button></div></Wrap>
}

export function MDash() {
  const { s, go, me } = useStore(); const all = mine(s, me); const vids = all.filter((v) => v.status === 'Tayang'); const waiting = all.filter((v) => v.status === 'Pending').length
  const students = vids.reduce((a, v) => a + v.students, 0)
  const unanswered = s.questions.filter((q) => q.mentorId === me.id && !q.reply).length
  const liveSched = (s.bookings || []).filter((b) => b.mentorId === me.id && b.status === 'Terjadwal').length
  return <Wrap><h1 className="text-4xl font-extrabold mb-1">Halo, {me.name}.</h1><p className="text-mute mb-6">Ringkasan materi dan pendapatanmu.</p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Stat icon={Coins} label="Saldo pendapatan" value={`${Math.round(me.balance)} poin`} sub={rupiah(Math.round(me.balance))} />
      <Stat icon={Users} label="Mahasiswa membuka materi" value={students} />
      <Stat icon={Video} label="Materi aktif" value={vids.length} />
      <Stat icon={Star} label="Rating mentor" value={me.rating.toFixed(1)} /></div>
    <div className="grid lg:grid-cols-2 gap-6 mt-6">
      <div className="card"><div className="flex justify-between mb-3"><b>Materi terlaris</b><button onClick={() => go('m-materi')} className="text-xs font-bold text-brand">Kelola</button></div>
        {vids.length ? [...vids].sort((a, b) => b.students - a.students).slice(0, 4).map((v) => <div key={v.id} className="flex justify-between text-sm py-2 border-b border-line last:border-0"><span>{v.title}</span><b>{v.students} mahasiswa</b></div>) : <Empty text="Belum ada materi. Tambahkan yang pertama." />}</div>
      <div className="card"><div className="flex justify-between mb-3"><b>Konsultasi</b><button onClick={() => go('m-konsul')} className="text-xs font-bold text-brand">Buka</button></div>
        {waiting > 0 && <p className="text-sm mb-2 text-[#4a3000]">{waiting} materi menunggu verifikasi Admin.</p>}<p className="text-sm">{unanswered ? `${unanswered} pertanyaan menunggu balasan.` : 'Semua pertanyaan sudah dibalas.'}</p>
        <p className="text-sm mt-1">{liveSched ? `${liveSched} sesi live 1 on 1 terjadwal.` : 'Belum ada sesi live terjadwal.'}</p>
        <div className="mt-4 text-sm text-mute">Total pendapatan sepanjang waktu: <b className="text-ink">{Math.round(me.earned)} poin ({rupiah(Math.round(me.earned))})</b></div></div></div></Wrap>
}
const blank = (me) => ({ title: '', level: 'SMA Kelas 10', topic: specs(me)[0] || '', price: 50, url: '', note: '' })
export function MMateri() {
  const { s, set, say, me } = useStore(); const [f, setF] = useState(() => blank(me)); const [edit, setEdit] = useState(null); const [err, setErr] = useState({}); const [delTarget, setDelTarget] = useState(null)
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value }); const vids = mine(s, me)
  const topics = [...new Set([...specs(me), ...(f.topic ? [f.topic] : [])])]
  const save = () => {
    const e = {}; const price = Number(f.price)
    if (!f.title.trim()) e.title = 'Judul wajib diisi.'
    if (!f.topic.trim()) e.topic = 'Pilih topik / mata kuliah.'
    if (!Number.isInteger(price) || price < 10) e.price = 'Harga minimal 10 poin (bilangan bulat).'
    if (f.url && !/^https?:\/\//.test(f.url)) e.url = 'URL harus diawali http:// atau https://'
    setErr(e); if (Object.keys(e).length) return
    set((n) => {
      const body = { ...f, title: f.title.trim(), price, status: 'Pending', rejectNote: '' }
      if (edit) Object.assign(n.videos.find((v) => v.id === edit), body)
      else n.videos.unshift({ ...body, id: uid(), mentorId: me.id, mentorName: me.name, students: 0 })
      notify(n, { to: 'admin', type: 'video', title: 'Materi menunggu verifikasi', text: `${me.name} mengirim "${body.title}".`, page: 'a-content' })
    })
    say(edit ? 'Perubahan dikirim ulang untuk verifikasi Admin.' : 'Materi dikirim ke Admin. Belum tampil di katalog sampai disetujui.'); setF(blank(me)); setEdit(null)
  }
  const doDel = () => { const v = delTarget; setDelTarget(null); set((n) => { n.videos = n.videos.filter((x) => x.id !== v.id) }); say('Materi dihapus.'); if (edit === v.id) { setEdit(null); setF(blank(me)) } }
  const Err = ({ k }) => err[k] ? <p className="text-xs text-red-600 mt-1">{err[k]}</p> : null
  return <Wrap><h1 className="text-4xl font-extrabold mb-2">Materi saya</h1>
    <p className="text-sm text-mute mb-6 flex items-start gap-2"><Info size={15} className="shrink-0 mt-0.5" />Setiap materi baru atau yang diedit berstatus Pending. Materi baru tampil di katalog User setelah Admin menyetujui kelayakannya.</p>
    <Confirm open={!!delTarget} onClose={() => setDelTarget(null)} onConfirm={doDel} tone="danger" icon={AlertTriangle}
      title={`Hapus "${delTarget?.title}"?`} desc="Materi akan hilang dari katalog User dan tidak bisa dikembalikan." confirmLabel="Ya, hapus"
      rows={delTarget ? [['Topik', delTarget.topic], ['Sudah dibuka', `${delTarget.students}x oleh mahasiswa`]] : []} />
    <div className="grid lg:grid-cols-5 gap-6">
    <div className="card lg:col-span-2 h-fit"><h2 className="font-extrabold text-xl mb-4">{edit ? 'Edit materi' : 'Tambah materi baru'}</h2>
      <label className="label" htmlFor="mt-t">Judul materi</label><input id="mt-t" className="input mb-1" value={f.title} onChange={up('title')} /><Err k="title" />
      <div className="grid grid-cols-2 gap-3 mt-3"><div><label className="label" htmlFor="mt-l">Jenjang</label><select id="mt-l" className="input" value={f.level} onChange={up('level')}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></div>
        <div><label className="label" htmlFor="mt-p">Harga (poin)</label><input id="mt-p" type="number" className="input" value={f.price} onChange={up('price')} /></div></div><Err k="price" />
      <label className="label mt-3" htmlFor="mt-o">Mata kuliah / topik</label><select id="mt-o" className="input" value={f.topic} onChange={up('topic')}>{topics.map((x) => <option key={x}>{x}</option>)}</select>
      <p className="text-xs text-mute mt-1">Pilihan mengikuti keahlian {me.name}: {me.specialty}.</p><Err k="topic" />
      <label className="label mt-3" htmlFor="mt-u">URL video YouTube (opsional)</label><input id="mt-u" className="input" placeholder="https://youtube.com/watch?v=..." value={f.url} onChange={up('url')} /><Err k="url" />
      <p className="text-xs text-mute mt-1">Tanpa link YouTube, materi tampil sebagai pemutar pelajaran animasi dari catatan rangkumanmu.</p>
      <label className="label mt-3" htmlFor="mt-n">Catatan rangkuman</label><textarea id="mt-n" rows={4} className="input" placeholder="Satu poin per baris, dipakai sebagai bab pada pemutar." value={f.note} onChange={up('note')} />
      <div className="flex gap-3 mt-4"><button type="button" onClick={save} className="btn-b flex-1"><Plus size={16} />{edit ? 'Kirim ulang untuk verifikasi' : 'Kirim untuk verifikasi'}</button>{edit && <button type="button" onClick={() => { setEdit(null); setF(blank(me)); setErr({}) }} className="btn-w">Batal</button>}</div></div>
    <div className="lg:col-span-3"><div className="card !p-0 overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-xs text-mute"><tr><th className="p-4">Materi</th><th>Status</th><th>Harga</th><th>Dibuka</th><th /></tr></thead><tbody>
      {vids.map((v) => <tr key={v.id} className="border-t border-line"><td className="p-4"><b>{v.title}</b><div className="text-xs text-mute">{v.level} · {v.topic}</div>{v.status === 'Ditolak' && <div className="text-xs text-red-600 font-bold mt-1">Ditolak Admin: {v.rejectNote || 'tanpa catatan'}</div>}</td>
        <td><span className={`chip !py-0.5 !px-2 text-xs ${STATUS[v.status]}`}>{v.status}</span></td><td>{v.price} poin</td><td>{v.students}x</td>
        <td className="pr-4"><div className="flex gap-2 justify-end"><button type="button" title="Edit" aria-label="Edit materi" onClick={() => { setEdit(v.id); setF({ title: v.title, level: v.level, topic: v.topic, price: v.price, url: v.url, note: v.note }); window.scrollTo(0, 0) }} className="btn-w !p-2"><Pencil size={14} /></button><button type="button" title="Hapus" aria-label="Hapus materi" onClick={() => setDelTarget(v)} className="btn-w !p-2 !text-red-600"><Trash2 size={14} /></button></div></td></tr>)}</tbody></table>
      {!vids.length && <Empty text="Belum ada materi. Isi formulir di samping." />}</div></div></div></Wrap>
}
const METHODS = ['Transfer Bank BCA', 'Transfer Bank BRI', 'Transfer Bank BNI', 'Transfer Bank Mandiri', 'E-Wallet GoPay', 'E-Wallet OVO', 'E-Wallet DANA']
export function MDompet() {
  const { s, set, say, busy, me } = useStore(); const [f, setF] = useState({ amount: '', method: METHODS[0], acc: '', owner: '' }); const [err, setErr] = useState(''); const [confirming, setConfirming] = useState(false)
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value }); const amt = Number(f.amount); const bal = Math.floor(me.balance)
  const submit = () => {
    if (!Number.isInteger(amt) || amt < 100) return setErr('Minimal penarikan 100 poin (Rp10.000), bilangan bulat.')
    if (amt > bal) return setErr(`Saldo tidak cukup. Saldo tersedia ${bal} poin.`)
    if (!/^\d{6,20}$/.test(f.acc.replace(/\s|-/g, ''))) return setErr('Nomor rekening/akun harus berupa angka 6–20 digit.')
    if (f.owner.trim().length < 3) return setErr('Nama pemilik wajib diisi.')
    setErr(''); setConfirming(true)
  }
  const doSubmit = () => {
    setConfirming(false)
    busy('Mengajukan penarikan...', () => {
      set((n) => { n.mentors.find((m) => m.id === me.id).balance -= amt; n.withdrawals.unshift({ id: uid(), mentorId: me.id, at: Date.now(), amount: amt, method: f.method, acc: f.acc, owner: f.owner.trim(), status: 'Diproses' }); notify(n, { to: 'admin', type: 'withdraw', title: 'Pengajuan penarikan dana', text: `${me.name} mengajukan ${amt} poin via ${f.method}.`, page: 'a-withdraw' }) })
      say('Penarikan diajukan. Status: Diproses.'); setF({ ...f, amount: '', acc: '', owner: '' })
    })
  }
  return <Wrap><h1 className="text-4xl font-extrabold mb-6">Dompet mentor</h1>
    <Confirm open={confirming} onClose={() => setConfirming(false)} onConfirm={doSubmit} tone="amber" icon={Wallet}
      title="Ajukan penarikan dana?" desc="Saldo akan langsung dipotong dan diproses ke rekening/akun tujuan."
      confirmLabel="Ya, ajukan penarikan"
      rows={[['Nominal', `${amt} poin (${rupiah(amt)})`], ['Metode', f.method], ['Rekening/akun', f.acc], ['Nama pemilik', f.owner], ['Sisa saldo', `${Math.max(0, bal - amt)} poin`]]} />
    <div className="grid lg:grid-cols-5 gap-6"><div className="lg:col-span-2 space-y-4">
    <div className="bg-navy text-white rounded-3xl p-6"><div className="text-sm opacity-70 flex gap-2 items-center"><Wallet size={15} />Saldo tersedia</div><div className="text-4xl font-extrabold text-amber my-1">{bal} poin</div><div className="text-sm">{rupiah(bal)} · total pendapatan {Math.round(me.earned)} poin</div><p className="text-xs opacity-70 mt-3">Setiap user membuka materimu, harga video masuk ke saldo ini. 100 poin = Rp10.000.</p></div>
    <div className="card"><h2 className="font-extrabold text-xl mb-4">Tarik dana</h2>
      <label className="label">Nominal (poin){amt > 0 && <span className="font-normal text-mute"> = {rupiah(amt)}</span>}</label><input type="number" className="input" value={f.amount} onChange={up('amount')} />
      <button onClick={() => setF({ ...f, amount: String(bal) })} className="text-xs font-bold text-brand mt-1">Tarik semua</button>
      <label className="label mt-3">Metode pencairan</label><select className="input" value={f.method} onChange={up('method')}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select>
      <label className="label mt-3">Nomor rekening / akun</label><input className="input" value={f.acc} onChange={up('acc')} />
      <label className="label mt-3">Nama pemilik</label><input className="input" value={f.owner} onChange={up('owner')} />
      {err && <p className="text-xs text-red-600 font-bold mt-3">{err}</p>}<button onClick={submit} className="btn-y w-full mt-4">Ajukan penarikan</button></div></div>
    <div className="lg:col-span-3"><h2 className="font-extrabold text-xl mb-3">Riwayat penarikan dana</h2><div className="card !p-0 overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-xs text-mute"><tr><th className="p-4">Waktu</th><th>Tujuan</th><th>Jumlah</th><th>Status</th></tr></thead><tbody>
      {s.withdrawals.filter((w) => w.mentorId === me.id).map((w) => <tr key={w.id} className="border-t border-line"><td className="p-4">{fmt(w.at)}</td><td><b>{w.method}</b><div className="text-xs text-mute">{w.acc} · {w.owner}</div></td><td>{w.amount} poin<div className="text-xs text-mute">{rupiah(w.amount)}</div></td>
        <td><span className={`chip text-xs ${w.status === 'Berhasil' ? 'bg-green-100 text-green-800' : 'bg-[#fff0c2] text-[#4a3000]'}`}>{w.status}</span></td></tr>)}</tbody></table>
      {!s.withdrawals.some((w) => w.mentorId === me.id) && <Empty text="Belum ada penarikan." />}</div></div></div></Wrap>
}
export function MKonsul() {
  const { s, set, say, busy, me } = useStore(); const [main, setMain] = useState('live'); const [tab, setTab] = useState('open'); const [d, setD] = useState({}); const [room, setRoom] = useState(null)
  const forMe = s.questions.filter((q) => q.mentorId === me.id)
  const list = forMe.filter((q) => (tab === 'open' ? !q.reply : q.reply))
  const lives = (s.bookings || []).filter((b) => b.mentorId === me.id)
  const roomBooking = lives.find((b) => b.id === room && b.status === 'Terjadwal')
  const send = (q) => {
    const t = (d[q.id] || '').trim(); if (!t) return say('Tulis balasan dulu.')
    busy('Mengirim balasan...', () => { set((n) => { const row = n.questions.find((x) => x.id === q.id); row.reply = t; row.repliedBy = me.name; notify(n, { to: 'user', type: 'reply', title: 'Mentor membalas pertanyaanmu', text: `${me.name}: ${t.slice(0, 80)}`, page: 'mentor' }) }); setD({ ...d, [q.id]: '' }); say('Balasan terkirim.') })
  }
  return <Wrap><h1 className="text-4xl font-extrabold mb-1">Sesi konsultasi</h1><p className="text-sm text-mute mb-4">Hanya sesi dan pertanyaan yang ditujukan ke <b className="text-ink">{me.name}</b> yang muncul di sini.</p>
    <div className="flex gap-2 mb-5" role="tablist" aria-label="Jenis konsultasi">{[['live', `Jadwal Live 1 on 1 (${lives.filter((b) => b.status === 'Terjadwal').length})`], ['text', 'Pertanyaan Teks']].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={main === k} onClick={() => setMain(k)} className={main === k ? 'btn-n !py-1.5' : 'btn-w !py-1.5'}>{l}</button>)}</div>
    {roomBooking && <LiveRoomModal open booking={roomBooking} mode="mentor" onClose={() => setRoom(null)} />}
    {main === 'live' ? <>
      {!lives.length && <Empty text="Belum ada sesi live yang dibooking mahasiswa." />}
      <div className="space-y-4">{lives.map((b) => <div key={b.id} className="card">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><b className="block">{b.studentName}</b>
          <div className="text-xs text-mute flex items-center gap-1 mt-0.5"><CalendarClock size={13} />{dayLabel(b.dateKey)}, {b.time} · {b.duration} menit</div></div>
          <div className="flex items-center gap-2"><span className="chip !py-0.5 !px-2 text-xs bg-[#fff0c2] text-[#4a3000]"><Coins size={12} />+{b.price} poin</span>
            <span className={`chip !py-0.5 !px-2 text-xs ${b.status === 'Selesai' ? 'bg-[#d9eeff]' : 'bg-green-100 text-green-800'}`}>{b.status}{b.status === 'Selesai' ? ` · ${b.rating}/5` : ''}</span></div></div>
        {b.note && <p className="text-sm mt-2"><b>Kendala:</b> {b.note}</p>}
        {b.status === 'Selesai' && b.review && <div className="mt-2 bg-[#d9eeff] rounded-xl p-3 text-sm"><b>Ulasan:</b> {b.review}</div>}
        {b.status === 'Terjadwal' && <button type="button" onClick={() => setRoom(b.id)} className="btn-y mt-3"><DoorOpen size={16} />Masuk Ruang Live</button>}
      </div>)}</div></> : <>
    <div className="flex gap-2 mb-5">{[['open', 'Belum dibalas'], ['done', 'Sudah dibalas']].map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={tab === k ? 'btn-n !py-1.5' : 'btn-w !py-1.5'}>{l} ({forMe.filter((q) => (k === 'open' ? !q.reply : q.reply)).length})</button>)}</div>
    {!list.length && <Empty text={tab === 'open' ? 'Tidak ada pertanyaan baru.' : 'Belum ada balasan.'} />}
    <div className="space-y-4">{list.map((q) => <div key={q.id} className="card"><div className="flex justify-between text-xs text-mute mb-2"><span><b className="text-ink">{q.from}</b> · {q.topic}{q.videoId && <span className="chip !py-0 !px-2 text-[10px] bg-[#d9eeff] ml-2">Dari materi: {s.videos.find((v) => v.id === q.videoId)?.title || q.videoTitle}</span>}</span><span>{fmt(q.at)}</span></div><p className="text-sm font-semibold">{q.text}</p>
      {q.reply ? <div className="mt-3 bg-[#d9eeff] rounded-xl p-3 text-sm"><b>Balasanmu:</b> {q.reply}</div> : <div className="mt-3 flex gap-2"><textarea rows={2} className="input" placeholder="Tulis balasan" value={d[q.id] || ''} onChange={(e) => setD({ ...d, [q.id]: e.target.value })} /><button onClick={() => send(q)} className="btn-b self-end"><Send size={15} />Balas</button></div>}</div>)}</div></>}</Wrap>
}
