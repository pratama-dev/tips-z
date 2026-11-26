import { useStore } from './store.jsx'
import { Nav } from './ui.jsx'
import { ResetPassword } from './auth.jsx'
import { Login, Register, Jenjang, Home, Chat, Materi, Video, Poin, PoinOk, Profil, MentorAsk } from './user.jsx'
import { MDash, MMateri, MDompet, MKonsul, MSuspended } from './mentor.jsx'
import { ADash, AMentors, AWithdraw, AContent } from './admin.jsx'
const pages = { reset: ResetPassword, login: Login, register: Register, jenjang: Jenjang, home: Home, chat: Chat, materi: Materi, video: Video, poin: Poin, 'poin-ok': PoinOk, profil: Profil, mentor: MentorAsk,
  'm-dash': MDash, 'm-materi': MMateri, 'm-dompet': MDompet, 'm-konsul': MKonsul,
  'a-dash': ADash, 'a-mentor': AMentors, 'a-withdraw': AWithdraw, 'a-content': AContent }
export default function App() {
  const { s, me } = useStore()
  const mentorBlocked = s.role === 'mentor' && me.status !== 'Aktif' && s.page.startsWith('m-')
  const P = mentorBlocked ? MSuspended : (pages[s.page] || Login)
  const bare = ['login', 'register', 'jenjang', 'reset'].includes(s.page) && s.role === 'user'
  return <div className="min-h-screen">{!bare && <Nav />}<div key={s.page + s.mentorId} className="page-enter"><P /></div></div>
}
