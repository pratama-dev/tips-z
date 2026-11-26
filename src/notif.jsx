import { useEffect, useRef, useState } from 'react'
import { Bell, BellRing, CalendarClock, MessageCircle, Star, Wallet, Video, Info, Check, Trash2 } from 'lucide-react'
import { useStore, notifsFor } from './store.jsx'

const ICON = { reminder: BellRing, booking: CalendarClock, reply: MessageCircle, question: MessageCircle, rating: Star, withdraw: Wallet, video: Video, info: Info }
const ago = (t) => { const m = Math.floor((Date.now() - t) / 60000); if (m < 1) return 'Baru saja'; if (m < 60) return `${m} mnt lalu`; const h = Math.floor(m / 60); return h < 24 ? `${h} jam lalu` : `${Math.floor(h / 24)} hari lalu` }

// lonceng notifikasi di header: daftar per peran/akun aktif, tandai dibaca, hapus, dan opsi notifikasi browser
export function NotifBell() {
  const { s, me, set, go, say } = useStore(); const [open, setOpen] = useState(false); const box = useRef(null)
  const list = notifsFor(s, me); const unread = list.filter((x) => !x.read).length
  const canBrowser = typeof Notification !== 'undefined'
  useEffect(() => {
    if (!open) return
    const key = (e) => e.key === 'Escape' && setOpen(false)
    const click = (e) => box.current && !box.current.contains(e.target) && setOpen(false)
    window.addEventListener('keydown', key); document.addEventListener('mousedown', click)
    return () => { window.removeEventListener('keydown', key); document.removeEventListener('mousedown', click) }
  }, [open])
  const ids = new Set(list.map((x) => x.id))
  const readAll = () => set((n) => { n.notifs.forEach((x) => { if (ids.has(x.id)) x.read = true }) })
  const clearAll = () => set((n) => { n.notifs = n.notifs.filter((x) => !ids.has(x.id)) })
  const openItem = (x) => { set((n) => { const r = n.notifs.find((y) => y.id === x.id); if (r) r.read = true }); setOpen(false); if (x.page) go(x.page) }
  const toggleBrowser = async () => {
    if (s.prefs?.browserNotif) { set((n) => { n.prefs.browserNotif = false }); return say('Notifikasi browser dimatikan.') }
    let perm = Notification.permission
    if (perm === 'default') { try { perm = await Notification.requestPermission() } catch { perm = 'denied' } }
    if (perm === 'granted') { set((n) => { n.prefs.browserNotif = true }); say('Notifikasi browser aktif. Pengingat muncul selama tab terbuka.') }
    else say('Izin notifikasi ditolak di browser. Ubah lewat pengaturan situs.')
  }
  return (
    <div className="relative" ref={box}>
      <button type="button" onClick={() => setOpen(!open)} aria-haspopup="dialog" aria-expanded={open} aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'} className="relative w-9 h-9 rounded-full bg-[#d9eeff] grid place-items-center text-ink">
        <Bell size={17} />{unread > 0 && <span className="absolute -top-1 -right-1 min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold grid place-items-center">{unread > 9 ? '9+' : unread}</span>}</button>
      {open && <div role="dialog" aria-label="Pusat notifikasi" className="absolute right-0 mt-2 w-[22rem] max-w-[calc(100vw-1.5rem)] bg-white border-2 border-line rounded-2xl shadow-2xl z-50 overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-line"><b>Notifikasi</b>
          <div className="flex gap-1">
            <button type="button" onClick={readAll} disabled={!unread} className="text-xs font-bold text-brand px-2 py-1 rounded-lg disabled:opacity-40 inline-flex items-center gap-1"><Check size={12} />Tandai dibaca</button>
            <button type="button" onClick={clearAll} disabled={!list.length} aria-label="Hapus semua notifikasi" className="text-xs font-bold text-mute px-2 py-1 rounded-lg disabled:opacity-40"><Trash2 size={13} /></button></div></div>
        <ul className="max-h-80 overflow-y-auto">{list.map((x) => { const I = ICON[x.type] || Info; return (
          <li key={x.id} className="border-b border-line last:border-0"><button type="button" onClick={() => openItem(x)} className={`w-full text-left flex gap-3 px-4 py-3 ${x.read ? '' : 'bg-sky'}`}>
            <span className={`w-9 h-9 rounded-full grid place-items-center shrink-0 ${x.type === 'reminder' ? 'bg-amber text-ink' : 'bg-[#d9eeff] text-brand'}`}><I size={16} /></span>
            <span className="flex-1 min-w-0"><b className="text-sm block leading-snug">{x.title}</b><span className="text-xs text-mute block mt-0.5">{x.text}</span><span className="text-[10px] text-mute block mt-1">{ago(x.at)}</span></span>
            {!x.read && <span className="w-2 h-2 rounded-full bg-brand mt-2 shrink-0" aria-label="Belum dibaca" />}</button></li>) })}</ul>
        {!list.length && <p className="text-center text-sm text-mute py-8">Belum ada notifikasi.</p>}
        {canBrowser && <div className="px-4 py-3 border-t border-line bg-sky"><label className="flex items-center justify-between gap-3 text-xs font-bold cursor-pointer"><span>Notifikasi browser untuk pengingat sesi</span>
          <input type="checkbox" role="switch" className="w-4 h-4 accent-[#0b6ec5]" checked={!!s.prefs?.browserNotif && Notification.permission === 'granted'} onChange={toggleBrowser} /></label></div>}
      </div>}
    </div>
  )
}
