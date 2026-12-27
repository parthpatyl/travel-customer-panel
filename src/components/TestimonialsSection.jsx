import { useState, useEffect, useCallback } from 'react'
import { Star, ChevronLeft, ChevronRight, X, BadgeCheck } from 'lucide-react'
import { DEFAULT_FALLBACK_IMAGE } from '../utils/image'
import OptimizedImage from './OptimizedImage'
import ReviewVideoCarousel from './ReviewVideoCarousel'

const DEFAULT_AVATAR = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#e4d5c5" rx="50"/><circle cx="50" cy="38" r="18" fill="#d4c4b5"/><path d="M20 80c0-18 13-32 30-32s30 14 30 32" fill="#d4c4b5"/></svg>'
)

function parseImageList(images) {
  if (!images) return []
  if (Array.isArray(images)) {
    return images.filter(Boolean)
  }
  if (typeof images === 'string') {
    try {
      if (images.trim().startsWith('[')) {
        const parsed = JSON.parse(images)
        return Array.isArray(parsed) ? parsed.filter(Boolean) : []
      }
      return images.trim() ? [images.trim()] : []
    } catch {
      return images.trim() ? [images.trim()] : []
    }
  }
  return []
}

export default function TestimonialsSection({ testimonials = [], onNavigate }) {
  // Filter out any hidden reviews or fake demo reviews
  const activeReviews = testimonials.filter(t => {
    if (t.status && t.status !== 'approved') return false
    const text = String(t.text || '').toLowerCase()
    if (text.includes('120-person annual corporate offsite')) return false
    return true
  })

  const [showAllReviews, setShowAllReviews] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const [slideIndex, setSlideIndex] = useState(0)

  const count = activeReviews.length
  const INITIAL_COUNT = 3
  const displayedReviews = showAllReviews ? activeReviews : activeReviews.slice(0, INITIAL_COUNT)

  const closeLightbox = useCallback(() => {
    setLightbox(null)
    setSlideIndex(0)
  }, [])

  const prevSlide = useCallback(() => {
    setSlideIndex((prev) => (prev - 1 + lightbox.length) % lightbox.length)
  }, [lightbox])

  const nextSlide = useCallback(() => {
    setSlideIndex((prev) => (prev + 1) % lightbox.length)
  }, [lightbox])

  useEffect(() => {
    if (!lightbox) return
    const handleKey = (e) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowLeft') prevSlide()
      if (e.key === 'ArrowRight') nextSlide()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [lightbox, closeLightbox, prevSlide, nextSlide])

  if (activeReviews.length === 0) {
    return (
      <section className="py-12 sm:py-16 bg-[#E8EAEE] border-y border-stone-200/70" aria-label="Guest Experiences">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="editorial-mark text-xs font-semibold uppercase tracking-[0.2em] text-amber-700 mb-3 block">
            Guest Experiences
          </span>
          <h2 className="font-display text-2xl sm:text-3xl text-stone-900 tracking-tight mb-3">
            No reviews yet
          </h2>
          <p className="text-stone-500 text-sm font-light max-w-md mx-auto">
            Traveller stories will appear here once verified guests share their experiences.
          </p>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-amber-500 text-amber-600 hover:bg-amber-500 hover:text-white text-xs font-semibold transition-colors duration-200 cursor-pointer"
            >
              Share Your Journey
            </button>
          )}
          <ReviewVideoCarousel />
        </div>
      </section>
    )
  }

  return (
    <section
      className="py-4 sm:py-5 bg-[#E8EAEE] border-y border-stone-200/70 select-none overflow-hidden"
      aria-label="Guest Experiences"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-4 sm:mb-5 gap-4 animate-fade-in-up">
          <div>
            <span className="editorial-mark text-xs font-semibold uppercase tracking-[0.2em] text-amber-700 mb-2 block">
              Guest Experiences
            </span>
            <h2 className="font-display text-2xl sm:text-4xl text-stone-900 tracking-tight">
              What our travellers say
            </h2>
          </div>

          {/* Wall Link */}
          <div className="flex items-center gap-4 self-end md:self-auto">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="text-xs font-bold text-amber-700 hover:text-amber-600 transition-colors cursor-pointer underline decoration-amber-300 underline-offset-4"
              >
                Browse Traveler Stories ({count}) &rarr;
              </button>
            )}
          </div>
        </div>

        {/* Responsive Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up">
          {displayedReviews.map((t, idx) => {
            const imageList = parseImageList(t.images)

            return (
              <figure
                key={t.id || idx}
                onClick={() => onNavigate && onNavigate('gallery')}
                className="bg-white border border-stone-200/80 rounded-2xl sm:rounded-3xl p-6 sm:p-7 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between min-h-[260px] cursor-pointer group"
              >
                <div>
                  {/* Top Star Rating & Verified Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex gap-1 text-amber-500" aria-label={`${t.rating || 5} out of 5 stars`}>
                      {[...Array(t.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" aria-hidden="true" />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                      <BadgeCheck className="w-3 h-3 text-emerald-600" />
                      Verified Journey
                    </span>
                  </div>

                  {/* Review Content */}
                  <blockquote className="text-sm sm:text-base text-stone-800 leading-relaxed font-light italic mb-6">
                    &ldquo;{t.text}&rdquo;
                  </blockquote>

                  {/* Photo Gallery thumbnails */}
                  {imageList.length > 0 && (
                    <div className="flex gap-2 mb-6" role="group" aria-label="Trip photos">
                      {imageList.slice(0, 4).map((url, imgIdx) => (
                        <button
                          key={imgIdx}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setLightbox(imageList)
                            setSlideIndex(imgIdx)
                          }}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0 cursor-pointer hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-amber-500"
                          aria-label={`View photo ${imgIdx + 1} from ${t.name || 'guest'}'s trip`}
                        >
                          <OptimizedImage
                            src={url}
                            fallback={DEFAULT_FALLBACK_IMAGE}
                            alt={`Photo from ${t.name || 'guest'}'s review`}
                            width={320}
                            sizes="80px"
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </button>
                      ))}
                      {imageList.length > 4 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setLightbox(imageList)
                            setSlideIndex(0)
                          }}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-xs font-bold text-stone-600 cursor-pointer hover:bg-stone-200 transition-colors shrink-0"
                          aria-label={`View all ${imageList.length} photos`}
                        >
                          +{imageList.length - 4}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Reviewer Details */}
                <figcaption className="flex items-center gap-3 pt-4 border-t border-stone-100 mt-auto">
                  <OptimizedImage
                    src={t.avatar || DEFAULT_AVATAR}
                    fallback={DEFAULT_AVATAR}
                    alt={`${t.name || 'Guest'} avatar`}
                    width={320}
                    sizes="44px"
                    className="w-11 h-11 rounded-full object-cover border border-stone-200/80 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-stone-900 leading-tight truncate group-hover:text-amber-700 transition-colors">
                        {t.name}
                      </h3>
                      {t.location && (
                        <span className="text-xs text-stone-400 font-normal shrink-0">
                          {t.location}
                        </span>
                      )}
                    </div>
                    {t.package && (
                      <span className="text-[11px] text-amber-800 font-medium bg-amber-500/10 px-2 py-0.5 rounded mt-1 inline-block truncate max-w-full">
                        {t.package}
                      </span>
                    )}
                  </div>
                </figcaption>
              </figure>
            )
          })}
        </div>

        {/* View More / Show Less Toggle Button */}
        {activeReviews.length > INITIAL_COUNT && (
          <div className="text-center mt-5 sm:mt-6">
            <button
              type="button"
              onClick={() => setShowAllReviews(prev => !prev)}
              className="px-6 py-2.5 rounded-full bg-white border border-stone-300 hover:border-amber-500 text-stone-700 hover:text-amber-700 font-semibold text-xs tracking-wider uppercase transition-all shadow-xs hover:shadow-sm cursor-pointer"
            >
              {showAllReviews ? 'Show Less' : `View More Reviews (${activeReviews.length - INITIAL_COUNT}+)`}
            </button>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ReviewVideoCarousel />
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 bg-stone-950/90 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200 backdrop-blur-sm"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute top-4 right-4 text-white hover:text-stone-300 p-2 cursor-pointer rounded-full bg-white/10"
            aria-label="Close photo preview"
          >
            <X className="w-6 h-6" />
          </button>
          {lightbox.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); prevSlide() }}
                className="absolute left-4 text-white hover:text-stone-300 p-2 cursor-pointer rounded-full bg-white/10"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); nextSlide() }}
                className="absolute right-4 text-white hover:text-stone-300 p-2 cursor-pointer rounded-full bg-white/10"
                aria-label="Next photo"
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </>
          )}
          <OptimizedImage
            src={lightbox[slideIndex]}
            fallback={DEFAULT_FALLBACK_IMAGE}
            alt={`Photo ${slideIndex + 1}`}
            width={1200}
            loading="eager"
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  )
}
