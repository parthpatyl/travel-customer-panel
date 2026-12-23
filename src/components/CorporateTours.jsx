import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Building2, ArrowRight, CheckCircle2, Quote, ChevronLeft, ChevronRight, Star, Calendar, FileText, X } from 'lucide-react'
import { formatCurrency } from '../utils/currency'
import { SmartMarkdown } from '../utils/markdownUtils'
import PackageBrochureModal from './PackageBrochureModal'
import ItineraryDownloadLeadModal from './ItineraryDownloadLeadModal'
import OptimizedImage from './OptimizedImage'
import { API_URL, getImgUrl } from '../utils/image'
import corporateHero from '../assets/corporate-hero.webp'

const imgUrl = getImgUrl

export default function CorporateTours({ onNavigate }) {
  const [packages, setPackages] = useState([])
  const [clients, setClients] = useState([])
  const [corporateTestimonials, setCorporateTestimonials] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [testiIndex, setTestiIndex] = useState(0)
  const [selectedItineraryPkg, setSelectedItineraryPkg] = useState(null)
  const [brochurePkg, setBrochurePkg] = useState(null)
  const [leadGatePkg, setLeadGatePkg] = useState(null)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (selectedItineraryPkg) setSelectedItineraryPkg(null)
      }
    }
    if (selectedItineraryPkg) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [selectedItineraryPkg])

  useEffect(() => {
    const load = async () => {
      try {
        const [pkgRes, clientRes, testiRes] = await Promise.all([
          fetch(`${API_URL}/api/corporate-packages`),
          fetch(`${API_URL}/api/corporate-clients`),
          fetch(`${API_URL}/api/testimonials?type=corporate`),
        ])
        if (pkgRes.ok) setPackages(await pkgRes.json())
        if (clientRes.ok) setClients(await clientRes.json())
        if (testiRes.ok) setCorporateTestimonials(await testiRes.json())
      } catch (err) {
        console.warn('Failed to load corporate data:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Auto-rotate carousel
  useEffect(() => {
    if (corporateTestimonials.length < 2) return
    const interval = setInterval(() => {
      setTestiIndex(i => (i + 1) % corporateTestimonials.length)
    }, 5500)
    return () => clearInterval(interval)
  }, [corporateTestimonials.length])

  // Clamp carousel index if data shrinks
  const clampedTestiIndex = corporateTestimonials.length > 0
    ? Math.min(testiIndex, corporateTestimonials.length - 1)
    : 0

  const filteredPackages = filter === 'all'
    ? packages
    : packages.filter(p => p.category === filter)

  const handleEnquireClick = (pkg) => {
    if (onNavigate) {
      onNavigate('booking', {
        id: 'corporate',
        isCorporate: true,
        destination: pkg?.destination || '',
        corporatePackageId: pkg?.id || ''
      })
    }
  }

  const openBrochure = (pkg) => {
    const startingPrice = pkg.startingPrice ?? pkg.starting_price
    const formatted = {
      id: pkg.id,
      name: pkg.destination,
      duration: pkg.nights,
      region: pkg.category === 'india' ? 'India' : 'International',
      basePrice: startingPrice,
      price: startingPrice,
      currency: pkg.currency || 'INR',
      description: pkg.description,
      itinerary: pkg.itinerary || [],
      highlights: pkg.highlights || [],
      inclusions: pkg.inclusions || [],
      exclusions: pkg.exclusions || [],
      heroImage: pkg.image_url ? imgUrl(pkg.image_url) : undefined,
      cardImage: pkg.image_url ? imgUrl(pkg.image_url) : undefined,
      termsAndConditions: pkg.terms_and_conditions || pkg.termsAndConditions || ''
    }

    // Always require contact details validation before downloading corporate itinerary
    setLeadGatePkg(formatted)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900 text-white">
        <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: `url(${corporateHero})` }} />
        <div className="relative max-w-7xl mx-auto px-4 py-8 sm:py-10 lg:py-12">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm text-amber-200 mb-4">
              <Building2 className="w-4 h-4" />
              Corporate & MICE Travel
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-4">
              Plan Your
              <span className="text-amber-400"> Corporate Events</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 mb-6 leading-relaxed">
              Board retreats, team offsites, and international conferences managed end to end,
              including flights, room blocks, and airport transfers.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="#enquire"
                onClick={(e) => { e.preventDefault(); handleEnquireClick() }}
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                Enquire Now <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#packages"
                onClick={(e) => { e.preventDefault(); document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' }) }}
                className="inline-flex items-center gap-2 border border-white/30 hover:bg-white/10 text-white font-medium px-6 py-3 rounded-lg transition-colors"
              >
                View Packages
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Packages Grid */}
      <section id="packages" className="py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Corporate Packages</h2>
            <div className="flex gap-2 mt-4 sm:mt-0">
              {['all', 'india', 'international'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f ? 'bg-amber-500 text-white' : 'bg-white text-slate-600 hover:bg-gray-100'
                    }`}
                >
                  {f === 'all' ? 'All' : f === 'india' ? 'India' : 'International'}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-4" />
                  <div className="h-6 bg-gray-200 rounded w-2/3 mb-3" />
                  <div className="h-4 bg-gray-200 rounded w-full mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : filteredPackages.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <Building2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg">No packages in this category yet.</p>
              <p className="text-sm mt-1">Contact us for a custom quote.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPackages.map((pkg) => (
                <div key={pkg.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div>
                    {pkg.image_url && (
                      <div className="h-48 overflow-hidden relative">
                        <OptimizedImage src={pkg.image_url} alt={pkg.destination} width={640} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="w-full h-full object-cover" />
                        {pkg.itinerary && pkg.itinerary.length > 0 && (
                          <div className="absolute top-3 right-3 bg-stone-900/80 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-sm">
                            <Calendar className="w-3 h-3 text-amber-400" />
                            {pkg.itinerary.length} Days Itinerary
                          </div>
                        )}
                      </div>
                    )}
                    <div className="p-6">
                      <span className={`inline-block text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full mb-3 ${pkg.category === 'india' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                        {pkg.category === 'india' ? 'India' : 'International'}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 mb-1">{pkg.destination}</h3>
                      <p className="text-sm text-slate-500 mb-1">{pkg.nights}</p>
                      {(pkg.startingPrice ?? pkg.starting_price) && (
                        <p className="text-amber-600 font-semibold mb-3">
                          From {formatCurrency(pkg.startingPrice ?? pkg.starting_price, pkg.currency || 'INR')} / person
                        </p>
                      )}
                      {pkg.description && (
                        <p className="text-sm text-slate-600 mb-4 line-clamp-2">{pkg.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-gray-50 gap-2">
                    <button
                      onClick={() => setSelectedItineraryPkg(pkg)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-amber-600 bg-stone-100 hover:bg-amber-50 px-3 py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5 text-amber-600" />
                      View Itinerary
                    </button>
                    <button
                      onClick={() => handleEnquireClick(pkg)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:text-amber-700 transition-colors cursor-pointer"
                    >
                      Enquire Now <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Itinerary Schedule Details Modal mounted to Body Portal */}
      {selectedItineraryPkg && createPortal(
        <div
          className="fixed inset-0 w-screen h-screen z-[100] bg-stone-950/90 backdrop-blur-md overflow-y-auto flex flex-col"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative bg-[#FAF9F5] w-full min-h-screen flex flex-col animate-in fade-in duration-200">
            {/* Modal Top Header with Image & Title */}
            <div className="relative bg-stone-950 text-white px-6 py-6 sm:px-10 sm:py-8 shrink-0 overflow-hidden border-b border-stone-800">
              {selectedItineraryPkg.image_url && (
                <div className="absolute inset-0 opacity-20 pointer-events-none">
                  <OptimizedImage src={selectedItineraryPkg.image_url} alt="" width={1200} loading="eager" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="relative z-10 max-w-6xl mx-auto flex justify-between items-start gap-6 w-full">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="inline-block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                      {selectedItineraryPkg.category === 'india' ? 'Domestic India MICE' : 'International MICE Tour'}
                    </span>
                    <span className="text-[11px] font-medium text-stone-300 bg-white/10 px-2.5 py-0.5 rounded-full">
                      Corporate Itinerary Blueprint
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight leading-snug break-words">
                    {selectedItineraryPkg.destination}
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-300 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-light">
                    <span className="font-medium text-amber-300">{selectedItineraryPkg.nights}</span>
                    {(selectedItineraryPkg.startingPrice ?? selectedItineraryPkg.starting_price) && (
                      <span className="shrink-0">• Starting from {formatCurrency(selectedItineraryPkg.startingPrice ?? selectedItineraryPkg.starting_price, selectedItineraryPkg.currency || 'INR')} / person</span>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItineraryPkg(null)}
                  className="p-2 sm:px-4 sm:py-2 rounded-full bg-white/10 hover:bg-white/20 text-stone-200 hover:text-white transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 text-xs font-semibold"
                  title="Close (Esc)"
                  aria-label="Close Itinerary"
                >
                  <span className="hidden sm:inline">Close</span>
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Itinerary Timeline Body */}
            <div className="p-6 sm:p-10 max-w-6xl mx-auto w-full space-y-8 flex-1">
              {/* Trip Overview and Corporate Inclusions Bar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {selectedItineraryPkg.description && (
                  <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs space-y-2">
                    <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-amber-600" />
                      Executive Tour Overview
                    </h3>
                    <p className="text-sm text-stone-600 leading-relaxed font-light break-words">{selectedItineraryPkg.description}</p>
                  </div>
                )}
                <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs space-y-3">
                  <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider text-amber-800">
                    MICE Inclusions
                  </h3>
                  <ul className="text-xs text-stone-600 space-y-2 font-light">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      Dedicated MICE Tour Director & Onsite Coordinator
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      Conference & Gala Dinner Venue Setup
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      Executive Coach Transfers & Airport Meet
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      Custom Branding & Team Building Sessions
                    </li>
                  </ul>
                </div>
              </div>

              {/* Day-by-Day Itinerary Timeline */}
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <h3 className="text-sm sm:text-base font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2.5">
                    <Calendar className="w-5 h-5 text-amber-600 shrink-0" />
                    Complete Day-by-Day Itinerary Schedule
                  </h3>
                  <span className="text-xs sm:text-sm text-stone-500 font-medium">
                    {selectedItineraryPkg.itinerary?.length || 0} Scheduled Days
                  </span>
                </div>

                {(!selectedItineraryPkg.itinerary || selectedItineraryPkg.itinerary.length === 0) ? (
                  <div className="text-center py-12 bg-amber-50/40 border border-dashed border-amber-200/80 rounded-2xl px-6">
                    <p className="text-sm text-stone-700 font-medium">Standard corporate itinerary customized based on group size and flight schedule.</p>
                    <p className="text-xs text-stone-500 mt-1.5">Contact our MICE concierge for the complete day-by-day blueprint and bespoke banquet arrangements.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {selectedItineraryPkg.itinerary.map((dayItem, idx) => (
                      <div key={idx} className="bg-white border border-stone-200/90 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-sm transition-all flex flex-col sm:flex-row gap-4 sm:gap-6 items-start">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-600 text-white font-bold text-sm sm:text-base flex items-center justify-center shrink-0 shadow-sm">
                          D{dayItem.day}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm sm:text-base text-stone-900 mb-2 break-words">{dayItem.title}</h4>
                          <SmartMarkdown content={dayItem.desc} className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light break-words" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Sticky Footer Actions */}
            <div className="sticky bottom-0 px-6 py-4 sm:px-10 border-t border-stone-200 bg-white/95 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 shadow-lg">
              <div className="max-w-6xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => openBrochure(selectedItineraryPkg)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs font-bold text-stone-700 hover:text-stone-900 border border-stone-300 bg-white hover:bg-stone-50 px-5 py-2.5 rounded-full transition-all cursor-pointer order-2 sm:order-1"
                >
                  <FileText className="w-4 h-4 text-amber-600" />
                  Download Brochure (PDF)
                </button>
                <div className="flex items-center gap-3 w-full sm:w-auto justify-end order-1 sm:order-2">
                  <button
                    type="button"
                    onClick={() => setSelectedItineraryPkg(null)}
                    className="flex-1 sm:flex-none px-5 py-2.5 text-xs font-semibold text-stone-600 hover:bg-stone-200/60 rounded-full transition-colors cursor-pointer text-center"
                  >
                    Close Itinerary
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const pkg = selectedItineraryPkg
                      setSelectedItineraryPkg(null)
                      handleEnquireClick(pkg)
                    }}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-full shadow-sm transition-all cursor-pointer"
                  >
                    Enquire for this Trip <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Lead Capture Modal for Corporate Itinerary Download */}
      {leadGatePkg && (
        <ItineraryDownloadLeadModal
          pkg={leadGatePkg}
          isOpen={!!leadGatePkg}
          onClose={() => setLeadGatePkg(null)}
          onSuccess={() => {
            const target = leadGatePkg
            setLeadGatePkg(null)
            setBrochurePkg(target)
          }}
        />
      )}

      {/* Brochure Modal for Corporate Package */}
      {brochurePkg && (
        <PackageBrochureModal
          pkg={brochurePkg}
          isOpen={!!brochurePkg}
          onClose={() => setBrochurePkg(null)}
        />
      )}

      {/* Corporate Testimonials Carousel */}
      {corporateTestimonials.length > 0 && (
        <section className="py-8 bg-gray-50 overflow-hidden">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-slate-900 mb-8 sm:mb-10">What Our Clients Say</h2>

            <div className="relative">
              <div className="overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-100">
                <div
                  className="flex transition-transform duration-500 ease-in-out"
                  style={{ transform: `translateX(-${clampedTestiIndex * 100}%)` }}
                >
                  {corporateTestimonials.map((t) => (
                    <div key={t.id} className="min-w-full p-8 sm:p-10 flex flex-col items-center text-center">
                      <Quote className="w-10 h-10 text-amber-200 mb-4 shrink-0" />
                      <p className="text-lg sm:text-xl text-slate-700 leading-relaxed mb-6 italic">&ldquo;{t.text}&rdquo;</p>
                      <div className="flex gap-0.5 mb-3">
                        {Array.from({ length: t.rating || 5 }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <div className="flex items-center gap-3">
                        {t.avatar && (
                          <OptimizedImage src={t.avatar} alt={t.name} width={320} sizes="40px" className="w-10 h-10 rounded-full object-cover" />
                        )}
                        <div>
                          <p className="font-semibold text-slate-900">{t.name}</p>
                          <p className="text-sm text-slate-500">
                            {t.company}{t.company && t.location ? ', ' : ''}{t.location}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {corporateTestimonials.length > 1 && (
                <>
                  <button
                    onClick={() => setTestiIndex(i => (i - 1 + corporateTestimonials.length) % corporateTestimonials.length)}
                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 sm:-translate-x-5 w-10 h-10 rounded-full bg-white shadow-md border border-gray-200 flex items-center justify-center text-slate-600 hover:text-amber-600 hover:border-amber-300 transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setTestiIndex(i => (i + 1) % corporateTestimonials.length)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 sm:translate-x-5 w-10 h-10 rounded-full bg-white shadow-md border border-gray-200 flex items-center justify-center text-slate-600 hover:text-amber-600 hover:border-amber-300 transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <div className="flex justify-center gap-2 mt-6">
                    {corporateTestimonials.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setTestiIndex(i)}
                        className={`w-2.5 h-2.5 rounded-full transition-all ${i === clampedTestiIndex ? 'bg-amber-500 w-6' : 'bg-gray-300 hover:bg-gray-400'
                          }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Client Logo Wall */}
      {clients.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-center text-slate-900 mb-3">Trusted By</h2>
            <p className="text-slate-500 text-center mb-10">Leading companies that partner with us for corporate travel</p>
            <div className="flex flex-wrap justify-center items-center gap-10">
              {clients.map((client) => (
                <div key={client.id} className="flex flex-col items-center gap-2">
                  {client.logo_url ? (
                    <OptimizedImage src={client.logo_url} alt={client.name} width={320} sizes="160px" className="h-12 object-contain grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all" />
                  ) : (
                    <div className="w-24 h-12 bg-gray-100 rounded flex items-center justify-center text-xs text-gray-400 font-medium">
                      {client.name}
                    </div>
                  )}
                  {client.industry && <span className="text-xs text-gray-400">{client.industry}</span>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trust Copy Block */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6">
            End-to-End MICE Management
          </h2>
          <p className="text-slate-600 text-lg leading-relaxed mb-8">
            Our MICE desk handles venue sourcing, room blocks, airport transfers, team sessions, and gala dinners so your team can focus on its agenda.
          </p>
          <div className="grid sm:grid-cols-3 gap-6 text-left">
            {[
              { title: 'Conferences & Summits', items: ['Venue sourcing & negotiation', 'AV & production management', 'Delegate registration & travel'] },
              { title: 'Incentive Travel', items: ['Curated experiences & activities', 'Luxury accommodation', 'Team-building programs'] },
              { title: 'Meetings & Retreats', items: ['Board meetings & offsites', 'Wellness & adventure add-ons', 'Post-event reporting'] },
            ].map((col) => (
              <div key={col.title} className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-slate-900 mb-3">{col.title}</h3>
                <ul className="space-y-2">
                  {col.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
