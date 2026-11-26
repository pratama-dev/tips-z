import { useEffect, useState } from 'react'
import { Lightbulb, Eye, EyeOff, ArrowLeft, ShieldCheck, MailCheck } from 'lucide-react'
import { useStore } from './store.jsx'
import { Logo } from './ui.jsx'

const OTP_TTL = 300, RESEND = 30, MAX_TRY = 5
const newOtp = () => String(Math.floor(100000 + Math.random() * 900000))
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const strength = (p) => { let n = 0; if (p.length >= 8) n++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) n++; if (/\d/.test(p)) n++; if (/[^A-Za-z0-9]/.test(p)) n++; return n }
const SLABEL = ['Sangat lemah', 'Lemah', 'Cukup', 'Kuat', 'Sangat kuat']

// reset kata sandi (simulasi frontend): kode OTP ditampilkan di layar sebagai pengganti email/SMS. Kata sandi tidak disimpan.
export function ResetPassword() {
  const { s, set, go, say } = useStore()
  const [step, setStep] = useState(1); const [id, setId] = useState(s.loginDraft?.id || ''); const [err, setErr] = useState('')
  const [otp, setOtp] = useState(''); const [code, setCode] = useState(''); const [left, setLeft] = useState(0); const [cool, setCool] = useState(0); const [tries, setTries] = useState(0)
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState(''); const [show, setShow] = useState(false)
  useEffect(() => {
    if (step !== 2) return
    const t = setInterval(() => { setLeft((x) => Math.max(0, x - 1)); setCool((x) => Math.max(0, x - 1)) }, 1000)
    return () => clearInterval(t)
  }, [step])
  const issue = () => { setOtp(newOtp()); setLeft(OTP_TTL); setCool(RESEND); setTries(0); setCode(''); setErr('') }
  const sendCode = () => {
    if (id.trim().length < 3) return setErr('Isi email, no. HP, atau username yang terdaftar.')
    issue(); setStep(2)
  }
  const verify = () => {
    if (!left) return setErr('Kode sudah kedaluwarsa. Kirim ulang kode.')
    if (tries >= MAX_TRY) return setErr('Terlalu banyak percobaan. Kirim ulang kode.')
    if (code.trim() !== otp) { setTries(tries + 1); return setErr(`Kode salah. Sisa percobaan ${MAX_TRY - tries - 1}.`) }
    setErr(''); setStep(3)
  }
  const save = () => {
    if (pw.length < 8) return setErr('Kata sandi minimal 8 karakter.')
    if (pw !== pw2) return setErr('Konfirmasi kata sandi belum sama.')
    const who = id.trim()
    set((n) => { n.loginDraft = { id: who, pw: '' }; n.page = 'login' }); window.scrollTo(0, 0)
    say('Kata sandi berhasil diubah. Silakan masuk.')
  }
  const back = () => { if (step === 1) return go('login'); setStep(step - 1); setErr('') }
  const sc = strength(pw)
  const Step = ({ n, t }) => <li className={`flex items-center gap-2 text-sm ${step >= n ? 'font-bold' : 'opacity-60'}`}><span className={`w-6 h-6 rounded-full grid place-items-center text-xs ${step >= n ? 'bg-amber text-ink' : 'bg-white/15'}`}>{n}</span>{t}</li>
  return <div className="min-h-screen grid md:grid-cols-2">
    <div className="p-10 flex flex-col justify-between min-h-[260px] bg-navy text-white"><Logo />
      <div><h1 className="text-5xl font-extrabold mb-3">Lupa kata sandi?</h1><p className="opacity-80 mb-6">Tenang, kita pulihkan akunmu dalam tiga langkah.</p>
        <ol className="space-y-2.5 mb-6"><Step n={1} t="Masukkan akun" /><Step n={2} t="Verifikasi kode" /><Step n={3} t="Buat kata sandi baru" /></ol>
        <div className="bg-black/20 rounded-xl px-4 py-3 text-sm font-bold inline-flex gap-2 items-center"><Lightbulb size={16} className="text-amber" />Mode demo: tidak ada email sungguhan yang dikirim.</div></div></div>
    <div className="grid place-items-center p-8"><div className="w-full max-w-sm">
      <button type="button" onClick={back} className="text-xs font-bold text-brand inline-flex items-center gap-1 mb-4"><ArrowLeft size={13} />{step === 1 ? 'Kembali ke Masuk' : 'Langkah sebelumnya'}</button>
      {step === 1 && <><h2 className="text-3xl font-extrabold">Pulihkan akun</h2><p className="text-sm text-mute mb-5">Kami kirim kode verifikasi 6 digit.</p>
        <label className="label" htmlFor="rp-id">Email, no. HP, atau username</label>
        <input id="rp-id" autoFocus className="input mb-2" placeholder="nama@email.com" value={id} onChange={(e) => { setId(e.target.value); setErr('') }} onKeyDown={(e) => e.key === 'Enter' && sendCode()} />
        {err && <p className="text-xs text-red-600 font-bold mb-2" role="alert">{err}</p>}<button type="button" onClick={sendCode} className="btn-b w-full mt-2">Kirim kode</button></>}
      {step === 2 && <><h2 className="text-3xl font-extrabold">Masukkan kode</h2><p className="text-sm text-mute mb-4">Kode dikirim ke <b className="text-ink">{id.trim()}</b>.</p>
        <div className="bg-[#fff0c2] text-[#4a3000] rounded-xl px-4 py-3 text-sm mb-4 flex items-start gap-2"><MailCheck size={16} className="shrink-0 mt-0.5" /><span>Simulasi: kodemu <b className="font-mono text-base tracking-widest">{otp}</b>. Di aplikasi sungguhan kode ini dikirim lewat email atau SMS.</span></div>
        <label className="label" htmlFor="rp-otp">Kode verifikasi</label>
        <input id="rp-otp" autoFocus inputMode="numeric" maxLength={6} className="input mb-2 tracking-[0.4em] font-mono text-center text-lg" placeholder="------" value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setErr('') }} onKeyDown={(e) => e.key === 'Enter' && verify()} />
        <p className="text-xs text-mute mb-2">{left ? `Kode berlaku ${mmss(left)} lagi.` : 'Kode kedaluwarsa.'}</p>
        {err && <p className="text-xs text-red-600 font-bold mb-2" role="alert">{err}</p>}
        <button type="button" onClick={verify} disabled={code.length !== 6} className="btn-b w-full mt-1">Verifikasi</button>
        <button type="button" onClick={() => { issue(); say('Kode baru dikirim (simulasi).') }} disabled={cool > 0} className="btn-w w-full mt-3">{cool > 0 ? `Kirim ulang dalam ${cool} dtk` : 'Kirim ulang kode'}</button></>}
      {step === 3 && <><h2 className="text-3xl font-extrabold">Kata sandi baru</h2><p className="text-sm text-mute mb-5 flex items-center gap-1.5"><ShieldCheck size={14} className="text-green-700" />Kode terverifikasi.</p>
        <label className="label" htmlFor="rp-pw">Kata sandi baru</label>
        <div className="relative mb-2"><input id="rp-pw" autoFocus className="input !pr-12" type={show ? 'text' : 'password'} placeholder="Minimal 8 karakter" value={pw} onChange={(e) => { setPw(e.target.value); setErr('') }} />
          <button type="button" aria-label={show ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-mute rounded-lg">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
        {pw && <div className="mb-3" aria-live="polite"><div className="flex gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= sc ? (sc < 2 ? 'bg-red-500' : sc < 4 ? 'bg-amber' : 'bg-green-500') : 'bg-line'}`} />)}</div><p className="text-xs text-mute mt-1">Kekuatan: {SLABEL[sc]}</p></div>}
        <label className="label" htmlFor="rp-pw2">Ulangi kata sandi</label>
        <input id="rp-pw2" className="input mb-2" type={show ? 'text' : 'password'} value={pw2} onChange={(e) => { setPw2(e.target.value); setErr('') }} onKeyDown={(e) => e.key === 'Enter' && save()} />
        {err && <p className="text-xs text-red-600 font-bold mb-2" role="alert">{err}</p>}
        <button type="button" onClick={save} className="btn-y w-full mt-2">Simpan kata sandi</button></>}
    </div></div></div>
}
