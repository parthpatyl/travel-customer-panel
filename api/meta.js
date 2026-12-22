const API_URL = process.env.VITE_API_URL || process.env.API_URL || ''
const SITE_URL = 'https://www.kraftyourtrip.com'
const SAFE_PACKAGE_ID_RE = /^[A-Za-z0-9_-]{1,80}$/

function resolveImageUrl(img) {
  if (!img) return `${SITE_URL}/logo.webp`
  if (img.startsWith('http://') || img.startsWith('https://')) return img
  const clean = img.startsWith('/') ? img : `/${img}`
  if (/^\/assets\/\d{10,}-/.test(clean)) {
    return `${API_URL}${clean}`
  }
  const webpPath = clean.replace(/\.(png|jpe?g)$/i, '.webp')
  return `${SITE_URL}${webpPath}`
}

function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function formatMetaPrice(price, currency = 'INR') {
  const code = String(currency || 'INR').trim().toUpperCase()
  const symbol = code === 'USD' ? '$' : code === 'EUR' ? '€' : '₹'
  const locale = code === 'USD' ? 'en-US' : code === 'EUR' ? 'en-IE' : 'en-IN'
  return `${symbol}${Number(price).toLocaleString(locale)}`
}

export default async function handler(req, res) {
  const rawId = req.query?.id
  const id = typeof rawId === 'string' ? rawId.trim() : ''

  if (!id || !SAFE_PACKAGE_ID_RE.test(id)) {
    return res.redirect(302, SITE_URL)
  }

  let pkg = null
  const apiUrl = API_URL || process.env.VITE_API_URL || process.env.API_URL || ''
  if (apiUrl) {
    try {
      const response = await fetch(`${apiUrl}/api/packages`)
      if (response.ok) {
        const packages = await response.json()
        if (Array.isArray(packages)) {
          pkg = packages.find(p => p.id?.toLowerCase() === id.toLowerCase())
        }
      }
    } catch (err) {
      console.warn('Failed to fetch package details for crawler:', err.message)
    }
  }

  const pkgTitle = pkg ? `${pkg.name} | ${pkg.duration || ''} - Kraft Your Trip` : 'Kraft Your Trip | Luxury Travel Experiences'
  const rawPrice = pkg?.price != null ? pkg.price : pkg?.basePrice
  const priceText = rawPrice ? `Starting from ${formatMetaPrice(rawPrice, pkg?.currency)}. ` : ''
  const cleanDesc = (pkg?.description || 'Handcrafted luxury travel packages to the world’s most extraordinary destinations.')
    .replace(/[\r\n]+/g, ' ')
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .slice(0, 160)
  const pkgDesc = `${priceText}${cleanDesc}`
  const pkgImage = resolveImageUrl(pkg?.heroImage || pkg?.cardImage)
  const pkgUrl = `${SITE_URL}/package/${id}`

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(pkgTitle)}</title>
  <meta name="description" content="${escapeHtml(pkgDesc)}" />
  <meta property="og:title" content="${escapeHtml(pkgTitle)}" />
  <meta property="og:description" content="${escapeHtml(pkgDesc)}" />
  <meta property="og:image" content="${escapeHtml(pkgImage)}" />
  <meta property="og:url" content="${escapeHtml(pkgUrl)}" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(pkgTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(pkgDesc)}" />
  <meta name="twitter:image" content="${escapeHtml(pkgImage)}" />
  <meta http-equiv="refresh" content="0;url=${escapeHtml(pkgUrl)}" />
</head>
<body>
  <script>window.location.replace(${JSON.stringify(pkgUrl).replace(/</g, '\\u003c')})</script>
  <p>Redirecting to <a href="${escapeHtml(pkgUrl)}">${escapeHtml(pkgTitle)}</a>...</p>
</body>
</html>`

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate')
  return res.status(200).send(html)
}
