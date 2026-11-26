import { useState } from 'react'
import { KeyRound, Eye, EyeOff } from 'lucide-react'
import { Modal } from './ui.jsx'
import { useStore } from './store.jsx'

const SK = 'tipsz-ai'
export const PROVIDERS = {
  gemini: { name: 'Google Gemini', url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', model: 'gemini-2.5-flash' },
  openai: { name: 'OpenAI / kompatibel', url: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o-mini' },
}
export const getCfg = () => { try { return JSON.parse(sessionStorage.getItem(SK)) } catch { return null } }
const saveCfg = (c) => { try { c ? sessionStorage.setItem(SK, JSON.stringify(c)) : sessionStorage.removeItem(SK) } catch {} }

async function complete(cfg, messages) {
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000)
  try {
    const r = await fetch(PROVIDERS[cfg.provider]?.url || PROVIDERS.gemini.url, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.key}` }, body: JSON.stringify({ model: cfg.model, messages, temperature: 0.4 }) })
    if (!r.ok) throw new Error('HTTP ' + r.status)
    const j = await r.json(); const t = j.choices?.[0]?.message?.content
    if (!t) throw new Error('kosong'); return t
  } finally { clearTimeout(to) }
}
const sys = (videos) => `Kamu Tips-Z, asisten belajar untuk siswa SMA dan mahasiswa awal. Jawab dalam bahasa Indonesia yang santai dan ringkas.\nKatalog materi Tips-Z (id | judul | jenjang | topik):\n${videos.map((v) => `${v.id} | ${v.title} | ${v.level} | ${v.topic}`).join('\n')}`

// ---- mesin jawaban lokal ----
const RULES = [
  [/limit/, { a: 'Faktorkan pembilangnya dulu: x² - 4 = (x - 2)(x + 2). Coret (x - 2) di atas dan di bawah, sisanya x + 2.', big: 'Masukkan x = 2, hasilnya 4.', gap: 'Soal ini butuh pemfaktoran, materi Kelas 10. Nyalain dulu yuk, biar limitnya gampang.', ids: ['v1', 'v2', 'v3'] }],
  [/newton|gaya|percepatan/, { a: 'Gambar semua gaya pada benda, tentukan arah positif, lalu jumlahkan: ΣF = m × a.', big: 'ΣF = m × a', gap: 'Kesalahan paling sering ada di diagram gaya, bukan di rumusnya.', ids: ['v4'] }],
  [/mol|stoikiometri|kimia|reaksi/, { a: 'Ubah massa ke mol dulu (n = massa / Mr), lalu bandingkan dengan koefisien reaksi.', big: 'n = massa / Mr', gap: 'Pastikan persamaan reaksimu sudah setara sebelum membandingkan mol.', ids: ['v5'] }],
  [/turunan|diferensial/, { a: 'Turunan xⁿ adalah n·xⁿ⁻¹. Turunkan suku demi suku, konstanta menjadi nol.', big: 'd/dx xⁿ = n·xⁿ⁻¹', gap: 'Turunan butuh bentuk aljabar yang rapi. Cek pemfaktoran dan fungsi dulu.', ids: ['v1', 'v2', 'v6'] }],
  [/integral/, { a: 'Naikkan pangkat satu, bagi dengan pangkat baru, lalu tambahkan konstanta C.', big: '∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C', gap: 'Integral adalah kebalikan turunan, jadi turunan harus sudah lancar.', ids: ['v6', 'v8'] }],
  [/ohm|listrik|tegangan|arus|hambatan/, { a: 'Pakai V = I × R. Seri: arus sama. Paralel: tegangan sama.', big: 'V = I × R', gap: 'Tentukan dulu rangkaiannya seri atau paralel.', ids: ['v7'] }],
  [/loop|while|pemrograman|kode|error|program/, { a: 'Pastikan variabel pada kondisi loop berubah di tiap putaran, misalnya i += 1.', big: 'Cek kondisi berhenti loop-mu.', gap: 'Kirim potongan kodenya ke Mentor kalau masih buntu.', ids: [] }],
  [/fungsi|grafik|domain|range/, { a: 'Fungsi memasangkan tiap x ke tepat satu y. Domain adalah x yang boleh, range adalah hasil y.', big: 'Tentukan domain dulu, baru range.', gap: 'Membaca grafik jadi mudah kalau konsep fungsinya sudah kuat.', ids: ['v2'] }],
]
export const localAnswer = (q, videos) => {
  const t = q.toLowerCase(); const rule = RULES.find(([re]) => re.test(t))?.[1]
  const words = t.split(/\s+/).filter((w) => w.length > 3)
  const scored = videos.map((v) => ({ v, sc: words.filter((w) => (v.title + ' ' + v.topic + ' ' + v.note).toLowerCase().includes(w)).length })).filter((x) => x.sc).sort((a, b) => b.sc - a.sc).map((x) => x.v.id)
  const path = [...new Set([...(rule?.ids || []), ...scored])].filter((id) => videos.some((v) => v.id === id)).slice(0, 3)
  if (rule) return { a: rule.a, big: rule.big, gap: path.length ? rule.gap : 'Belum ada materi yang pas di katalog, kamu bisa kirim soal ini ke Mentor.', path }
  return { a: 'Coba pecah soalnya jadi langkah kecil, lalu cek bagian mana yang belum kamu pahami.', big: path.length ? 'Aku nemu materi yang cocok.' : 'Belum ada materi yang pas, coba tanya Mentor.', gap: path.length ? 'Materi di jalur kanan bisa bantu nyalain titik gelapmu.' : 'Kamu bisa kirim soal ini ke Mentor dari menu Mentor.', path }
}
export async function askAI(q, videos) {
  const local = localAnswer(q, videos); const cfg = getCfg()
  if (!cfg?.key) return { ...local, src: 'local' }
  try {
    const txt = await complete(cfg, [{ role: 'system', content: sys(videos) + '\nBalas HANYA JSON: {"a":"penjelasan maksimal 3 kalimat","big":"satu kalimat kunci atau rumus","gap":"prasyarat yang mungkin belum dikuasai","path":["id materi relevan dari katalog, maksimal 3, urut dari dasar"]}' }, { role: 'user', content: q }])
    const j = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1))
    if (typeof j.a !== 'string' || !j.a) throw new Error('format')
    return { a: j.a, big: String(j.big || ''), gap: String(j.gap || ''), path: (Array.isArray(j.path) ? j.path : []).filter((id) => videos.some((v) => v.id === id)).slice(0, 3), src: 'ai' }
  } catch { return { ...local, src: 'fallback' } }
}
export async function followAnswer(text, chat, videos) {
  const local = /limit/i.test(chat.q) ? 'Pada limit, kita lihat nilai yang didekati, bukan nilai di titik itu. Karena x ≠ 2, faktor (x - 2) tidak nol, jadi boleh dicoret.' : localAnswer(text, videos).a
  const cfg = getCfg(); if (!cfg?.key) return local
  try {
    const hist = [{ role: 'user', content: chat.q }, { role: 'assistant', content: chat.a }, ...(chat.follow || []).flatMap((f) => [{ role: 'user', content: f.q }, { role: 'assistant', content: f.a }]), { role: 'user', content: text }]
    return await complete(cfg, [{ role: 'system', content: sys(videos) + '\nJawab maksimal 4 kalimat, teks biasa.' }, ...hist])
  } catch { return local }
}
export function ApiKeyButton() {
  const { say } = useStore(); const [open, setOpen] = useState(false); const [cfg, setCfg] = useState(getCfg)
  return <>
    <button type="button" onClick={() => setOpen(true)} className="text-xs font-bold text-brand inline-flex items-center gap-1.5 mt-3"><KeyRound size={13} />Atur API Key AI (Opsional){cfg?.key && <span className="chip !py-0 !px-2 text-[10px] bg-green-100 text-green-800">Aktif</span>}</button>
    <Modal open={open} onClose={() => setOpen(false)} label="Atur API Key AI"><KeyForm cfg={cfg} onClose={() => setOpen(false)} onSave={(c) => { saveCfg(c); setCfg(c); setOpen(false); say(c ? 'API Key tersimpan untuk sesi ini.' : 'API Key dihapus, memakai mesin lokal.') }} /></Modal>
  </>
}
function KeyForm({ cfg, onClose, onSave }) {
  const [p, setP] = useState(cfg?.provider || 'gemini'); const [model, setModel] = useState(cfg?.model || PROVIDERS[cfg?.provider || 'gemini'].model); const [key, setKey] = useState(cfg?.key || ''); const [show, setShow] = useState(false); const [err, setErr] = useState('')
  const pick = (v) => { setP(v); setModel(PROVIDERS[v].model) }
  return <>
    <h3 className="text-lg font-extrabold">API Key AI sendiri</h3>
    <p className="text-xs text-mute mb-4">Opsional. Kunci hanya disimpan di sessionStorage tab ini dan hilang saat tab ditutup. Pertanyaanmu dikirim langsung dari browser ke penyedia yang kamu pilih. Tanpa kunci, Tips-Z memakai mesin jawaban lokal.</p>
    <label className="label" htmlFor="ai-p">Penyedia</label><select id="ai-p" className="input mb-3" value={p} onChange={(e) => pick(e.target.value)}>{Object.entries(PROVIDERS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select>
    <label className="label" htmlFor="ai-m">Model</label><input id="ai-m" className="input mb-3" value={model} onChange={(e) => setModel(e.target.value)} />
    <label className="label" htmlFor="ai-k">API Key</label><div className="relative"><input id="ai-k" className="input !pr-12" type={show ? 'text' : 'password'} autoComplete="off" placeholder="Tempel API Key" value={key} onChange={(e) => { setKey(e.target.value); setErr('') }} />
      <button type="button" aria-label={show ? 'Sembunyikan kunci' : 'Lihat kunci'} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-mute">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
    {err && <p className="text-xs text-red-600 font-bold mt-2">{err}</p>}
    <div className="flex gap-3 mt-5"><button type="button" onClick={onClose} className="btn-w flex-1">Batal</button>
      {cfg?.key && <button type="button" onClick={() => onSave(null)} className="btn-w flex-1 !text-red-600">Hapus</button>}
      <button type="button" onClick={() => key.trim() ? onSave({ provider: p, model: model.trim() || PROVIDERS[p].model, key: key.trim() }) : setErr('API Key belum diisi.')} className="btn-b flex-1">Simpan</button></div>
  </>
}
