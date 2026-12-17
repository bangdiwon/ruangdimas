// Menyuntikkan judul, meta description, canonical, Open Graph, JSON-LD, dan isi artikel ke HTML
// sehingga Google (dan pratinjau tautan WhatsApp/sosial media) bisa membacanya tanpa menjalankan JavaScript.
import { esc, originOf, published, writer } from './_fs.js'

const PAGES = {
  blog: { title: 'Blog — RuangDimas', desc: 'Kumpulan artikel teknologi, AI, dan ide dari RuangDimas.', path: '/blog' },
  tentang: { title: 'Tentang — RuangDimas', desc: 'Tentang RuangDimas, portal pengumpulan ide dan artikel teknologi.', path: '/tentang' },
  kontak: { title: 'Kontak — RuangDimas', desc: 'Hubungi Dimas lewat email atau WhatsApp.', path: '/kontak' },
}
const inl = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>')

function md(text) {
  const out = []; let para = [], list = [], quote = []
  const flush = () => {
    if (para.length) out.push(`<p>${inl(para.join(' '))}</p>`)
    if (list.length) out.push(`<ul>${list.map(x => `<li>${inl(x)}</li>`).join('')}</ul>`)
    if (quote.length) out.push(`<blockquote>${inl(quote.join(' '))}</blockquote>`)
    para = []; list = []; quote = []
  }
  for (const l of String(text || '').split('\n')) {
    const h = /^(#{2,4})\s+(.*)$/.exec(l)
    if (!l.trim()) flush()
    else if (h) { flush(); out.push(`<h${h[1].length}>${inl(h[2])}</h${h[1].length}>`) }
    else if (/^[-*]\s+/.test(l)) { if (para.length || quote.length) flush(); list.push(l.replace(/^[-*]\s+/, '')) }
    else if (/^>\s?/.test(l)) { if (para.length || list.length) flush(); quote.push(l.replace(/^>\s?/, '')) }
    else { if (list.length || quote.length) flush(); para.push(l) }
  }
  flush()
  return out.join('')
}

function render(html, o, origin) {
  const url = origin + o.path
  const tags = [
    `<title>${esc(o.title)}</title>`,
    `<meta name="description" content="${esc(o.desc)}">`,
    `<meta name="robots" content="index,follow">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="${o.type || 'website'}">`,
    `<meta property="og:title" content="${esc(o.title)}">`,
    `<meta property="og:description" content="${esc(o.desc)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:site_name" content="RuangDimas">`,
    o.img ? `<meta property="og:image" content="${esc(o.img)}">` : '',
    `<meta name="twitter:card" content="${o.img ? 'summary_large_image' : 'summary'}">`,
    o.ld ? `<script type="application/ld+json" id="ld">${JSON.stringify(o.ld).replace(/</g, '\\u003c')}</script>` : '',
  ].join('\n')
  return html.replace(/<title>[\s\S]*?<\/title>/, '').replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', tags + '\n</head>').replace('<div id="root"></div>', `<div id="root">${o.body || ''}</div>`)
}

export default async function handler(req, res) {
  const origin = originOf(req)
  let html
  try { html = await (await fetch(origin + '/index.html')).text() } catch { return res.status(502).send('Template tidak tersedia') }
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
  try {
    const { slug, page } = req.query
    if (slug) {
      const key = decodeURIComponent(slug)
      const p = (await published({ slug: key, limit: 1 }))[0]
      if (!p) return res.status(404).send(render(html, { title: 'Halaman tidak ditemukan — RuangDimas', desc: 'Artikel tidak ditemukan.', path: '/blog/' + slug }, origin).replace('index,follow', 'noindex,nofollow'))
      const w = await writer(p.author)
      const desc = p.meta || String(p.content).replace(/[#*>\[\]()-]/g, '').replace(/\s+/g, ' ').slice(0, 155)
      const img = p.img && !p.img.startsWith('data:') ? p.img : ''
      const path = '/blog/' + (p.slug || p.id)
      return res.status(200).send(render(html, {
        title: p.seoTitle || p.title, desc, path, img, type: 'article',
        ld: { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: desc, articleSection: p.cat, datePublished: p.date, dateModified: p.date,
          author: { '@type': 'Person', name: w.name }, publisher: { '@type': 'Organization', name: 'RuangDimas' }, mainEntityOfPage: origin + path, ...(img && { image: img }) },
        body: `<main class="wrap"><article class="art"><h1>${esc(p.title)}</h1><p>${esc(w.name)} · ${esc(p.date)}</p>${md(p.content)}</article></main>`,
      }, origin))
    }
    const pg = PAGES[page] || PAGES.blog
    let body = ''
    if (page === 'blog') {
      const ps = await published()
      body = `<main class="wrap"><h1>Arsip Blog</h1><ul>${ps.map(p => `<li><a href="/blog/${esc(p.slug || p.id)}">${esc(p.title)}</a></li>`).join('')}</ul></main>`
    }
    return res.status(200).send(render(html, { ...pg, body }, origin))
  } catch {
    return res.status(200).send(html) // jika Firestore gagal, tetap tampilkan aplikasi biasa
  }
}
