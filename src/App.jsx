import { useState, useEffect, useCallback, lazy, Suspense } from 'react'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import FeaturedPackages from './components/FeaturedPackages'
import TestimonialsSection from './components/TestimonialsSection'
import Footer from './components/Footer'
import FloatingWhatsApp from './components/FloatingWhatsApp'
import DestinationCategories from './components/DestinationCategories'
import UpcomingTrips from './components/UpcomingTrips'
import SpecialityCategories from './components/SpecialityCategories'
import PromoBannerCarousel from './components/PromoBannerCarousel'
import { updatePageMeta } from './utils/meta'
import { DEFAULT_HERO_IMAGE } from './utils/image'
import OptimizedImage from './components/OptimizedImage'
import { PageSkeleton } from './components/Skeletons'
import { Compass } from 'lucide-react'

// Route-level Code Splitting for non-home pages
const DestinationsPage = lazy(() => import('./components/DestinationsPage'))
const PackageDetail = lazy(() => import('./components/PackageDetail'))
const AboutPage = lazy(() => import('./components/AboutPage'))
const BookingPage = lazy(() => import('./components/BookingPage'))
const LuxuryExperiences = lazy(() => import('./components/LuxuryExperiences'))
const CorporateTours = lazy(() => import('./components/CorporateTours'))
const EnquiryPage = lazy(() => import('./components/EnquiryPage'))
const GiftCardsPage = lazy(() => import('./components/GiftCardsPage'))
const TripStoriesPage = lazy(() => import('./components/TripStoriesPage'))

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function getInitialRoute() {
  const path = window.location.pathname.toLowerCase()
  const hash = window.location.hash.replace('#', '').toLowerCase()
  const searchParams = new URLSearchParams(window.location.search)
  const querySearch = searchParams.get('search') || searchParams.get('q') || searchParams.get('destination') || ''

  // 1. Direct package deep links (/package/:id or #/package/:id or ?pkg=:id)
  const pkgMatch = path.match(/^\/package\/([\w-]+)/i) || hash.match(/^\/?package\/([\w-]+)/i)
  if (pkgMatch) {
    return { page: 'detail', pkgId: pkgMatch[1], enquiryId: null, region: 'All', search: '' }
  }
  const queryPkg = searchParams.get('pkg') || searchParams.get('package')
  if (queryPkg) {
    return { page: 'detail', pkgId: queryPkg, enquiryId: null, region: 'All', search: '' }
  }

  // 2. Enquiry link (/enquiry/:id or hash enquiry=...)
  const enqMatch = path.match(/^\/enquiry\/([\w-]+)/i)
  if (enqMatch) {
    return { page: 'enquiry', pkgId: null, enquiryId: enqMatch[1], region: 'All', search: '' }
  }
  if (hash.startsWith('enquiry=')) {
    return { page: 'booking', pkgId: null, enquiryId: hash.replace('enquiry=', ''), region: 'All', search: '' }
  }

  // 3. Destination filter links (/destination/:region)
  const destMatch = path.match(/^\/destination\/([\w%.-]+)/i)
  if (destMatch) {
    const rawName = decodeURIComponent(destMatch[1]).replace(/[-_]+/g, ' ').trim()
    const KNOWN_REGIONS = ['Africa', 'Asia', 'Europe', 'India', 'Middle East', 'Australia', 'North America', 'South America']
    const matchedKnown = KNOWN_REGIONS.find(r => r.toLowerCase() === rawName.toLowerCase())
    const regName = matchedKnown || rawName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    return { page: 'destinations', pkgId: null, enquiryId: null, region: regName, search: querySearch }
  }

  // 4. Standard path routes
  if (path === '/reviews' || path === '/gallery' || hash === 'reviews' || hash === 'gallery') {
    return { page: 'gallery', pkgId: null, enquiryId: null, region: 'All', search: '' }
  }
  if (path === '/destinations' || hash === 'destinations') {
    const regParam = searchParams.get('region')
    let resolvedRegion = 'All'
    if (regParam) {
      const rawReg = decodeURIComponent(regParam).replace(/[-_]+/g, ' ').trim()
      const KNOWN_REGIONS = ['Africa', 'Asia', 'Europe', 'India', 'Middle East', 'Australia', 'North America', 'South America']
      const matched = KNOWN_REGIONS.find(r => r.toLowerCase() === rawReg.toLowerCase())
      resolvedRegion = matched || rawReg.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    }
    return { page: 'destinations', pkgId: null, enquiryId: null, region: resolvedRegion, search: querySearch }
  }
  if (path === '/about' || hash === 'about') {
    return { page: 'about', pkgId: null, enquiryId: null, region: 'All', search: '' }
  }
  if (path === '/luxury' || hash === 'luxury') {
    return { page: 'luxury', pkgId: null, enquiryId: null, region: 'All', search: '' }
  }
  if (path === '/corporate' || hash === 'corporate') {
    return { page: 'corporate', pkgId: null, enquiryId: null, region: 'All', search: '' }
  }
  if (path === '/group-tours' || hash === 'group-tours') {
    return { page: 'group-tours', pkgId: null, enquiryId: null, region: 'All', search: '' }
  }
  if (path === '/booking' || hash === 'booking') {
    return { page: 'booking', pkgId: null, enquiryId: null, region: 'All', search: '' }
  }

  const validPages = ['home', 'destinations', 'about', 'luxury', 'booking', 'group-tours', 'corporate', 'giftcards', 'gallery']
  return { page: validPages.includes(hash) ? hash : 'home', pkgId: null, enquiryId: null, region: 'All', search: querySearch }
}

function getValidCustomerCache(key) {
  try {
    if (localStorage.getItem('kraft_customer_cache_api_url') !== API_URL) return null
    const cached = localStorage.getItem(key)
    return cached ? JSON.parse(cached) : null
  } catch {
    return null
  }
}

function App() {
  const initialRoute = getInitialRoute()
  const [activePage, setActivePage] = useState(initialRoute.page)
  const [selectedEnquiryId, setSelectedEnquiryId] = useState(initialRoute.enquiryId)
  const [initialRegion, setInitialRegion] = useState(initialRoute.region || 'All')

  const [packages, setPackages] = useState(() => {
    const parsed = getValidCustomerCache('kraft_customer_packages')
    return Array.isArray(parsed) ? parsed : []
  })

  const [detailPkgId, setDetailPkgId] = useState(initialRoute.pkgId || null)
  const [selectedPackage, setSelectedPackage] = useState(null)
  const [isPkgLoading, setIsPkgLoading] = useState(Boolean(initialRoute.pkgId))
  const [pkgNotFound, setPkgNotFound] = useState(false)
  const [testimonials, setTestimonials] = useState(() => {
    const parsed = getValidCustomerCache('kraft_customer_testimonials')
    return Array.isArray(parsed) ? parsed : []
  })
  const [initialSearch, setInitialSearch] = useState(initialRoute.search || '')
  const [stats, setStats] = useState(() => {
    const parsed = getValidCustomerCache('kraft_customer_stats')
    if (parsed && typeof parsed === 'object') return parsed
    return {
      tripsCrafted: '10+',
      satisfaction: '52%',
      destinations: '40+'
    }
  })
  const [settings, setSettings] = useState(() => {
    const parsed = getValidCustomerCache('kraft_customer_settings')
    if (parsed && typeof parsed === 'object') return parsed
    return {
      agencyName: 'KRAFT YOUR TRIP',
      agencyAddress: 'Mumbai, Maharashtra, India',
      agencyPhone: '+91 7046704693',
      agencyEmail: 'contact@kraftyourtrip.com'
    }
  })

  // Load dynamic data with SWR (instant cache hydration per API_URL + background revalidation)
  useEffect(() => {
    try {
      const cachedApiUrl = localStorage.getItem('kraft_customer_cache_api_url')
      if (cachedApiUrl && cachedApiUrl !== API_URL) {
        localStorage.removeItem('kraft_customer_packages')
        localStorage.removeItem('kraft_customer_testimonials')
        localStorage.removeItem('kraft_customer_stats')
        localStorage.removeItem('kraft_customer_settings')
        localStorage.removeItem('kraft_customer_cache_timestamp')
        localStorage.removeItem('kraft_customer_cache_api_url')
      }
    } catch {
      // ignore
    }

    const loadDynamicData = async () => {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000)

      try {
        const [pkgRes, testRes, settingsRes, statsRes] = await Promise.allSettled([
          fetch(`${API_URL}/api/packages`, { signal: controller.signal }),
          fetch(`${API_URL}/api/testimonials?status=approved`, { signal: controller.signal }),
          fetch(`${API_URL}/api/settings`, { signal: controller.signal }),
          fetch(`${API_URL}/api/stats`, { signal: controller.signal })
        ])

        clearTimeout(timeoutId)
        let anySuccess = false

        if (pkgRes.status === 'fulfilled' && pkgRes.value.ok) {
          const pkgData = await pkgRes.value.json()
          if (Array.isArray(pkgData)) {
            setPackages(pkgData)
            try { localStorage.setItem('kraft_customer_packages', JSON.stringify(pkgData)) } catch (_e) { /* ignore */ }
            anySuccess = true
          }
        }

        if (testRes.status === 'fulfilled' && testRes.value.ok) {
          const testData = await testRes.value.json()
          if (Array.isArray(testData)) {
            setTestimonials(testData)
            try { localStorage.setItem('kraft_customer_testimonials', JSON.stringify(testData)) } catch (_e) { /* ignore */ }
            anySuccess = true
          }
        }

        if (settingsRes.status === 'fulfilled' && settingsRes.value.ok) {
          const settingsData = await settingsRes.value.json()
          setSettings(settingsData)
          try { localStorage.setItem('kraft_customer_settings', JSON.stringify(settingsData)) } catch (_e) { /* ignore */ }
          anySuccess = true
        }

        if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
          const statsData = await statsRes.value.json()
          setStats(statsData)
          try { localStorage.setItem('kraft_customer_stats', JSON.stringify(statsData)) } catch (_e) { /* ignore */ }
          anySuccess = true
        }

        if (anySuccess) {
          try {
            localStorage.setItem('kraft_customer_cache_timestamp', Date.now().toString())
            localStorage.setItem('kraft_customer_cache_api_url', API_URL)
          } catch (_e) { /* ignore */ }
        }
      } catch (err) {
        clearTimeout(timeoutId)
        console.warn('Backend API connection timed out or failed, using cached state:', err)
      }
    }

    loadDynamicData()
  }, [])

  // Resolve package for direct deep-link /package/:id or sharable URL
  useEffect(() => {
    if (activePage !== 'detail' || !detailPkgId) return

    // 1. If already selected and matches ID, nothing to fetch
    if (selectedPackage && selectedPackage.id?.toLowerCase() === detailPkgId.toLowerCase()) {
      setIsPkgLoading(false)
      setPkgNotFound(false)
      return
    }

    // 2. Search in loaded packages (by ID or slugified name)
    const q = detailPkgId.toLowerCase()
    const matched = packages.find(p => 
      p.id?.toLowerCase() === q ||
      p.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') === q
    )
    if (matched) {
      setSelectedPackage(matched)
      setIsPkgLoading(false)
      setPkgNotFound(false)
      return
    }

    // 3. Fallback: fetch directly from backend API /api/packages/:id
    let isCancelled = false
    setIsPkgLoading(true)
    fetch(`${API_URL}/api/packages/${encodeURIComponent(detailPkgId)}`)
      .then(res => {
        if (!res.ok) throw new Error('Package not found')
        return res.json()
      })
      .then(data => {
        if (!isCancelled && data && data.id) {
          setSelectedPackage(data)
          setIsPkgLoading(false)
          setPkgNotFound(false)
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setIsPkgLoading(false)
          setPkgNotFound(true)
        }
      })

    return () => {
      isCancelled = true
    }
  }, [activePage, detailPkgId, packages, selectedPackage])

  // Helper for CMS Section Visibility toggles
  const isSectionVisible = (secKey) => {
    return settings?.sectionVisibility?.[secKey] !== false
  }

  // Push a history entry and update state together with clean unique URLs
  const navigate = useCallback((page, pkg = null, region = 'All', search = '', enquiryId = null) => {
    const safeRegion = (typeof region === 'string' && region) ? region : 'All'
    let newPath = '/'
    if (page === 'enquiry' && enquiryId) {
      newPath = `/enquiry/${enquiryId}`
    } else if (page === 'detail' && pkg?.id) {
      newPath = `/package/${pkg.id}`
    } else if (page === 'destinations') {
      const regPart = safeRegion !== 'All' ? `/destination/${encodeURIComponent(safeRegion.toLowerCase())}` : '/destinations'
      const searchPart = search ? `?search=${encodeURIComponent(search)}` : ''
      newPath = `${regPart}${searchPart}`
    } else if (page === 'gallery' || page === 'reviews') {
      newPath = '/reviews'
    } else if (page === 'about') {
      newPath = '/about'
    } else if (page === 'corporate') {
      newPath = '/corporate'
    } else if (page === 'group-tours') {
      newPath = '/group-tours'
    } else if (page === 'booking') {
      newPath = '/booking'
    } else if (page === 'luxury') {
      newPath = '/luxury'
    }

    try {
      window.history.pushState({
        page,
        pkgId: pkg?.id ?? null,
        departureId: pkg?.departureId ?? null,
        departureDate: pkg?.departureDate ?? null,
        returnDate: pkg?.returnDate ?? null,
        priceModifier: pkg?.priceModifier ?? 0,
        region: safeRegion,
        search,
        enquiryId
      }, '', newPath)
    } catch {
      // ignore
    }

    setActivePage(page)
    setSelectedPackage(pkg)
    setDetailPkgId(pkg?.id ?? null)
    setInitialRegion(safeRegion)
    setInitialSearch(search)
    setSelectedEnquiryId(enquiryId)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Handle browser back / forward
  useEffect(() => {
    const onPop = (e) => {
      const state = e.state ?? { page: 'home', pkgId: null, departureId: null, departureDate: null, returnDate: null, priceModifier: 0, region: 'All', search: '' }
      let { page, pkgId, departureId, departureDate, returnDate, priceModifier, region, search, enquiryId } = state

      const currPath = window.location.pathname.toLowerCase()
      const dMatch = currPath.match(/^\/destination\/([\w%.-]+)/i)
      const pMatch = currPath.match(/^\/package\/([\w-]+)/i)
      if (pMatch) {
        page = 'detail'
        pkgId = pMatch[1]
      } else if (dMatch) {
        page = 'destinations'
        if (!region || region === 'All') {
          const rawName = decodeURIComponent(dMatch[1]).replace(/[-_]+/g, ' ').trim()
          const KNOWN_REGIONS = ['Africa', 'Asia', 'Europe', 'India', 'Middle East', 'Australia', 'North America', 'South America']
          const matched = KNOWN_REGIONS.find(r => r.toLowerCase() === rawName.toLowerCase())
          region = matched || rawName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
        }
      } else if (currPath === '/destinations') {
        page = 'destinations'
      } else if (currPath === '/reviews' || currPath === '/gallery') {
        page = 'gallery'
      } else if (currPath === '/about') {
        page = 'about'
      } else if (currPath === '/corporate') {
        page = 'corporate'
      } else if (currPath === '/group-tours') {
        page = 'group-tours'
      } else if (currPath === '/booking') {
        page = 'booking'
      } else if (currPath === '/luxury') {
        page = 'luxury'
      }

      const basePkg = pkgId ? packages.find(p => p.id?.toLowerCase() === pkgId?.toLowerCase()) ?? null : null
      const pkg = basePkg
        ? {
            ...basePkg,
            departureId: departureId ?? null,
            departureDate: departureDate ?? null,
            returnDate: returnDate ?? null,
            priceModifier: priceModifier ?? 0
          }
        : null

      const safeRegion = (typeof region === 'string' && region) ? region : 'All'
      setActivePage(page)
      setSelectedPackage(pkg)
      setDetailPkgId(pkgId ?? null)
      setInitialRegion(safeRegion)
      setInitialSearch(search ?? '')
      setSelectedEnquiryId(enquiryId ?? null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [packages])

  // Update dynamic document.title and Open Graph meta tags per section
  useEffect(() => {
    updatePageMeta(
      activePage,
      null,
      activePage === 'home'
        ? { exactTitle: settings?.seoTitle, description: settings?.seoDescription }
        : {}
    )
  }, [activePage, settings?.seoTitle, settings?.seoDescription])

  const handleViewPackage = (pkg) => navigate('detail', pkg)
  const handleExplore = (region = 'All') => {
    const safeRegion = (typeof region === 'string' && region) ? region : 'All'
    navigate('destinations', null, safeRegion)
  }
  const handleBook = (pkg = null) => navigate('booking', pkg)

  return (
    <div className="min-h-screen bg-[#F1F2F4] text-stone-900 font-sans flex flex-col justify-between antialiased overflow-x-clip">
      {/* Header Navigation */}
      <Navbar
        activePage={activePage}
        onNavigate={(page, pkg, region, search) => navigate(page, pkg, region, search)}
        settings={settings}
      />

      {/* Main Content Pages */}
      <main className="flex-grow pt-[56px] lg:pt-[106px]">
        {activePage === 'home' && (
          <div className="animate-fade-in">
            {/* Hero Banner */}
            {isSectionVisible('hero') && (
              <HeroSection
                onExplore={handleExplore}
                onBook={() => handleBook(null)}
                stats={stats}
                heroSettings={settings.heroSection}
              />
            )}

            {/* Destination Categories Strip */}
            {isSectionVisible('categories') && (
              <DestinationCategories onExplore={handleExplore} packages={packages} />
            )}

            {/* Featured Luxury Packages (2 Full Rows) */}
            {isSectionVisible('featured') && (
              <FeaturedPackages
                packages={packages}
                onViewPackage={handleViewPackage}
                settings={settings}
                onNavigate={(page, pkg, region, search) => navigate(page, pkg, region, search)}
              />
            )}

            {/* Mid-Page Promotional Banner (Slot 2: After Packages / Before Scheduled Departures; auto-hides if empty) */}
            <PromoBannerCarousel
              offers={settings.specialOffers}
              placement="after_packages"
              variant="showcase"
              standalone
              packages={packages}
              onViewPackage={handleViewPackage}
              onNavigate={(page, pkg, region, search) => navigate(page, pkg, region, search)}
            />

            {/* Upcoming Group Departures */}
            {isSectionVisible('groupTours') && (
              <UpcomingTrips onBook={handleBook} onViewPackage={handleViewPackage} />
            )}

            {/* Customer Testimonials Grid */}
            {isSectionVisible('testimonials') && (
              <TestimonialsSection testimonials={testimonials} onNavigate={(page) => navigate(page)} />
            )}

            {/* Speciality Tour Categories Grid (Positioned after reviews) */}
            {isSectionVisible('speciality') && (
              <SpecialityCategories
                packages={packages}
                onSelectCategory={(name, keyword, catId) => {
                  if (catId === 'group-tours' || (name && name.toLowerCase().includes('group'))) {
                    navigate('group-tours')
                  } else {
                    navigate('destinations', null, 'All', keyword)
                  }
                }}
              />
            )}

            {/* Final home CTA section */}
            {isSectionVisible('cta') && (() => {
              const cta = settings.ctaSection || {}
              const showContent = cta.showContent !== false
              const badgeText = (cta.badgeText || '').trim()
              const heading = (cta.heading || '').trim()
              const description = (cta.description || '').trim()
              const buttonText = (cta.buttonText || '').trim()
              const bgImage = (cta.bgImage || '').trim()
              const hasTextContent = showContent && Boolean(badgeText || heading || description || buttonText)

              if (!hasTextContent && !bgImage) return null

              if (!hasTextContent) {
                return (
                  <section
                    className="relative overflow-hidden h-72 sm:h-96 lg:h-[420px] bg-stone-900"
                    aria-label="Homepage banner"
                  >
                    <OptimizedImage
                      src={bgImage}
                      fallback={DEFAULT_HERO_IMAGE}
                      alt="Homepage banner"
                      width={1920}
                      sizes="100vw"
                      className="w-full h-full object-cover object-center opacity-100"
                    />
                  </section>
                )
              }

              return (
                <section className="min-h-[320px] sm:min-h-[400px] py-16 sm:py-24 flex items-center justify-center text-center relative overflow-hidden bg-stone-900 text-white">
                  <div className="absolute inset-0">
                    {bgImage && (
                      <OptimizedImage
                        src={bgImage}
                        fallback={DEFAULT_HERO_IMAGE}
                        alt="CTA background image"
                        width={1920}
                        sizes="100vw"
                        className="w-full h-full object-cover object-center opacity-40"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/50 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-stone-950/50 via-transparent to-stone-950/50" />
                  </div>

                  <div className="relative z-10 max-w-4xl mx-auto px-4 space-y-3.5">
                    {badgeText && (
                      <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                        {badgeText}
                      </span>
                    )}
                    {heading && (
                      <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white tracking-[-0.02em] leading-[1.1]">
                        {heading}
                      </h2>
                    )}
                    {description && (
                      <p className="text-sm sm:text-base text-stone-300 max-w-xl mx-auto leading-relaxed font-light whitespace-pre-line">
                        {description}
                      </p>
                    )}
                    {buttonText && (
                      <div className="pt-3">
                        <button
                          onClick={() => handleBook(null)}
                          className="px-7 py-3.5 bg-amber-600 hover:bg-amber-500 text-white rounded-full text-sm font-semibold shadow-lg shadow-amber-900/30 transition-all duration-300 active:scale-[0.98] cursor-pointer"
                        >
                          {buttonText}
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              )
            })()}
          </div>
        )}

        <Suspense fallback={<PageSkeleton />}>
          <div key={activePage} className="animate-page-enter">
          {activePage === 'destinations' && (
            <DestinationsPage
              packages={packages}
              onViewPackage={handleViewPackage}
              initialRegion={initialRegion}
              initialSearch={initialSearch}
              onBook={() => navigate('booking')}
            />
          )}

          {activePage === 'about' && <AboutPage onBook={handleBook} />}

          {activePage === 'luxury' && (
            <LuxuryExperiences onViewPackage={handleViewPackage} onBook={handleBook} />
          )}

          {activePage === 'corporate' && (
            <CorporateTours onNavigate={(page, pkg, region, search) => navigate(page, pkg, region, search)} />
          )}

          {activePage === 'group-tours' && (
            <UpcomingTrips onBook={handleBook} onViewPackage={handleViewPackage} />
          )}

          {activePage === 'booking' && (
            <BookingPage
              key={selectedPackage ? `${selectedPackage.id}-${selectedPackage.departureId || ''}` : 'booking-custom'}
              packages={packages}
              selectedPackage={selectedPackage}
            />
          )}

          {activePage === 'detail' && (
            selectedPackage ? (
              <PackageDetail
                pkg={selectedPackage}
                onBack={handleExplore}
                onBook={handleBook}
                settings={settings}
              />
            ) : isPkgLoading ? (
              <div className="py-32 text-center max-w-md mx-auto px-4">
                <div className="w-10 h-10 mx-auto mb-4 border-3 border-amber-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-widest">Loading luxury journey details...</p>
              </div>
            ) : (
              <div className="py-24 text-center max-w-lg mx-auto px-4 animate-fade-in">
                <div className="w-16 h-16 mx-auto mb-4 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center">
                  <Compass className="w-8 h-8" />
                </div>
                <h2 className="font-display text-2xl text-stone-900 mb-2">Package Not Found</h2>
                <p className="text-sm text-stone-500 mb-6 font-light">
                  The package link you followed may have expired or is unavailable. Explore all our handcrafted destinations to find your next luxury escape.
                </p>
                <button
                  onClick={() => handleExplore('All')}
                  className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-full text-xs font-semibold shadow-md transition-all cursor-pointer"
                >
                  Browse All Destinations
                </button>
              </div>
            )
          )}

          {activePage === 'enquiry' && selectedEnquiryId && (
            <EnquiryPage
              enquiryId={selectedEnquiryId}
              onBackToHome={() => navigate('home')}
            />
          )}

          {activePage === 'giftcards' && (
            <GiftCardsPage onNavigate={(page, pkg, region, search) => navigate(page, pkg, region, search)} />
          )}

          {activePage === 'gallery' && (
            <TripStoriesPage
              testimonials={testimonials}
              packages={packages}
              onStorySubmitted={(newStory) => setTestimonials(prev => [newStory, ...prev])}
            />
          )}
          </div>
        </Suspense>
      </main>

      {/* Footer Branding & Links */}
      <Footer onNavigate={(page) => navigate(page)} settings={settings} />

      {/* Floating WhatsApp Island */}
      <FloatingWhatsApp settings={settings} />
    </div>
  )
}

export default App
