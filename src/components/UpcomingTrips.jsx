import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, MapPin, Users, ArrowRight, Calendar, Clock, Check, X, Download } from 'lucide-react'
import { formatCurrency } from '../utils/currency'
import { SmartMarkdown } from '../utils/markdownUtils'
import { DEFAULT_FALLBACK_IMAGE } from '../utils/image'
import OptimizedImage from './OptimizedImage'
import InlineCurrencyPrice from './InlineCurrencyPrice'
import PackageBrochureModal from './PackageBrochureModal'
import ItineraryDownloadLeadModal from './ItineraryDownloadLeadModal'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export default function UpcomingTrips({ onBook, onViewPackage }) {
  const [departures, setDepartures] = useState([])
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedDepartureItinerary, setSelectedDepartureItinerary] = useState(null)
  const [leadGateDeparturePkg, setLeadGateDeparturePkg] = useState(null)
  const [brochureDeparturePkg, setBrochureDeparturePkg] = useState(null)
  const [toast, setToast] = useState(null)
  const [expandedHighlights, setExpandedHighlights] = useState({})

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && selectedDepartureItinerary) {
        setSelectedDepartureItinerary(null)
      }
    }
    if (selectedDepartureItinerary) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [selectedDepartureItinerary])

  useEffect(() => {
    let mounted = true
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10_000)

    const fetchData = async () => {
      try {
        const [depRes, pkgRes] = await Promise.all([
          fetch(`${API_URL}/api/group-departures`, { signal: controller.signal }),
          fetch(`${API_URL}/api/packages`, { signal: controller.signal }),
        ])
        if (mounted && depRes.ok) {
          const depData = await depRes.json()
          if (Array.isArray(depData)) {
            setDepartures(depData)
          }
        }
        if (mounted && pkgRes.ok) {
          const pkgData = await pkgRes.json()
          if (Array.isArray(pkgData)) {
            setPackages(pkgData)
          }
        }
      } catch (err) {
        console.warn('Failed to load group departures:', err)
      } finally {
        clearTimeout(timeoutId)
        if (mounted) setLoading(false)
      }
    }
    fetchData()
    return () => {
      mounted = false
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [])

  const filtered = departures.filter(d => {
    if (statusFilter === 'all') return d.status !== 'cancelled'
    return d.status?.toLowerCase() === statusFilter.toLowerCase()
  })

  const upcomingCount = departures.filter(d => d.status === 'scheduled' || d.status === 'confirmed').length
  const packagesCount = new Set(
    departures
      .filter(d => d.status === 'scheduled' || d.status === 'confirmed')
      .map(d => d.packageId)
      .filter(Boolean)
  ).size

  const handleBookDeparture = (dep) => {
    if (!dep.packageId) {
      setToast('Package data missing. Please refresh and try again.')
      setTimeout(() => setToast(null), 3500)
      return
    }
    const pkg = packages.find(p => p.id === dep.packageId)
    if (pkg) {
      onBook({
        ...pkg,
        departureId: dep.id,
        departureDate: dep.departureDate ? dep.departureDate.split('T')[0] : '',
        returnDate: dep.returnDate ? dep.returnDate.split('T')[0] : '',
        priceModifier: dep.priceModifier || 0
      })
    } else {
      // Fallback with safe defaults
      onBook({
        id: dep.packageId,
        name: dep.packageName || 'Group Tour',
        duration: dep.packageDuration || '',
        region: dep.packageRegion || '',
        price: dep.packageBasePrice || 0,
        currency: dep.packageCurrency || 'INR',
        departureId: dep.id,
        departureDate: dep.departureDate ? dep.departureDate.split('T')[0] : '',
        returnDate: dep.returnDate ? dep.returnDate.split('T')[0] : '',
        priceModifier: dep.priceModifier || 0
      })
    }
  }

  return (
    <section className="py-4 sm:py-5 bg-[#FDFCF7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Stats Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4 sm:mb-5 pb-4 border-b border-stone-200">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700 mb-2 block">
              Upcoming Trips
            </span>
            <h1 className="font-display text-3xl sm:text-4xl text-stone-900 tracking-tight">
              Scheduled Departures
            </h1>
          </div>

          {/* Right-Aligned Stats Counter Pills (Image 2) */}
          <div className="flex items-center gap-3 shrink-0 self-start md:self-auto">
            <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl px-4 py-2.5 flex items-center gap-3 shadow-xs">
              <CalendarDays className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <span className="block text-[11px] text-stone-500 font-medium">Upcoming Departures</span>
                <span className="text-base sm:text-lg font-bold text-stone-900 tabular-nums">{upcomingCount}</span>
              </div>
            </div>
            <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-2xl px-4 py-2.5 flex items-center gap-3 shadow-xs">
              <Users className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <span className="block text-[11px] text-stone-500 font-medium">Packages Available</span>
                <span className="text-base sm:text-lg font-bold text-stone-900 tabular-nums">{packagesCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs Bar */}
        <div className="flex items-center justify-between gap-4 mb-4 sm:mb-5">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'All Trips' },
              { key: 'scheduled', label: 'Scheduled' },
              { key: 'confirmed', label: 'Confirmed' }
            ].map(tab => (
              <button
                key={tab.key}
                type="button"
                aria-pressed={statusFilter === tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all border capitalize cursor-pointer shadow-xs ${
                  statusFilter === tab.key
                    ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                    : 'bg-white text-stone-600 border-stone-200 hover:border-amber-400 hover:text-amber-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div role="status" aria-live="polite" className="text-center py-20 text-stone-500 text-sm">
            Loading departures...
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-20">
            <CalendarDays className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <p className="text-stone-500 text-sm">
              {statusFilter === 'all' ? 'No group departures scheduled yet.' : 'No departures scheduled for this filter.'}
            </p>
            {statusFilter !== 'all' && (
              <button
                onClick={() => setStatusFilter('all')}
                className="mt-3 text-amber-700 text-xs font-semibold hover:underline cursor-pointer"
              >
                Show All Departures
              </button>
            )}
          </div>
        )}

        {/* Departures Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filtered.map((dep, i) => {
            const depTotal = dep.slots?.total ?? dep.slotsTotal ?? 20
            const depBooked = dep.slots?.booked ?? dep.slotsBooked ?? 0
            const spotsLeft = Math.max(0, depTotal - depBooked)
            const isAlmostFull = spotsLeft <= 5 && spotsLeft > 0
            const isFull = spotsLeft <= 0
            const depPkg = packages.find(p => p.id === dep.packageId)
            const activeItinerary = (dep.itinerary && dep.itinerary.length > 0)
              ? dep.itinerary
              : (depPkg?.itinerary || [])

            const packageTitle = dep.packageName || depPkg?.name || dep.title || 'Curated Package'
            const departureBatchTitle = (dep.title && dep.title !== packageTitle) ? dep.title : null
            const highlights = (dep.highlights && dep.highlights.length > 0)
              ? dep.highlights
              : (depPkg?.highlights || [])

            const basePriceNum = Number(dep.packageBasePrice || dep.price || depPkg?.price || depPkg?.basePrice || 0)
            const modifierNum = Number(dep.priceModifier || 0)
            const totalPrice = basePriceNum + modifierNum
            const depCurrency = dep.packageCurrency || depPkg?.currency || 'INR'
            const regionLabel = dep.packageRegion || depPkg?.region
            const durationLabel = dep.packageDuration || depPkg?.duration
            const pillBadgeText = dep.ctaBadge || (
              dep.status === 'cancelled'
                ? 'Cancelled'
                : dep.status === 'departed'
                  ? 'Departed'
                  : 'Guaranteed Departure'
            )
            const isHighlightsExpanded = Boolean(expandedHighlights[dep.id])
            const visibleHighlights = isHighlightsExpanded ? highlights : highlights.slice(0, 2)
            const overviewText = (depPkg?.description || '').split('\n')[0].trim()
            const scarcityPercent = depTotal > 0
              ? Math.min(100, Math.max(0, ((depTotal - spotsLeft) / depTotal) * 100))
              : 100

            return (
              <article
                key={dep.id}
                className="animate-fade-in-up group bg-white border border-[#EAEAE6] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(12,10,9,0.03)] hover:shadow-[0_16px_38px_-14px_rgba(12,10,9,0.14)] hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {/* 1. Card Top 4:3 Image — strictly 2 clean overlays */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-200 shrink-0">
                  <OptimizedImage
                    src={dep.packageCardImage || dep.cardImage || depPkg?.cardImage || dep.packageHeroImage || depPkg?.heroImage || DEFAULT_FALLBACK_IMAGE}
                    fallback={DEFAULT_FALLBACK_IMAGE}
                    alt={packageTitle}
                    width={640}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/65 via-stone-950/15 to-transparent" />

                  {/* Overlay 1 (Top-left): Frosted-glass pill badge */}
                  <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-stone-900 text-[11px] font-medium border border-white/60 shadow-xs">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          dep.status === 'cancelled'
                            ? 'bg-rose-500'
                            : dep.status === 'departed'
                              ? 'bg-stone-400'
                              : 'bg-emerald-500'
                        }`}
                      />
                      <span>{pillBadgeText}</span>
                    </span>
                  </div>

                  {/* Overlay 2 (Bottom-left): Dark translucent date pill */}
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 bg-stone-950/75 backdrop-blur-md text-white px-3 py-1 rounded-full border border-white/15 text-[11px] font-medium">
                    <Calendar className="w-3.5 h-3.5 text-stone-200 shrink-0" strokeWidth={1.5} />
                    <span>
                      {formatDate(dep.departureDate)}
                      {dep.returnDate && ` – ${formatDate(dep.returnDate)}`}
                    </span>
                  </div>
                </div>

                {/* 2. Card Content Body */}
                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  {/* Region & Duration Metadata */}
                  {(regionLabel || durationLabel) && (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-medium mb-2">
                      {regionLabel && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" strokeWidth={1.5} />
                          <span>{regionLabel}</span>
                        </span>
                      )}
                      {regionLabel && durationLabel && (
                        <span className="text-stone-300" aria-hidden="true">·</span>
                      )}
                      {durationLabel && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" strokeWidth={1.5} />
                          <span>{durationLabel}</span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Editorial Serif Title */}
                  <h3 className="font-display text-[19px] font-semibold text-stone-900 group-hover:text-[#1a70c3] transition-colors leading-[1.22] tracking-tight line-clamp-2">
                    {packageTitle}
                  </h3>
                  {departureBatchTitle && (
                    <p className="text-xs text-stone-500 font-normal mt-1 line-clamp-1">
                      {departureBatchTitle}
                    </p>
                  )}

                  {overviewText && (
                    <p className="text-xs text-stone-500 font-normal mt-1.5 line-clamp-1">
                      {overviewText}
                    </p>
                  )}

                  {/* Compact Vertical Highlights List (max 2 by default) */}
                  {highlights && highlights.length > 0 && (
                    <div className="my-3.5 space-y-1.5">
                      <ul className="space-y-1.5">
                        {visibleHighlights.map((h, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-[13px] text-stone-600 leading-snug">
                            <Check className="w-3.5 h-3.5 text-stone-500 shrink-0 mt-0.5" strokeWidth={1.5} />
                            <span className="line-clamp-1">{h}</span>
                          </li>
                        ))}
                      </ul>
                      {highlights.length > 2 && (
                        <button
                          type="button"
                          onClick={() => setExpandedHighlights(prev => ({ ...prev, [dep.id]: !prev[dep.id] }))}
                          className="pl-5.5 py-1 text-[11px] font-medium text-stone-600 hover:text-stone-900 underline underline-offset-2 decoration-stone-300 transition-colors cursor-pointer"
                        >
                          {isHighlightsExpanded ? 'Show fewer highlights' : `+${highlights.length - 2} more highlights`}
                        </button>
                      )}
                    </div>
                  )}

                  {/* 3. Availability, Pricing & Actions Footer */}
                  <div className="mt-auto pt-4 border-t border-[#EAEAE6]">
                    {/* Full-width TOTAL PRICE row */}
                    <div className="w-full mb-3.5">
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400 mb-1">
                        TOTAL PRICE
                      </span>
                      <InlineCurrencyPrice
                        amount={totalPrice}
                        currency={depCurrency}
                        fallbackText="On Request"
                      />
                      {modifierNum !== 0 && (
                        <span className={`block text-[10px] font-medium mt-1 ${modifierNum > 0 ? 'text-amber-700' : 'text-emerald-600'}`}>
                          {modifierNum > 0 ? '+' : ''}{formatCurrency(modifierNum, depCurrency)} modifier
                        </span>
                      )}
                    </div>

                    {/* Full-width Scarcity & Progress Bar row above actions */}
                    <div className="w-full mb-4">
                      <div className="mb-1.5">
                        {isFull ? (
                          <span className="block text-xs font-semibold text-rose-600">Sold Out</span>
                        ) : (
                          <span className={`block text-xs tabular-nums ${isAlmostFull ? 'font-semibold text-amber-700' : 'font-medium text-stone-600'}`}>
                            {spotsLeft} of {depTotal} spots left
                          </span>
                        )}
                      </div>
                      <div
                        className="h-1.5 w-full rounded-full bg-stone-100 overflow-hidden"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={depTotal}
                        aria-valuenow={spotsLeft}
                        aria-label={isFull ? 'Sold out' : `${spotsLeft} of ${depTotal} spots left`}
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isFull ? 'bg-rose-500' : isAlmostFull ? 'bg-amber-600' : 'bg-stone-800'
                          }`}
                          style={{ width: `${scarcityPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Side-by-side Action Buttons */}
                    <div className="grid grid-cols-2 gap-2.5">
                      {activeItinerary.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (onViewPackage && depPkg) {
                              onViewPackage({
                                ...depPkg,
                                departureId: dep.id,
                                departureDate: dep.departureDate,
                                returnDate: dep.returnDate,
                                priceModifier: dep.priceModifier || 0
                              })
                            } else {
                              setSelectedDepartureItinerary({ dep, itinerary: activeItinerary, pkg: depPkg })
                            }
                          }}
                          className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold border border-[#EAEAE6] hover:border-stone-400 text-stone-700 hover:text-stone-900 bg-white hover:bg-stone-50 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          View Itinerary
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleBookDeparture(dep)}
                        disabled={isFull}
                        className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                          isFull
                            ? 'bg-stone-100 text-stone-400 cursor-not-allowed border border-[#EAEAE6]'
                            : 'bg-stone-900 hover:bg-stone-800 text-white cursor-pointer active:scale-98'
                        } ${activeItinerary.length === 0 ? 'col-span-2' : ''}`}
                      >
                        <span>{isFull ? 'Sold Out' : 'Join Departure'}</span>
                        {!isFull && <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* Group Departure Itinerary Timeline Modal mounted to Body Portal */}
      {selectedDepartureItinerary && createPortal(
        <div className="fixed inset-0 z-[100] bg-stone-950/80 backdrop-blur-md overflow-y-auto p-3 sm:p-6 md:p-8 flex items-center justify-center min-h-screen" role="dialog" aria-modal="true">
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] sm:max-h-[88vh] flex flex-col my-auto overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-stone-900 text-white px-5 py-4 sm:px-6 sm:py-5 shrink-0 relative overflow-hidden">
              {selectedDepartureItinerary.dep.packageCardImage && (
                <div className="absolute inset-0 opacity-20 pointer-events-none">
                  <OptimizedImage src={selectedDepartureItinerary.dep.packageCardImage} alt="" width={1200} loading="eager" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="relative z-10 flex justify-between items-start gap-4">
                <div className="min-w-0">
                  <span className="inline-block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 mb-1.5">
                    {selectedDepartureItinerary.dep.ctaBadge || 'Guaranteed Departure'}
                  </span>
                  <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight leading-snug break-words">
                    {selectedDepartureItinerary.dep.title || selectedDepartureItinerary.dep.packageName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs text-stone-300 mt-1.5 font-light">
                    <span className="flex items-center gap-1 text-amber-200 font-medium shrink-0">
                      <CalendarDays className="w-3.5 h-3.5" />
                      {formatDate(selectedDepartureItinerary.dep.departureDate)}
                      {selectedDepartureItinerary.dep.returnDate && ` — ${formatDate(selectedDepartureItinerary.dep.returnDate)}`}
                    </span>
                    {selectedDepartureItinerary.dep.packageDuration && (
                      <span className="shrink-0">• {selectedDepartureItinerary.dep.packageDuration}</span>
                    )}
                    {selectedDepartureItinerary.dep.packageBasePrice && (
                      <span className="font-semibold text-white shrink-0">
                        • {formatCurrency(selectedDepartureItinerary.dep.packageBasePrice + (selectedDepartureItinerary.dep.priceModifier || 0), selectedDepartureItinerary.dep.packageCurrency || selectedDepartureItinerary.pkg?.currency || 'INR')} / person
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDepartureItinerary(null)}
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer shrink-0 mt-0.5"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 min-h-0 custom-scrollbar">
              {/* Flight / Tour notes */}
              {selectedDepartureItinerary.dep.notes && (
                <div className="bg-[#FAF9F5] border border-amber-200/80 rounded-xl p-3.5 sm:p-4 space-y-1">
                  <h4 className="text-[11px] sm:text-xs font-bold text-stone-800 uppercase tracking-wider">Departure Details & Flight Notes</h4>
                  <p className="text-xs text-stone-600 leading-relaxed break-words">{selectedDepartureItinerary.dep.notes}</p>
                </div>
              )}

              {/* Day-by-Day Timeline */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                  <h3 className="text-xs sm:text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
                    Day-by-Day Schedule
                  </h3>
                  <span className="text-[11px] sm:text-xs text-stone-500 font-medium">
                    {selectedDepartureItinerary.itinerary?.length || 0} Days Plan
                  </span>
                </div>

                <div className="space-y-3 relative pl-2 sm:pl-3 before:absolute before:top-3 before:bottom-3 before:left-[1.35rem] sm:before:left-[1.6rem] before:w-0.5 before:bg-stone-200">
                  {selectedDepartureItinerary.itinerary.map((dayItem, idx) => (
                    <div key={idx} className="relative flex items-start gap-3 sm:gap-4">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0 z-10 shadow-sm ring-4 ring-white">
                        D{dayItem.day}
                      </div>
                      <div className="flex-1 min-w-0 bg-stone-50/90 hover:bg-stone-50 border border-stone-200 rounded-xl p-3 sm:p-4 transition-colors">
                        <h4 className="font-bold text-xs sm:text-sm text-stone-900 mb-1 break-words">{dayItem.title}</h4>
                        <SmartMarkdown content={dayItem.desc} className="text-xs text-stone-600 leading-relaxed font-light break-words" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="px-4 py-3 sm:px-6 sm:py-4 border-t border-stone-100 bg-stone-50/95 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <span className="text-xs text-stone-500 font-medium order-2 sm:order-1">
                {(selectedDepartureItinerary.dep.slots?.total ?? selectedDepartureItinerary.dep.slotsTotal ?? 20) - (selectedDepartureItinerary.dep.slots?.booked ?? selectedDepartureItinerary.dep.slotsBooked ?? 0)} seats remaining
              </span>
              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end order-1 sm:order-2">
                <button
                  type="button"
                  onClick={() => {
                    const dep = selectedDepartureItinerary.dep
                    const targetPkg = {
                      ...(selectedDepartureItinerary.pkg || {}),
                      id: dep.packageId || selectedDepartureItinerary.pkg?.id || 'group-dep',
                      name: dep.title || dep.packageName || selectedDepartureItinerary.pkg?.name || 'Group Departure',
                      destination: dep.destination || selectedDepartureItinerary.pkg?.destination || 'Tour',
                      duration: dep.packageDuration || selectedDepartureItinerary.pkg?.duration || `${selectedDepartureItinerary.itinerary?.length || 1} Days`,
                      price: (dep.packageBasePrice || selectedDepartureItinerary.pkg?.price || 0) + (dep.priceModifier || 0),
                      currency: dep.packageCurrency || selectedDepartureItinerary.pkg?.currency || 'INR',
                      itinerary: selectedDepartureItinerary.itinerary || [],
                      heroImage: dep.packageCardImage || selectedDepartureItinerary.pkg?.heroImage,
                      cardImage: dep.packageCardImage || selectedDepartureItinerary.pkg?.cardImage,
                      description: dep.notes || selectedDepartureItinerary.pkg?.description || '',
                      highlights: selectedDepartureItinerary.pkg?.highlights || [],
                      inclusions: selectedDepartureItinerary.pkg?.inclusions || [],
                      exclusions: selectedDepartureItinerary.pkg?.exclusions || []
                    }
                    setLeadGateDeparturePkg(targetPkg)
                  }}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-stone-300 hover:border-amber-500 text-stone-700 hover:text-amber-700 bg-white hover:bg-stone-50 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-amber-600" />
                  Download Itinerary (PDF)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDepartureItinerary(null)}
                  className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-200/60 rounded-xl transition-colors cursor-pointer text-center"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const dep = selectedDepartureItinerary.dep
                    setSelectedDepartureItinerary(null)
                    handleBookDeparture(dep)
                  }}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  Book This Departure <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Lead Capture Modal for Gated Group Departure Itinerary Download */}
      {leadGateDeparturePkg && (
        <ItineraryDownloadLeadModal
          isOpen={!!leadGateDeparturePkg}
          onClose={() => setLeadGateDeparturePkg(null)}
          onSuccess={() => {
            const target = leadGateDeparturePkg
            setLeadGateDeparturePkg(null)
            setBrochureDeparturePkg(target)
          }}
          pkg={leadGateDeparturePkg}
        />
      )}

      {/* Brochure Modal for Printing / Download */}
      {brochureDeparturePkg && (
        <PackageBrochureModal
          isOpen={!!brochureDeparturePkg}
          onClose={() => setBrochureDeparturePkg(null)}
          pkg={brochureDeparturePkg}
        />
      )}

      {toast && (
        <div
          role="alert"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-white shadow-lg"
        >
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}
    </section>
  )
}
