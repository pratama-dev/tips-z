import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff, Video, VideoOff, MonitorUp, Copy, PhoneOff, Send, Star, Wifi, MessageCircle, Clock, ShieldCheck } from 'lucide-react'
import { useStore, finishLiveSession, dayLabel } from './store.jsx'
import { Modal } from './ui.jsx'

// salin kode ruang ke clipboard; gagal (mis. izin ditolak) tidak boleh membuat aplikasi error
export async function copyCode(code, say) {
  try { await navigator.clipboard.writeText(code); say?.(`Kode room ${code} disalin.`) } catch { say?.(`Kode room: ${code}`) }
}
const pad = (n) => String(n).padStart(2, '0')
const mmss = (sec) => `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`
const hm = (t) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

const CODE_LINES = [
  '// Limit: substitusi dulu, faktorkan bila 0/0',
  'function f(x) { return (x * x - 4) / (x - 2) }',
  '',
  'f(2)            // 0 / 0  -> bentuk tak tentu',
  '',
  '// faktorkan: x² - 4 = (x - 2)(x + 2)',
  'const g = (x) => x + 2   // setelah (x - 2) dicoret',
  '',
  'g(2)            // 4  -> limit f(x) saat x -> 2',
]
const NOTES = ['Substitusi langsung ke fungsi', 'Jika 0/0, cari faktor persekutuan', 'Coret faktor yang sama', 'Substitusi ulang untuk hasil limit']

// gelombang suara: batang beranimasi saat mikrofon aktif (animasi mati otomatis saat reduced-motion)
const Wave = ({ on }) => (
  <span aria-hidden="true" className="flex items-end gap-0.5 h-4">{[0, 1, 2, 3, 4].map((i) => (
    <span key={i} className={`w-1 rounded-full ${on ? 'bg-green-400 wave-bar' : 'bg-white/25 h-1'}`} style={on ? { animationDelay: `${i * 0.12}s` } : undefined} />))}</span>
)

function Tile({ name, role, speaking, mic, cam, you, compact }) {
  return (
    <div className={`relative rounded-2xl overflow-hidden border-2 ${speaking ? 'border-green-400' : 'border-white/10'} ${cam ? 'bg-gradient-to-br from-brand/50 to-navy' : 'bg-navy'} grid place-items-center ${compact ? 'h-28' : 'min-h-[13rem] h-full'}`}>
      <div className="text-center">
        <div className={`${compact ? 'w-12 h-12 text-lg' : 'w-20 h-20 text-3xl'} rounded-full mx-auto grid place-items-center font-extrabold ${role === 'Mentor' ? 'bg-amber text-ink' : 'bg-brand text-white'}`}>{name[0]}</div>
        {!compact && !cam && <p className="text-xs text-white/60 mt-2 flex items-center justify-center gap-1"><VideoOff size={12} />Kamera nonaktif</p>}
      </div>
      <span className={`absolute top-2.5 left-2.5 chip !py-0.5 !px-2 text-[10px] ${role === 'Mentor' ? 'bg-amber text-ink' : 'bg-brand text-white'}`}>{role}</span>
      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 bg-black/40 rounded-lg px-2.5 py-1.5">
        <b className="text-xs text-white truncate">{name}{you ? ' (Kamu)' : ''}</b>
        <span className="flex items-center gap-1.5 shrink-0">{mic ? <Wave on={speaking} /> : <MicOff size={13} className="text-red-400" aria-label="Mikrofon mati" />}</span>
      </div>
    </div>
  )
}

function ScreenShare({ topic }) {
  const [hl, setHl] = useState(3); const [done, setDone] = useState({})
  return (
    <div className="grid md:grid-cols-5 gap-3 h-full">
      <div className="md:col-span-3 rounded-xl bg-[#071626] border border-white/10 overflow-hidden flex flex-col min-h-[14rem]">
        <div className="flex items-center gap-1.5 px-3 py-2 bg-black/30 text-[11px] text-white/60"><span className="w-2.5 h-2.5 rounded-full bg-red-400" /><span className="w-2.5 h-2.5 rounded-full bg-amber" /><span className="w-2.5 h-2.5 rounded-full bg-green-400" /><span className="ml-2 truncate">layar-mentor · {topic}.js</span></div>
        <div className="p-2 font-mono text-xs overflow-auto flex-1" role="listbox" aria-label="Baris kode, klik untuk menyorot">
          {CODE_LINES.map((l, i) => (
            <button type="button" key={i} role="option" aria-selected={hl === i} onClick={() => setHl(i)} className={`w-full flex gap-3 text-left px-2 py-0.5 rounded ${hl === i ? 'bg-amber/20 text-amber' : 'text-white/80 hover:bg-white/5'}`}>
              <span className="w-4 text-right text-white/30 select-none">{i + 1}</span><span className="whitespace-pre">{l || ' '}</span></button>))}
        </div>
      </div>
      <div className="md:col-span-2 rounded-xl bg-white/5 border border-white/10 p-3">
        <b className="text-sm text-white block mb-2">Catatan pembahasan</b>
        <ul className="space-y-1.5">{NOTES.map((t, i) => (
          <li key={t}><label className="flex items-start gap-2 text-xs text-white/85 cursor-pointer"><input type="checkbox" className="mt-0.5 accent-[#ffc21a]" checked={!!done[i]} onChange={() => setDone({ ...done, [i]: !done[i] })} /><span className={done[i] ? 'line-through text-white/40' : ''}>{t}</span></label></li>))}</ul>
        <p className="text-[11px] text-white/50 mt-3">Layar simulasi. Klik baris kode atau centang catatan untuk berinteraksi.</p>
      </div>
    </div>
  )
}

function Rating({ booking, onBack, onSubmit }) {
  const [r, setR] = useState(0); const [hover, setHover] = useState(0); const [rv, setRv] = useState(''); const [err, setErr] = useState('')
  const shown = hover || r
  return (
    <div className="max-w-md mx-auto py-6 text-center text-white">
      <div className="w-14 h-14 rounded-full bg-amber text-ink grid place-items-center mx-auto mb-3"><Star size={26} /></div>
      <h3 className="text-2xl font-extrabold">Sesi selesai. Bagaimana sesinya?</h3>
      <p className="text-sm text-white/70 mt-1">Beri nilai untuk <b className="text-white">{booking.mentorName}</b>.</p>
      <div className="flex justify-center gap-1.5 my-5" role="radiogroup" aria-label="Nilai bintang">{[1, 2, 3, 4, 5].map((i) => (
        <button type="button" key={i} role="radio" aria-checked={r === i} aria-label={`${i} bintang`} onClick={() => { setR(i); setErr('') }} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)}
          className="p-1 rounded-lg focus-visible:!outline-amber"><Star size={34} className={i <= shown ? 'text-amber fill-amber' : 'text-white/30'} /></button>))}</div>
      <label htmlFor="lr-review" className="label !text-white text-left">Ulasan singkat (opsional)</label>
      <textarea id="lr-review" rows={3} maxLength={200} className="input !bg-white/10 !border-white/20 !text-white placeholder:text-white/40 focus:!border-amber" placeholder="Ceritakan apa yang terbantu dari sesi ini" value={rv} onChange={(e) => setRv(e.target.value)} />
      {err && <p className="text-xs text-red-300 font-bold mt-2" role="alert">{err}</p>}
      <div className="flex gap-3 mt-5"><button type="button" onClick={onBack} className="btn-w flex-1">Kembali ke ruang</button>
        <button type="button" onClick={() => (r ? onSubmit(r, rv) : setErr('Pilih nilai bintang 1 sampai 5 dulu.'))} className="btn-y flex-1">Kirim penilaian</button></div>
    </div>
  )
}

// mode: 'user' (Akhiri Sesi -> penilaian bintang) | 'mentor' (Keluar ruang tanpa rating)
export function LiveRoomModal({ open, onClose, booking, mode = 'user' }) {
  const { s, set, say } = useStore()
  const [sec, setSec] = useState(0); const [mic, setMic] = useState(true); const [cam, setCam] = useState(true); const [share, setShare] = useState(false)
  const [phase, setPhase] = useState('room'); const [msgs, setMsgs] = useState([]); const [draft, setDraft] = useState(''); const [otherTalk, setOtherTalk] = useState(false)
  const endRef = useRef(null)
  const isMentor = mode === 'mentor'
  const mentorName = booking?.mentorName || 'Mentor'; const studentName = booking?.studentName || s.user.name
  const selfName = isMentor ? mentorName : studentName; const otherName = isMentor ? studentName : mentorName

  // reset tiap kali ruang dibuka untuk sesi tertentu
  useEffect(() => {
    if (!open || !booking) return
    setSec(0); setMic(true); setCam(true); setShare(false); setPhase('room'); setDraft('')
    setMsgs([{ id: 'w', from: otherName, mine: false, text: isMentor ? 'Halo Kak, aku sudah masuk ruang. Siap mulai?' : `Halo ${studentName}, kita mulai ya. Ceritakan dulu kendalamu.`, at: Date.now() }])
  }, [open, booking?.id, mode])
  // pewaktu durasi MM:SS dan simulasi lawan bicara yang bergantian bersuara
  useEffect(() => {
    if (!open) return
    const t = setInterval(() => setSec((x) => x + 1), 1000)
    const v = setInterval(() => setOtherTalk((x) => !x), 2600)
    return () => { clearInterval(t); clearInterval(v) }
  }, [open])
  useEffect(() => { endRef.current?.scrollIntoView?.({ block: 'end' }) }, [msgs, open])

  if (!open || !booking) return null
  const sendMsg = () => { const text = draft.trim(); if (!text) return; setMsgs((m) => [...m, { id: Math.random().toString(36).slice(2), from: selfName, mine: true, text, at: Date.now() }]); setDraft('') }
  const submitRating = (r, rv) => { set((n) => { finishLiveSession(n, booking.id, r, rv) }); say('Terima kasih! Penilaianmu tersimpan.'); onClose?.() }
  const ctl = (on, danger) => `w-12 h-12 rounded-full grid place-items-center border-2 focus-visible:!outline-amber ${danger ? 'bg-red-600 border-red-600 text-white' : on ? 'bg-white/10 border-white/20 text-white hover:bg-white/20' : 'bg-white text-ink border-white'}`

  return (
    <Modal open={open} onClose={onClose} max="max-w-5xl" label={`Ruang live: ${booking.topic}`} panel="bg-[#0d2238] border-navy p-4 sm:p-5 text-white">
      {phase === 'rate' ? <Rating booking={booking} onBack={() => setPhase('room')} onSubmit={submitRating} /> : <>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="min-w-0"><h2 className="text-lg sm:text-xl font-extrabold truncate">Konsultasi: {booking.topic}</h2>
            <p className="text-xs text-white/60 flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5"><span>Kode room <b className="text-amber font-mono">{booking.code}</b></span><span>{dayLabel(booking.dateKey)}, {booking.time} · {booking.duration} menit</span></p></div>
          <div className="flex items-center gap-2">
            <span className="chip !py-1 !px-2.5 text-xs bg-green-500/15 text-green-300 border border-green-400/30"><Wifi size={13} />HD Terhubung</span>
            <span className="chip !py-1 !px-2.5 text-xs bg-white/10 font-mono" role="timer" aria-label="Durasi sesi"><Clock size={13} />{mmss(sec)}</span></div>
        </div>
        <div className="grid lg:grid-cols-4 gap-4">
          <div className="lg:col-span-3 min-w-0">
            <div className={`rounded-2xl bg-navy/60 border border-white/10 p-3 ${share ? '' : 'min-h-[20rem]'}`}>
              {share ? <div className="space-y-3"><ScreenShare topic={booking.topic.replace(/\s+/g, '-').toLowerCase()} />
                <div className="grid grid-cols-2 gap-3"><Tile compact name={otherName} role={isMentor ? 'Mahasiswa' : 'Mentor'} speaking={otherTalk} mic cam />
                  <Tile compact you name={selfName} role={isMentor ? 'Mentor' : 'Mahasiswa'} speaking={mic} mic={mic} cam={cam} /></div></div>
                : <div className="grid sm:grid-cols-2 gap-3 h-full"><Tile name={mentorName} role="Mentor" speaking={isMentor ? mic : otherTalk} mic={isMentor ? mic : true} cam={isMentor ? cam : true} you={isMentor} />
                  <Tile name={studentName} role="Mahasiswa" speaking={isMentor ? otherTalk : mic} mic={isMentor ? true : mic} cam={isMentor ? true : cam} you={!isMentor} /></div>}
            </div>
            {booking.note && <p className="text-xs text-white/60 mt-3 flex gap-1.5"><ShieldCheck size={14} className="shrink-0 mt-0.5" /><span><b className="text-white/80">Catatan kendala:</b> {booking.note}</span></p>}
          </div>
          <aside className="rounded-2xl bg-navy/60 border border-white/10 flex flex-col h-[22rem] lg:h-auto lg:min-h-[20rem]" aria-label="Obrolan langsung">
            <div className="px-3 py-2.5 border-b border-white/10 text-sm font-extrabold flex items-center gap-2"><MessageCircle size={15} />Obrolan Langsung</div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5" role="log" aria-live="polite">{msgs.map((m) => (
              <div key={m.id} className={m.mine ? 'text-right' : ''}><div className="text-[10px] text-white/50 mb-0.5">{m.mine ? 'Kamu' : m.from} · {hm(m.at)}</div>
                <span className={`inline-block text-xs rounded-xl px-3 py-2 max-w-[90%] text-left ${m.mine ? 'bg-brand text-white' : 'bg-white/10 text-white'}`}>{m.text}</span></div>))}<div ref={endRef} /></div>
            <div className="p-2.5 border-t border-white/10 flex gap-2"><label className="sr-only" htmlFor="lr-chat">Tulis pesan</label>
              <input id="lr-chat" className="input !py-2 !text-xs !bg-white/10 !border-white/20 !text-white placeholder:text-white/40 focus:!border-amber" placeholder="Tulis pesan" maxLength={300} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMsg()} />
              <button type="button" onClick={sendMsg} aria-label="Kirim pesan" className="btn-y !px-3"><Send size={15} /></button></div>
          </aside>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 bg-black/25 rounded-2xl py-3 px-3" role="toolbar" aria-label="Kontrol ruang">
          <button type="button" onClick={() => setMic(!mic)} aria-pressed={!mic} aria-label={mic ? 'Matikan mikrofon' : 'Nyalakan mikrofon'} title={mic ? 'Matikan mikrofon' : 'Nyalakan mikrofon'} className={ctl(mic)}>{mic ? <Mic size={20} /> : <MicOff size={20} />}</button>
          <button type="button" onClick={() => setCam(!cam)} aria-pressed={!cam} aria-label={cam ? 'Matikan kamera' : 'Nyalakan kamera'} title={cam ? 'Matikan kamera' : 'Nyalakan kamera'} className={ctl(cam)}>{cam ? <Video size={20} /> : <VideoOff size={20} />}</button>
          <button type="button" onClick={() => { setShare(!share); say(share ? 'Berbagi layar dihentikan.' : 'Berbagi layar dimulai.') }} aria-pressed={share} aria-label="Berbagi layar" title="Berbagi layar" className={`${ctl(true)} ${share ? '!bg-amber !border-amber !text-ink' : ''}`}><MonitorUp size={20} /></button>
          <button type="button" onClick={() => copyCode(booking.code, say)} aria-label="Salin kode room" title="Salin kode room" className={ctl(true)}><Copy size={20} /></button>
          <button type="button" onClick={() => (isMentor ? onClose?.() : setPhase('rate'))} className="h-12 px-5 rounded-full bg-red-600 text-white font-bold text-sm inline-flex items-center gap-2 focus-visible:!outline-amber"><PhoneOff size={18} />{isMentor ? 'Keluar' : 'Akhiri Sesi'}</button>
        </div></>}
    </Modal>
  )
}
