import { useEffect, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from './firebase'
import Admin from './admin/Admin.jsx'
import { Home, Blog, About, Contact, Post } from './pages/Public.jsx'
import { EMAIL, WA_SHOW, waLink } from './lib'

const get = () => (location.hash || '#beranda').slice(1)
const TABS = [['beranda', '🏠', 'Beranda'], ['blog', '📰', 'Blog'], ['tentang', '💡', 'Tentang'], ['kontak', '✉️', 'Kontak']]

export default function App() {
  const [r, setR] = useState(get)
  const [open, setOpen] = useState(null)
  const [d, setD] = useState({ posts: [], writers: [] })
  const [err, setErr] = useState('')

  useEffect(() => {
    const f = () => { setR(get()); setOpen(null); scrollTo(0, 0) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])

  useEffect(() => {
    if (r === 'admin') return
    ;(async () => {
      try {
        const [p, w] = await Promise.all([
          getDocs(query(collection(db, 'posts'), where('status', '==', 'publish'))),
          getDocs(collection(db, 'writers')),
        ])
        setD({
          posts: p.docs.map(x => ({ id: x.id, ...x.data() })).sort((a, b) => b.date.localeCompare(a.date)),
          writers: w.docs.map(x => ({ id: x.id, ...x.data() })),
        })
        setErr('')
      } catch (e) { setErr('Gagal memuat data. Periksa file .env dan Firestore Rules.') }
    })()
  }, [r])

  if (r === 'admin') return <Admin />
  const post = open && d.posts.find(p => p.id === open)
  const pages = { beranda: <Home d={d} open={setOpen} />, blog: <Blog d={d} open={setOpen} />, tentang: <About />, kontak: <Contact /> }
  const cur = TABS.some(t => t[0] === r) ? r : 'beranda'

  return (
    <div>
      <nav><div className="wrap">
        <div className="logo" onClick={() => (location.hash = 'beranda')}>Ruang<b>Dimas</b></div>
        <div className="links">{TABS.map(([k, , l]) => <a key={k} href={'#' + k} className={cur === k ? 'on' : ''}>{l}</a>)}</div>
      </div></nav>
      {err && <div className="wrap"><p className="err">{err}</p></div>}
      {post ? <Post p={post} d={d} back={() => setOpen(null)} /> : pages[r] || pages.beranda}
      <footer><div className="wrap">
        <div>© {new Date().getFullYear()} RuangDimas · Portal ide & teknologi</div>
        <div style={{ marginTop: 6 }}><a href={`mailto:${EMAIL}`}>{EMAIL}</a> · <a href={waLink()} target="_blank" rel="noopener noreferrer">WhatsApp {WA_SHOW}</a></div>
      </div></footer>
      <a className="wa" href={waLink()} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp">💬</a>
      <div className="tabbar">{TABS.map(([k, i, l]) => <a key={k} href={'#' + k} className={cur === k ? 'on' : ''}><span>{i}</span>{l}</a>)}</div>
    </div>
  )
}
