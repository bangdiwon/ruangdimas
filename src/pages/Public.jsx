import { useState, useEffect } from 'react'
import { fmt, wr, EMAIL, WA_SHOW, PORTFOLIO, waLink } from '../lib'
import { Rich, headings } from '../render.jsx'
import { Icon } from '../icons.jsx'
import { nav } from '../router'

const meta = (attr, key, val) => {
  let m = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!val) { m && m.remove(); return }
  if (!m) { m = document.createElement('meta'); m.setAttribute(attr, key); document.head.appendChild(m) }
  m.setAttribute('content', val)
}
export function useHead(t, d, ld, o = {}) {
  useEffect(() => {
    const url = location.origin + location.pathname
    document.title = t
    meta('name', 'description', d || '')
    meta('name', 'robots', o.noindex ? 'noindex,nofollow' : 'index,follow')
    meta('property', 'og:title', t); meta('property', 'og:description', d || '')
    meta('property', 'og:url', url); meta('property', 'og:type', o.type || 'website')
    meta('property', 'og:site_name', 'RuangDimas'); meta('property', 'og:image', o.img || '')
    meta('name', 'twitter:card', o.img ? 'summary_large_image' : 'summary')
    let c = document.head.querySelector('link[rel=canonical]')
    if (!c) { c = document.createElement('link'); c.rel = 'canonical'; document.head.appendChild(c) }
    c.href = url
    let s = document.getElementById('ld')
    if (!s) { s = document.createElement('script'); s.id = 'ld'; s.type = 'application/ld+json'; document.head.appendChild(s) }
    s.textContent = ld ? JSON.stringify(ld) : ''
  }, [t, d, o.img])
}
export const Av = ({ w }) => <span className="av">{w.name[0]}</span>
export const Rank = ({ n }) => <span className="lv">{n >= 5 ? 'MASTER' : n >= 3 ? 'PRO' : n >= 1 ? 'ROOKIE' : 'NEW'}</span>
const count = (posts, id) => posts.filter(p => p.author === id && p.status === 'publish').length
const pubCats = posts => [...new Set(posts.map(p => p.cat || 'Umum'))]

export const PortfolioBanner = () => (
  <div className="pb">
    <span className="pbi"><Icon n="code" size={26} /></span>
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

function PostCard({ p, d }) {
  const w = wr(d.writers, p.author)
  return (
    <a className="card h pc" href={'/blog/' + (p.slug || p.id)}>
      <div className="thumb" style={p.img ? { backgroundImage: `url(${p.img})` } : {}} />
      <div className="pcb">
        <div><span className="cat">{p.cat || 'Umum'}</span><span className="mu mono" style={{ fontSize: 12 }}>{fmt(p.date)}</span></div>
        <h3>{p.title}</h3>
        <p className="mu ex" style={{ margin: '0 0 10px' }}>{(p.meta || p.content.replace(/[#*>-]/g, '').slice(0, 120)).slice(0, 130)}…</p>
        <div className="au"><Av w={w} />{w.name}<Rank n={count(d.posts, w.id)} /></div>
      </div>
    </a>
  )
}

export function Post({ p, d, back }) {
  const w = wr(d.writers, p.author), hs = headings(p.content)
  const desc = p.meta || p.content.replace(/[#*>\[\]()-]/g, '').replace(/\s+/g, ' ').slice(0, 155)
  const img = p.img && !p.img.startsWith('data:') ? p.img : ''
  useHead(p.seoTitle || p.title, desc, {
    '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: desc, articleSection: p.cat,
    datePublished: p.date, dateModified: p.date, author: { '@type': 'Person', name: w.name },
    publisher: { '@type': 'Organization', name: 'RuangDimas' }, mainEntityOfPage: location.origin + location.pathname, ...(img && { image: img }),
  }, { type: 'article', img })
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <div className="wrap">
      <div className="pg">
        <article className="art">
          <a href="/blog" className="mono" onClick={e => { e.preventDefault(); back() }}>← kembali</a>
          <div style={{ marginTop: 14 }}><span className="cat">{p.cat || 'Umum'}</span></div>
          <h1 style={{ fontSize: 'clamp(30px,4vw,48px)' }}>{p.title}</h1>
          <div className="au"><Av w={w} />{w.name} · {w.role} · {fmt(p.date)}</div>
          {p.img && <div className="cov" role="img" aria-label={p.imgAlt} style={{ backgroundImage: `url(${p.img})` }} />}
          {hs.length > 0 && <details className="card toc toc-m"><summary>Daftar Isi</summary>{hs.map((h, i) => <a key={i} className={'l' + h.level} onClick={() => go(h.id)}>{h.text}</a>)}</details>}
          <Rich text={p.content} />
        </article>
        <aside className="side2">
          {hs.length > 0 && <div className="card toc"><b>Daftar Isi</b><div style={{ marginTop: 8 }}>{hs.map((h, i) => <a key={i} className={'l' + h.level} onClick={() => go(h.id)}>{h.text}</a>)}</div></div>}
          <div className="card"><div className="au"><Av w={w} /><b style={{ color: 'var(--tx)' }}>{w.name}</b><Rank n={count(d.posts, w.id)} /></div><p className="mu" style={{ margin: '8px 0 0' }}>{w.role}</p></div>
          <a className="card h" href={waLink(`Halo Dimas, saya baca artikel "${p.title}" di RuangDimas.`)} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: 'var(--tx)' }}><Icon n="chat" size={18} /> Diskusi via WhatsApp<div className="mu">Ada pertanyaan soal tulisan ini?</div></a>
        </aside>
      </div>
    </div>
  )
}

export function Home({ d }) {
  const [cat, setCat] = useState('')
  useHead('RuangDimas — Portal Ide & Teknologi', 'Tempat mengumpulkan ide, artikel, dan catatan seputar teknologi.')
  const cats = pubCats(d.posts), ps = d.posts.filter(p => !cat || (p.cat || 'Umum') === cat).slice(0, 6)
  return (
    <div className="wrap">
      <div className="hero"><div>
        <span className="tag mono">● PORTAL IDE & TEKNOLOGI</span>
        <h1>Kumpulkan ide, tulis, dan bagikan <em>teknologi</em> yang menarik.</h1>
        <p className="mu" style={{ fontSize: 18, maxWidth: 620 }}>RuangDimas adalah tempat saya menyimpan ide, catatan, dan artikel seputar teknologi, AI, dan pengembangan web.</p>
        <div className="btns" style={{ marginTop: 18 }}>
          <button className="btn" onClick={() => nav('/blog')}>Baca Artikel →</button>
          <button className="btn s" onClick={() => nav('/tentang')}>Tentang Portal</button>
        </div>
      </div><div className="orb"><i /><i /><i /><span /></div></div>
      <div className="stats">
        {[['Artikel', d.posts.length], ['Kategori', cats.length], ['Penulis', d.writers.length]].map(([a, b]) =>
          <div className="card" key={a}><div className="mu mono">{a}</div><div style={{ fontSize: 28, fontWeight: 700, color: 'var(--c)' }}>{b}</div></div>)}
      </div>
      <PortfolioBanner />
      <h2 className="sec">Artikel Terbaru</h2>
      <Chips cats={cats} sel={cat} set={setCat} />
      <div className="grid">{ps.map(p => <PostCard key={p.id} p={p} d={d} />)}</div>
      {!ps.length && <p className="mu">Belum ada artikel terbit.</p>}
    </div>
  )
}

export function Blog({ d }) {
  const [q, setQ] = useState(''), [cat, setCat] = useState('')
  useHead('Blog — RuangDimas', 'Kumpulan artikel teknologi, AI, dan ide dari RuangDimas.')
  const ps = d.posts.filter(p => (!cat || (p.cat || 'Umum') === cat) && (p.title + p.content).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="wrap">
      <h2 className="sec">Arsip Blog</h2>
      <input placeholder="Cari artikel…" value={q} onChange={e => setQ(e.target.value)} style={{ maxWidth: 460 }} />
      <Chips cats={pubCats(d.posts)} sel={cat} set={setCat} />
      <div className="grid">{ps.map(p => <PostCard key={p.id} p={p} d={d} />)}</div>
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
        {[['bulb', 'Kumpulkan Ide', 'Catat ide, riset, dan temuan teknologi sebelum terlupa.'], ['pen', 'Olah Jadi Tulisan', 'Susun dengan heading yang jelas dan dukungan SEO ala Yoast.'], ['share', 'Bagikan', 'Terbitkan artikel agar bisa dibaca dan ditemukan banyak orang.']].map(x =>
          <div className="card h" key={x[1]}><div className="ci"><Icon n={x[0]} size={30} /></div><h3>{x[1]}</h3><p className="mu">{x[2]}</p></div>)}
      </div>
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
        <a className="card h" href={`mailto:${EMAIL}`}><div className="ci"><Icon n="mail" size={28} /></div><h3>Email</h3><p className="mu" style={{ margin: 0 }}>{EMAIL}</p></a>
        <a className="card h" href={waLink()} target="_blank" rel="noopener noreferrer"><div className="ci"><Icon n="chat" size={28} /></div><h3>WhatsApp</h3><p className="mu" style={{ margin: 0 }}>{WA_SHOW} · ketuk untuk chat</p></a>
      </div>
      <h2 className="sec">Kirim Pesan Cepat</h2>
      <div className="card" style={{ maxWidth: 720 }}>
        <label>NAMA</label><input value={f.n} onChange={e => setF({ ...f, n: e.target.value })} />
        <label>PESAN</label><textarea rows="5" value={f.m} onChange={e => setF({ ...f, m: e.target.value })} />
        <div className="btns stack" style={{ marginTop: 18 }}>
          <a className="btn" href={waLink(msg)} target="_blank" rel="noopener noreferrer">Kirim via WhatsApp</a>
          <a className="btn s" href={`mailto:${EMAIL}?subject=${encodeURIComponent('Pesan dari ' + f.n)}&body=${encodeURIComponent(f.m)}`}>Kirim via Email</a>
        </div>
      </div>
    </div>
  )
}
