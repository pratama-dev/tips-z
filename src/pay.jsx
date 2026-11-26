import { useEffect, useMemo, useState } from 'react'
import { Copy, Clock, X, QrCode } from 'lucide-react'
import { Modal } from './ui.jsx'
import { useStore } from './store.jsx'

export const PAY_GROUPS = [{ key: 'qris', label: 'QRIS', subs: [] }, { key: 'bank', label: 'Transfer bank', subs: ['BCA', 'BNI', 'BRI'] }, { key: 'ewallet', label: 'Dompet digital', subs: ['GoPay', 'DANA', 'OVO'] }]
export const methodLabel = (g, sub) => (g === 'qris' ? 'QRIS' : g === 'bank' ? `Transfer Bank ${sub}` : `E-Wallet ${sub}`)
const VA = { BCA: '39108', BNI: '8808', BRI: '88810' }
const digits = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('')
const group4 = (x) => x.replace(/(.{4})/g, '$1 ').trim()
// QR simulasi: pola acak dengan tiga penanda sudut, bukan QR sungguhan
const SIZE = 25
function qrPath() {
  const finder = (x, y) => [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]].some(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7)
  const on = (x, y) => {
    for (const [fx, fy] of [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]]) {
      const dx = x - fx, dy = y - fy
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
    }
    return !finder(x, y) && Math.random() > 0.52
  }
  let d = ''
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (on(x, y)) d += `M${x + 2} ${y + 2}h1v1h-1z`
  return d
}
function PayBody({ pkg, group, sub, onClose, onPaid }) {
  const { say } = useStore()
  const [left, setLeft] = useState(900); const [loading, setLoading] = useState(false)
  const code = useMemo(() => (group === 'bank' ? group4(VA[sub] + digits(11)) : group === 'ewallet' ? group4('0899' + digits(8)) : ''), [])
  const qr = useMemo(() => (group === 'qris' ? qrPath() : ''), [])
  useEffect(() => { const id = setInterval(() => setLeft((p) => Math.max(0, p - 1)), 1000); return () => clearInterval(id) }, [])
  useEffect(() => { if (!loading) return; const id = setTimeout(onPaid, 1300); return () => clearTimeout(id) }, [loading])
  const expired = left === 0
  const copy = () => { navigator.clipboard?.writeText(code.replace(/\s/g, '')); say(group === 'bank' ? 'Nomor Virtual Account disalin.' : 'Nomor tujuan disalin.') }
  return <>
    <div className="flex items-start justify-between mb-3"><div><h3 className="text-lg font-extrabold leading-tight">Selesaikan pembayaran</h3><p className="text-xs text-mute">{methodLabel(group, sub)} · Top up {pkg[0].toLocaleString('id-ID')} poin</p></div>
      <button type="button" aria-label="Tutup" onClick={() => !loading && onClose()} className="text-mute p-1"><X size={16} /></button></div>
    <div className="bg-sky rounded-xl px-4 py-3 flex justify-between items-center"><span className="text-xs text-mute">Total tagihan</span><b className="text-2xl">Rp{pkg[1].toLocaleString('id-ID')}</b></div>
    {group === 'qris' ? <div className="mt-4 text-center"><div className="inline-block bg-white border-2 border-line rounded-2xl p-3"><svg viewBox={`0 0 ${SIZE + 4} ${SIZE + 4}`} className={`w-48 h-48 ${expired ? 'opacity-30' : ''}`} shapeRendering="crispEdges" role="img" aria-label="Kode QR simulasi"><rect width={SIZE + 4} height={SIZE + 4} fill="#fff" /><path d={qr} fill="#10294a" /></svg></div>
      <p className="text-xs text-mute mt-2 inline-flex items-center gap-1.5"><QrCode size={13} />Pindai dengan aplikasi bank atau e-wallet apa pun (simulasi)</p></div>
      : <div className="mt-4"><label className="label">{group === 'bank' ? `Nomor Virtual Account ${sub}` : `Nomor tujuan ${sub}`}</label>
        <div className="flex gap-2"><div className="input !bg-sky font-extrabold tracking-wider tabular-nums flex items-center">{code}</div><button type="button" onClick={copy} disabled={expired} className="btn-w shrink-0"><Copy size={15} />Salin Kode</button></div>
        <p className="text-xs text-mute mt-2">{group === 'bank' ? 'Transfer lewat ATM, m-banking, atau internet banking ke nomor Virtual Account di atas.' : `Buka aplikasi ${sub}, pilih kirim/bayar ke nomor di atas, lalu masukkan nominal tepat sesuai tagihan.`}</p></div>}
    <div className={`mt-4 flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold ${expired ? 'bg-red-100 text-red-700' : 'bg-[#fff0c2] text-[#4a3000]'}`}>
      <span className="inline-flex items-center gap-2"><Clock size={15} />{expired ? 'Tagihan kedaluwarsa' : 'Menunggu pembayaran'}</span><span className="tabular-nums">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</span></div>
    <div className="flex gap-3 mt-5"><button type="button" onClick={onClose} disabled={loading} className="btn-w flex-1">{expired ? 'Tutup' : 'Batal'}</button>
      <button type="button" onClick={() => setLoading(true)} disabled={expired || loading} className="btn-b flex-1">{loading && <span className="spinner" />}{loading ? 'Memverifikasi...' : 'Konfirmasi Sudah Bayar'}</button></div>
  </>
}
export function PayModal({ open, onClose, ...rest }) {
  return <Modal open={open} onClose={onClose} label="Pembayaran top up poin"><PayBody onClose={onClose} {...rest} /></Modal>
}
