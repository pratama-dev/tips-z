import { useState } from 'react'
import { Users, GraduationCap, Video, Coins, Check, X, Ban, Eye, Trash2, Plus, AlertTriangle } from 'lucide-react'
import { useStore, rupiah, liveVideos, mentorOf, mentorName, notify } from './store.jsx'
import { Wrap, Stat, Empty, Confirm, Modal, PromptModal } from './ui.jsx'
import { LessonPlayer } from './player.jsx'

const fmt = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const STATUS_CHIP = { Aktif: 'bg-green-100 text-green-800', Pending: 'bg-[#fff0c2] text-[#4a3000]', Suspend: 'bg-red-100 text-red-700' }

const setMentorStatus = (n, id, status) => { const m = n.mentors.find((x) => x.id === id); if (m) m.status = status }

export function ADash() {
  const { s, go } = useStore()
  const activeMentors = s.mentors.filter((m) => m.status === 'Aktif').length
  const pendingMentors = s.mentors.filter((m) => m.status === 'Pending').length
  const pendingWd = s.withdrawals.filter((w) => w.status === 'Diproses').length
  const pendingVid = s.videos.filter((v) => v.status === 'Pending').length
  const liveTotal = s.bookings?.length || 0
  const liveScheduled = (s.bookings || []).filter((b) => b.status === 'Terjadwal').length
  return <Wrap><h1 className="text-4xl font-extrabold mb-1">Dashboard Admin</h1><p className="text-mute mb-6">Ringkasan seluruh aktivitas platform Tips-Z.</p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Stat icon={GraduationCap} label="Total Mahasiswa" value={s.platformStudents.toLocaleString('id-ID')} />
      <Stat icon={Users} label="Total Mentor Aktif" value={activeMentors} sub={pendingMentors ? `${pendingMentors} menunggu verifikasi` : undefined} />
      <Stat icon={Video} label="Total Materi Tayang" value={liveVideos(s).length} sub={pendingVid ? `${pendingVid} menunggu verifikasi` : undefined} />
      <Stat icon={Coins} label="Total Transaksi Poin" value={(s.txBase + s.pointTransactions.length).toLocaleString('id-ID')} /></div>
    <div className="grid lg:grid-cols-2 gap-6 mt-6">
      <div className="card"><div className="flex justify-between mb-3"><b>Verifikasi &amp; moderasi mentor</b><button onClick={() => go('a-mentor')} className="text-xs font-bold text-brand">Kelola</button></div>
        <p className="text-sm">{pendingMentors ? `${pendingMentors} mentor menunggu persetujuan.` : 'Tidak ada pengajuan mentor baru.'}</p></div>
      <div className="card"><div className="flex justify-between mb-3"><b>Antrean verifikasi video</b><button type="button" onClick={() => go('a-content')} className="text-xs font-bold text-brand">Tinjau</button></div>
        <p className="text-sm">{pendingVid ? `${pendingVid} materi menunggu persetujuan tayang.` : 'Tidak ada materi yang menunggu.'}</p></div>
      <div className="card"><div className="flex justify-between mb-3"><b>Penarikan dana mentor</b><button onClick={() => go('a-withdraw')} className="text-xs font-bold text-brand">Buka</button></div>
        <p className="text-sm">{pendingWd ? `${pendingWd} pengajuan penarikan menunggu persetujuan.` : 'Tidak ada penarikan yang menunggu.'}</p></div>
      <div className="card"><div className="mb-3"><b>Sesi live mentoring</b></div>
        <p className="text-sm"><b className="text-2xl font-extrabold">{liveTotal}</b> sesi live 1 on 1 tercatat{liveTotal ? `, ${liveScheduled} masih terjadwal.` : '.'}</p></div></div></Wrap>
}

export function AMentors() {
  const { s, set, say } = useStore(); const [suspendTarget, setSuspendTarget] = useState(null)
  const approve = (id) => { set((n) => setMentorStatus(n, id, 'Aktif')); say('Mentor disetujui dan aktif.') }
  const suspend = (m) => setSuspendTarget(m)
  const doSuspend = () => { const m = suspendTarget; setSuspendTarget(null); set((n) => setMentorStatus(n, m.id, 'Suspend')); say('Mentor dinonaktifkan.') }
  const activate = (id) => { set((n) => setMentorStatus(n, id, 'Aktif')); say('Mentor diaktifkan kembali.') }
  return <Wrap><h1 className="text-4xl font-extrabold mb-6">Manajemen &amp; verifikasi mentor</h1>
    <Confirm open={!!suspendTarget} onClose={() => setSuspendTarget(null)} onConfirm={doSuspend} tone="danger" icon={AlertTriangle}
      title={`Suspend "${suspendTarget?.name}"?`} desc="Mentor ini tidak akan bisa mengakses dashboard, materinya tetap tampil tapi tidak bisa menambah/mengubah materi baru hingga diaktifkan kembali."
      confirmLabel="Ya, suspend mentor"
      rows={suspendTarget ? [['Materi aktif', `${s.videos.filter((v) => v.mentorId === suspendTarget.id).length} materi`], ['Saldo pendapatan', `${Math.round(suspendTarget.balance)} poin`]] : []} />
    <div className="card !p-0 overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-xs text-mute"><tr><th className="p-4">Mentor</th><th>Rating</th><th>Pendapatan</th><th>Status</th><th /></tr></thead><tbody>
      {s.mentors.map((m) => <tr key={m.id} className="border-t border-line"><td className="p-4"><b>{m.name}</b><div className="text-xs text-mute">{m.specialty}{m.id === s.mentorId ? ' · akun yang sedang login' : ''}</div></td>
        <td>{m.rating ? m.rating.toFixed(1) : '-'}</td><td>{Math.round(m.balance)} poin<div className="text-xs text-mute">{rupiah(Math.round(m.balance))}</div></td>
        <td><span className={`chip text-xs ${STATUS_CHIP[m.status]}`}>{m.status}</span></td>
        <td className="pr-4"><div className="flex gap-2 justify-end">
          {m.status === 'Pending' && <button onClick={() => approve(m.id)} className="btn-b !py-1.5 !px-3 !text-xs"><Check size={13} />Setujui</button>}
          {m.status === 'Aktif' && <button onClick={() => suspend(m)} className="btn-w !py-1.5 !px-3 !text-xs !text-red-600"><Ban size={13} />Suspend</button>}
          {m.status === 'Suspend' && <button onClick={() => activate(m.id)} className="btn-y !py-1.5 !px-3 !text-xs"><Check size={13} />Aktifkan</button>}
        </div></td></tr>)}</tbody></table>
      {!s.mentors.length && <Empty text="Belum ada mentor terdaftar." />}</div></Wrap>
}

export function AWithdraw() {
  const { s, set, say } = useStore(); const [rejectTarget, setRejectTarget] = useState(null)
  const approve = (w) => { set((n) => { const row = n.withdrawals.find((x) => x.id === w.id); row.status = 'Berhasil'; notify(n, { to: row.mentorId, type: 'withdraw', title: 'Penarikan dana disetujui', text: `${row.amount} poin ke ${row.method} berhasil diproses.`, page: 'm-dompet' }) }); say('Penarikan disetujui.') }
  const reject = (w) => setRejectTarget(w)
  const doReject = () => {
    const w = rejectTarget; setRejectTarget(null)
    set((n) => {
      const row = n.withdrawals.find((x) => x.id === w.id); row.status = 'Ditolak'
      const d = n.mentors.find((m) => m.id === row.mentorId); if (d) d.balance += row.amount
      notify(n, { to: row.mentorId, type: 'withdraw', title: 'Penarikan dana ditolak', text: `${row.amount} poin dikembalikan ke saldomu.`, page: 'm-dompet' })
    }); say('Penarikan ditolak, saldo dikembalikan ke mentor.')
  }
  const pending = s.withdrawals.filter((w) => w.status === 'Diproses')
  const done = s.withdrawals.filter((w) => w.status !== 'Diproses')
  return <Wrap><h1 className="text-4xl font-extrabold mb-6">Validasi penarikan dana</h1>
    <Confirm open={!!rejectTarget} onClose={() => setRejectTarget(null)} onConfirm={doReject} tone="danger" icon={AlertTriangle}
      title="Tolak pengajuan penarikan?" desc="Saldo yang diajukan akan dikembalikan utuh ke saldo mentor." confirmLabel="Ya, tolak"
      rows={rejectTarget ? [['Tujuan', `${rejectTarget.method} · ${rejectTarget.acc}`], ['Jumlah', `${rejectTarget.amount} poin (${rupiah(rejectTarget.amount)})`]] : []} />
    <h2 className="font-extrabold text-xl mb-3">Menunggu persetujuan ({pending.length})</h2>
    <div className="space-y-3 mb-8">{pending.map((w) => <div key={w.id} className="card flex flex-wrap items-center justify-between gap-3">
      <div><b>{w.method}</b><div className="text-xs text-mute">{mentorOf(s, w.mentorId)?.name || 'Mentor'} · {w.acc} · a.n. {w.owner} · {fmt(w.at)}</div></div>
      <div className="text-right"><b className="text-lg">{w.amount} poin</b><div className="text-xs text-mute">{rupiah(w.amount)}</div></div>
      <div className="flex gap-2"><button onClick={() => approve(w)} className="btn-b !py-1.5 !px-3 !text-xs"><Check size={13} />Setujui</button>
        <button onClick={() => reject(w)} className="btn-w !py-1.5 !px-3 !text-xs !text-red-600"><X size={13} />Tolak</button></div></div>)}
      {!pending.length && <Empty text="Tidak ada pengajuan penarikan yang menunggu." />}</div>
    <h2 className="font-extrabold text-xl mb-3">Riwayat</h2>
    <div className="card !p-0 overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-xs text-mute"><tr><th className="p-4">Waktu</th><th>Tujuan</th><th>Jumlah</th><th>Status</th></tr></thead><tbody>
      {done.map((w) => <tr key={w.id} className="border-t border-line"><td className="p-4">{fmt(w.at)}</td><td><b>{w.method}</b><div className="text-xs text-mute">{w.acc} · {w.owner}</div></td>
        <td>{w.amount} poin</td><td><span className={`chip text-xs ${w.status === 'Berhasil' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'}`}>{w.status}</span></td></tr>)}</tbody></table>
      {!done.length && <Empty text="Belum ada riwayat." />}</div></Wrap>
}

export function AContent() {
  const { s, set, say } = useStore()
  const [tab, setTab] = useState('pending'); const [preview, setPreview] = useState(null); const [rejectTarget, setRejectTarget] = useState(null); const [delTarget, setDelTarget] = useState(null)
  const [pkg, setPkg] = useState({ points: '', price: '', videos: '' })
  const group = (st) => s.videos.filter((v) => v.status === st)
  const pending = group('Pending'), live = group('Tayang'), rejected = group('Ditolak')
  const approve = (v) => { set((n) => { const x = n.videos.find((y) => y.id === v.id); x.status = 'Tayang'; x.rejectNote = ''; x.reviewedAt = Date.now(); notify(n, { to: x.mentorId, type: 'video', title: 'Materi disetujui', text: `"${x.title}" kini tayang di katalog.`, page: 'm-materi' }) }); setPreview(null); say('Materi disetujui dan kini tayang di katalog.') }
  const doReject = (reason) => { const v = rejectTarget; setRejectTarget(null); setPreview(null); set((n) => { const x = n.videos.find((y) => y.id === v.id); x.status = 'Ditolak'; x.rejectNote = reason; x.reviewedAt = Date.now(); notify(n, { to: x.mentorId, type: 'video', title: 'Materi ditolak', text: `"${x.title}": ${reason.slice(0, 80)}`, page: 'm-materi' }) }); say('Materi ditolak. Catatan terlihat oleh mentor.') }
  const doDelVideo = () => { const v = delTarget; setDelTarget(null); set((n) => { n.videos = n.videos.filter((x) => x.id !== v.id) }); say('Materi dihapus dari katalog.') }
  const addPkg = () => {
    const points = Number(pkg.points), price = Number(pkg.price), videos = Number(pkg.videos)
    if (!points || !price || !videos) return say('Isi nominal poin, harga, dan jumlah video dulu.')
    set((n) => { n.topupPackages.push([points, price, videos]) }); setPkg({ points: '', price: '', videos: '' }); say('Paket top up ditambahkan.')
  }
  const delPkg = (i) => { set((n) => { n.topupPackages.splice(i, 1) }); say('Paket top up dihapus.') }
  const TABS = [['pending', `Antrean Verifikasi Video (${pending.length})`], ['live', `Video Tayang (${live.length})`], ['rejected', `Ditolak (${rejected.length})`]]
  const Meta = ({ v }) => <div className="text-xs text-mute">{v.level} · {v.topic} · oleh {mentorName(s, v)} · {v.price} poin</div>
  return <Wrap><h1 className="text-4xl font-extrabold mb-6">Moderasi materi &amp; paket top up</h1>
    <Confirm open={!!delTarget} onClose={() => setDelTarget(null)} onConfirm={doDelVideo} tone="danger" icon={AlertTriangle}
      title={`Hapus "${delTarget?.title}"?`} desc="Materi akan hilang dari katalog User secara permanen, termasuk akses yang sudah terlanjur dibeli mahasiswa." confirmLabel="Ya, hapus materi"
      rows={delTarget ? [['Mentor', mentorName(s, delTarget)], ['Sudah dibuka', `${delTarget.students}x oleh mahasiswa`]] : []} />
    <PromptModal open={!!rejectTarget} onClose={() => setRejectTarget(null)} onSubmit={doReject} multiline tone="danger" maxLength={300} title={`Tolak "${rejectTarget?.title}"?`} desc="Alasan penolakan akan terlihat oleh mentor pembuat materi." label="Catatan alasan penolakan" placeholder="mis. Audio kurang jelas, atau materi tidak sesuai jenjang." confirmLabel="Tolak materi" />
    <Modal open={!!preview} onClose={() => setPreview(null)} max="max-w-3xl" label="Pratinjau materi">{preview && <>
      <div className="flex items-start justify-between gap-3 mb-3"><div><h3 className="text-lg font-extrabold leading-tight">{preview.title}</h3><Meta v={preview} /></div><button type="button" aria-label="Tutup pratinjau" onClick={() => setPreview(null)} className="text-mute p-1"><X size={16} /></button></div>
      <LessonPlayer v={preview} />
      <div className="bg-sky rounded-xl p-4 mt-4 text-sm"><b>Catatan rangkuman</b><p className="whitespace-pre-line mt-1">{preview.note || 'Belum ada catatan.'}</p></div>
      {preview.status === 'Pending' ? <div className="flex gap-3 mt-4"><button type="button" onClick={() => setRejectTarget(preview)} className="btn-w flex-1 !text-red-600"><X size={15} />Tolak</button><button type="button" onClick={() => approve(preview)} className="btn-b flex-1"><Check size={15} />Setujui Tayang</button></div>
        : <div className="flex justify-end mt-4"><button type="button" onClick={() => setPreview(null)} className="btn-w">Tutup</button></div>}</>}</Modal>
    <div className="grid lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3">
        <div className="flex flex-wrap gap-2 mb-4" role="tablist">{TABS.map(([k, l]) => <button type="button" role="tab" aria-selected={tab === k} key={k} onClick={() => setTab(k)} className={tab === k ? 'btn-n !py-1.5' : 'btn-w !py-1.5'}>{l}</button>)}</div>
        {tab === 'pending' && <div className="space-y-3">{pending.map((v) => <div key={v.id} className="card !p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><b>{v.title}</b><Meta v={v} /></div><span className="chip !py-0.5 !px-2 text-xs bg-[#fff0c2] text-[#4a3000]">Pending</span></div>
          <div className="flex flex-wrap gap-2 mt-3"><button type="button" onClick={() => setPreview(v)} className="btn-w !py-1.5 !px-3 !text-xs"><Eye size={13} />Pratinjau</button>
            <button type="button" onClick={() => approve(v)} className="btn-b !py-1.5 !px-3 !text-xs"><Check size={13} />Setujui Tayang</button>
            <button type="button" onClick={() => setRejectTarget(v)} className="btn-w !py-1.5 !px-3 !text-xs !text-red-600"><X size={13} />Tolak</button></div></div>)}
          {!pending.length && <div className="card"><Empty text="Tidak ada materi yang menunggu verifikasi." /></div>}</div>}
        {tab === 'live' && <div className="card !p-0 overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-xs text-mute"><tr><th className="p-4">Materi</th><th>Mentor</th><th>Harga</th><th>Dibuka</th><th /></tr></thead><tbody>
          {live.map((v) => <tr key={v.id} className="border-t border-line"><td className="p-4"><b>{v.title}</b><div className="text-xs text-mute">{v.level} · {v.topic}</div></td><td>{mentorName(s, v)}</td><td>{v.price} poin</td><td>{v.students}x</td>
            <td className="pr-4"><div className="flex gap-2 justify-end"><button type="button" title="Pratinjau" aria-label="Pratinjau materi" onClick={() => setPreview(v)} className="btn-w !p-2"><Eye size={14} /></button><button type="button" title="Hapus" aria-label="Hapus materi" onClick={() => setDelTarget(v)} className="btn-w !p-2 !text-red-600"><Trash2 size={14} /></button></div></td></tr>)}</tbody></table>
          {!live.length && <Empty text="Belum ada materi tayang." />}</div>}
        {tab === 'rejected' && <div className="space-y-3">{rejected.map((v) => <div key={v.id} className="card !p-4"><b>{v.title}</b><Meta v={v} /><p className="text-xs text-red-600 font-bold mt-2">Alasan: {v.rejectNote}</p>
          <div className="flex gap-2 mt-3"><button type="button" onClick={() => setPreview(v)} className="btn-w !py-1.5 !px-3 !text-xs"><Eye size={13} />Pratinjau</button><button type="button" onClick={() => setDelTarget(v)} className="btn-w !py-1.5 !px-3 !text-xs !text-red-600"><Trash2 size={13} />Hapus</button></div></div>)}
          {!rejected.length && <div className="card"><Empty text="Tidak ada materi yang ditolak." /></div>}</div>}</div>
      <div className="lg:col-span-2"><h2 className="font-extrabold text-xl mb-3">Paket top up poin</h2>
        <div className="card mb-4"><div className="grid grid-cols-3 gap-2"><input aria-label="Jumlah poin" className="input !px-2 !py-2 text-xs" type="number" placeholder="Poin" value={pkg.points} onChange={(e) => setPkg({ ...pkg, points: e.target.value })} />
          <input aria-label="Harga rupiah" className="input !px-2 !py-2 text-xs" type="number" placeholder="Harga Rp" value={pkg.price} onChange={(e) => setPkg({ ...pkg, price: e.target.value })} />
          <input aria-label="Jumlah video" className="input !px-2 !py-2 text-xs" type="number" placeholder="Jml video" value={pkg.videos} onChange={(e) => setPkg({ ...pkg, videos: e.target.value })} /></div>
          <button type="button" onClick={addPkg} className="btn-b w-full mt-3"><Plus size={15} />Tambah paket</button></div>
        <div className="card !p-0 overflow-hidden">{s.topupPackages.map(([p, r, v], i) => <div key={p + '-' + i} className="flex items-center justify-between p-4 border-b border-line last:border-0 text-sm">
          <div><b>{p.toLocaleString('id-ID')} poin</b><div className="text-xs text-mute">Rp{r.toLocaleString('id-ID')} · {v} video</div></div>
          <button type="button" aria-label="Hapus paket" onClick={() => delPkg(i)} className="btn-w !p-2 !text-red-600"><Trash2 size={14} /></button></div>)}
          {!s.topupPackages.length && <Empty text="Belum ada paket top up." />}</div></div></div></Wrap>
}
