import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { collection, doc, getDoc, getDocs, setDoc, addDoc, deleteDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'
import { analyze, sc, words, wr, catList, DEFAULT_CATS } from '../lib'
import { useHead, Av, Rank } from '../pages/Public.jsx'
import Editor from './Editor.jsx'
import Dashboard from './Dashboard.jsx'
import { Icon } from '../icons.jsx'

function Login({ msg }) {
  const [e, setE] = useState(''), [p, setP] = useState(''), [er, setEr] = useState(msg || ''), [busy, setBusy] = useState(false)
  const go = async () => {
    setBusy(true); setEr('')
    try { await signInWithEmailAndPassword(auth, e, p) }
    catch { setEr('Email atau sandi salah.') }
    setBusy(false)
  }
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <div className="card" style={{ width: 340 }}>
        <div className="logo" style={{ textAlign: 'center', fontSize: 26 }}>Ruang<b>Dimas</b></div>
        <p className="mu mono" style={{ textAlign: 'center' }}>// area admin</p>
        <label>EMAIL</label><input type="email" value={e} onChange={x => setE(x.target.value)} />
        <label>SANDI</label><input type="password" value={p} onChange={x => setP(x.target.value)} onKeyDown={x => x.key === 'Enter' && go()} />
        {er && <p className="err">{er}</p>}<br />
        <button className="btn" style={{ width: '100%' }} disabled={busy} onClick={go}>{busy ? 'Memeriksa…' : 'Masuk'}</button><br /><br />
        <a href="/" style={{ fontSize: 13 }}>← ke situs</a>
      </div>
    </div>
  )
}

export default function Admin() {
  const [user, setUser] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(false)
  const [d, setD] = useState({ posts: [], writers: [] })
  const [v, setV] = useState('dash'), [ed, setEd] = useState(null), [nw, setNw] = useState(''), [fc, setFc] = useState('')
  useHead('Admin — RuangDimas', 'Area admin', null, { noindex: true })

  useEffect(() => onAuthStateChanged(auth, async u => {
    setUser(u)
    if (!u) return setIsAdmin(false)
    const s = await getDoc(doc(db, 'admins', u.uid))
    setIsAdmin(s.exists())
  }), [])

  const load = async () => {
    const [p, w] = await Promise.all([getDocs(collection(db, 'posts')), getDocs(collection(db, 'writers'))])
    setD({
      posts: p.docs.map(x => ({ id: x.id, ...x.data() })).sort((a, b) => (b.date || '').localeCompare(a.date || '')),
      writers: w.docs.map(x => ({ id: x.id, ...x.data() })),
    })
  }
  useEffect(() => { if (isAdmin) load() }, [isAdmin])

  if (user === undefined) return <div className="wrap"><p className="mu mono">memuat…</p></div>
  if (!user) return <Login />
  if (!isAdmin) return <Login msg={`Akun ${user.email} belum terdaftar sebagai admin (lihat README langkah 4).`} />

  const blank = () => ({ id: doc(collection(db, 'posts')).id, title: '', slug: '', kw: '', seoTitle: '', meta: '', img: '', imgAlt: '', cat: DEFAULT_CATS[0], author: d.writers[0]?.id || '', status: 'draft', date: new Date().toISOString().slice(0, 10), content: '' })
  const stat = w => {
    const ps = d.posts.filter(p => p.author === w.id), pb = ps.filter(p => p.status === 'publish')
    return { n: pb.length, tot: ps.length, avg: ps.length ? Math.round(ps.reduce((a, p) => a + analyze(p).s, 0) / ps.length) : 0, wc: ps.reduce((a, p) => a + words(p.content || ''), 0) }
  }
  const uniq = (s, id) => { const b = s || 'artikel'; let c = b, i = 2; while (d.posts.some(x => x.id !== id && x.slug === c)) c = b + '-' + i++; return c }
  const save = async p => { await setDoc(doc(db, 'posts', p.id), { ...p, slug: uniq(p.slug, p.id) }); await load(); setEd(null); setV('posts') }
  const del = async p => { if (confirm(`Hapus "${p.title || 'tanpa judul'}"?`)) { await deleteDoc(doc(db, 'posts', p.id)); load() } }
  const addWriter = async () => { if (!nw.trim()) return; await addDoc(collection(db, 'writers'), { name: nw.trim(), role: 'Kontributor' }); setNw(''); load() }
  const nav = (k, i, l) => <a className={v === k && !ed ? 'on' : ''} onClick={() => { setV(k); setEd(null) }}><span className="ic"><Icon n={i} /></span><span>{l}</span></a>

  return (
    <div className="adm">
      <div className="side">
        <div className="logo" style={{ padding: '6px 12px 16px' }}>Ruang<b>Dimas</b> <span className="lv">ADMIN</span></div>
        {nav('dash', 'grid', 'Dasbor')}{nav('posts', 'pen', 'Tulisan')}
        <a onClick={() => setEd(blank())}><span className="ic"><Icon n="plus" /></span><span>Baru</span></a>
        {nav('writers', 'users', 'Penulis')}
        <a href="/"><span className="ic"><Icon n="ext" /></span><span>Situs</span></a>
        <a onClick={() => signOut(auth)}><span className="ic"><Icon n="power" /></span><span>Keluar</span></a>
      </div>
      <div className="main">
        {ed ? <Editor key={ed.id} post={ed} d={d} onSave={save} /> :
          v === 'dash' ? (
            <div>
              <Dashboard d={d} edit={setEd} />
              {!d.writers.length && <div className="card" style={{ marginTop: 16 }}><b>Mulai dari sini</b><p className="mu">Tambahkan minimal satu penulis di menu Penulis, lalu buat artikel pertama.</p></div>}
            </div>
          ) : v === 'posts' ? (
            <div><h2>Semua Tulisan</h2>
              <select value={fc} onChange={e => setFc(e.target.value)} style={{ maxWidth: 260, marginBottom: 12 }}><option value="">Semua kategori</option>{catList(d.posts).map(c => <option key={c}>{c}</option>)}</select>
              <div className="card" style={{ overflowX: 'auto' }}><table>
                <thead><tr><th>JUDUL</th><th>KATEGORI</th><th>PENULIS</th><th>STATUS</th><th>SEO</th><th></th></tr></thead>
                <tbody>{d.posts.filter(p => !fc || (p.cat || 'Umum') === fc).map(p => { const s = analyze(p).s; return (
                  <tr key={p.id}><td>{p.title || '(tanpa judul)'}</td><td>{p.cat || 'Umum'}</td><td>{wr(d.writers, p.author).name}</td><td>{p.status}</td>
                    <td><i className={'dot ' + sc(s)} />{s}</td>
                    <td><button className="btn s" onClick={() => setEd(p)}>Edit</button> <button className="btn d" onClick={() => del(p)}>Hapus</button></td></tr>) })}</tbody>
              </table>{!d.posts.length && <p className="mu">Belum ada tulisan.</p>}</div>
            </div>
          ) : (
            <div><h2>Penulis & Indikator</h2>
              <div className="grid">{d.writers.map(w => { const s = stat(w); return (
                <div className="card" key={w.id}>
                  <div className="au"><Av w={w} /><b style={{ color: 'var(--tx)' }}>{w.name}</b><Rank n={s.n} /></div>
                  <p className="mu">{w.role}</p>
                  <div className="mono" style={{ fontSize: 12 }}>Terbit {s.n} · Total {s.tot} · {s.wc} kata</div>
                  <label>RATA² SKOR SEO</label><div className="bar"><div className={sc(s.avg)} style={{ width: s.avg + '%' }} /></div>
                </div>) })}</div>
              <div className="card" style={{ marginTop: 16, maxWidth: 420 }}><b>Tambah Penulis</b>
                <input placeholder="Nama penulis" value={nw} onChange={e => setNw(e.target.value)} style={{ margin: '10px 0' }} />
                <button className="btn" onClick={addWriter}>Tambah</button></div>
            </div>
          )}
      </div>
    </div>
  )
}
