import { useState, useEffect } from 'react'
import { fmt, wr, EMAIL, WA_SHOW, PORTFOLIO, waLink } from '../lib'
import { Rich, headings } from '../render.jsx'

export function useHead(t, d, ld) {
  useEffect(() => {
    document.title = t
    document.querySelector('meta[name=description]')?.setAttribute('content', d || '')
    let s = document.getElementById('ld')
    if (!s) { s = document.createElement('script'); s.id = 'ld'; s.type = 'application/ld+json'; document.head.appendChild(s) }
    s.textContent = ld ? JSON.stringify(ld) : ''
  }, [t, d])
}
export const Av = ({ w }) => <span className="av">{w.name[0]}</span>
export const Rank = ({ n }) => <span className="lv">{n >= 5 ? 'MASTER' : n >= 3 ? 'PRO' : n >= 1 ? 'ROOKIE' : 'NEW'}</span>
const count = (posts, id) => posts.filter(p => p.author === id && p.status === 'publish').length
const pubCats = posts => [...new Set(posts.map(p => p.cat || 'Umum'))]

export const PortfolioBanner = () => (
  <div className="pb">
    <span style={{ fontSize: 22 }}>👨‍💻</span>
    <div><b>Ini adalah portofolio saya.</b><div className="mu">RuangDimas adalah bagian dari karya Dimas Pratama Adji. Lihat proyek lainnya di situs portofolio.</div></div>
    <a className="btn" href={PORTFOLIO} target="_blank" rel="noopener noreferrer">Buka Portofolio ↗</a>
  </div>
)

function Chips({ cats, sel, set }) {
  return (
    <div className="chips">
      <button className={'chip' + (!sel ? ' on' : '')} onClick={() => set('')}>Semua</button>
      {cats.map(c => <button key={c} className={'chip' + (sel === c ? ' on' : '')} onClick={() => set(c)}>{c}</button>)}
    </div>
  )
}

function PostCard({ p, d, open }) {
  const w = wr(d.writers, p.author)
  return (
    <div className="card h pc" style={{ cursor: 'pointer' }} onClick={() => open(p.id)}>
      <div className="thumb" style={p.img ? { backgroundImage: `url(${p.img})` } : {}} />
      <div className="pcb">
        <div><span className="cat">{p.cat || 'Umum'}</span><span className="mu mono" style={{ fontSize: 12 }}>{fmt(p.date)}</span></div>
        <h3>{p.title}</h3>
        <p className="mu ex" style={{ margin: '0 0 10px' }}>{(p.meta || p.content.replace(/[#*>-]/g, '').slice(0, 120)).slice(0, 130)}…</p>
        <div className="au"><Av w={w} />{w.name}<Rank n={count(d.posts, w.id)} /></div>
      </div>
    </div>
  )
}

export function Post({ p, d, back }) {
  const w = wr(d.writers, p.author), hs = headings(p.content)
  useHead(p.seoTitle || p.title, p.meta, {
    '@context': 'https://schema.org', '@type': 'Article', headline: p.title, articleSection: p.cat,
    datePublished: p.date, author: { '@type': 'Person', name: w.name },
  })
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <div className="wrap">
      <PortfolioBanner />
      <div className="pg">
        <article className="art">
          <a href="#blog" className="mono" onClick={e => { e.preventDefault(); back() }}>← kembali ke blog</a>
          <div style={{ marginTop: 14 }}><span className="cat">{p.cat || 'Umum'}</span></div>
          <h1 style={{ fontSize: 'clamp(30px,4vw,48px)' }}>{p.title}</h1>
          <div className="au"><Av w={w} />{w.name} · {w.role} · {fmt(p.date)}</div>
          {p.img && <div className="cov" role="img" aria-label={p.imgAlt} style={{ backgroundImage: `url(${p.img})` }} />}
          <Rich text={p.content} />
        </article>
        <aside className="side2">
          {hs.length > 0 && <div className="card toc"><b>Daftar Isi</b><div style={{ marginTop: 8 }}>{hs.map((h, i) => <a key={i} className={'l' + h.level} onClick={() => go(h.id)}>{h.text}</a>)}</div></div>}
          <div className="card"><div className="au"><Av w={w} /><b style={{ color: 'var(--tx)' }}>{w.name}</b><Rank n={count(d.posts, w.id)} /></div><p className="mu" style={{ margin: '8px 0 0' }}>{w.role}</p></div>
          <a className="card h" href={waLink(`Halo Dimas, saya baca artikel "${p.title}" di RuangDimas.`)} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: 'var(--tx)' }}>💬 Diskusi via WhatsApp<div className="mu">Ada pertanyaan soal tulisan ini?</div></a>
        </aside>
      </div>
    </div>
  )
}

export function Home({ d, open }) {
  const [cat, setCat] = useState('')
  useHead('RuangDimas — Portal Ide & Teknologi', 'Tempat mengumpulkan ide, artikel, dan catatan seputar teknologi.')
  const cats = pubCats(d.posts), ps = d.posts.filter(p => !cat || (p.cat || 'Umum') === cat).slice(0, 6)
  return (
    <div className="wrap">
      <div className="hero"><div>
        <span className="tag mono">● PORTAL IDE & TEKNOLOGI</span>
        <h1>Kumpulkan ide, tulis, dan bagikan <em>teknologi</em> yang menarik.</h1>
        <p className="mu" style={{ fontSize: 18, maxWidth: 620 }}>RuangDimas adalah tempat saya menyimpan ide, catatan, dan artikel seputar teknologi, AI, dan pengembangan web.</p>
        <button className="btn" onClick={() => (location.hash = 'blog')}>Baca Artikel →</button>{' '}
        <button className="btn s" onClick={() => (location.hash = 'tentang')}>Tentang Portal</button>
      </div><div className="orb"><i /><i /><i /><span /></div></div>
      <div className="stats">
        {[['Artikel', d.posts.length], ['Kategori', cats.length], ['Penulis', d.writers.length]].map(([a, b]) =>
          <div className="card" key={a}><div className="mu mono">{a}</div><div style={{ fontSize: 28, fontWeight: 700, color: 'var(--c)' }}>{b}</div></div>)}
      </div>
      <PortfolioBanner />
      <h2 className="sec">Artikel Terbaru</h2>
      <Chips cats={cats} sel={cat} set={setCat} />
      <div className="grid">{ps.map(p => <PostCard key={p.id} p={p} d={d} open={open} />)}</div>
      {!ps.length && <p className="mu">Belum ada artikel terbit.</p>}
    </div>
  )
}

export function Blog({ d, open }) {
  const [q, setQ] = useState(''), [cat, setCat] = useState('')
  useHead('Blog — RuangDimas', 'Kumpulan artikel teknologi, AI, dan ide dari RuangDimas.')
  const ps = d.posts.filter(p => (!cat || (p.cat || 'Umum') === cat) && (p.title + p.content).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="wrap">
      <PortfolioBanner />
      <h2 className="sec">Arsip Blog</h2>
      <input placeholder="🔍 Cari artikel…" value={q} onChange={e => setQ(e.target.value)} style={{ maxWidth: 460 }} />
      <Chips cats={pubCats(d.posts)} sel={cat} set={setCat} />
      <div className="grid">{ps.map(p => <PostCard key={p.id} p={p} d={d} open={open} />)}</div>
      {!ps.length && <p className="mu">Belum ada artikel{cat ? ` di kategori ${cat}` : ''}.</p>}
    </div>
  )
}

export function About() {
  useHead('Tentang — RuangDimas', 'Tentang RuangDimas, portal pengumpulan ide dan artikel teknologi.')
  return (
    <div className="wrap">
      <h2 className="sec">Tentang RuangDimas</h2>
      <p style={{ maxWidth: 760, fontSize: 18 }} className="mu">RuangDimas adalah portal pribadi untuk mengumpulkan ide dan menuliskannya menjadi artikel teknologi. Tulisan dikelompokkan per kategori, dioptimasi SEO, lalu dibagikan supaya mudah ditemukan lewat mesin pencari.</p>
      <div className="grid" style={{ marginTop: 24 }}>
        {[['💡', 'Kumpulkan Ide', 'Catat ide, riset, dan temuan teknologi sebelum terlupa.'], ['✍️', 'Olah Jadi Tulisan', 'Susun dengan heading yang jelas dan dukungan SEO ala Yoast.'], ['🚀', 'Bagikan', 'Terbitkan artikel agar bisa dibaca dan ditemukan banyak orang.']].map(x =>
          <div className="card h" key={x[1]}><div style={{ fontSize: 30 }}>{x[0]}</div><h3>{x[1]}</h3><p className="mu">{x[2]}</p></div>)}
      </div>
      <PortfolioBanner />
    </div>
  )
}

export function Contact() {
  const [f, setF] = useState({ n: '', m: '' })
  useHead('Kontak — RuangDimas', 'Hubungi Dimas lewat email atau WhatsApp.')
  const msg = `Halo Dimas, saya ${f.n || '(nama)'}.\n${f.m}`
  return (
    <div className="wrap">
      <h2 className="sec">Hubungi Saya</h2>
      <div className="cc">
        <a className="card h" href={`mailto:${EMAIL}`}><div style={{ fontSize: 28 }}>📧</div><h3>Email</h3><p className="mu" style={{ margin: 0 }}>{EMAIL}</p></a>
        <a className="card h" href={waLink()} target="_blank" rel="noopener noreferrer"><div style={{ fontSize: 28 }}>💬</div><h3>WhatsApp</h3><p className="mu" style={{ margin: 0 }}>{WA_SHOW} · ketuk untuk chat</p></a>
        <a className="card h" href={PORTFOLIO} target="_blank" rel="noopener noreferrer"><div style={{ fontSize: 28 }}>👨‍💻</div><h3>Portofolio</h3><p className="mu" style={{ margin: 0 }}>dimaspratamaadji.vercel.app</p></a>
      </div>
      <h2 className="sec">Kirim Pesan Cepat</h2>
      <div className="card" style={{ maxWidth: 720 }}>
        <label>NAMA</label><input value={f.n} onChange={e => setF({ ...f, n: e.target.value })} />
        <label>PESAN</label><textarea rows="5" value={f.m} onChange={e => setF({ ...f, m: e.target.value })} /><br /><br />
        <a className="btn" style={{ textDecoration: 'none', display: 'inline-block' }} href={waLink(msg)} target="_blank" rel="noopener noreferrer">Kirim via WhatsApp</a>{' '}
        <a className="btn s" style={{ textDecoration: 'none', display: 'inline-block' }} href={`mailto:${EMAIL}?subject=${encodeURIComponent('Pesan dari ' + f.n)}&body=${encodeURIComponent(f.m)}`}>Kirim via Email</a>
      </div>
    </div>
  )
}
