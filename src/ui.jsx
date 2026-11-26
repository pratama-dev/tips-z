import { useEffect, useState } from 'react'
import { Lightbulb, Coins, Repeat, Star, RotateCcw, ShieldCheck, X, AlertTriangle, UserCog } from 'lucide-react'
import { useStore, rupiah } from './store.jsx'
import { NotifBell } from './notif.jsx'
export const Logo = ({ dark }) => (
  <div className="flex items-center gap-2"><div className={`w-9 h-9 rounded-xl grid place-items-center ${dark ? 'bg-navy text-amber' : 'bg-amber text-ink'}`}><Lightbulb size={18} /></div><b className={`text-lg ${dark ? 'text-[#4a3000]' : ''}`}>Tips-Z</b></div>
)
export const ROLES = [['user', 'User'], ['mentor', 'Mentor'], ['admin', 'Admin']]
export function RoleSwitcher({ className = '' }) {
  const { s, setRole } = useStore()
  return (
    <div className={`inline-flex rounded-full border-2 border-line bg-white p-1 ${className}`}>
      {ROLES.map(([r, label]) => (
        <button key={r} onClick={() => setRole(r)} className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${s.role === r ? 'bg-navy text-white' : 'text-mute'}`}>{label}</button>
      ))}
    </div>
  )
}
export function Nav() {
  const { s, go, me } = useStore()
  const m = s.role === 'mentor'
  const a = s.role === 'admin'
  const items = a ? [['Dashboard', 'a-dash'], ['Mentor', 'a-mentor'], ['Penarikan', 'a-withdraw'], ['Materi & Topup', 'a-content']]
    : m ? [['Dashboard', 'm-dash'], ['Materi Saya', 'm-materi'], ['Dompet', 'm-dompet'], ['Konsultasi', 'm-konsul']]
    : [['Beranda', 'home'], ['Materi', 'materi'], ['Mentor', 'mentor'], ['Poin', 'poin']]
  const active = (p) => s.page === p || (p === 'home' && s.page === 'chat') || (p === 'materi' && s.page === 'video') || (p === 'poin' && s.page === 'poin-ok')
  const home = a ? 'a-dash' : m ? 'm-dash' : 'home'
  return (
    <header className="bg-sky border-b border-line sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
        <button onClick={() => go(home)} className="flex items-center gap-2"><Logo />{m && <span className="chip bg-navy text-amber text-xs">Mentor</span>}{a && <span className="chip bg-navy text-amber text-xs"><ShieldCheck size={13} />Admin</span>}</button>
        <nav className="hidden md:flex gap-1">{items.map(([t, p]) => (
          <button key={p} onClick={() => go(p)} className={`px-4 py-2 rounded-full text-sm font-semibold ${active(p) ? 'bg-[#d9eeff] text-ink font-bold' : 'text-mute'}`}>{t}</button>))}</nav>
        <div className="flex items-center gap-2">
          <RoleSwitcher className="hidden sm:inline-flex" />
          {(s.role !== 'user' || s.auth) && <NotifBell />}
          {a ? <span className="chip bg-[#d9eeff]"><ShieldCheck size={14} />Mode Admin</span>
            : m ? <><span className="chip bg-[#d9eeff] hidden sm:inline-flex"><Star size={14} />{me.rating}</span>
            <span className="chip bg-[#fff0c2]"><Coins size={15} />{Math.round(me.balance)} poin</span></>
            : <><span className="chip bg-[#d9eeff] hidden sm:inline-flex"><Lightbulb size={14} />{s.user.streak}</span>
            <span className="chip bg-[#fff0c2]"><Coins size={15} />{s.user.points} poin</span>
            <button onClick={() => go('profil', { tab: 'Ringkasan' })} className="w-9 h-9 rounded-full bg-[#d9eeff] font-bold">{s.user.name[0]}</button></>}
        </div>
      </div>
      {m && <div className="border-t border-line px-5 py-1.5 flex items-center gap-2 text-xs max-w-6xl mx-auto"><span className="text-mute">Akun mentor aktif:</span><MentorSwitch /></div>}
      <nav className="md:hidden flex gap-1 px-3 pb-2 overflow-x-auto">{items.map(([t, p]) => (
        <button key={p} onClick={() => go(p)} className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${active(p) ? 'bg-[#d9eeff] font-bold' : 'text-mute'}`}>{t}</button>))}
        <RoleSwitcher className="shrink-0" /></nav>
    </header>
  )
}
export const Wrap = ({ children }) => <main className="max-w-6xl mx-auto px-5 py-8">{children}</main>
export const Stat = ({ icon: I, label, value, sub }) => (
  <div className="card flex items-center gap-4"><div className="w-11 h-11 rounded-xl bg-[#d9eeff] grid place-items-center text-brand"><I size={20} /></div>
    <div><div className="text-2xl font-extrabold leading-tight">{value}</div><div className="text-xs text-mute">{label}</div>{sub && <div className="text-xs font-bold text-brand">{sub}</div>}</div></div>
)
export const Empty = ({ text }) => <div className="text-center text-sm text-mute py-8">{text}</div>
export function Reset() {
  const { reset } = useStore(); const [open, setOpen] = useState(false)
  return <><button type="button" onClick={() => setOpen(true)} className="text-xs text-mute inline-flex items-center gap-1 mt-8"><RotateCcw size={12} />Reset data demo</button>
    <Confirm open={open} onClose={() => setOpen(false)} onConfirm={() => { setOpen(false); reset() }} tone="danger" icon={RotateCcw}
      title="Reset semua data demo?" desc="Semua materi, poin, pertanyaan, dan akun demo kembali ke kondisi awal. Tindakan ini tidak bisa dibatalkan." confirmLabel="Ya, reset" /></>
}
export function MentorSwitch({ className = '' }) {
  const { s, me, setMentor } = useStore()
  return <label className={`inline-flex items-center gap-1.5 ${className}`}><span className="sr-only">Akun mentor aktif</span><UserCog size={14} className="text-mute" />
    <select value={me.id} onChange={(e) => setMentor(e.target.value)} className="rounded-full border-2 border-line bg-white px-2.5 py-1 text-xs font-bold max-w-[14rem]">
      {s.mentors.map((m) => <option key={m.id} value={m.id}>{m.name}{m.status !== 'Aktif' ? ` (${m.status})` : ''}</option>)}</select></label>
}
// kerangka modal umum: Escape & klik latar untuk menutup
export function Modal({ open, onClose, children, max = 'max-w-md', label, panel = 'bg-white border-line p-6' }) {
  useEffect(() => { if (!open) return; const h = (e) => e.key === 'Escape' && onClose?.(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h) }, [open, onClose])
  if (!open) return null
  return <div className="modal-backdrop fixed inset-0 z-[70] overflow-y-auto bg-black/40 backdrop-blur-sm" onClick={() => onClose?.()}>
    <div className="min-h-full grid place-items-center p-4"><div role="dialog" aria-modal="true" aria-label={label} className={`modal-panel rounded-2xl border-2 shadow-2xl w-full ${max} ${panel}`} onClick={(e) => e.stopPropagation()}>{children}</div></div></div>
}
// pengganti window.prompt: satu kolom isian (atau textarea) dengan validasi wajib isi
function PromptBody({ title, desc, label, initial = '', placeholder, multiline, required = true, maxLength = 200, confirmLabel = 'Simpan', cancelLabel = 'Batal', tone = 'brand', onClose, onSubmit }) {
  const [v, setV] = useState(initial); const [err, setErr] = useState('')
  const submit = () => { if (required && !v.trim()) return setErr('Kolom ini wajib diisi.'); onSubmit(v.trim()) }
  const danger = tone === 'danger'
  return <>
    <h3 className="text-lg font-extrabold leading-tight">{title}</h3>{desc && <p className="text-xs text-mute mt-1">{desc}</p>}
    <label className="label mt-4" htmlFor="prompt-in">{label}</label>
    {multiline ? <textarea id="prompt-in" autoFocus rows={4} maxLength={maxLength} className="input" placeholder={placeholder} value={v} onChange={(e) => { setV(e.target.value); setErr('') }} />
      : <input id="prompt-in" autoFocus maxLength={maxLength} className="input" placeholder={placeholder} value={v} onChange={(e) => { setV(e.target.value); setErr('') }} onKeyDown={(e) => e.key === 'Enter' && submit()} />}
    {err && <p className="text-xs text-red-600 font-bold mt-1.5">{err}</p>}
    <div className="flex gap-3 mt-5"><button type="button" onClick={onClose} className="btn-w flex-1">{cancelLabel}</button>
      <button type="button" onClick={submit} style={danger ? { boxShadow: '0 4px 0 #9f1a1a' } : undefined} className={`${danger ? 'btn bg-red-600 text-white' : 'btn-b'} flex-1`}>{confirmLabel}</button></div></>
}
export function PromptModal({ open, onClose, ...rest }) {
  return <Modal open={open} onClose={onClose} max="max-w-sm" label={rest.title}><PromptBody onClose={onClose} {...rest} /></Modal>
}

// Modal konfirmasi universal, dipakai sebelum aksi penting (beli materi, top up, tarik dana, hapus, suspend, dll)
// tone: 'brand' (default, btn-b) | 'amber' (btn-y) | 'danger' (merah, untuk aksi yang berdampak/tidak bisa dibatalkan)
export function Confirm({ open, onClose, onConfirm, title, desc, rows = [], tone = 'brand', confirmLabel = 'Konfirmasi', cancelLabel = 'Batal', icon: I, loading = false }) {
  if (!open) return null
  const Icon = I || (tone === 'danger' ? AlertTriangle : Coins)
  const iconWrap = tone === 'danger' ? 'bg-red-100 text-red-600' : tone === 'amber' ? 'bg-amber text-ink' : 'bg-[#d9eeff] text-brand'
  const confirmCls = tone === 'danger' ? 'btn bg-red-600 text-white' : tone === 'amber' ? 'btn-y' : 'btn-b'
  const confirmShadow = tone === 'danger' ? { boxShadow: '0 4px 0 #9f1a1a' } : undefined
  return (
    <div className="modal-backdrop fixed inset-0 z-[70] grid place-items-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => !loading && onClose?.()}>
      <div className="modal-panel bg-white rounded-2xl border-2 border-line shadow-2xl w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3 mb-1">
          <div className={`w-11 h-11 rounded-xl grid place-items-center shrink-0 ${iconWrap}`}><Icon size={20} /></div>
          <div className="flex-1 pt-1"><h3 className="text-lg font-extrabold leading-tight">{title}</h3>{desc && <p className="text-xs text-mute mt-1">{desc}</p>}</div>
          <button onClick={() => !loading && onClose?.()} className="text-mute shrink-0 -mt-1 -mr-1 p-1"><X size={16} /></button>
        </div>
        {!!rows.length && <div className="mt-3 mb-1 bg-sky rounded-xl px-4">{rows.map(([a, b]) => (
          <div key={a} className="flex justify-between text-sm py-2.5 border-b border-line last:border-0"><span className="text-mute">{a}</span><b className="text-right">{b}</b></div>
        ))}</div>}
        <div className="flex gap-3 mt-5">
          <button disabled={loading} onClick={() => !loading && onClose?.()} className="btn-w flex-1">{cancelLabel}</button>
          <button disabled={loading} style={confirmShadow} onClick={onConfirm} className={`${confirmCls} flex-1`}>{loading && <span className="spinner" />}{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}
export { rupiah }
