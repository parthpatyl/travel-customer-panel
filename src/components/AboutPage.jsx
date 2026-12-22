import { Sparkles, Compass, Sliders, PhoneCall, ShieldCheck, HeartHandshake, Award } from 'lucide-react'
import { useAgencySettings } from '../context/AgencyContext'
import { DEFAULT_HERO_IMAGE, DEFAULT_FALLBACK_IMAGE } from '../utils/image'
import OptimizedImage from './OptimizedImage'

const ICON_MAP = {
  Sparkles,
  Compass,
  Sliders,
  PhoneCall,
  ShieldCheck,
  HeartHandshake,
  Award
}

export default function AboutPage() {
  const { settings } = useAgencySettings()
  const agencyName = settings.agencyName || 'KRAFT YOUR TRIP'

  const about = settings.aboutSection || {}
  const banner = about.banner || {
    badge: 'Our Story',
    title: 'Custom travel planning',
    description: `Every trip with ${agencyName} is planned from scratch with private access, vetted local guides, and 24-hour concierge support.`,
    bgImage: ''
  }

  const philosophy = about.philosophy || {
    badge: 'Our Philosophy',
    heading: 'Custom trips planned down to the last detail.',
    p1: 'Good travel comes down to reliable logistics from airport pickup to departure and local access at each stop.',
    p2: "Whether it is visiting Kyoto's historic shrines, hiking alpine trails below the Matterhorn, or staying in an overwater villa in the Maldives, our specialists plan, vet, and test every route before you travel.",
    image: ''
  }

  const valuesData = about.values || [
    {
      title: 'Bespoke Curation',
      desc: 'Each itinerary is built around your dates, pace, and hotels rather than a fixed template.',
      icon: 'Sparkles'
    },
    {
      title: 'Expert Local Guides',
      desc: 'Work with vetted local guides and historians who arrange private entry and regional context.',
      icon: 'Compass'
    },
    {
      title: 'Direct Coordination',
      desc: 'Our team books fast-track airport customs, private jets, helicopter charters, and ground transfers directly.',
      icon: 'Sliders'
    },
    {
      title: '24/7 Concierge Support',
      desc: 'Our operations desk and local field agents stay on call 24 hours a day throughout your trip.',
      icon: 'PhoneCall'
    }
  ]

  const heroBg = banner.bgImage || ''
  const philosophyImg = philosophy.image || ''

  return (
    <section className="bg-[#FDFCF7]">
      {/* Banner */}
      <div className="relative py-20 sm:py-28 bg-stone-900 overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0">
          {heroBg && (
            <OptimizedImage
              src={heroBg}
              fallback={DEFAULT_HERO_IMAGE}
              alt="Scenic mountain peaks banner"
              width={1920}
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover opacity-50"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-stone-900/40 via-stone-900/20 to-stone-900/70" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-amber-200 text-xs font-semibold uppercase tracking-[0.2em] mb-4 border border-white/15">
            {banner.badge || 'Our Story'}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.05] tracking-[-0.02em]">
            {banner.title || 'Custom travel planning'}
          </h1>
          <p className="text-sm sm:text-base text-white/85 max-w-2xl mx-auto leading-relaxed mt-5 font-light whitespace-pre-line">
            {banner.description || `${agencyName} plans custom international and domestic holidays with vetted hotels, private guides, and dedicated operations support.`}
          </p>
        </div>
      </div>

      {/* Philosophy Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6 animate-fade-in-up">
            <span className="editorial-mark-start text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
              {philosophy.badge || 'Our Philosophy'}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-stone-900 tracking-[-0.02em] leading-[1.1]">
              {philosophy.heading || 'Custom trips planned down to the last detail.'}
            </h2>
            {philosophy.p1 && (
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed font-light whitespace-pre-line">
                {philosophy.p1}
              </p>
            )}
            {philosophy.p2 && (
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed font-light whitespace-pre-line">
                {philosophy.p2}
              </p>
            )}
          </div>
          {philosophyImg && (
            <div className="relative rounded-2xl overflow-hidden shadow-2xl aspect-[4/5] lg:aspect-square animate-fade-in-up delay-100">
              <OptimizedImage
                src={philosophyImg}
                fallback={DEFAULT_FALLBACK_IMAGE}
                alt="Travel design roadmap"
                width={828}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </div>

      {/* Core Values Section */}
      <div className="bg-[#FAF9F5] border-y border-stone-200/70 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="editorial-mark text-xs font-semibold uppercase tracking-[0.2em] text-amber-700 mb-3">
              The KRAFT Standard
            </span>
            <h3 className="font-display text-3xl sm:text-4xl text-stone-900 tracking-tight">
              How we run every trip
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {valuesData.map((v, i) => {
              const Icon = (typeof v.icon === 'string' ? ICON_MAP[v.icon] : v.icon) || Sparkles
              return (
                <article
                  key={i}
                  className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col"
                >
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-semibold text-stone-900 mb-2 font-display tracking-tight">{v.title}</h4>
                  <p className="text-sm text-stone-600 leading-relaxed font-light flex-grow">{v.desc}</p>
                </article>
              )
            })}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-12 max-w-5xl mx-auto">
          {[
            { count: '500+', label: 'Tailored Journeys', desc: 'Custom itineraries planned since 2018.' },
            { count: '98%', label: 'Guest Satisfaction', desc: 'Based on surveys from returned travellers.' },
            { count: '50+', label: 'Global Destinations', desc: 'Vetted hotels and local operators across five continents.' }
          ].map((stat, i) => (
            <div key={i} className="text-center space-y-2 animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
              <span className="font-display text-5xl sm:text-6xl text-amber-700 block tracking-tight">
                {stat.count}
              </span>
              <h4 className="text-xs font-semibold text-stone-900 uppercase tracking-[0.15em]">{stat.label}</h4>
              <p className="text-sm text-stone-500 font-light leading-relaxed max-w-[20ch] mx-auto">{stat.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
