// Live sitemap served at https://meghnabazaar.xyz/sitemap.xml (see the rewrite in next.config.js)
// Public pages, categories (/c/<slug>) and products (/p/<slug>/<id>) are read from the shop API,
// so new products and categories show up without another rebuild.

const SITE = 'https://meghnabazaar.xyz'
const API = process.env.ServerUrl || process.env.SERVER_URL || 'https://api.meghnabazaar.xyz/api'

const PAGES = ['/', '/about', '/company', '/help', '/privacy-policy', '/shipping', '/terms']

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

async function getJson(url) {
  const r = await fetch(url, { headers: { accept: 'application/json' } })
  if (!r.ok) throw new Error('API answered ' + r.status)
  return r.json()
}

function productUrl(page) {
  return API + '/users/searchProduct/?search=&page=' + page + '&sort[_id]=-1&min=0&max=10000000&category='
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return res.status(405).end()
  }
  try {
    const [categories, first] = await Promise.all([
      getJson(API + '/users/getAllCategories'),
      getJson(productUrl(1)),
    ])

    let products = Array.isArray(first.products) ? first.products.slice() : []
    const totalPage = Math.min(Number(first.totalPage) || 1, 200)
    for (let page = 2; page <= totalPage; page++) {
      const data = await getJson(productUrl(page))
      if (Array.isArray(data.products)) products = products.concat(data.products)
    }

    const urls = PAGES.map((p) => SITE + p)
    const seenCat = new Set()
    for (const c of Array.isArray(categories) ? categories : []) {
      if (!c || !c.slug || seenCat.has(c.slug)) continue
      seenCat.add(c.slug)
      urls.push(SITE + '/c/' + encodeURIComponent(c.slug))
    }
    const seenPro = new Set()
    for (const p of products) {
      if (!p || !p._id || !p.slug) continue
      if (seenPro.has(p._id)) continue
      seenPro.add(p._id)
      urls.push(SITE + '/p/' + encodeURIComponent(p.slug) + '/' + encodeURIComponent(p._id))
    }

    const body =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map((u) => '  <url><loc>' + esc(u) + '</loc></url>').join('\n') +
      '\n</urlset>\n'

    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=900')
    res.status(200).send(body)
  } catch (err) {
    console.error('sitemap error:', err && err.message)
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.status(503).send('The sitemap could not be built right now. Please try again in a minute.')
  }
}