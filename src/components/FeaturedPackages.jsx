import OptimizedImage from './OptimizedImage'
import InlineCurrencyPrice from './InlineCurrencyPrice'
import PromoBannerCarousel from './PromoBannerCarousel'
import { getPerPersonTaxLabel } from '../utils/currency'
import { ArrowRight, ArrowUpRight, MapPin, Clock } from 'lucide-react'

export default function FeaturedPackages({ packages = [], onViewPackage, settings = {}, onNavigate }) {
  // Show 2 balanced rows (6 packages) on the 3-column featured grid
  const featured = packages.slice(0, 6)
  const offers = settings.specialOffers || []

  return (
    <section className="py-4 sm:py-5 bg-[#FDFCF7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 mb-4 sm:mb-5">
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

        {/* Slideshow Banner (Slot 1: After Highlights / Above Packages) */}
        <PromoBannerCarousel
          offers={offers}
          placement="after_highlights"
          variant="showcase"
          packages={packages}
          onViewPackage={onViewPackage}
          onNavigate={onNavigate}
        />

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 sm:gap-x-7 gap-y-9">
          {featured.map((pkg, index) => {
            const rawPrice = pkg.price ?? pkg.basePrice
            const hasNumericPrice = !pkg.isBespoke && Number.isFinite(Number(rawPrice)) && Number(rawPrice) > 0
            const taxLabel = getPerPersonTaxLabel(pkg.taxRate, pkg.taxInclusive ?? true)
            return (
              <article
                key={pkg.id}
                role="button"
                tabIndex={0}
                aria-label={`View ${pkg.name}`}
                onClick={() => onViewPackage(pkg)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onViewPackage(pkg)
                  }
                }}
                className="animate-fade-in-up group cursor-pointer flex flex-col h-full rounded-2xl border border-stone-300 hover:border-stone-400 overflow-hidden transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
                style={{ animationDelay: `${index * 80 + 200}ms` }}
              >
                {/* Clean overlay-free flush 4:3 Image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden shrink-0 bg-stone-100">
                  <OptimizedImage
                    src={pkg.cardImage}
                    alt={pkg.name}
                    width={800}
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                  />
                </div>

                {/* Minimal Card Body */}
                <div className="p-4 sm:p-5 flex flex-col flex-grow">
                  <h3 className="font-display text-lg sm:text-[19px] font-semibold text-stone-900 group-hover:text-amber-600 transition-colors leading-[1.28] tracking-tight line-clamp-2 mb-2.5">
                    {pkg.name}
                  </h3>

                  {(pkg.region || pkg.duration) && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 font-medium mb-4">
                      {pkg.region && (
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" strokeWidth={1.75} />
                          <span className="truncate">{pkg.region}</span>
                        </span>
                      )}
                      {pkg.duration && (
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" strokeWidth={1.75} />
                          <span>{pkg.duration}</span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Price & Outlined Details Pill Footer */}
                  <div className="flex items-end justify-between gap-3 mt-auto pt-3.5 border-t border-stone-200">
                    <div className="min-w-0">
                      <InlineCurrencyPrice
                        amount={rawPrice}
                        currency={pkg.currency}
                        isBespoke={Boolean(pkg.isBespoke)}
                        fallbackText={pkg.isBespoke ? 'Custom Quote' : 'On Request'}
                      />
                      {hasNumericPrice && (
                        <span className="block text-[11px] text-stone-500 font-normal mt-0.5 leading-snug">
                          {taxLabel}
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-amber-500 text-amber-600 bg-transparent group-hover:bg-amber-500 group-hover:text-white text-xs font-semibold transition-colors duration-200 shrink-0 whitespace-nowrap">
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
                      Details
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
