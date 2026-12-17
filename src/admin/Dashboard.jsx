import { analyze, wr, catList, fmt } from '../lib'
import { Icon } from '../icons.jsx'
import { Area, Donut, HBars, Stack } from './Charts.jsx'

const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export default function Dashboard({ d, edit }) {
  const pub = d.posts.filter(p => p.status === 'publish'), draft = d.posts.length - pub.length
  const scores = d.posts.map(p => analyze(p).s)
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0
  const months = Array.from({ length: 6 }, (_, i) => {
    const t = new Date(); t.setDate(1); t.setMonth(t.getMonth() - (5 - i))
    const k = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}`
    return { l: MN[t.getMonth()], v: d.posts.filter(p => (p.date || '').startsWith(k)).length }
  })
  const cats = catList(d.posts).map(c => ({ l: c, v: d.posts.filter(p => (p.cat || 'Umum') === c).length })).filter(x => x.v)
  if (d.posts.some(p => !p.cat)) cats.push({ l: 'Umum', v: d.posts.filter(p => !p.cat).length })
  const good = scores.filter(s => s >= 75).length, mid = scores.filter(s => s >= 45 && s < 75).length, low = scores.filter(s => s < 45).length
  const writers = d.writers.map(w => ({ l: w.name, v: d.posts.filter(p => p.author === w.id).length })).sort((a, b) => b.v - a.v)
  const kpi = [['news', 'Terbit', pub.length], ['pen', 'Draf', draft], ['tag', 'Kategori', cats.length], ['target', 'Rata² SEO', avg]]

  return (
    <div>
      <h2>Dasbor</h2>
      <div className="dg">
        {kpi.map(([i, l, v]) => <div className="card kpi s3" key={l}><i><Icon n={i} size={22} /></i><div><div className="mu mono" style={{ fontSize: 12 }}>{l}</div><b>{v}</b></div></div>)}
        <div className="card s8"><b>Artikel per bulan</b><div className="mu" style={{ fontSize: 12, marginBottom: 6 }}>6 bulan terakhir</div><Area data={months} /></div>
        <div className="card s4"><b>Artikel per kategori</b><div style={{ marginTop: 10 }}><Donut data={cats} label="artikel" /></div></div>
        <div className="card s4"><b>Kesehatan SEO</b><div className="mu" style={{ fontSize: 12, margin: '2px 0 14px' }}>Sebaran skor semua artikel</div>
          <Stack parts={[{ l: 'Baik (≥75)', v: good, c: '#34d399' }, { l: 'Cukup', v: mid, c: '#fbbf24' }, { l: 'Perlu perbaikan', v: low, c: '#f87171' }]} /></div>
        <div className="card s4"><b>Produktivitas penulis</b><div className="mu" style={{ fontSize: 12, margin: '2px 0 14px' }}>Jumlah artikel</div>
          <HBars data={writers} max={Math.max(1, ...writers.map(w => w.v))} /></div>
        <div className="card s4"><b>Terbaru</b>
          <div style={{ marginTop: 8 }}>{d.posts.slice(0, 5).map(p => (
            <div key={p.id} className="chk" style={{ alignItems: 'center', justifyContent: 'space-between', gap: 8, cursor: 'pointer' }} onClick={() => edit(p)}>
              <span style={{ minWidth: 0 }}><i className={'dot ' + (p.status === 'publish' ? 'g' : 'o')} />{p.title || '(tanpa judul)'}<div className="mu" style={{ fontSize: 11, marginLeft: 17 }}>{p.cat || 'Umum'} · {wr(d.writers, p.author).name} · {fmt(p.date)}</div></span>
            </div>))}
            {!d.posts.length && <span className="mu">Belum ada artikel.</span>}</div></div>
      </div>
    </div>
  )
}
