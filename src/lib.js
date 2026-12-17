import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from './firebase'

export const words = t => (t.match(/\S+/g) || []).length
export const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const fmt = d => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
export const sc = s => (s >= 75 ? 'g' : s >= 45 ? 'o' : 'r')
export const EMAIL = 'dimas.p.adji@gmail.com'
export const WA = '6289524099174'
export const WA_SHOW = '0895-2409-9174'
export const PORTFOLIO = 'https://dimaspratamaadji.vercel.app/'
export const waLink = (t = 'Halo Dimas, saya menghubungi dari RuangDimas.') => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`
export const DEFAULT_CATS = ['Teknologi', 'AI & Data', 'Ide & Inovasi', 'Tutorial', 'Catatan']
export const catList = posts => [...new Set([...DEFAULT_CATS, ...posts.map(p => p.cat).filter(Boolean)])]
export const FALLBACK_WRITER = { id: '', name: 'Redaksi', role: 'Penulis' }
export const wr = (writers, id) => writers.find(w => w.id === id) || writers[0] || FALLBACK_WRITER

export function analyze(p) {
  const k = (p.kw || '').toLowerCase().trim(), c = p.content || '', lc = c.toLowerCase()
  const first = (c.split(/\n\n/)[0] || '').toLowerCase()
  const T = p.seoTitle || p.title || '', M = p.meta || '', wc = words(c)
  const occ = k ? lc.split(k).length - 1 : 0
  const dens = wc ? (occ * k.split(' ').length) / wc * 100 : 0
  const sents = c.split(/[.!?]+/).filter(s => s.trim())
  const avg = sents.length ? wc / sents.length : 0
  const L = [
    [k ? 'g' : 'r', k ? 'Kata kunci fokus sudah diisi.' : 'Isi kata kunci fokus.'],
    [k && T.toLowerCase().includes(k) ? 'g' : 'r', 'Kata kunci ada di judul SEO.'],
    [T.length >= 30 && T.length <= 60 ? 'g' : 'o', `Panjang judul SEO (${T.length}) ideal 30–60 karakter.`],
    [M.length >= 120 && M.length <= 156 ? 'g' : M ? 'o' : 'r', `Meta description (${M.length}) ideal 120–156 karakter.`],
    [k && M.toLowerCase().includes(k) ? 'g' : 'r', 'Kata kunci ada di meta description.'],
    [k && (p.slug || '').includes(slugify(k)) ? 'g' : 'o', 'Kata kunci ada di slug URL.'],
    [k && first.includes(k) ? 'g' : 'r', 'Kata kunci ada di paragraf pertama.'],
    [wc >= 300 ? 'g' : wc >= 150 ? 'o' : 'r', `Panjang tulisan ${wc} kata (target ≥300).`],
    [dens >= 0.5 && dens <= 2.5 ? 'g' : 'o', `Kepadatan kata kunci ${dens.toFixed(1)}% (ideal 0,5–2,5%).`],
    [p.img ? (p.imgAlt ? 'g' : 'o') : 'r', p.img ? (p.imgAlt ? 'Gambar utama punya teks alt.' : 'Tambahkan teks alt pada gambar.') : 'Tambahkan gambar unggulan.'],
    [/\n#{2,4}\s/.test('\n' + c) ? 'g' : 'o', 'Gunakan heading (H2/H3) agar tulisan terstruktur.'],
    [avg && avg <= 20 ? 'g' : 'o', `Rata-rata kalimat ${avg.toFixed(0)} kata (ideal ≤20).`],
  ]
  const s = Math.round(L.reduce((a, x) => a + (x[0] === 'g' ? 1 : x[0] === 'o' ? 0.5 : 0), 0) / L.length * 100)
  return { L, s }
}

const compress = file => new Promise((res, rej) => {
  const r = new FileReader()
  r.onerror = rej
  r.onload = () => {
    const im = new Image()
    im.onerror = rej
    im.onload = () => {
      const k = Math.min(1, 1000 / im.width), c = document.createElement('canvas')
      c.width = im.width * k; c.height = im.height * k
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height)
      c.toBlob(b => res(b), 'image/jpeg', 0.75)
    }
    im.src = r.result
  }
  r.readAsDataURL(file)
})
const toDataUrl = b => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b) })

// Mengembalikan URL gambar (Storage) atau data URL terkompres (Firestore, gratis)
export async function uploadImage(file) {
  const blob = await compress(file)
  if (import.meta.env.VITE_USE_STORAGE === 'true') {
    const r = ref(storage, `uploads/${Date.now()}-${slugify(file.name.replace(/\.\w+$/, ''))}.jpg`)
    await uploadBytes(r, blob)
    return getDownloadURL(r)
  }
  return toDataUrl(blob)
}
