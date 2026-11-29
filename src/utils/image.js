export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export const DEFAULT_FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=75'
export const DEFAULT_HERO_IMAGE = 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1600&q=80'

/**
 * Resolves an image URL safely with fallback support for empty/undefined strings
 * Optimizes Unsplash CDN query parameters for fast load times without visual quality loss
 */
export function getImgUrl(url, fallback = DEFAULT_FALLBACK_IMAGE) {
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return fallback
  }
  if (url.startsWith('data:')) {
    return url
  }
  if (url.startsWith('http://') || url.startsWith('https://')) {
    // If Unsplash URL without sizing params, append auto=format and reasonable resolution
    if (url.includes('images.unsplash.com') && !url.includes('auto=format')) {
      const separator = url.includes('?') ? '&' : '?'
      return `${url}${separator}auto=format&fit=crop&w=1000&q=75`
    }
    return url
  }
  const cleanPath = url.startsWith('/') ? url : `/${url}`

  // Only route uploaded user assets (with timestamp prefix e.g. /assets/178...) to the backend API
  if (cleanPath.startsWith('/assets/') && /^\/assets\/\d{10,}-/.test(cleanPath)) {
    return `${API_URL}${cleanPath}`
  }

  // Auto-upgrade static assets to .webp if available
  if (cleanPath.startsWith('/assets/unsplash-') && (cleanPath.endsWith('.jpg') || cleanPath.endsWith('.png'))) {
    return cleanPath.replace(/\.(jpg|png)$/, '.webp')
  }
  if (cleanPath === '/photo-1506929562872-bb421503ef21.jpeg') {
    return '/assets/hero-tropical.webp'
  }

  // All other static assets are served directly from the frontend static host / CDN
  return cleanPath
}

/**
 * Image onError event handler preventing broken image displays and infinite retry loops
 */
export function handleImageError(e, fallback = DEFAULT_FALLBACK_IMAGE) {
  e.currentTarget.onerror = null
  if (e.currentTarget.src !== fallback) {
    e.currentTarget.src = fallback
  }
}
