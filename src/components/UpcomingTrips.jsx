import { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, Users, ArrowRight, ArrowUpRight, Calendar, Clock, ChevronDown, Tag, X, Download } from 'lucide-react'
import { formatCurrency, getPerPersonTaxLabel, resolvePackagePrices } from '../utils/currency'
import { useAgencySettings } from '../context/AgencyContext'
import { SmartMarkdown } from '../utils/markdownUtils'
import { DEFAULT_FALLBACK_IMAGE } from '../utils/image'
import OptimizedImage from './OptimizedImage'
import InlineCurrencyPrice from './InlineCurrencyPrice'
import PackageBrochureModal from './PackageBrochureModal'
import ItineraryDownloadLeadModal from './ItineraryDownloadLeadModal'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const PRICE_BANDS = [
  { key: 'under-50k', label: 'Under ₹50K' },
  { key: '50k-1.5l', label: '₹50K to ₹1.5L' },
  { key: '1.5l-5l', label: '₹1.5L to ₹5L' },
  { key: 'all', label: 'All Upcoming Trips' },
]

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

function getShortDateParts(dateStr) {
  if (!dateStr) return null
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return null
  const day = String(d.getUTCDate())
  const monthShort = d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })
  return {
    day,
    monthUpper: monthShort.toUpperCase(),
    label: `${day} ${monthShort}`,
  }
}

export default function UpcomingTrips({ onBook, onViewPackage }) {
  const { settings } = useAgencySettings()
  const [departures, setDepartures] = useState([])
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [destinationFilter, setDestinationFilter] = useState('all')
  const [priceFilter, setPriceFilter] = useState('all')
  const [selectedDepartureItinerary, setSelectedDepartureItinerary] = useState(null)
  const [leadGateDeparturePkg, setLeadGateDeparturePkg] = useState(null)
  const [brochureDeparturePkg, setBrochureDeparturePkg] = useState(null)
  const [toast, setToast] = useState(null)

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

  const activeDepartures = useMemo(
    () => departures.filter(d => d.status !== 'cancelled'),
    [departures]
  )

  const destinationOptions = useMemo(() => {
    const unique = new Set()
    for (const dep of activeDepartures) {
      const depPkg = packages.find(p => p.id === dep.packageId)
      const region = String(dep.packageRegion || depPkg?.region || depPkg?.country || '').trim()
      if (region) unique.add(region)
    }
    return [...unique].sort((a, b) => a.localeCompare(b))
  }, [activeDepartures, packages])

  const filtered = useMemo(() => {
    return activeDepartures.filter(d => {
      const depPkg = packages.find(p => p.id === d.packageId)

      if (destinationFilter !== 'all') {
        const region = String(d.packageRegion || depPkg?.region || depPkg?.country || '').trim()
        if (region.toLowerCase() !== destinationFilter.toLowerCase()) return false
      }

      if (priceFilter !== 'all') {
        const basePriceNum = Number(d.packageBasePrice || d.price || depPkg?.price || depPkg?.basePrice || 0)
        const modifierNum = Number(d.priceModifier || 0)
        const totalPrice = basePriceNum + modifierNum
        const depCurrency = d.packageCurrency || depPkg?.currency || 'INR'
        const inrPrice = resolvePackagePrices({ price: totalPrice, currency: depCurrency }, settings).inrPrice

        if (!Number.isFinite(inrPrice) || inrPrice <= 0) return false
        if (priceFilter === 'under-50k' && inrPrice >= 50000) return false
        if (priceFilter === '50k-1.5l' && (inrPrice < 50000 || inrPrice > 150000)) return false
        if (priceFilter === '1.5l-5l' && (inrPrice <= 150000 || inrPrice > 500000)) return false
      }

      return true
    })
  }, [activeDepartures, packages, destinationFilter, priceFilter, settings])

  const hasActiveFilters = destinationFilter !== 'all' || priceFilter !== 'all'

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
    <section className="py-4 sm:py-5 bg-[#F1F2F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Stats Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4 sm:mb-5 pb-4 border-b border-stone-200">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700 mb-2 block">
              Upcoming Trips
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-stone-900 tracking-tight">
              Scheduled Departures
            </h2>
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

        {/* Destination Dropdown & Price Band Filters */}
        <div className="flex flex-wrap items-center gap-2.5 mb-5 sm:mb-6">
          <div className="relative">
            <select
              aria-label="Filter departures by destination"
              value={destinationFilter}
              onChange={(e) => setDestinationFilter(e.target.value)}
              className={`appearance-none rounded-full pl-4 pr-9 py-2 text-xs sm:text-[13px] font-medium bg-white border transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                destinationFilter !== 'all'
                  ? 'border-stone-900 text-stone-900 border-[1.5px]'
                  : 'border-stone-900 text-stone-800 hover:bg-stone-50'
              }`}
            >
              <option value="all">All Destinations</option>
              {destinationOptions.map(dest => (
                <option key={dest} value={dest}>{dest}</option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-stone-700 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" strokeWidth={2} />
          </div>

          {PRICE_BANDS.map(band => {
            const isActive = priceFilter === band.key
            return (
              <button
                key={band.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setPriceFilter(band.key)}
                className={`px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium transition-colors border cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400 hover:text-stone-900'
                }`}
              >
                {band.label}
              </button>
            )
          })}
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
              {hasActiveFilters ? 'No departures match the selected filters.' : 'No group departures scheduled yet.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setDestinationFilter('all')
                  setPriceFilter('all')
                }}
                className="mt-3 text-amber-700 text-xs font-semibold hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {/* Departures Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-7">
          {filtered.map((dep, i) => {
            const depTotal = dep.slots?.total ?? dep.slotsTotal ?? 20
            const depBooked = dep.slots?.booked ?? dep.slotsBooked ?? 0
            const spotsLeft = Math.max(0, depTotal - depBooked)
            const isFull = spotsLeft <= 0
            const depPkg = packages.find(p => p.id === dep.packageId)
            const activeItinerary = (dep.itinerary && dep.itinerary.length > 0)
              ? dep.itinerary
              : (depPkg?.itinerary || [])

            const packageTitle = dep.packageName || depPkg?.name || dep.title || 'Curated Package'
            const basePriceNum = Number(dep.packageBasePrice || dep.price || depPkg?.price || depPkg?.basePrice || 0)
            const modifierNum = Number(dep.priceModifier || 0)
            const totalPrice = basePriceNum + modifierNum
            const isBespoke = Boolean(depPkg?.isBespoke)
            const hasNumericPrice = !isBespoke && Number.isFinite(totalPrice) && totalPrice > 0
            const depCurrency = dep.packageCurrency || depPkg?.currency || 'INR'
            const taxLabel = getPerPersonTaxLabel(depPkg?.taxRate, depPkg?.taxInclusive ?? true)
            const durationLabel = dep.packageDuration || depPkg?.duration
            const dateParts = getShortDateParts(dep.departureDate)
            const ctaBadgeText = typeof dep.ctaBadge === 'string' ? dep.ctaBadge.trim() : ''

            const openDepartureDetails = () => {
              if (onViewPackage && depPkg) {
                onViewPackage({
                  ...depPkg,
                  departureId: dep.id,
                  departureDate: dep.departureDate,
                  returnDate: dep.returnDate,
                  priceModifier: dep.priceModifier || 0,
                })
              } else if (activeItinerary.length > 0) {
                setSelectedDepartureItinerary({ dep, itinerary: activeItinerary, pkg: depPkg })
              } else {
                handleBookDeparture(dep)
              }
            }

            return (
              <article
                key={dep.id}
                {...(!isFull
                  ? {
                      role: 'button',
                      tabIndex: 0,
                      'aria-label': `View details for ${packageTitle}`,
                      onClick: openDepartureDetails,
                      onKeyDown: (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          openDepartureDetails()
                        }
                      },
                    }
                  : {})}
                className={`animate-fade-in-up group flex flex-col h-full rounded-2xl border border-stone-300 overflow-hidden transition-colors duration-200 ${
                  isFull
                    ? ''
                    : 'hover:border-stone-400 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500'
                }`}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {/* Clean flush 4:3 Image — ctaBadge top-right when set */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-200 shrink-0">
                  <OptimizedImage
                    src={dep.packageCardImage || dep.cardImage || depPkg?.cardImage || dep.packageHeroImage || depPkg?.heroImage || DEFAULT_FALLBACK_IMAGE}
                    fallback={DEFAULT_FALLBACK_IMAGE}
                    alt={packageTitle}
                    width={640}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className={`w-full h-full object-cover transition-transform duration-700 ${isFull ? 'grayscale-[25%]' : 'group-hover:scale-[1.04]'}`}
                  />

                  {ctaBadgeText && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[11px] font-bold shadow-sm max-w-[65%] truncate">
                      <Tag className="w-3 h-3 shrink-0" strokeWidth={2.25} />
                      <span className="truncate">{ctaBadgeText}</span>
                    </span>
                  )}
                </div>

                {/* Minimal Card Body */}
                <div className="p-4 sm:p-5 flex flex-col flex-1">
                  <h3 className={`font-display text-lg sm:text-[19px] font-semibold text-stone-900 transition-colors leading-[1.28] tracking-tight line-clamp-2 mb-2.5 ${isFull ? '' : 'group-hover:text-amber-600'}`}>
                    {packageTitle}
                  </h3>

                  {(dateParts || durationLabel) && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 font-medium mb-4">
                      {dateParts && (
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          <Calendar className="w-3.5 h-3.5 text-stone-400 shrink-0" strokeWidth={1.75} />
                          <span>{dateParts.label}</span>
                        </span>
                      )}
                      {durationLabel && (
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" strokeWidth={1.75} />
                          <span>{durationLabel}</span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Price & Outlined Details Pill Footer */}
                  <div className="flex flex-col items-stretch gap-3 mt-auto pt-3.5 border-t border-stone-200">
                    <div className="min-w-0">
                      <InlineCurrencyPrice
                        amount={totalPrice}
                        currency={depCurrency}
                        isBespoke={isBespoke}
                        fallbackText={isBespoke ? 'Custom Quote' : 'Price on Request'}
                      />
                      {hasNumericPrice && (
                        <span className="block text-[11px] text-stone-500 font-normal mt-0.5 leading-snug">
                          {taxLabel}
                        </span>
                      )}
                    </div>
                    {isFull ? (
                      <button
                        type="button"
                        disabled
                        className="w-full inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-full border border-stone-300 text-stone-400 bg-transparent text-xs font-semibold cursor-not-allowed whitespace-nowrap"
                      >
                        Sold Out
                      </button>
                    ) : (
                      <span className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full border border-amber-500 text-amber-600 bg-transparent group-hover:bg-amber-500 group-hover:text-white text-xs font-semibold transition-colors duration-200 whitespace-nowrap">
                        <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
                        Details
                      </span>
                    )}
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
                <div className="bg-[#E8EAEE] border border-amber-200/80 rounded-xl p-3.5 sm:p-4 space-y-1">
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
          className="fixed bottom-4 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-6 z-50 sm:max-w-md flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-white shadow-lg"
        >
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}
    </section>
  )
}
