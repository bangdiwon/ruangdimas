import { esc, originOf, published } from './_fs.js'

export default async function handler(req, res) {
  const origin = originOf(req)
  let posts = []
  try { posts = await published({ limit: 500 }) } catch {}
  const urls = [['/', ''], ['/blog', ''], ['/tentang', ''], ['/kontak', '']]
    .concat(posts.map(p => ['/blog/' + encodeURIComponent(p.slug || p.id), p.date || '']))
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(([u, d]) => `  <url><loc>${esc(origin + u)}</loc>${d ? `<lastmod>${esc(d)}</lastmod>` : ''}</url>`).join('\n') + '\n</urlset>'
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=1200')
  res.status(200).send(xml)
}
