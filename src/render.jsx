import { slugify } from './lib'

export const hid = t => 'h-' + slugify(t)
export const headings = text =>
  (text || '').split('\n').map(l => /^(#{2,4})\s+(.*)$/.exec(l)).filter(Boolean).map(m => ({ level: m[1].length, text: m[2], id: hid(m[2]) }))

function inline(s) {
  const out = [], re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g
  let last = 0, m, i = 0
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index))
    const t = m[0]
    if (t.startsWith('**')) out.push(<strong key={i++}>{t.slice(2, -2)}</strong>)
    else if (t.startsWith('*')) out.push(<em key={i++}>{t.slice(1, -1)}</em>)
    else { const x = /\[([^\]]+)\]\(([^)]+)\)/.exec(t); out.push(<a key={i++} href={x[2]} target="_blank" rel="noopener noreferrer">{x[1]}</a>) }
    last = m.index + t.length
  }
  if (last < s.length) out.push(s.slice(last))
  return out
}

export function Rich({ text }) {
  const out = []; let para = [], list = [], quote = [], n = 0
  const flush = () => {
    if (para.length) { out.push(<p key={n++}>{inline(para.join(' '))}</p>); para = [] }
    if (list.length) { out.push(<ul key={n++}>{list.map((x, i) => <li key={i}>{inline(x)}</li>)}</ul>); list = [] }
    if (quote.length) { out.push(<blockquote key={n++}>{inline(quote.join(' '))}</blockquote>); quote = [] }
  }
  ;(text || '').split('\n').forEach(l => {
    const h = /^(#{2,4})\s+(.*)$/.exec(l)
    if (!l.trim()) flush()
    else if (h) { flush(); const T = 'h' + h[1].length; out.push(<T key={n++} id={hid(h[2])}>{h[2]}</T>) }
    else if (/^[-*]\s+/.test(l)) { if (para.length || quote.length) flush(); list.push(l.replace(/^[-*]\s+/, '')) }
    else if (/^>\s?/.test(l)) { if (para.length || list.length) flush(); quote.push(l.replace(/^>\s?/, '')) }
    else { if (list.length || quote.length) flush(); para.push(l) }
  })
  flush()
  return out
}
