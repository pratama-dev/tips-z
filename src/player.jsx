import { useEffect, useMemo, useState } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { ytEmbed } from './store.jsx'

// bab pelajaran disusun dari catatan rangkuman materi
export const chaptersOf = (v) => {
  const pts = (v.note || '').replace(/([.!?])\s+/g, '$1|').split(/\n+|\|/).map((x) => x.trim()).filter(Boolean).slice(0, 3)
  return [{ t: 'Pengantar', x: v.title }, ...pts.map((x, i) => ({ t: `Poin penting ${i + 1}`, x })),
    { t: 'Rangkuman', x: `Kamu sudah melewati ${v.title}. Masih ada yang ganjil? Tanya mentor di bawah.` }]
}
const CURVES = [(u) => 230 - 70 * Math.sin(u * Math.PI * 2), (u) => 300 - 190 * (1 - (2 * u - 1) ** 2), (u) => 300 - 170 * u, (u) => 300 - 190 * u * u, (u) => 230 - 70 * Math.cos(u * Math.PI * 2)]
const N = 60
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

// Animated Interactive Lesson Player: dipakai bila materi tidak punya link YouTube
function LessonStage({ v }) {
  const ch = useMemo(() => chaptersOf(v), [v.id, v.note, v.title])
  const per = 12, D = ch.length * per
  const [t, setT] = useState(0); const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setT((p) => Math.min(D, p + 0.05)), 50)
    return () => clearInterval(id)
  }, [playing, D])
  useEffect(() => { if (t >= D) setPlaying(false) }, [t, D])
  const idx = Math.min(ch.length - 1, Math.floor(t / per)); const prog = (t - idx * per) / per
  const f = CURVES[idx % CURVES.length]
  const pts = Array.from({ length: N + 1 }, (_, i) => [40 + (560 * i) / N, f(i / N)])
  const upto = Math.max(1, Math.ceil(N * prog)); const dot = pts[Math.min(N, upto)]
  const toggle = () => { if (t >= D) setT(0); setPlaying((p) => !p) }
  const ended = t >= D
  const anim = { animationPlayState: playing ? 'running' : 'paused' }
  return <div>
    <div className="bg-[#0d2238] rounded-3xl aspect-video relative overflow-hidden text-white">
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden="true">
        <defs><linearGradient id={`g${v.id}`} x1="0" x2="1"><stop offset="0" stopColor="#0b6ec5" stopOpacity=".35" /><stop offset="1" stopColor="#ffc21a" stopOpacity=".25" /></linearGradient></defs>
        <rect width="640" height="360" fill={`url(#g${v.id})`} />
        {[80, 160, 240, 320].map((y) => <line key={y} x1="30" x2="610" y1={y} y2={y} stroke="#fff" strokeOpacity=".07" />)}
        <circle className="lp-float" style={anim} cx="90" cy="70" r="26" fill="#ffc21a" fillOpacity=".18" />
        <circle className="lp-float lp-slow" style={anim} cx="560" cy="110" r="38" fill="#eff7ff" fillOpacity=".10" />
        <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="4" strokeLinecap="round" />
        <polyline points={pts.slice(0, upto + 1).map((p) => p.join(',')).join(' ')} fill="none" stroke="#ffc21a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={dot[0]} cy={dot[1]} r="9" fill="#ffc21a" /><circle className="lp-ring" style={anim} cx={dot[0]} cy={dot[1]} r="9" fill="none" stroke="#ffc21a" strokeWidth="2" />
      </svg>
      <button type="button" onClick={toggle} aria-label={playing ? 'Jeda pelajaran' : 'Putar pelajaran'} className="absolute inset-0 w-full h-full" />
      <div className="absolute top-4 left-4 chip bg-white/15 text-xs pointer-events-none">{ch[idx].t}</div>
      <div key={idx} className="page-enter absolute inset-x-0 top-[22%] px-8 text-center pointer-events-none"><div className="text-xl md:text-3xl font-extrabold leading-snug">{ch[idx].x}</div></div>
      {!playing && <div className="absolute inset-0 grid place-items-center pointer-events-none"><span className="w-16 h-16 rounded-full bg-amber text-ink grid place-items-center shadow-lg">{ended ? <RotateCcw /> : <Play />}</span></div>}
    </div>
    <div className="flex items-center gap-3 mt-3">
      <button type="button" onClick={toggle} className="btn-n !p-2.5" aria-label={playing ? 'Jeda' : ended ? 'Putar ulang' : 'Putar'}>{playing ? <Pause size={16} /> : ended ? <RotateCcw size={16} /> : <Play size={16} />}</button>
      <div className="flex-1 relative">
        <input type="range" min="0" max={D} step="0.1" value={t} onChange={(e) => setT(Number(e.target.value))} aria-label="Progres pelajaran" className="w-full accent-[#ffc21a]" />
        <div className="absolute inset-x-0 top-full -mt-1 pointer-events-none">{ch.slice(1).map((c, i) => <span key={c.t} className="absolute w-0.5 h-2 bg-brand/40 rounded" style={{ left: ((i + 1) / ch.length) * 100 + '%' }} />)}</div>
      </div>
      <span className="text-xs font-bold text-mute tabular-nums w-20 text-right">{mmss(t)} / {mmss(D)}</span>
    </div>
    <div className="flex flex-wrap gap-2 mt-3">{ch.map((c, i) => <button type="button" key={c.t} onClick={() => { setT(i * per); setPlaying(true) }} className={`chip !py-1 text-xs ${i === idx ? 'bg-navy text-white' : 'bg-[#d9eeff] text-ink'}`}>{mmss(i * per)} · {c.t}</button>)}</div>
  </div>
}
export function LessonPlayer({ v }) {
  const yt = ytEmbed(v.url)
  if (yt) return <div className="bg-[#0d2238] rounded-3xl aspect-video relative overflow-hidden"><iframe title={v.title} src={yt} className="absolute inset-0 w-full h-full" allowFullScreen /></div>
  return <LessonStage v={v} />
}
