import { useState, useEffect } from 'react'
import OptimizedImage from './OptimizedImage'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'

const DEFAULT_BANNERS_BY_SLOT = {
  after_highlights: {
    id: 'default-1',
    isDefault: true,
    title: 'Plan a Custom Trip',
    subtitle: 'Share your destination, dates, and group size to receive a custom itinerary and quote.',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    badgeText: 'Exclusive Opportunity',
    buttonText: 'Request Custom Quote',
    linkUrl: 'booking',
    placement: 'after_highlights',
    style: 'showcase',
    isActive: true
  },
  after_packages: {
    id: 'default-2',
    isDefault: true,
    title: 'Join a Scheduled Group Departure',
    subtitle: 'Travel with curated small groups on fixed-date itineraries led by experienced tour directors.',
    imageUrl: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=80',
    badgeText: 'Group Journeys',
    buttonText: 'Explore Group Tours',
    linkUrl: 'group-tours',
    placement: 'after_packages',
    style: 'showcase',
    isActive: true
  }
}

function isWithinSchedule(offer, todayStr) {
  if (offer.startDate && todayStr < offer.startDate) return false
  if (offer.endDate && todayStr > offer.endDate) return false
  return true
}

/**
 * Reusable promotional banner carousel for homepage placement slots.
 * Supports 'showcase' (stacked editorial hero card) and 'compact' (shorter strip).
 */
export default function PromoBannerCarousel({
  offers = [],
  placement = 'after_highlights',
  variant = 'showcase',
  standalone = false,
  packages = [],
  onViewPackage,
  onNavigate
}) {
  const now = new Date()
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

  const rawOffers = Array.isArray(offers) ? offers.filter(Boolean) : []
  const defaultForSlot = DEFAULT_BANNERS_BY_SLOT[placement]
  const hasExplicitDefaultInSlot = defaultForSlot
    ? rawOffers.some(o => o.id === defaultForSlot.id || (o.isDefault && (o.placement || 'after_highlights') === placement))
    : false

  const slotOffers = rawOffers.filter((offer) => {
    if (offer.isActive === false) return false
    const offerPlacement = offer.placement || 'after_highlights'
    if (offerPlacement !== placement) return false
    return isWithinSchedule(offer, todayStr)
  })

  const useDefaultFallback = Boolean(defaultForSlot && !hasExplicitDefaultInSlot && slotOffers.length === 0)
  const activeOffers = useDefaultFallback ? [defaultForSlot] : slotOffers

  const [currentSlide, setCurrentSlide] = useState(0)
  const [trackIdx, setTrackIdx] = useState(2)
  const [isSliding, setIsSliding] = useState(true)
  const [isPaused, setIsPaused] = useState(false)

  const handleTrackTransitionEnd = () => {
    const total = activeOffers.length
    if (total <= 1) return
    if (trackIdx >= total + 2) {
      setIsSliding(false)
      setTrackIdx(2)
    } else if (trackIdx <= 1) {
      setIsSliding(false)
      setTrackIdx(total + 1)
    }
  }

  useEffect(() => {
    if (!isSliding) {
      const raf = requestAnimationFrame(() => setIsSliding(true))
      return () => cancelAnimationFrame(raf)
    }
  }, [isSliding])

  useEffect(() => {
    if (currentSlide >= activeOffers.length) {
      setCurrentSlide(0)
      setIsSliding(false)
      setTrackIdx(2)
    }
  }, [activeOffers.length, currentSlide])

  useEffect(() => {
    if (isPaused || activeOffers.length <= 1) return
    const interval = setInterval(() => {
      setIsSliding(true)
      setCurrentSlide((prev) => (prev + 1) % activeOffers.length)
      setTrackIdx((prev) => prev + 1)
    }, 5000)
    return () => clearInterval(interval)
  }, [isPaused, activeOffers.length])

  if (activeOffers.length === 0) return null

  const handleOfferClick = (offer) => {
    const target = offer.linkUrl || offer.targetUrl || offer.targetPage || 'destinations'
    if (!target) return

    if (target.startsWith('http://') || target.startsWith('https://')) {
      window.open(target, '_blank', 'noopener,noreferrer')
      return
    }

    let targetPkgId = null
    if (target.startsWith('package:')) {
      targetPkgId = target.replace('package:', '').trim()
    } else if (target.startsWith('/package/')) {
      targetPkgId = target.replace('/package/', '').trim()
    } else if (packages.some(p => p.id === target)) {
      targetPkgId = target
    }

    if (targetPkgId) {
      const pkg = packages.find(p => p.id === targetPkgId)
      if (pkg) {
        if (onViewPackage) {
          onViewPackage(pkg)
        } else if (onNavigate) {
          onNavigate('detail', pkg)
        }
        return
      }
    }

    const cleanPage = target.replace(/^\//, '').toLowerCase().trim()
    if (cleanPage === 'booking' || cleanPage === 'book') {
      onNavigate && onNavigate('booking')
    } else if (cleanPage === 'about' || cleanPage === 'about-us') {
      onNavigate && onNavigate('about')
    } else if (cleanPage === 'destinations' || cleanPage === 'packages') {
      onNavigate && onNavigate('destinations')
    } else if (cleanPage === 'enquiry' || cleanPage === 'contact') {
      onNavigate && onNavigate('enquiry')
    } else {
      onNavigate && onNavigate(cleanPage || 'destinations')
    }
  }

  const nextSlide = (e) => {
    if (e && e.stopPropagation) e.stopPropagation()
    const total = activeOffers.length
    if (total <= 1) return
    setIsSliding(true)
    setCurrentSlide((prev) => (prev + 1) % total)
    setTrackIdx((prev) => (prev >= total + 2 ? 3 : prev + 1))
  }

  const prevSlide = (e) => {
    if (e && e.stopPropagation) e.stopPropagation()
    const total = activeOffers.length
    if (total <= 1) return
    setIsSliding(true)
    setCurrentSlide((prev) => (prev - 1 + total) % total)
    setTrackIdx((prev) => (prev <= 1 ? total : prev - 1))
  }

  const goToSlide = (idx) => {
    if (idx === currentSlide) return
    setIsSliding(true)
    setCurrentSlide(idx)
    setTrackIdx(idx + 2)
  }

  const activeOffer = activeOffers[currentSlide] || activeOffers[0]
  const effectiveStyle = (activeOffer && activeOffer.style) || variant
  const isCompact = effectiveStyle === 'compact'
  const isPeekCarousel = placement === 'after_packages'

  const renderPeekSlideContent = (offer, index, isInteractive) => {
    const titleText = (offer.title || '').trim()
    const subtitleText = (offer.subtitle || '').trim()
    const hasText = Boolean(titleText || subtitleText)
    const badgeLabel = offer.badgeText
      || (useDefaultFallback ? 'Exclusive Opportunity' : 'Special Offer')

    return (
      <div
        className={`relative w-full h-full ${isInteractive ? 'cursor-pointer' : ''}`}
        onClick={isInteractive ? () => handleOfferClick(offer) : undefined}
        onKeyDown={isInteractive ? (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleOfferClick(offer)
          }
        } : undefined}
        role={isInteractive ? 'button' : undefined}
        tabIndex={isInteractive ? 0 : undefined}
        aria-label={isInteractive ? (titleText ? `View offer: ${titleText}` : 'View featured promotion') : undefined}
      >
        {offer.imageUrl && (
          <OptimizedImage
            src={offer.imageUrl}
            alt={titleText || 'Featured promotion'}
            width={1200}
            sizes="90vw"
            loading="lazy"
            className={`w-full h-full object-cover ${isInteractive ? 'transition-transform duration-700 group-hover:scale-[1.03]' : ''}`}
          />
        )}

        {hasText && (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/55 to-stone-950/15" />
            <div className="absolute inset-y-0 left-0 px-6 py-6 sm:px-12 sm:py-8 lg:py-9 flex flex-col justify-center max-w-xl w-full text-left z-20 overflow-hidden">
              {badgeLabel && (
                <span className="inline-block w-fit max-w-full truncate px-2.5 py-0.5 sm:py-1 rounded-full bg-amber-500/20 backdrop-blur-sm text-amber-200 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] border border-amber-300/30 mb-2 sm:mb-3">
                  {badgeLabel}
                </span>
              )}
              {titleText && (
                <h2 className="font-display text-white leading-[1.12] tracking-[-0.02em] text-xl sm:text-3xl lg:text-[34px] line-clamp-2 mb-2 sm:mb-2.5">
                  {titleText}
                </h2>
              )}
              {subtitleText && (
                <p className="text-stone-200/90 font-light leading-relaxed text-xs sm:text-sm mb-3.5 sm:mb-4 line-clamp-1 sm:line-clamp-2 max-w-sm sm:max-w-md">
                  {subtitleText}
                </p>
              )}
              {isInteractive && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleOfferClick(offer)
                  }}
                  className="px-5 py-2.5 bg-white hover:bg-amber-50 text-stone-900 rounded-full text-xs font-semibold transition-all duration-300 w-fit max-w-full whitespace-nowrap truncate shrink-0 active:scale-95 shadow-sm group-hover:shadow-md cursor-pointer"
                >
                  {offer.buttonText || 'Explore Offer'}
                  <ArrowRight className="w-3.5 h-3.5 inline ml-1.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    )
  }

  if (isPeekCarousel) {
    const total = activeOffers.length
    const hasMultiple = total > 1
    const slideHeightClass = 'h-[220px] sm:h-[260px] lg:h-[300px]'
    // 2 wrap-around clones on each end keep both peek edges filled during infinite sliding
    const extendedSlides = hasMultiple
      ? [
          activeOffers[(total - 2 + total) % total],
          activeOffers[total - 1],
          ...activeOffers,
          activeOffers[0],
          activeOffers[1 % total],
        ]
      : activeOffers

    return (
      <section
        className="py-4 sm:py-6 my-0 bg-[#FDFCF7] overflow-hidden"
        aria-label="Featured Promotion"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {hasMultiple && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Promotion slides">
              {activeOffers.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  aria-current={idx === currentSlide ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === currentSlide ? 'bg-amber-500 w-5' : 'bg-stone-300 hover:bg-stone-400 w-2'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs font-medium">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous Slide"
                className="inline-flex items-center gap-1 text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next Slide"
                className="inline-flex items-center gap-1 text-stone-800 hover:text-stone-950 font-semibold transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {hasMultiple ? (
          <div className="w-full overflow-hidden [--slide-w:86%] sm:[--slide-w:88%] lg:[--slide-w:90%] [--slide-gap:0.75rem] sm:[--slide-gap:1rem]">
            <div
              onTransitionEnd={handleTrackTransitionEnd}
              className={`flex w-full items-stretch gap-[var(--slide-gap)] ${
                isSliding ? 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none' : ''
              }`}
              style={{
                transform: `translate3d(calc((100% - var(--slide-w)) / 2 - ${trackIdx} * (var(--slide-w) + var(--slide-gap))), 0, 0)`,
              }}
            >
              {extendedSlides.map((offer, i) => {
                const isCenter = i === trackIdx
                const isPrevPeek = i === trackIdx - 1
                const isNextPeek = i === trackIdx + 1
                return (
                  <div
                    key={`${offer.id || 'slide'}-${i}`}
                    onClick={isPrevPeek ? prevSlide : isNextPeek ? nextSlide : undefined}
                    className={`relative w-[var(--slide-w)] shrink-0 ${slideHeightClass} overflow-hidden rounded-2xl bg-stone-900 ${
                      isCenter ? 'group' : 'cursor-pointer opacity-90 hover:opacity-100 transition-opacity duration-300'
                    }`}
                    aria-hidden={!isCenter ? 'true' : undefined}
                  >
                    {renderPeekSlideContent(offer, i, isCenter)}
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className={`relative w-[86%] sm:w-[88%] lg:w-[90%] mx-auto ${slideHeightClass} overflow-hidden rounded-2xl bg-stone-900 group`}>
            {renderPeekSlideContent(activeOffers[0], 0, true)}
          </div>
        )}
      </section>
    )
  }

  const containerHeightClass = isCompact
    ? 'h-[168px] sm:h-[188px] lg:h-[200px] rounded-2xl'
    : `h-[220px] sm:h-[300px] lg:h-[340px] rounded-2xl sm:rounded-3xl ${standalone ? '' : 'mb-5 sm:mb-6'}`

  const bannerElement = (
    <div
      className={`max-w-[1400px] ${containerHeightClass} mx-auto overflow-hidden shadow-xl shadow-stone-900/5 relative group bg-stone-900 animate-fade-in border border-stone-200/60`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {activeOffers.map((offer, index) => {
        const isActive = index === currentSlide
        const slideCompact = (offer.style || variant) === 'compact'
        const badgeLabel = offer.badgeText
          || (useDefaultFallback ? 'Exclusive Opportunity' : slideCompact ? 'Featured Spotlight' : 'Special Offer')

        return (
          <div
            key={offer.id || index}
            onClick={() => handleOfferClick(offer)}
            className={`absolute inset-0 cursor-pointer transition-opacity duration-700 ease-in-out ${isActive ? 'opacity-100 z-10 visible' : 'opacity-0 z-0 pointer-events-none invisible'}`}
            role="button"
            tabIndex={isActive ? 0 : -1}
            aria-label={`View offer: ${offer.title}`}
          >
            {offer.imageUrl && (
              <OptimizedImage
                src={offer.imageUrl}
                alt={offer.title}
                width={1200}
                sizes="(min-width: 1024px) 1200px, 100vw"
                loading={index === 0 && !standalone ? 'eager' : 'lazy'}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/55 to-stone-950/15" />

            <div
              className={`absolute inset-y-0 left-0 ${
                slideCompact ? 'pl-6 pr-6 sm:pl-10 sm:pr-10 flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-3' : 'pl-7 pr-6 sm:pl-14 flex-col justify-center max-w-xl'
              } flex justify-center text-left z-20`}
            >
              <div className={slideCompact ? 'max-w-xl' : ''}>
                <span
                  className={`inline-block w-fit px-2.5 py-0.5 sm:py-1 rounded-full bg-amber-500/20 backdrop-blur-sm text-amber-200 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] border border-amber-300/30 ${
                    slideCompact ? 'mb-1.5 sm:mb-2' : 'mb-3'
                  }`}
                >
                  {badgeLabel}
                </span>
                <h2
                  className={`font-display text-white leading-[1.08] tracking-[-0.02em] ${
                    slideCompact ? 'text-xl sm:text-2xl lg:text-3xl mb-1' : 'text-2xl sm:text-4xl lg:text-5xl mb-3'
                  }`}
                >
                  {offer.title}
                </h2>
                <p
                  className={`text-stone-200/90 font-light leading-relaxed ${
                    slideCompact
                      ? 'text-xs sm:text-sm line-clamp-1 max-w-md'
                      : 'text-xs sm:text-sm mb-5 line-clamp-2 max-w-sm sm:max-w-md'
                  }`}
                >
                  {offer.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  handleOfferClick(offer)
                }}
                className="px-5 py-2.5 bg-white hover:bg-amber-50 text-stone-900 rounded-full text-xs font-semibold transition-all duration-300 w-fit shrink-0 active:scale-95 shadow-sm group-hover:shadow-md cursor-pointer"
              >
                {offer.buttonText || 'Explore Offer'}
                <ArrowRight className="w-3.5 h-3.5 inline ml-1.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        )
      })}

      {activeOffers.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 p-2 sm:p-2.5 rounded-full bg-stone-900/50 hover:bg-stone-900/80 sm:bg-white/15 sm:hover:bg-white/30 text-white backdrop-blur-md cursor-pointer z-30 transition-all active:scale-95 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 duration-300 border border-white/20 shadow-md"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 p-2 sm:p-2.5 rounded-full bg-stone-900/50 hover:bg-stone-900/80 sm:bg-white/15 sm:hover:bg-white/30 text-white backdrop-blur-md cursor-pointer z-30 transition-all active:scale-95 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 duration-300 border border-white/20 shadow-md"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div
            className={`absolute ${
              isCompact ? 'bottom-2.5 sm:bottom-3' : 'bottom-4 sm:bottom-5'
            } left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-30 bg-stone-900/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10`}
          >
            {activeOffers.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  if (e && e.stopPropagation) e.stopPropagation()
                  setCurrentSlide(idx)
                }}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentSlide ? 'bg-amber-300 w-6' : 'bg-white/40 hover:bg-white/75 w-2'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )

  if (standalone || isCompact) {
    return (
      <section className="py-4 sm:py-5 bg-[#FDFCF7]" aria-label="Featured Promotion">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {bannerElement}
        </div>
      </section>
    )
  }

  return bannerElement
}
