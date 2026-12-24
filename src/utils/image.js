export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export const VERCEL_IMAGE_SIZES = [320, 640, 828, 1200, 1920]
export const VERCEL_IMAGE_QUALITIES = [75, 85]

export const DEFAULT_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=75'
export const DEFAULT_HERO_IMAGE = DEFAULT_FALLBACK_IMAGE
export const DEFAULT_AVATAR_IMAGE = '/assets/default-avatar.webp'

const LEGACY_UNSPLASH_URLS = {
  '/assets/unsplash-swiss-alps.webp': 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=600&q=80',
  '/assets/unsplash-dubai.webp': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80',
  '/assets/unsplash-bali.webp': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80',
  '/assets/unsplash-greece.webp': 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=600&q=80',
  '/assets/unsplash-amalfi.webp': 'https://images.unsplash.com/photo-1533658280853-e4a10c25a30d?auto=format&fit=crop&w=600&q=80',
  '/assets/unsplash-kashmir.webp': 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80',
  '/assets/unsplash-african-safari.webp': 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80',
  '/assets/unsplash-safari.webp': 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80',
  '/assets/unsplash-maldives.webp': 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=600&q=80',
  '/assets/unsplash-kyoto.webp': 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
  '/assets/unsplash-pkg-card.webp': 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=600&q=80',
}

export function snapVercelWidth(width = 828) {
  const num = Number(width)
  if (!Number.isFinite(num) || num <= 0) return 828
  for (const size of VERCEL_IMAGE_SIZES) {
    if (size >= num) return size
  }
  return VERCEL_IMAGE_SIZES[VERCEL_IMAGE_SIZES.length - 1]
}

export function snapVercelQuality(quality = 75) {
  const num = Number(quality)
  if (!Number.isFinite(num)) return 75
  return num >= 80 ? 85 : 75
}

export function shouldUseVercelImage() {
  if (import.meta.env.VITE_ENABLE_VERCEL_IMAGE === 'true') return true
  if (!import.meta.env.PROD) return false
  if (typeof window === 'undefined') return false
  const host = window.location?.hostname || ''
  return host !== '' && host !== 'localhost' && host !== '127.0.0.1'
}

export function isImageKitUrl(url) {
  return typeof url === 'string' && url.includes('ik.imagekit.io')
}

export function normalizeLegacyAssetPath(url) {
  if (!url || typeof url !== 'string') return ''
  const cleanPath = url.startsWith('/') ? url : `/${url}`

  if (cleanPath === '/photo-1506929562872-bb421503ef21.jpeg') {
    return '/assets/hero-tropical.webp'
  }
  if (cleanPath === '/assets/default-avatar.png') {
    return '/assets/default-avatar.webp'
  }
  if (cleanPath === '/assets/corporate-hero.jpg') {
    return '/assets/corporate-hero.webp'
  }
  if (cleanPath === '/logo.png') {
    return '/logo.webp'
  }
  if (cleanPath.startsWith('/assets/unsplash-') && /\.(jpe?g|png)$/i.test(cleanPath)) {
    return cleanPath.replace(/\.(jpe?g|png)$/i, '.webp')
  }
  return cleanPath
}

export function applyImageKitTransform(url, { width, quality = 80, format = 'auto' } = {}) {
  try {
    const parsed = new URL(url)
    const parts = [`f-${format}`, `q-${Number(quality) || 80}`]
    if (width && Number.isFinite(Number(width))) {
      parts.push(`w-${Math.round(Number(width))}`)
    }
    parsed.searchParams.set('tr', parts.join(','))
    return parsed.toString()
  } catch {
    return url
  }
}

export function applyUnsplashTransform(url, { width = 1000, quality = 75 } = {}) {
  try {
    const parsed = new URL(url)
    if (!parsed.searchParams.has('auto')) parsed.searchParams.set('auto', 'format')
    if (!parsed.searchParams.has('fit')) parsed.searchParams.set('fit', 'crop')
    if (width) parsed.searchParams.set('w', String(Math.round(Number(width))))
    if (quality) parsed.searchParams.set('q', String(Math.round(Number(quality))))
    return parsed.toString()
  } catch {
    const separator = url.includes('?') ? '&' : '?'
    return url.includes('auto=format') ? url : `${url}${separator}auto=format&fit=crop&w=${width}&q=${quality}`
  }
}

export function buildVercelImageUrl(localPath, { width = 828, quality = 75 } = {}) {
  const w = snapVercelWidth(width)
  const q = snapVercelQuality(quality)
  return `/_vercel/image?url=${encodeURIComponent(localPath)}&w=${w}&q=${q}`
}

export function upgradeToHttpsIfRemote(url) {
  if (!url || typeof url !== 'string') return url
  if (url.startsWith('http://') && !/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(url)) {
    return `https://${url.slice('http://'.length)}`
  }
  return url
}

export function getRawImgUrl(url, fallback = DEFAULT_FALLBACK_IMAGE) {
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return fallback
  }
  if (url.startsWith('data:') || url.startsWith('blob:')) {
    return url
  }
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return upgradeToHttpsIfRemote(url)
  }
  const cleanPath = normalizeLegacyAssetPath(url)
  if (import.meta.env.MODE !== 'test' && LEGACY_UNSPLASH_URLS[cleanPath]) {
    return LEGACY_UNSPLASH_URLS[cleanPath]
  }
  if (/^\/assets\/\d{10,}-/.test(cleanPath)) {
    return `${API_URL}${cleanPath}`
  }
  return cleanPath
}

/**
 * Resolves an image URL safely with fallback support:
 * - ImageKit URLs receive CDN transforms (?tr=f-auto,q-...,w-...)
 * - Unsplash URLs receive auto=format & sizing params
 * - Local static assets route through Vercel Image Optimization in production
 */
export function getImgUrl(url, fallback = DEFAULT_FALLBACK_IMAGE, options = {}) {
  const target = !url || typeof url !== 'string' || url.trim() === '' ? fallback : url
  if (!target) return DEFAULT_FALLBACK_IMAGE

  if (target.startsWith('data:') || target.startsWith('blob:')) {
    return target
  }

  if (target.startsWith('http://') || target.startsWith('https://')) {
    const safeTarget = upgradeToHttpsIfRemote(target)
    if (isImageKitUrl(safeTarget)) {
      return applyImageKitTransform(safeTarget, options)
    }
    if (safeTarget.includes('images.unsplash.com')) {
      return applyUnsplashTransform(safeTarget, {
        width: options.width || (safeTarget.includes('w=') ? undefined : 1000),
        quality: options.quality || (safeTarget.includes('q=') ? undefined : 75),
      })
    }
    return safeTarget
  }

  const cleanPath = normalizeLegacyAssetPath(target)
  if (import.meta.env.MODE !== 'test' && !options.forceVercel && LEGACY_UNSPLASH_URLS[cleanPath]) {
    return LEGACY_UNSPLASH_URLS[cleanPath]
  }

  // Legacy timestamped uploads (if any remain in DB) are served by backend
  if (/^\/assets\/\d{10,}-/.test(cleanPath)) {
    return `${API_URL}${cleanPath}`
  }

  const canUseVercel = options.vercelOptimize !== false && (options.forceVercel || shouldUseVercelImage())
  if (canUseVercel && (cleanPath.startsWith('/assets/') || /^\/[^/]+\.webp$/i.test(cleanPath))) {
    return buildVercelImageUrl(cleanPath, options)
  }

  return cleanPath
}

export function getImgSrcSet(url, widths = [320, 640, 828, 1200], options = {}) {
  if (!url || typeof url !== 'string' || url.trim() === '') return undefined
  if (url.startsWith('data:') || url.startsWith('blob:')) return undefined

  if (url.startsWith('http://') || url.startsWith('https://')) {
    const safeUrl = upgradeToHttpsIfRemote(url)
    if (isImageKitUrl(safeUrl)) {
      return widths
        .map((w) => `${applyImageKitTransform(safeUrl, { ...options, width: w })} ${w}w`)
        .join(', ')
    }
    if (safeUrl.includes('images.unsplash.com')) {
      return widths
        .map((w) => `${applyUnsplashTransform(safeUrl, { ...options, width: w })} ${w}w`)
        .join(', ')
    }
    return undefined
  }

  const cleanPath = normalizeLegacyAssetPath(url)
  if (import.meta.env.MODE !== 'test' && !options.forceVercel && LEGACY_UNSPLASH_URLS[cleanPath]) {
    return widths
      .map((w) => `${applyUnsplashTransform(LEGACY_UNSPLASH_URLS[cleanPath], { ...options, width: w })} ${w}w`)
      .join(', ')
  }
  if (/^\/assets\/\d{10,}-/.test(cleanPath)) return undefined

  const canUseVercel = options.vercelOptimize !== false && (options.forceVercel || shouldUseVercelImage())
  if (canUseVercel && (cleanPath.startsWith('/assets/') || /^\/[^/]+\.webp$/i.test(cleanPath))) {
    const uniqueWidths = [...new Set(widths.map((w) => snapVercelWidth(w)))]
    return uniqueWidths
      .map((w) => `${buildVercelImageUrl(cleanPath, { ...options, width: w })} ${w}w`)
      .join(', ')
  }

  return undefined
}

/**
 * Image onError event handler preventing broken image displays and infinite retry loops
 */
export function handleImageError(e, fallback = DEFAULT_FALLBACK_IMAGE) {
  e.currentTarget.onerror = null
  if (e.currentTarget.src !== fallback) {
    e.currentTarget.src = fallback
    e.currentTarget.removeAttribute('srcset')
  }
}
