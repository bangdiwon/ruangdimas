export const PAL = ['#22d3ee', '#0ea5e9', '#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#f87171']

export function Area({ data }) {
  const W = 560, H = 190, px = 30, py = 18, max = Math.max(2, ...data.map(d => d.v))
  const step = (W - px * 2) / (data.length - 1 || 1)
  const pts = data.map((d, i) => [px + i * step, H - py - (d.v / max) * (H - py * 2)])
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ')
  const area = `${line} L${pts[pts.length - 1][0]} ${H - py} L${pts[0][0]} ${H - py} Z`
  return (
    <svg viewBox={`0 0 ${W} ${H + 26}`} className="chart" role="img" aria-label="Grafik artikel per bulan">
      <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22d3ee" stopOpacity=".45" /><stop offset="1" stopColor="#22d3ee" stopOpacity="0" /></linearGradient></defs>
      {[0, 0.5, 1].map(t => <line key={t} x1={px} x2={W - px} y1={py + t * (H - py * 2)} y2={py + t * (H - py * 2)} stroke="#12405f" strokeDasharray="3 5" />)}
      <path d={area} fill="url(#ga)" />
      <path d={line} fill="none" stroke="#22d3ee" strokeWidth="3" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r="5" fill="#030f1c" stroke="#22d3ee" strokeWidth="2.5" />
          <text x={p[0]} y={p[1] - 12} textAnchor="middle" fontSize="12" fill="#e6f6ff">{data[i].v}</text>
          <text x={p[0]} y={H + 14} textAnchor="middle" fontSize="12" fill="#7fa8c4">{data[i].l}</text>
        </g>
      ))}
    </svg>
  )
}

export function Donut({ data, label }) {
  const tot = data.reduce((a, d) => a + d.v, 0), R = 60, C = 2 * Math.PI * R
  let off = 0
  return (
    <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
      <svg viewBox="0 0 160 160" width="170" height="170" role="img" aria-label={`Grafik ${label}`}>
        <circle cx="80" cy="80" r={R} fill="none" stroke="#041828" strokeWidth="22" />
        {tot > 0 && data.map((d, i) => {
          const len = (d.v / tot) * C
          const el = <circle key={i} cx="80" cy="80" r={R} fill="none" stroke={PAL[i % PAL.length]} strokeWidth="22" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} transform="rotate(-90 80 80)" />
          off += len
          return el
        })}
        <text x="80" y="82" textAnchor="middle" fontSize="28" fontWeight="700" fill="#e6f6ff">{tot}</text>
        <text x="80" y="100" textAnchor="middle" fontSize="11" fill="#7fa8c4">{label}</text>
      </svg>
      <div className="legend" style={{ flexDirection: 'column' }}>
        {data.map((d, i) => <span key={i}><i style={{ background: PAL[i % PAL.length] }} />{d.l} · {d.v}</span>)}
        {!tot && <span>Belum ada data</span>}
      </div>
    </div>
  )
}

export function HBars({ data, max = 100, unit = '' }) {
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {data.map((d, i) => (
        <div key={i}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>{d.l}</span><span className="mono mu">{d.v}{unit}</span></div>
          <div className="bar"><div style={{ width: Math.min(100, (d.v / max) * 100) + '%', background: PAL[i % PAL.length] }} /></div>
        </div>
      ))}
      {!data.length && <span className="mu">Belum ada data</span>}
    </div>
  )
}

export function Stack({ parts }) {
  const tot = parts.reduce((a, p) => a + p.v, 0) || 1
  return (
    <div>
      <div style={{ display: 'flex', height: 22, borderRadius: 11, overflow: 'hidden', background: '#041828' }}>
        {parts.map((p, i) => <div key={i} title={`${p.l}: ${p.v}`} style={{ width: (p.v / tot) * 100 + '%', background: p.c }} />)}
      </div>
      <div className="legend" style={{ marginTop: 10 }}>{parts.map((p, i) => <span key={i}><i style={{ background: p.c }} />{p.l} · {p.v}</span>)}</div>
    </div>
  )
}
