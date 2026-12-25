import OptimizedImage from './OptimizedImage'
import InlineCurrencyPrice from './InlineCurrencyPrice'
import PromoBannerCarousel from './PromoBannerCarousel'
import { ArrowRight, Check, Calendar } from 'lucide-react'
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {featured.map((pkg, index) => {
            const rawPrice = pkg.price ?? pkg.basePrice
            const highlights = Array.isArray(pkg.highlights) ? pkg.highlights : []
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
                className="animate-fade-in-up group bg-white border border-[#EAEAE6] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(12,10,9,0.03)] hover:shadow-[0_18px_40px_-14px_rgba(12,10,9,0.12)] hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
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

                    <MarkdownInline className="text-sm text-stone-500 font-normal leading-relaxed line-clamp-1 mb-4 block">
                      {(pkg.description || '').split('\n')[0]}
                    </MarkdownInline>

                    {highlights.length > 0 && (
                      <ul className="space-y-1.5 mb-4">
                        {highlights.slice(0, 2).map((h, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-[13px] text-stone-600 leading-snug">
                            <Check className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" strokeWidth={1.5} />
                            <span className="line-clamp-1"><MarkdownInline>{h}</MarkdownInline></span>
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
