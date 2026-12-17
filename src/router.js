import { useEffect, useState } from 'react'

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

// tautan lama berbasis # diarahkan ke alamat baru
;(() => {
  const h = location.hash.slice(1)
  if (!h) return
  const m = { beranda: '/', blog: '/blog', tentang: '/tentang', kontak: '/kontak', admin: '/admin' }
  const to = m[h] || (h.startsWith('artikel-') ? '/blog/' + h.slice(8) : null)
  if (to) history.replaceState({}, '', to)
})()

let last = location.pathname, navs = 0
const pos = {}
export const pending = { y: 0 }
export const internalNavs = () => navs
const isPost = p => p.startsWith('/blog/')

function sync() {
  const n = location.pathname
  if (n === last) return false
  pos[last] = window.scrollY
  // kembali dari artikel ke daftar: pulihkan posisi scroll; selain itu mulai dari atas
  pending.y = isPost(last) && !isPost(n) ? pos[n] || 0 : 0
  last = n; navs++
  return true
}

export function nav(to) {
  if (to !== location.pathname + location.search) history.pushState({}, '', to)
  window.dispatchEvent(new Event('navigate'))
}

export function usePath() {
  const [p, setP] = useState(location.pathname)
  useEffect(() => {
    const f = () => { if (sync()) setP(location.pathname) }
    const click = e => {
      const a = e.target.closest && e.target.closest('a')
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return
      const h = a.getAttribute('href') || ''
      if (!h.startsWith('/') || h.startsWith('//')) return
      e.preventDefault(); nav(h)
    }
    addEventListener('popstate', f); addEventListener('navigate', f); document.addEventListener('click', click)
    return () => { removeEventListener('popstate', f); removeEventListener('navigate', f); document.removeEventListener('click', click) }
  }, [])
  return p
}
