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
    title: 'Curating bespoke travel',
    description: `Every journey with ${agencyName} is designed as an original work—combining private access, vetted local guides, and seamless concierge support.`,
    bgImage: '/assets/unsplash-about-hero.webp'
  }

  const philosophy = about.philosophy || {
    badge: 'Our Philosophy',
    heading: 'Bespoke travel, curated down to the finest detail.',
    p1: "Real travel luxury lies in peace of mind, deep local connection, and frictionless logistics from doorstep to destination.",
    p2: "Whether it is exploring Kyoto's historic shrines in traditional dress, trekking the alpine trails facing the Matterhorn, or floating in a private overwater bungalow in the Maldives, our specialists spend months designing, testing, and perfecting each detail to guarantee a perfect trip.",
    image: '/assets/unsplash-about-section.webp'
  }

  const valuesData = about.values || [
    {
      title: 'Bespoke Curation',
      desc: 'No two journeys are the same. Our luxury travel designers create custom-tailored itineraries to meet your exact desires.',
      icon: 'Sparkles'
    },
    {
      title: 'Expert Local Guides',
      desc: 'Gain exclusive access and deep cultural connection through our network of elite professional guides and historians.',
      icon: 'Compass'
    },
    {
      title: 'Seamless Coordination',
      desc: 'From VIP fast-track airport customs to private jet and helicopter charters, we coordinate every detail flawlessly.',
      icon: 'Sliders'
    },
    {
      title: '24/7 Concierge Support',
      desc: 'Travel with absolute confidence. Our operations team and local field agents are on call around the clock to support you.',
      icon: 'PhoneCall'
    }
  ]

  const heroBg = banner.bgImage || '/assets/unsplash-about-hero.webp'
  const philosophyImg = philosophy.image || '/assets/unsplash-about-section.webp'

  return (
    <section className="bg-[#FDFCF7]">
      {/* Banner */}
      <div className="relative py-20 sm:py-28 bg-stone-900 overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0">
          <OptimizedImage
            src={heroBg}
            fallback={DEFAULT_HERO_IMAGE}
            alt="Scenic mountain peaks banner"
            width={1920}
            loading="eager"
            fetchPriority="high"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-stone-900/40 via-stone-900/20 to-stone-900/70" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-amber-200 text-xs font-semibold uppercase tracking-[0.2em] mb-4 border border-white/15">
            {banner.badge || 'Our Story'}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.05] tracking-[-0.02em]">
            {banner.title || 'Curating bespoke travel'}
          </h1>
          <p className="text-sm sm:text-base text-white/85 max-w-2xl mx-auto leading-relaxed mt-5 font-light whitespace-pre-line">
            {banner.description || `Founded on the belief that travel should be art, ${agencyName} transforms ordinary vacations into masterfully tailored luxury itineraries.`}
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
              {philosophy.heading || 'Bespoke travel, curated down to the finest detail.'}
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
              Why discerning travellers choose us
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
            { count: '500+', label: 'Tailored Journeys', desc: 'Curating bespoke travel itineraries since 2018.' },
            { count: '98%', label: 'Guest Satisfaction', desc: 'Based on feedback surveys from returned travellers.' },
            { count: '50+', label: 'Global Destinations', desc: 'Partnering with premium accommodations across continents.' }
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
