import { useState, useEffect } from 'react'
import { useAgencySettings } from '../context/AgencyContext'
import OptimizedImage from './OptimizedImage'
import InlineCurrencyPrice from './InlineCurrencyPrice'
import { ArrowRight, ChevronLeft, ChevronRight, Check, Calendar } from 'lucide-react'
import Markdown from 'react-markdown'

const MarkdownInline = ({ children, className }) => (
  <Markdown
    components={{
      p: ({ children }) => <span className={className}>{children}</span>,
      strong: ({ children }) => <strong className="font-extrabold">{children}</strong>,
    }}
  >
    {children}
  </Markdown>
)


export default function FeaturedPackages({ packages = [], onViewPackage, settings = {}, onNavigate }) {
  const { settings: contextSettings } = useAgencySettings()
  const effectiveSettings = { ...contextSettings, ...settings }
  // Show 2 balanced rows (6 packages) on the 3-column featured grid
  const featured = packages.slice(0, 6)
  const offers = settings.specialOffers || []

  // Handle clicking on an offer banner or CTA button
  const handleOfferClick = (offer) => {
    const target = offer.linkUrl || offer.targetUrl || offer.targetPage || 'destinations'
    if (!target) return

    // External URL
    if (target.startsWith('http://') || target.startsWith('https://')) {
      window.open(target, '_blank', 'noopener,noreferrer')
      return
    }

    // Direct Package target: package:id, /package/id, or package id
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

    // Named internal page routes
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

  // Define fallbacks if agency has no offers configured
  const defaultOffers = [
    {
      id: 'default-1',
      title: 'Plan a Custom Trip',
      subtitle: 'Share your destination, dates, and group size to receive a custom itinerary and quote.',
      imageUrl: '',
      buttonText: 'Request Custom Quote',
      targetPage: 'booking'
    }
  ]

  const activeOffers = offers.length > 0 ? offers : defaultOffers

  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  // Autoplay functionality
  useEffect(() => {
    if (isPaused || activeOffers.length <= 1) return

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % activeOffers.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [isPaused, activeOffers.length])

  const nextSlide = (e) => {
    if (e && e.stopPropagation) e.stopPropagation()
    setCurrentSlide((prev) => (prev + 1) % activeOffers.length)
  }

  const prevSlide = (e) => {
    if (e && e.stopPropagation) e.stopPropagation()
    setCurrentSlide((prev) => (prev - 1 + activeOffers.length) % activeOffers.length)
  }

  return (
    <section className="py-14 sm:py-20 bg-[#FDFCF7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 mb-7">
          <div>
            <span className="editorial-mark-start text-xs font-semibold uppercase tracking-[0.2em] text-amber-700 mb-2">
              Featured Journeys
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-stone-900 tracking-tight">
              Handpicked this season
            </h2>
          </div>
          <button
            onClick={() => onNavigate && onNavigate('destinations')}
            className="text-xs font-semibold text-amber-700 hover:text-amber-600 transition-colors flex items-center gap-1.5 group"
          >
            View all packages
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Slideshow Banner */}
        <div
          className="max-w-[1400px] h-[220px] sm:h-[300px] lg:h-[340px] mx-auto rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl shadow-stone-900/5 mb-12 relative group bg-stone-900 animate-fade-in border border-stone-200/60"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {activeOffers.map((offer, index) => {
            const isActive = index === currentSlide
            return (
              <div
                key={offer.id}
                onClick={() => handleOfferClick(offer)}
                className={`absolute inset-0 cursor-pointer transition-opacity duration-700 ease-in-out ${isActive ? 'opacity-100 z-10 visible' : 'opacity-0 z-0 pointer-events-none invisible'}`}
                role="button"
                tabIndex={isActive ? 0 : -1}
                aria-label={`View offer: ${offer.title}`}
              >
                {/* Background Image with hover zoom and error fallback */}
                {offer.imageUrl && (
                  <OptimizedImage
                    src={offer.imageUrl}
                    alt={offer.title}
                    width={1200}
                    sizes="(min-width: 1024px) 1200px, 100vw"
                    loading={index === 0 ? 'eager' : 'lazy'}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/45 to-transparent" />

                {/* Content */}
                <div className="absolute inset-y-0 left-0 pl-7 pr-6 sm:pl-14 flex flex-col justify-center max-w-xl text-left z-20">
                  <span className="inline-block w-fit px-2.5 py-1 rounded-full bg-amber-500/20 backdrop-blur-sm text-amber-200 text-xs font-semibold uppercase tracking-[0.18em] mb-3 border border-amber-300/30">
                    {offers.length > 0 ? 'Special Offer' : 'Exclusive Opportunity'}
                  </span>
                  <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl text-white leading-[1.05] tracking-[-0.02em] mb-3">
                    {offer.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-200/90 font-light leading-relaxed mb-5 line-clamp-2 max-w-sm sm:max-w-md">
                    {offer.subtitle}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleOfferClick(offer)
                    }}
                    className="px-5 py-2.5 bg-white hover:bg-amber-50 text-stone-900 rounded-full text-xs sm:text-xs font-semibold transition-all duration-300 w-fit active:scale-95 shadow-sm group-hover:shadow-md cursor-pointer"
                  >
                    {offer.buttonText || 'Explore Offer'}
                    <ArrowRight className="w-3.5 h-3.5 inline ml-1.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            )
          })}

          {/* Navigation Controls */}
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

              {/* Pagination Dots */}
              <div className="absolute bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-30 bg-stone-900/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                {activeOffers.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      if (e && e.stopPropagation) e.stopPropagation()
                      setCurrentSlide(idx)
                    }}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === currentSlide
                        ? 'bg-amber-300 w-6'
                        : 'bg-white/40 hover:bg-white/75 w-2'
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {featured.map((pkg, index) => {
            const rawPrice = pkg.price ?? pkg.basePrice
            const highlights = Array.isArray(pkg.highlights) ? pkg.highlights : []
            return (
              <article
                key={pkg.id}
                onClick={() => onViewPackage(pkg)}
                className="animate-fade-in-up group bg-white border border-[#EAEAE6] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(12,10,9,0.03)] hover:shadow-[0_18px_40px_-14px_rgba(12,10,9,0.12)] hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col h-full"
                style={{ animationDelay: `${index * 80 + 200}ms` }}
              >
                {/* Clean 4:3 Image — no overlays */}
                <div className="relative aspect-[4/3] w-full overflow-hidden shrink-0 bg-stone-100">
                  <OptimizedImage
                    src={pkg.cardImage}
                    alt={pkg.name}
                    width={800}
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                  />
                </div>

                {/* Card Body */}
                <div className="p-6 flex flex-col flex-grow">
                  <div>
                    {/* Uppercase Muted Slate Blue Eyebrow */}
                    <div className="text-[11px] font-semibold tracking-[0.14em] text-[#4A6B82] uppercase mb-2.5">
                      {pkg.region}{pkg.duration ? ` · ${pkg.duration}` : ''}
                    </div>

                    <h3 className="font-display text-[21px] font-semibold text-stone-900 group-hover:text-[#1a70c3] transition-colors leading-[1.22] tracking-tight line-clamp-2 mb-2.5">
                      {pkg.name}
                    </h3>

                    <MarkdownInline className="text-sm text-stone-500 font-normal leading-relaxed line-clamp-2 mb-4 block">
                      {(pkg.description || '').split('\n')[0]}
                    </MarkdownInline>

                    {highlights.length > 0 && (
                      <ul className="space-y-1.5 mb-4">
                        {highlights.slice(0, 2).map((h, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-[13px] text-stone-600 leading-snug">
                            <Check className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" strokeWidth={1.5} />
                            <span className="line-clamp-1">{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {pkg.bestMonth && (
                      <div className="inline-flex items-center gap-1.5 text-xs text-stone-500 font-normal mb-4">
                        <Calendar className="w-3.5 h-3.5 text-stone-400 shrink-0" strokeWidth={1.5} />
                        <span>
                          Best time: <strong className="font-medium text-stone-700">{pkg.bestMonth}</strong>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Price & Explore Footer */}
                  <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 pt-4 mt-auto border-t border-[#EAEAE6]">
                    <div className="shrink-0 max-w-full">
                      <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-[0.14em] block mb-1">
                        FROM
                      </span>
                      <InlineCurrencyPrice
                        amount={rawPrice}
                        currency={pkg.currency}
                        settings={effectiveSettings}
                        isBespoke={Boolean(pkg.isBespoke)}
                        fallbackText={pkg.isBespoke ? 'Custom Quote' : 'On Request'}
                      />
                    </div>
                    <span className="ml-auto text-stone-900 group-hover:text-[#1a70c3] text-xs font-semibold transition-colors inline-flex items-center gap-1.5 pb-1 shrink-0 whitespace-nowrap">
                      Explore
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" strokeWidth={1.5} />
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
