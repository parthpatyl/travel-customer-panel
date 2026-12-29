import { useMemo } from 'react'

const DEFAULT_WHATSAPP_URL = 'https://wa.me/917046704693'
const PREFILLED_MESSAGE = "Hi Kraft Your Trip, I'd like to enquire about a trip."

function buildWhatsAppHref(rawWhatsappUrl) {
  const base = (typeof rawWhatsappUrl === 'string' && rawWhatsappUrl.trim())
    ? rawWhatsappUrl.trim()
    : DEFAULT_WHATSAPP_URL

  try {
    const parsed = new URL(base)
    parsed.searchParams.set('text', PREFILLED_MESSAGE)
    return parsed.toString()
  } catch {
    return `${DEFAULT_WHATSAPP_URL}?text=${encodeURIComponent(PREFILLED_MESSAGE)}`
  }
}

export default function FloatingWhatsApp({ settings }) {
  const href = useMemo(
    () => buildWhatsAppHref(settings?.socialLinks?.whatsapp),
    [settings?.socialLinks?.whatsapp]
  )

  return (
    <div className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40 print:hidden">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="group relative inline-flex items-center justify-center gap-2.5 min-w-[52px] min-h-[52px] w-13 h-13 sm:w-auto sm:h-auto sm:px-4.5 sm:py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/40 shadow-xl shadow-stone-950/25 hover:shadow-2xl hover:shadow-emerald-950/35 transition-all duration-300 hover:-translate-y-1 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2"
      >
        {/* Subtle ambient pulse ring (respects prefers-reduced-motion) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-emerald-500/40 motion-safe:animate-ping"
          style={{ animationDuration: '2.6s' }}
        />

        {/* WhatsApp Glyph */}
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="relative z-10 w-6 h-6 sm:w-5 sm:h-5 shrink-0"
        >
          <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.1-1.34a9.96 9.96 0 0 0 4.94 1.3h.01c5.52 0 10.01-4.49 10.01-10.02A9.97 9.97 0 0 0 12.04 2Zm5.83 14.23c-.25.7-1.45 1.34-2.01 1.42-.51.08-1.17.11-1.88-.12-.44-.14-1-.32-1.71-.63-3.01-1.3-4.97-4.33-5.12-4.53-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.19 1.04-2.49.27-.3.6-.37.8-.37h.58c.19 0 .44-.07.69.53.25.61.86 2.1.93 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.62.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.75.83 2.05.98.3.15.5.22.58.35.07.12.07.72-.18 1.42Z" />
        </svg>

        <span className="relative z-10 hidden sm:inline text-xs font-semibold tracking-wide whitespace-nowrap">
          Chat on WhatsApp
        </span>
      </a>
    </div>
  )
}
