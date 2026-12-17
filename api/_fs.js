// Pembantu server: membaca Firestore lewat REST (tanpa login; hanya artikel berstatus "publish" yang boleh dibaca)
const PID = process.env.VITE_FIREBASE_PROJECT_ID
const KEY = process.env.VITE_FIREBASE_API_KEY
const BASE = `https://firestore.googleapis.com/v1/projects/${PID}/databases/(default)/documents`

export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
export const originOf = req => process.env.SITE_URL || `https://${req.headers['x-forwarded-host'] || req.headers.host}`

const val = f => (f == null ? '' : f.stringValue ?? f.integerValue ?? f.timestampValue ?? '')
const toObj = doc => ({ id: doc.name.split('/').pop(), ...Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, val(v)])) })
const eq = (f, v) => ({ fieldFilter: { field: { fieldPath: f }, op: 'EQUAL', value: { stringValue: v } } })

export async function published({ slug, limit = 200 } = {}) {
  const filters = [eq('status', 'publish'), ...(slug ? [eq('slug', slug)] : [])]
  const where = filters.length > 1 ? { compositeFilter: { op: 'AND', filters } } : filters[0]
  const r = await fetch(`${BASE}:runQuery?key=${KEY}`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'posts' }], where, limit } }),
  })
  if (!r.ok) throw new Error('firestore ' + r.status)
  return (await r.json()).filter(x => x.document).map(x => toObj(x.document))
}

export async function writer(id) {
  if (!id) return { name: 'Redaksi' }
  try {
    const r = await fetch(`${BASE}/writers/${id}?key=${KEY}`)
    return r.ok ? toObj(await r.json()) : { name: 'Redaksi' }
  } catch { return { name: 'Redaksi' } }
}
