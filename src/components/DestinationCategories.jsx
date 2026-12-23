import { useState, useEffect, useRef, useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import OptimizedImage from './OptimizedImage'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const REGION_FALLBACKS = {
  europe: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=400&q=80',
  asia: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=400&q=80',
  africa: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=400&q=80',
  'north-america': 'https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&w=400&q=80',
  'south-america': 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=400&q=80',
  'middle-east': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=400&q=80',
  australia: 'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&w=400&q=80'
}

function countPackagesForDestination(packages, dest) {
  if (!Array.isArray(packages) || packages.length === 0) return 0
  const searchTerm = (dest.search || dest.name || '').toLowerCase().trim()
  const regionTerm = (dest.region || '').toLowerCase().trim()
  const tokens = searchTerm
    ? searchTerm.split(/\s*(?:&|\band\b|\/|,)\s*/).map(t => t.trim()).filter(t => t.length > 1)
    : []

  return packages.filter(pkg => {
    const haystack = [
      pkg.name,
      pkg.description,
      pkg.region,
      pkg.category,
      ...(pkg.highlights || []),
      ...(pkg.inclusions || [])
    ].filter(Boolean).join(' ').toLowerCase()

    if (tokens.length > 0) {
      return tokens.some(t => haystack.includes(t))
    }
    if (searchTerm) {
      return haystack.includes(searchTerm)
    }
    return regionTerm ? (pkg.region || '').toLowerCase() === regionTerm || haystack.includes(regionTerm) : false
  }).length
}

export default function DestinationCategories({ onExplore, packages = [] }) {
  const [destinations, setDestinations] = useState([])
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const scrollRef = useRef(null)

  // Fetch dynamic carousel items from API
  useEffect(() => {
    fetch(`${API_URL}/api/navigation/carousel`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (Array.isArray(data)) {
          setDestinations(data.filter(item => item.isActive !== false))
        }
      })
      .catch(() => {
        // Keep current state on network failure
      })
  }, [])

  const liveCounts = useMemo(() => {
    const map = {}
    destinations.forEach(dest => {
      const key = dest.id || dest.name
      map[key] = countPackagesForDestination(packages, dest)
    })
    return map
  }, [destinations, packages])

  const checkScroll = () => {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 4)
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4)
  }

  const scrollStrip = (dir) => {
    scrollRef.current?.scrollBy?.({ left: dir * 360, behavior: 'smooth' })
  }

  useEffect(() => {
    checkScroll()
    window.addEventListener('resize', checkScroll)
    return () => window.removeEventListener('resize', checkScroll)
  }, [destinations])

  if (destinations.length === 0) return null

  return (
    <section className="relative z-10 py-4 sm:py-5 bg-[#FDFCF7] overflow-hidden" aria-label="Explore destinations">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative">
          {/* Fade masks */}
          <div
            className={`pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-14 z-10 bg-gradient-to-r from-[#FDFCF7] to-transparent transition-opacity duration-300 ${canScrollLeft ? 'opacity-100' : 'opacity-0'}`}
          />
          <div
            className={`pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-14 z-10 bg-gradient-to-l from-[#FDFCF7] to-transparent transition-opacity duration-300 ${canScrollRight ? 'opacity-100' : 'opacity-0'}`}
          />

          {/* Floating circular scroll controls (desktop) */}
          <button
            type="button"
            onClick={() => scrollStrip(-1)}
            aria-label="Scroll destinations left"
            tabIndex={canScrollLeft ? 0 : -1}
            className={`hidden md:flex absolute top-1/2 -translate-y-1/2 left-2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-stone-900 shadow-md border border-stone-200/80 backdrop-blur-md items-center justify-center transition-all duration-300 cursor-pointer hover:scale-105 active:scale-95 ${
              canScrollLeft ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-90 pointer-events-none'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollStrip(1)}
            aria-label="Scroll destinations right"
            tabIndex={canScrollRight ? 0 : -1}
            className={`hidden md:flex absolute top-1/2 -translate-y-1/2 right-2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-stone-900 shadow-md border border-stone-200/80 backdrop-blur-md items-center justify-center transition-all duration-300 cursor-pointer hover:scale-105 active:scale-95 ${
              canScrollRight ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-90 pointer-events-none'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div
            ref={scrollRef}
            onScroll={checkScroll}
            className="overflow-x-auto snap-x snap-mandatory scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <div className="flex w-fit min-w-full justify-center gap-3 sm:gap-3.5">
              {destinations.map((dest, index) => {
                const key = dest.id || dest.name
                const dynamicCount = liveCounts[key] ?? 0
                const fallback = dest.fallback || REGION_FALLBACKS[dest.region?.toLowerCase()] || REGION_FALLBACKS.europe
                const img = dest.image || fallback

                return (
                  <button
                    key={dest.id || dest.name + index}
                    type="button"
                    onClick={() => onExplore(dest.region, dest.search || dest.name || '')}
                    aria-label={`Explore ${dest.name} destinations`}
                    className="w-[132px] sm:w-[156px] md:w-[172px] aspect-[3/4] shrink-0 snap-start relative rounded-2xl overflow-hidden bg-stone-200 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 text-left shadow-sm"
                  >
                    <OptimizedImage
                      src={img}
                      fallback={fallback}
                      alt={`${dest.name} travel destinations`}
                      width={360}
                      sizes="(min-width: 768px) 172px, (min-width: 640px) 156px, 132px"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
                    <div className="absolute top-2.5 left-2.5 pointer-events-none">
                      {dynamicCount > 0 ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-stone-950/75 backdrop-blur-md text-white text-[11px] font-medium border border-white/15 shadow-xs tabular-nums">
                          {dynamicCount} {dynamicCount === 1 ? 'tour' : 'tours'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-stone-900/55 backdrop-blur-md text-stone-200 text-[11px] font-medium border border-white/10">
                          Coming soon
                        </span>
                      )}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 px-3 pb-2.5 pointer-events-none">
                      <span className="block text-xs sm:text-sm font-medium text-white leading-snug">
                        {dest.name}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
