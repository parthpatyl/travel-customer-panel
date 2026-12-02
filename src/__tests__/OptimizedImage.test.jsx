import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import OptimizedImage from '../components/OptimizedImage'
import {
  getImgUrl,
  getImgSrcSet,
  normalizeLegacyAssetPath,
  DEFAULT_FALLBACK_IMAGE,
} from '../utils/image'

describe('Image Optimization & Lazy Loading (Customer Site)', () => {
  it('applies ImageKit f-auto, quality, and responsive srcSet for ik.imagekit.io URLs', () => {
    const url = 'https://ik.imagekit.io/kraft/kraft-your-trip/packages/swiss.jpg'
    const optimized = getImgUrl(url, DEFAULT_FALLBACK_IMAGE, { width: 828, quality: 85 })
    expect(optimized).toContain('tr=f-auto%2Cq-85%2Cw-828')

    const srcSet = getImgSrcSet(url, [320, 640, 1200])
    expect(srcSet).toContain('w-320 320w')
    expect(srcSet).toContain('w-640 640w')
    expect(srcSet).toContain('w-1200 1200w')
  })

  it('upgrades legacy .png/.jpg/.jpeg paths to .webp', () => {
    expect(normalizeLegacyAssetPath('/assets/unsplash-kashmir.png')).toBe('/assets/unsplash-kashmir.webp')
    expect(normalizeLegacyAssetPath('/assets/corporate-hero.jpg')).toBe('/assets/corporate-hero.webp')
    expect(normalizeLegacyAssetPath('/assets/default-avatar.png')).toBe('/assets/default-avatar.webp')
    expect(normalizeLegacyAssetPath('/logo.png')).toBe('/logo.webp')
  })

  it('routes local static assets through Vercel Image Optimization when enabled', () => {
    const url = getImgUrl('/assets/unsplash-swiss-alps.webp', DEFAULT_FALLBACK_IMAGE, {
      width: 600,
      quality: 80,
      forceVercel: true,
    })
    expect(url).toBe('/_vercel/image?url=%2Fassets%2Funsplash-swiss-alps.webp&w=640&q=85')

    const srcSet = getImgSrcSet('/assets/unsplash-swiss-alps.webp', [320, 640], { forceVercel: true })
    expect(srcSet).toContain('/_vercel/image?url=%2Fassets%2Funsplash-swiss-alps.webp&w=320&q=75 320w')
    expect(srcSet).toContain('/_vercel/image?url=%2Fassets%2Funsplash-swiss-alps.webp&w=640&q=75 640w')
  })

  it('renders OptimizedImage with lazy loading and async decoding by default', () => {
    render(<OptimizedImage src="/assets/unsplash-bali.webp" alt="Bali beach" />)
    const img = screen.getByAltText('Bali beach')
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('decoding', 'async')
    expect(img).toHaveAttribute('src', '/assets/unsplash-bali.webp')
  })

  it('supports eager loading and fetchPriority="high" for hero images and falls back on error', () => {
    render(
      <OptimizedImage
        src="https://ik.imagekit.io/kraft/hero.jpg"
        fallback="/assets/hero-tropical.webp"
        alt="Hero"
        loading="eager"
        fetchPriority="high"
      />
    )
    const img = screen.getByAltText('Hero')
    expect(img).toHaveAttribute('loading', 'eager')
    expect(img).toHaveAttribute('fetchpriority', 'high')

    fireEvent.error(img)
    expect(img).toHaveAttribute('src', '/assets/hero-tropical.webp')
  })
})
