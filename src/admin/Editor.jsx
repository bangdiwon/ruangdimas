import { useMemo, useRef, useState } from 'react'
import { analyze, sc, words, slugify, uploadImage, wr, catList } from '../lib'
import { Av } from '../pages/Public.jsx'
import { Icon } from '../icons.jsx'
import { Rich, headings } from '../render.jsx'

export default function Editor({ post, d, onSave }) {
  const [p, setP] = useState(post)
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [tab, setTab] = useState('tulis')
  const cats = catList(d.posts)
  const [custom, setCustom] = useState(!!post.cat && !cats.includes(post.cat))
  const ta = useRef(null)
  const set = (k, v) => setP(o => ({ ...o, [k]: v }))
  const a = useMemo(() => analyze(p), [p])
  const hs = useMemo(() => headings(p.content), [p.content])
  const w = wr(d.writers, p.author)
  const T = p.seoTitle || p.title
  const isNew = !post.title

  const edit = fn => {
    const el = ta.current, r = fn(p.content, el.selectionStart, el.selectionEnd)
    set('content', r.v)
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(r.s, r.e) })
  }
  const wrap = (x, y, ph) => edit((v, s, e) => { const t = v.slice(s, e) || ph; return { v: v.slice(0, s) + x + t + y + v.slice(e), s: s + x.length, e: s + x.length + t.length } })
  const line = prefix => edit((v, s, e) => {
    const ls = v.lastIndexOf('\n', s - 1) + 1; let le = v.indexOf('\n', e); if (le < 0) le = v.length
    const seg = v.slice(ls, le).split('\n').map(l => prefix + l.replace(/^(#{1,6}\s+|[-*]\s+|>\s?)/, '')).join('\n')
    return { v: v.slice(0, ls) + seg + v.slice(le), s: ls, e: ls + seg.length }
  })
  const tools = [['H2', () => line('## '), 'Heading 2 (subjudul utama)'], ['H3', () => line('### '), 'Heading 3'], ['H4', () => line('#### '), 'Heading 4'], ['¶', () => line(''), 'Paragraf biasa'],
    ['B', () => wrap('**', '**', 'tebal'), 'Tebal'], ['I', () => wrap('*', '*', 'miring'), 'Miring'], ['•', () => line('- '), 'Daftar'], ['“”', () => line('> '), 'Kutipan'], ['Link', () => wrap('[', '](https://)', 'teks tautan'), 'Tautan']]

  const onFile = async e => {
    const f = e.target.files[0]; if (!f) return
    setBusy(true); setErr('')
    try { set('img', await uploadImage(f)) } catch { setErr('Unggah foto gagal. Periksa pengaturan Storage / ukuran file.') }
    setBusy(false)
  }
  const submit = async status => {
    if (!p.title.trim()) return setErr('Judul wajib diisi.')
    if (!p.author) return setErr('Tambahkan penulis dulu di menu Penulis.')
    if (!p.cat.trim()) return setErr('Pilih atau isi kategori.')
    setBusy(true); setErr('')
    try { await onSave({ ...p, cat: p.cat.trim(), slug: p.slug || slugify(p.title), status }) }
    catch { setErr('Gagal menyimpan. Periksa Firestore Rules dan koneksi.'); setBusy(false) }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>{isNew ? 'Tulisan Baru' : 'Edit Tulisan'}</h2>
        <div><button className="btn s" disabled={busy} onClick={() => submit('draft')}>Simpan Draf</button>{' '}
          <button className="btn" disabled={busy} onClick={() => submit('publish')}>Terbitkan</button></div>
      </div>
      {err && <p className="err">{err}</p>}
      <div className="ed" style={{ marginTop: 14 }}>
        <div style={{ minWidth: 0 }}>
          <input placeholder="Judul artikel…" value={p.title} style={{ fontSize: 22, fontWeight: 700 }}
            onChange={e => { set('title', e.target.value); if (isNew) set('slug', slugify(e.target.value)) }} />
          <div className="seg" style={{ marginTop: 14 }}>
            <button className={tab === 'tulis' ? 'on' : ''} onClick={() => setTab('tulis')}><Icon n="pen" size={15} /> Tulis</button>
            <button className={tab === 'lihat' ? 'on' : ''} onClick={() => setTab('lihat')}><Icon n="eye" size={15} /> Pratinjau</button>
          </div>
          {tab === 'tulis' ? <>
            <div className="tbar" role="toolbar" aria-label="Format teks">
              {tools.map(([l, f, t]) => <button key={l} type="button" title={t} aria-label={t} onClick={f}>{l}</button>)}
            </div>
            <textarea ref={ta} rows="16" value={p.content} onChange={e => set('content', e.target.value)} placeholder="Tulis isi artikel. Blok kata lalu klik H2 / H3 untuk menjadikannya heading." />
            <div className="mu mono" style={{ fontSize: 12 }}>{words(p.content)} kata</div>
          </> : (
            <div className="pv"><div className="art"><h1 style={{ fontSize: 34, marginTop: 0 }}>{p.title || 'Judul artikel'}</h1>
              {p.img && <div className="cov" style={{ backgroundImage: `url(${p.img})` }} />}
              <Rich text={p.content || 'Belum ada isi.'} /></div></div>
          )}
          <div className="card" style={{ marginTop: 14 }}><b>Yoast-style SEO</b>
            <label>KATA KUNCI FOKUS</label><input value={p.kw} onChange={e => set('kw', e.target.value)} />
            <label>JUDUL SEO</label><input value={p.seoTitle} placeholder={p.title} onChange={e => set('seoTitle', e.target.value)} />
            <label>SLUG</label><input value={p.slug} onChange={e => set('slug', slugify(e.target.value))} />
            <label>META DESCRIPTION</label><textarea rows="3" value={p.meta} onChange={e => set('meta', e.target.value)} />
            <label>PRATINJAU GOOGLE</label>
            <div className="snip"><b>{T.slice(0, 60) || 'Judul'}</b><u>{location.host} › blog › {p.slug}</u><p>{p.meta.slice(0, 156) || 'Meta description belum diisi.'}</p></div>
          </div>
        </div>
        <div style={{ minWidth: 0 }}>
          <div className="card"><b>Skor SEO</b>
            <span className="mono" style={{ float: 'right' }}><i className={'dot ' + sc(a.s)} />{a.s}/100</span>
            <div className="bar" style={{ margin: '10px 0' }}><div className={sc(a.s)} style={{ width: a.s + '%' }} /></div>
            {a.L.map((x, i) => <div className="chk" key={i}><i className={'dot ' + x[0]} />{x[1]}</div>)}
          </div>
          <div className="card" style={{ marginTop: 14 }}><b>Kategori</b>
            <label>PILIH KATEGORI</label>
            <select value={custom ? '__new' : p.cat} onChange={e => { if (e.target.value === '__new') { setCustom(true); set('cat', '') } else { setCustom(false); set('cat', e.target.value) } }}>
              {cats.map(c => <option key={c} value={c}>{c}</option>)}<option value="__new">+ Kategori baru…</option>
            </select>
            {custom && <input style={{ marginTop: 8 }} placeholder="Nama kategori baru" value={p.cat} onChange={e => set('cat', e.target.value)} />}
          </div>
          <div className="card" style={{ marginTop: 14 }}><b>Struktur Heading</b>
            <div style={{ marginTop: 8 }}>{hs.map((h, i) => <div key={i} className="chk" style={{ paddingLeft: (h.level - 2) * 16 }}><span className="lv" style={{ marginRight: 8 }}>H{h.level}</span>{h.text}</div>)}
              {!hs.length && <span className="mu" style={{ fontSize: 13 }}>Belum ada heading. Blok satu baris lalu klik tombol H2 atau H3.</span>}</div>
          </div>
          <div className="card" style={{ marginTop: 14 }}><b>Gambar Unggulan</b>
            {p.img && <div className="thumb" style={{ backgroundImage: `url(${p.img})`, marginTop: 10 }} />}
            <label>UNGGAH FOTO</label><input type="file" accept="image/*" onChange={onFile} />
            <label>TEKS ALT</label><input value={p.imgAlt} onChange={e => set('imgAlt', e.target.value)} />
          </div>
          <div className="card" style={{ marginTop: 14 }}><b>Penulis</b>
            <label>PENULIS</label>
            <select value={p.author} onChange={e => set('author', e.target.value)}>{d.writers.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
            <div className="au" style={{ marginTop: 10 }}><Av w={w} />{w.role}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
