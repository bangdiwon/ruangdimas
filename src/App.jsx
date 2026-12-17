import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from './firebase'
import Admin from './admin/Admin.jsx'
import { Home, Blog, About, Contact, Post } from './pages/Public.jsx'
import { Icon } from './icons.jsx'
import { EMAIL, WA_SHOW, waLink } from './lib'

const get = () => (location.hash || '#beranda').slice(1)
const isPost = r => r.startsWith('artikel-')
const TABS = [['beranda', 'home', 'Beranda'], ['blog', 'news', 'Blog'], ['tentang', 'bulb', 'Tentang'], ['kontak', 'mail', 'Kontak']]

export default function App() {
  const [r, setR] = useState(get)
  const [d, setD] = useState({ posts: [], writers: [] })
  const [loaded, setLoaded] = useState(false)
  const [err, setErr] = useState('')
  const prev = useRef(get()), pos = useRef({}), nav = useRef(0), nextY = useRef(0)

  useEffect(() => {
    const f = () => {
      const n = get()
      pos.current[prev.current] = window.scrollY
      // kembali dari artikel ke daftar: pulihkan posisi scroll; selain itu mulai dari atas
      nextY.current = isPost(prev.current) && !isPost(n) ? pos.current[n] || 0 : 0
      prev.current = n; nav.current++
      setR(n)
    }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  useLayoutEffect(() => { scrollTo(0, nextY.current) }, [r])

  const adm = r === 'admin'
  useEffect(() => {
    if (adm) return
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
      setLoaded(true)
    })()
  }, [adm])

  if (adm) return <Admin />
  const pid = isPost(r) ? r.slice(8) : null
  const post = pid && d.posts.find(p => p.id === pid)
  const back = () => (nav.current > 0 ? history.back() : (location.hash = 'blog'))
  const pages = { beranda: <Home d={d} />, blog: <Blog d={d} />, tentang: <About />, kontak: <Contact /> }
  const cur = pid ? 'blog' : TABS.some(t => t[0] === r) ? r : 'beranda'

  return (
    <div>
      <nav><div className="wrap">
        <div className="logo" onClick={() => (location.hash = 'beranda')}>Ruang<b>Dimas</b></div>
        <div className="links">{TABS.map(([k, , l]) => <a key={k} href={'#' + k} className={cur === k ? 'on' : ''}>{l}</a>)}</div>
      </div></nav>
      {err && <div className="wrap"><p className="err">{err}</p></div>}
      {pid
        ? post ? <Post p={post} d={d} back={back} />
          : <div className="wrap" style={{ padding: '40px 0' }}>{loaded ? <><p className="mu">Artikel tidak ditemukan atau belum terbit.</p><a href="#blog">← ke daftar artikel</a></> : <p className="mu mono">memuat…</p>}</div>
        : pages[r] || pages.beranda}
      <footer><div className="wrap">
        <div>© {new Date().getFullYear()} RuangDimas · Portal ide & teknologi</div>
        <div style={{ marginTop: 6 }}><a href={`mailto:${EMAIL}`}>{EMAIL}</a> · <a href={waLink()} target="_blank" rel="noopener noreferrer">WhatsApp {WA_SHOW}</a></div>
      </div></footer>
      {r !== 'kontak' && <a className={'wa' + (pid ? ' nom' : '')} href={waLink()} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp"><Icon n="chat" size={24} /></a>}
      <div className="tabbar">{TABS.map(([k, i, l]) => <a key={k} href={'#' + k} className={cur === k ? 'on' : ''}><span><Icon n={i} size={20} /></span>{l}</a>)}</div>
    </div>
  )
}
