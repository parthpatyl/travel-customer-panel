import { useState, useEffect, useMemo } from 'react'
import { ArrowRight, Sparkle } from 'lucide-react'
import OptimizedImage from './OptimizedImage'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const DEFAULT_CATEGORIES = [
  {
    id: 'adventure',
    name: 'Adventure',
    subtitle: 'Thrilling treks & expeditions',
    keyword: 'Adventure',
    imageUrl: '',
    accentColor: 'text-amber-400 group-hover:text-amber-300',
    defaultCount: 24,
  },
  {
    id: 'wellness',
    name: 'Wellness',
    subtitle: 'Rejuvenate mind & body',
    keyword: 'Wellness',
    imageUrl: '',
    accentColor: 'text-amber-400 group-hover:text-amber-300',
    defaultCount: 18,
  },
  {
    id: 'honeymoon',
    name: 'Honeymoon',
    subtitle: 'Romantic getaways & escapes',
    keyword: 'Honeymoon',
    imageUrl: '',
    accentColor: 'text-amber-400 group-hover:text-amber-300',
    defaultCount: 31,
  },
  {
    id: 'wildlife',
    name: 'Wildlife',
    subtitle: 'Safari & nature tours',
    keyword: 'Wildlife',
    imageUrl: '',
    accentColor: 'text-amber-400 group-hover:text-amber-300',
    defaultCount: 15,
  },
  {
    id: 'culinary',
    name: 'Culinary',
    subtitle: 'Taste authentic world flavors',
    keyword: 'Culinary',
    imageUrl: '',
    accentColor: 'text-amber-400 group-hover:text-amber-300',
    defaultCount: 22,
  },
  {
    id: 'cruises',
    name: 'Cruises',
    subtitle: 'Ocean and river voyages',
    keyword: 'Cruise',
    imageUrl: '',
    accentColor: 'text-amber-400 group-hover:text-amber-300',
    defaultCount: 9,
  },
  {
    id: 'photography',
    name: 'Photography',
    subtitle: 'Guided photo expeditions',
    keyword: 'Photography',
    imageUrl: '',
    accentColor: 'text-amber-400 group-hover:text-amber-300',
    defaultCount: 11,
  },
  {
    id: 'group-tours',
    name: 'Group Tours',
    subtitle: 'Travel with like-minded people',
    keyword: 'Group',
    imageUrl: '',
    accentColor: 'text-amber-400 group-hover:text-amber-300',
    defaultCount: 27,
  },
]

export default function SpecialityCategories({ packages = [], onSelectCategory }) {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)

  // Fetch dynamic categories from backend if available
  useEffect(() => {
    fetch(`${API_URL}/api/speciality-categories`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data)) {
          const merged = data.map((dbCat) => {
            const defCat = DEFAULT_CATEGORIES.find((c) => c.id === dbCat.id)
            return {
              ...dbCat,
              imageUrl: dbCat.imageUrl || defCat?.imageUrl || '',
              accentColor: dbCat.accentColor || defCat?.accentColor || 'text-amber-400 group-hover:text-amber-300',
              subtitle: dbCat.subtitle || defCat?.subtitle || `Explore handpicked ${dbCat.name.toLowerCase()} tours.`,
            }
          })
          setCategories(merged)
        }
      })
      .catch(() => {
        // use default static list on error
      })
  }, [])

  // Compute dynamic tour counts matching each category explicitly from packages list
  const categoryCounts = useMemo(() => {
    const counts = {}
    categories.forEach((cat) => {
      if (!packages || packages.length === 0) {
        counts[cat.id] = 0
        return
      }

      const matches = packages.filter((pkg) => {
        return Array.isArray(pkg.categoryIds) && pkg.categoryIds.includes(cat.id)
      })

      counts[cat.id] = matches.length
    })
    return counts
  }, [categories, packages])

  const orderedCategories = useMemo(() => {
    return categories
      .filter((cat) => cat.isActive !== false)
      .sort((a, b) => {
        const hasA = (categoryCounts[a.id] ?? 0) > 0 ? 1 : 0
        const hasB = (categoryCounts[b.id] ?? 0) > 0 ? 1 : 0
        return hasB - hasA
      })
  }, [categories, categoryCounts])

  return (
    <section className="relative z-10 py-4 sm:py-5 bg-[#F1F2F4] border-t border-stone-200/60 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Section Header (Centered) ── */}
        <div className="text-center flex flex-col items-center max-w-2xl mx-auto mb-4 sm:mb-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-900/5 border border-stone-900/10 text-stone-800 text-[11px] font-semibold tracking-wide mb-3 shadow-xs">
            <Sparkle className="w-3 h-3 text-amber-600 fill-amber-500" />
            <span>Unique Experiences</span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-stone-900 tracking-tight leading-tight">
            Speciality{' '}
            <span className="bg-gradient-to-r from-sky-600 via-indigo-600 to-amber-600 bg-clip-text text-transparent">
              Tour Categories
            </span>
          </h2>
        </div>

        {/* ── Responsive Card Grid Layout with Photographic Backgrounds ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4 lg:gap-5">
          {orderedCategories.map((cat, idx) => {
            const count = categoryCounts[cat.id]
            const imgSrc = cat.imageUrl || ''

            return (
              <div
                key={cat.id}
                onClick={() => onSelectCategory?.(cat.name, cat.keyword || cat.name, cat.id)}
                className="group relative aspect-[3/4] sm:aspect-[4/5] rounded-2xl overflow-hidden bg-stone-900 border border-stone-800/80 shadow-md hover:shadow-2xl hover:shadow-stone-950/40 transition-all duration-500 hover:-translate-y-1.5 cursor-pointer flex flex-col justify-end p-4 sm:p-5"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                {/* Full-card photographic background */}
                {imgSrc && (
                  <OptimizedImage
                    src={imgSrc}
                    alt={cat.name}
                    width={640}
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                )}

                {/* Dark Luxury Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/50 to-stone-950/20 group-hover:from-stone-950 group-hover:via-stone-950/40 transition-colors duration-500 pointer-events-none" />

                {/* Content Overlay */}
                <div className="relative z-10 flex flex-col">
                  {/* Category Title */}
                  <h3 className="font-display text-base sm:text-lg font-bold text-white tracking-tight group-hover:text-amber-300 transition-colors drop-shadow-sm">
                    {cat.name}
                  </h3>

                  {/* Subtitle */}
                  <p className="text-[11px] sm:text-xs text-stone-300/90 font-light mt-1 mb-3 line-clamp-2 leading-snug">
                    {cat.subtitle}
                  </p>

                  {/* Footer Count & Link */}
                  <div className="pt-1 flex items-center justify-between border-t border-white/10">
                    <span className="text-[11px] sm:text-xs font-semibold text-amber-400 group-hover:text-amber-300 transition-colors flex items-center gap-1">
                      <span>{count} Tours</span>
                      <ArrowRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
