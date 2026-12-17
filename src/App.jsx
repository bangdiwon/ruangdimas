import { useEffect, useLayoutEffect, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from './firebase'
import Admin from './admin/Admin.jsx'
import { Home, Blog, About, Contact, Post, useHead } from './pages/Public.jsx'
import { Icon } from './icons.jsx'
import { EMAIL, WA_SHOW, waLink } from './lib'
import { usePath, nav, pending, internalNavs } from './router'

const TABS = [['/', 'home', 'Beranda'], ['/blog', 'news', 'Blog'], ['/tentang', 'bulb', 'Tentang'], ['/kontak', 'mail', 'Kontak']]

function NotFound() {
  useHead('Halaman tidak ditemukan — RuangDimas', 'Halaman yang Anda cari tidak ada.', null, { noindex: true })
  return <div className="wrap" style={{ padding: '60px 0' }}><h2 className="sec">404</h2><p className="mu">Halaman tidak ditemukan.</p><a href="/">← ke beranda</a></div>
}

export default function App() {
  const path = usePath()
  const [d, setD] = useState({ posts: [], writers: [] })
  const [loaded, setLoaded] = useState(false)
  const [err, setErr] = useState('')

  useLayoutEffect(() => { scrollTo(0, pending.y) }, [path])

  const adm = path === '/admin' || path.startsWith('/admin/')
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
  const clean = path.replace(/\/+$/, '') || '/'
  const m = /^\/blog\/([^/]+)$/.exec(clean)
  const slug = m && decodeURIComponent(m[1])
  const post = slug && d.posts.find(p => (p.slug || p.id) === slug || p.id === slug)
  const back = () => (internalNavs() > 0 ? history.back() : nav('/blog'))
  const pages = { '/': <Home d={d} />, '/blog': <Blog d={d} />, '/tentang': <About />, '/kontak': <Contact /> }
  const cur = slug ? '/blog' : clean
  let page
  if (slug) page = post ? <Post p={post} d={d} back={back} /> : loaded ? <NotFound /> : <div className="wrap" style={{ padding: '40px 0' }}><p className="mu mono">memuat…</p></div>
  else page = pages[clean] || <NotFound />

  return (
    <div>
      <nav><div className="wrap">
        <a href="/" className="logo" style={{ color: 'inherit', textDecoration: 'none' }}>Ruang<b>Dimas</b></a>
        <div className="links">{TABS.map(([k, , l]) => <a key={k} href={k} className={cur === k ? 'on' : ''}>{l}</a>)}</div>
      </div></nav>
      {err && <div className="wrap"><p className="err">{err}</p></div>}
      {page}
      <footer><div className="wrap">
        <div>© {new Date().getFullYear()} RuangDimas · Portal ide & teknologi</div>
        <div style={{ marginTop: 6 }}><a href={`mailto:${EMAIL}`}>{EMAIL}</a> · <a href={waLink()} target="_blank" rel="noopener noreferrer">WhatsApp {WA_SHOW}</a></div>
      </div></footer>
      {clean !== '/kontak' && <a className={'wa' + (slug ? ' nom' : '')} href={waLink()} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp"><Icon n="chat" size={24} /></a>}
      <div className="tabbar">{TABS.map(([k, i, l]) => <a key={k} href={k} className={cur === k ? 'on' : ''}><span><Icon n={i} size={20} /></span>{l}</a>)}</div>
    </div>
  )
}
