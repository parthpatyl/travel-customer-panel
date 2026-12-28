import { useState, useEffect } from 'react'
import { Compass, CalendarRange, Sparkles, Globe, MapPin, Award, Heart, ChevronLeft, ChevronRight } from 'lucide-react'
import { getImgUrl as resolveImgUrl } from '../utils/image'
import OptimizedImage from './OptimizedImage'

const getImgUrl = (url) => {
  if (!url) return ''
  return resolveImgUrl(url)
}

const DEFAULT_HERO_SLIDES = []

const iconMap = {
  Compass,
  Sparkles,
  Globe,
  MapPin,
  Award,
  Heart,
  CalendarRange
}

export default function HeroSection({ onExplore, onBook, heroSettings }) {
  const customImages = Array.isArray(heroSettings?.bgImages) && heroSettings.bgImages.length > 0
    ? heroSettings.bgImages.map(img => ({ url: getImgUrl(img), caption: '' })).filter(s => s.url)
    : heroSettings?.bgImage
      ? [{ url: getImgUrl(heroSettings.bgImage), caption: '' }].filter(s => s.url)
      : DEFAULT_HERO_SLIDES

  const slides = customImages

  const isVideoMode = heroSettings?.mediaType === 'video' && Boolean(heroSettings?.videoUrl?.trim())
  const rawVideoUrl = heroSettings?.videoUrl?.trim() || ''
  const posterUrl = getImgUrl(heroSettings?.videoPoster) || '/assets/hero-tropical.webp'

  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const [prevVideoUrl, setPrevVideoUrl] = useState(rawVideoUrl)
  if (rawVideoUrl !== prevVideoUrl) {
    setPrevVideoUrl(rawVideoUrl)
    setVideoError(false)
  }

  const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  // Auto-advance hero carousel every 5 seconds (paused on hover)
  useEffect(() => {
    if (isVideoMode || isPaused || slides.length <= 1) return
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [isVideoMode, isPaused, slides.length])

  const titleMain = heroSettings?.titleMain ?? 'Kraft your perfect'
  const titleItalic = heroSettings?.titleItalic ?? 'journey.'
  const description = heroSettings?.description ?? "Custom holidays across Europe, Asia, and Africa.\nPlanned end-to-end from flights and transfers to private local guides."
  const btnPrimaryText = heroSettings?.btnPrimaryText || 'Explore Packages'
  const btnSecondaryText = heroSettings?.btnSecondaryText || 'Plan a Custom Trip'

  const defaultStats = [
    { value: '10+', label: 'Trips Crafted', icon: 'Compass' },
    { value: '52%', label: 'Satisfaction', icon: 'Sparkles' },
    { value: '40+', label: 'Destinations', icon: 'Globe' }
  ]

  const displayStats = (heroSettings?.stats && heroSettings.stats.length > 0)
    ? heroSettings.stats
    : defaultStats

  return (
    <section
      className="relative min-h-[75vh] sm:min-h-[88vh] flex items-end justify-center overflow-hidden pt-20 pb-12 sm:pt-32 sm:pb-20"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Media: Ambient Video or Image Carousel */}
      <div className="absolute inset-0">
        {isVideoMode ? (
          !videoError && !prefersReducedMotion ? (
            <video
              key={rawVideoUrl}
              src={rawVideoUrl}
              poster={posterUrl}
              autoPlay
              muted
              loop
              playsInline
              onError={() => setVideoError(true)}
              aria-hidden="true"
              className="w-full h-full object-cover"
            />
          ) : (
            <OptimizedImage
              src={posterUrl}
              fallback="/assets/hero-tropical.webp"
              alt="Luxury travel destination"
              width={1920}
              quality={85}
              sizes="100vw"
              className="w-full h-full object-cover"
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              disablePlaceholder
            />
          )
        ) : (
          slides.map((slide, idx) => {
            const isActive = idx === currentSlide
            return (
              <div
                key={idx}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  isActive ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'
                }`}
              >
                <OptimizedImage
                  src={slide.url}
                  fallback="/assets/hero-tropical.webp"
                  alt={slide.caption || 'Luxury travel destination'}
                  width={1920}
                  quality={85}
                  sizes="100vw"
                  className="w-full h-full object-cover scale-100 transform transition-transform duration-10000 ease-out"
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding={idx === 0 ? 'sync' : 'async'}
                  disablePlaceholder={idx === 0}
                />
              </div>
            )
          })
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-stone-950/75 via-stone-950/45 to-stone-950/85 z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/45 via-transparent to-stone-950/35 z-10" />
      </div>

      {/* Hero Content */}
      <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 text-center w-full">

        {/* Headline — display serif */}
        <h1 className="animate-fade-in-up delay-100 font-display text-4xl sm:text-5xl lg:text-7xl text-white leading-[1.05] tracking-[-0.02em] mb-6">
          {titleMain}{' '}
          <span className="block italic text-stone-300 mt-1">{titleItalic}</span>
        </h1>

        {/* Subheadline */}
        <p className="animate-fade-in-up delay-200 text-sm sm:text-base lg:text-lg text-white/85 max-w-2xl mx-auto leading-relaxed mb-10 font-light whitespace-pre-line">
          {description}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 max-w-md mx-auto sm:max-w-none">
          <button
            onClick={() => onExplore?.()}
            className="w-full sm:w-auto px-7 py-3.5 bg-amber-600 hover:bg-amber-500 text-white rounded-full text-sm font-semibold active:scale-[0.97] transition-all duration-300 shadow-lg shadow-amber-900/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            {btnPrimaryText}
          </button>
          <button
            onClick={onBook}
            className="w-full sm:w-auto px-7 py-3.5 bg-white/95 hover:bg-white text-stone-900 rounded-full text-sm font-semibold active:scale-[0.97] transition-all duration-300 shadow-sm flex items-center justify-center gap-2 backdrop-blur-sm cursor-pointer"
          >
            <CalendarRange className="w-4 h-4 text-amber-600" />
            {btnSecondaryText}
          </button>
        </div>

        {/* Floating Stats — clear of the categories strip below */}
        <div className="grid grid-cols-3 gap-2 sm:gap-6 max-w-3xl mx-auto pt-7 border-t border-white/15">
          {displayStats.map((stat, i) => {
            const IconComponent = iconMap[stat.icon] || Compass
            return (
              <div key={i} className="text-center flex flex-col items-center min-w-0">
                <IconComponent className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 mb-2 sm:mb-2.5" />
                <span className="text-xl sm:text-3xl lg:text-4xl font-display text-white tracking-tight">
                  {stat.value}
                </span>
                <p className="text-[10px] sm:text-xs text-white/70 font-medium mt-1 uppercase tracking-[0.08em] sm:tracking-[0.15em]">
                  {stat.label}
                </p>
              </div>
            )
          })}
        </div>

        {/* Carousel Indicators / Navigation Dots — positioned below all elements */}
        {!isVideoMode && slides.length > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            {slides.map((_, dotIdx) => (
              <button
                key={dotIdx}
                onClick={() => setCurrentSlide(dotIdx)}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  dotIdx === currentSlide
                    ? 'w-7 h-2 bg-amber-400'
                    : 'w-2 h-2 bg-white/40 hover:bg-white/70'
                }`}
                aria-label={`Go to slide ${dotIdx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
