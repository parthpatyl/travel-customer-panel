import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { formatCurrency, getCurrencySymbol, getEquivalentPrices, formatEquivalentPricesText } from '../utils/currency'
import FeaturedPackages from '../components/FeaturedPackages'
import LuxuryExperiences from '../components/LuxuryExperiences'
import DestinationsPage from '../components/DestinationsPage'
import PackageDetail from '../components/PackageDetail'
import PackageBrochureModal from '../components/PackageBrochureModal'
import UpcomingTrips from '../components/UpcomingTrips'
import CorporateTours from '../components/CorporateTours'
import BookingPage from '../components/BookingPage'
import Navbar from '../components/Navbar'
import metaHandler from '../../api/meta'

vi.mock('../context/AgencyContext', () => ({
  useAgencySettings: () => ({
    settings: {
      agencyName: 'KRAFT YOUR TRIP',
      agencyAddress: 'Mumbai, Maharashtra, India',
      agencyPhone: '+91 7046704693',
      agencyEmail: 'contact@kraftyourtrip.com',
      inrToUsdRate: 83.5,
      eurToInrRate: 92
    },
    loading: false,
    refreshSettings: vi.fn()
  })
}))

describe('Native Multi-Currency & Adults/Children Support', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  describe('currency.js helpers', () => {
    it('returns correct symbols for INR, USD, EUR', () => {
      expect(getCurrencySymbol('INR')).toBe('₹')
      expect(getCurrencySymbol('USD')).toBe('$')
      expect(getCurrencySymbol('EUR')).toBe('€')
      expect(getCurrencySymbol('eur')).toBe('€')
      expect(getCurrencySymbol()).toBe('₹')
    })

    it('formats INR, USD, and EUR with appropriate locale grouping', () => {
      expect(formatCurrency(150000, 'INR')).toBe('₹1,50,000')
      expect(formatCurrency(4799, 'USD')).toBe('$4,799')
      expect(formatCurrency(1250, 'EUR')).toBe('€1,250')
      expect(formatCurrency(null, 'USD')).toBe('')
    })

    it('computes rounded inline currency equivalents for INR, USD, and EUR using agency FX rates', () => {
      const rates = { inrToUsdRate: 83.5, eurToInrRate: 92 }
      expect(getEquivalentPrices(1590, 'USD', rates)).toEqual([
        { currency: 'INR', amount: 132765, formatted: '₹1,32,765' },
        { currency: 'EUR', amount: 1443, formatted: '€1,443' },
      ])
      expect(formatEquivalentPricesText(1590, 'USD', rates)).toBe('₹1,32,765 · €1,443')
      expect(formatEquivalentPricesText(45000, 'INR', rates)).toBe('$539 · €489')
      expect(formatEquivalentPricesText(1800, 'EUR', rates)).toBe('₹1,65,600 · $1,983')
      expect(formatEquivalentPricesText(0, 'USD', rates)).toBe('')
    })
  })

  describe('Package card listings (FeaturedPackages, LuxuryExperiences, DestinationsPage)', () => {
    const multiCurrencyPackages = [
      {
        id: 'pkg-inr',
        name: 'Kashmir Serenity',
        region: 'India',
        duration: '5 Days',
        price: 45000,
        currency: 'INR',
        description: 'Houseboats and valleys.',
        highlights: ['Dal Lake'],
        slots: { total: 10, booked: 2 }
      },
      {
        id: 'pkg-usd',
        name: 'New York Luxe',
        region: 'North America',
        duration: '6 Days',
        price: 2400,
        currency: 'USD',
        usdPrice: 2400,
        description: 'Manhattan private tour.',
        highlights: ['Central Park'],
        slots: { total: 10, booked: 1 }
      },
      {
        id: 'pkg-eur',
        name: 'Amalfi Coast Escape',
        region: 'Europe',
        duration: '7 Days',
        price: 1800,
        currency: 'EUR',
        description: 'Cliffside villas in Italy.',
        highlights: ['Positano'],
        slots: { total: 10, booked: 1 }
      }
    ]

    it('renders ONLY native currency without converted equivalents on FeaturedPackages', () => {
      render(<FeaturedPackages packages={multiCurrencyPackages} onViewPackage={vi.fn()} />)
      expect(screen.getByText('₹45,000')).toBeInTheDocument()
      expect(screen.queryByText('$539')).not.toBeInTheDocument()
      expect(screen.queryByText('€489')).not.toBeInTheDocument()
      expect(screen.getByText('$2,400')).toBeInTheDocument()
      expect(screen.queryByText('₹2,00,400')).not.toBeInTheDocument()
      expect(screen.queryByText('€2,178')).not.toBeInTheDocument()
      expect(screen.getByText('€1,800')).toBeInTheDocument()
      expect(screen.queryByText('₹1,65,600')).not.toBeInTheDocument()
      expect(screen.queryByText('$1,983')).not.toBeInTheDocument()
    })

    it('renders ONLY native currency without converted equivalents on LuxuryExperiences', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [multiCurrencyPackages[1], multiCurrencyPackages[2]]
      }))

      render(<LuxuryExperiences onViewPackage={vi.fn()} onBook={vi.fn()} />)
      expect(await screen.findByText('$2,400')).toBeInTheDocument()
      expect(screen.queryByText(/₹2,00,400/)).not.toBeInTheDocument()
      expect(screen.queryByText(/€2,178/)).not.toBeInTheDocument()
      expect(screen.getByText('€1,800')).toBeInTheDocument()
      expect(screen.queryByText(/₹1,65,600/)).not.toBeInTheDocument()
      expect(screen.queryByText(/\$1,983/)).not.toBeInTheDocument()
    })

    it('renders native currency and sorts/filters currency-aware on DestinationsPage', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }))

      render(<DestinationsPage packages={multiCurrencyPackages} onViewPackage={vi.fn()} />)

      expect(screen.getByText('₹45,000')).toBeInTheDocument()
      expect(screen.getByText('$2,400')).toBeInTheDocument()
      expect(screen.getByText('€1,800')).toBeInTheDocument()

      // Sort Price: High to Low -> USD ($2,400 = ₹2,00,400) > EUR (€1,800 = ₹1,65,600) > INR (₹45,000)
      const sortSelect = screen.getByDisplayValue('Default')
      fireEvent.change(sortSelect, { target: { value: 'price-desc' } })

      const headings = screen.getAllByRole('heading', { level: 3 }).map(h => h.textContent)
      expect(headings).toEqual(['New York Luxe', 'Amalfi Coast Escape', 'Kashmir Serenity'])

      // Budget filter: Under ₹50K should only include Kashmir Serenity (₹45,000), not $2,400 or €1,800
      fireEvent.click(screen.getByRole('button', { name: /Filters/i }))
      const budgetSelect = screen.getByDisplayValue('Any Budget')
      fireEvent.change(budgetSelect, { target: { value: 'under-50k' } })

      expect(screen.getByText('Kashmir Serenity')).toBeInTheDocument()
      expect(screen.queryByText('New York Luxe')).not.toBeInTheDocument()
      expect(screen.queryByText('Amalfi Coast Escape')).not.toBeInTheDocument()
    })
  })

  describe('PackageDetail & PackageBrochureModal', () => {
    const eurPkg = {
      id: 'PKG-EUR-1',
      name: 'Paris & Riviera',
      duration: '7 Days',
      region: 'Europe',
      price: 2000,
      currency: 'EUR',
      taxRate: 10,
      slots: { total: 12, booked: 2 },
      description: 'Luxury French getaway.',
      highlights: ['Eiffel Tower'],
      inclusions: ['5-star hotel'],
      exclusions: ['Flights'],
      itinerary: [{ day: 1, title: 'Arrive Paris', desc: 'Check in' }]
    }

    it('displays native EUR pricing, tax breakdown, share modal text, and sends adults/children', async () => {
      vi.stubGlobal('fetch', vi.fn((url) => {
        if (String(url).includes('/api/bookings/inquiry')) {
          return Promise.resolve({ ok: true, json: async () => ({ booking: { id: 'BK-1' }, message: 'Confirmed' }) })
        }
        return Promise.resolve({ ok: true, json: async () => [] })
      }))

      render(<PackageDetail pkg={eurPkg} onBack={vi.fn()} onBook={vi.fn()} />)

      expect(screen.getAllByText('€2,000').length).toBeGreaterThanOrEqual(2)
      expect(screen.getByText('EUR')).toBeInTheDocument()
      expect(screen.queryByText(/₹1,84,000/)).not.toBeInTheDocument()
      expect(screen.queryByText(/\$2,204/)).not.toBeInTheDocument()
      expect(screen.queryByText('INR')).not.toBeInTheDocument()
      expect(screen.getByText('€200')).toBeInTheDocument()
      expect(screen.getByText('€2,200')).toBeInTheDocument()

      // 2nd accordion (Reserve This Journey) is active/open by default; TnC label replaced
      expect(screen.getByText('Price starting from + 5% GST + 2% TCS')).toBeInTheDocument()
      expect(screen.queryByText(/T&C apply/i)).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Reserve This Journey/i })).toHaveAttribute('aria-expanded', 'true')
      fireEvent.click(screen.getByRole('button', { name: 'Book Now' }))

      // Increment Children by 1 -> 2 Adults + 1 Child = 3 Guests -> €6,600
      fireEvent.click(screen.getByRole('button', { name: 'Increase children' }))
      expect(screen.getByText('3 Guests')).toBeInTheDocument()
      expect(screen.getByText('€6,600')).toBeInTheDocument()

      // Special Requests removed from PackageDetail form
      expect(screen.queryByText(/Special Requests \/ Notes/i)).not.toBeInTheDocument()

      // Submit embedded booking inquiry
      fireEvent.change(screen.getByPlaceholderText(/Eleanor Vance/i), { target: { value: 'Jane Doe' } })
      fireEvent.change(screen.getByPlaceholderText(/eleanor@luxurytravel\.com/i), { target: { value: 'jane@example.com' } })
      fireEvent.change(screen.getByPlaceholderText(/98765 43210/i), { target: { name: 'phone', value: '9876543210' } })
      fireEvent.change(screen.getByLabelText(/Travel Date/i), { target: { value: '2027-06-15' } })

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Request Booking Inquiry/i }))
      })

      const bookingCall = globalThis.fetch.mock.calls.find(([u]) => String(u).includes('/api/bookings/inquiry'))
      expect(bookingCall).toBeDefined()
      const payload = JSON.parse(bookingCall[1].body)
      expect(payload).toMatchObject({ guests: 3, adults: 2, children: 1 })
      expect(payload.notes).toBeUndefined()

      // Share modal uses € and not ₹
      fireEvent.click(screen.getAllByRole('button', { name: /Share Trip/i })[0])
      expect(await screen.findByText(/Starting from €2,000/i)).toBeInTheDocument()
    })

    it('renders USD pricing in PackageBrochureModal without INR label', () => {
      const usdPkg = { ...eurPkg, id: 'PKG-USD-1', price: 3500, currency: 'USD' }
      render(<PackageBrochureModal pkg={usdPkg} isOpen={true} onClose={vi.fn()} />)
      expect(screen.getByText('$3,500')).toBeInTheDocument()
      expect(screen.getByText('USD / person')).toBeInTheDocument()
      expect(screen.queryByText(/INR \/ person/i)).not.toBeInTheDocument()
    })
  })

  describe('UpcomingTrips, BookingPage, Navbar, and api/meta.js', () => {
    it('formats UpcomingTrips departures using packageCurrency', async () => {
      vi.stubGlobal('fetch', vi.fn((url) => {
        if (String(url).includes('/api/group-departures')) {
          return Promise.resolve({
            ok: true,
            json: async () => ([
              {
                id: 'dep-eur-1',
                packageId: 'pkg-eur',
                packageName: 'Amalfi Group',
                packageCurrency: 'EUR',
                packageBasePrice: 1500,
                priceModifier: 200,
                departureDate: '2027-07-01T00:00:00Z',
                returnDate: '2027-07-07T00:00:00Z',
                slots: { total: 10, booked: 2 },
                status: 'scheduled',
                itinerary: [{ day: 1, title: 'Arrive', desc: 'Welcome' }]
              }
            ])
          })
        }
        return Promise.resolve({ ok: true, json: async () => [] })
      }))

      render(<UpcomingTrips onBook={vi.fn()} />)
      expect(await screen.findByText('€1,700')).toBeInTheDocument()
      expect(screen.queryByText('₹1,56,400')).not.toBeInTheDocument()
      expect(screen.queryByText('$1,873')).not.toBeInTheDocument()
      expect(screen.getByText('Price starting from')).toBeInTheDocument()
    })

    it('formats CorporateTours startingPrice using pkg.currency (INR / USD / EUR)', async () => {
      vi.stubGlobal('fetch', vi.fn((url) => {
        if (String(url).includes('/api/corporate-packages')) {
          return Promise.resolve({
            ok: true,
            json: async () => ([
              {
                id: 'corp-usd',
                destination: 'Singapore Summit',
                nights: '3 Nights / 4 Days',
                category: 'international',
                startingPrice: 2500,
                currency: 'USD',
              },
              {
                id: 'corp-inr',
                destination: 'Goa Leadership Offsite',
                nights: '2 Nights / 3 Days',
                category: 'india',
                startingPrice: 45000,
              }
            ])
          })
        }
        return Promise.resolve({ ok: true, json: async () => [] })
      }))

      render(<CorporateTours onNavigate={vi.fn()} />)
      expect(await screen.findByText(/From \$2,500 \/ person/i)).toBeInTheDocument()
      expect(screen.getByText(/From ₹45,000 \/ person/i)).toBeInTheDocument()
    })

    it('uses selectedPkg.currency and sends adults/children breakdown on BookingPage', async () => {
      const usdPkg = {
        id: 'pkg-usd-bk',
        name: 'New York Luxe',
        duration: '5 Days',
        price: 2500,
        currency: 'USD',
        departureId: 'dep-usd-1',
        departureDate: '2027-06-10',
        returnDate: '2027-06-14',
        priceModifier: 250
      }

      let capturedBody = null
      vi.stubGlobal('fetch', vi.fn((url, opts) => {
        if (String(url).includes('/api/bookings/inquiry')) {
          capturedBody = JSON.parse(opts.body)
          return Promise.resolve({ ok: true, json: async () => ({ message: 'Success', booking: { id: 1 } }) })
        }
        return Promise.resolve({ ok: true, json: async () => [] })
      }))

      render(<BookingPage packages={[usdPkg]} selectedPackage={usdPkg} />)

      fireEvent.click(screen.getByRole('button', { name: 'Increase children' }))
      expect(screen.getByText('3 Guests')).toBeInTheDocument()

      fireEvent.change(screen.getByPlaceholderText(/e\.g\. Jane Doe/i), { target: { value: 'Alice Smith' } })
      fireEvent.change(screen.getByPlaceholderText(/jane@example\.com/i), { target: { value: 'alice@example.com' } })
      fireEvent.change(document.getElementById('bk-phone'), { target: { value: '2025550188' } })

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Send Trip Inquiry/i }))
      })

      expect(capturedBody).toMatchObject({ guests: '3', adults: 2, children: 1 })
      expect(await screen.findByText(/Inquiry Received/i)).toBeInTheDocument()
      expect(screen.getByText(/\+\$250 \/ guest/i)).toBeInTheDocument()
      // (2500 + 250) * 3 = 8250 -> $8,250
      expect(screen.getByText('$8,250')).toBeInTheDocument()
      expect(screen.getByText(/\(2 Adults, 1 Child\)/i)).toBeInTheDocument()
      expect(screen.queryByText(/₹/)).not.toBeInTheDocument()
    })

    it('formats Navbar search dropdown prices with package native currency', async () => {
      vi.stubGlobal('fetch', vi.fn((url) => {
        if (String(url).includes('/api/packages')) {
          return Promise.resolve({
            ok: true,
            json: async () => ([
              { id: 'pkg-usd-nav', name: 'New York Search', region: 'North America', duration: '5 Days', price: 3200, currency: 'USD' },
              { id: 'pkg-eur-nav', name: 'Paris Search', region: 'Europe', duration: '6 Days', price: 1900, currency: 'EUR' }
            ])
          })
        }
        return Promise.resolve({ ok: true, json: async () => [] })
      }))

      render(<Navbar activePage="home" onNavigate={vi.fn()} />)
      const searchInput = screen.getByLabelText(/Search destinations/i)
      fireEvent.focus(searchInput)
      fireEvent.change(searchInput, { target: { value: 'Search' } })

      expect(await screen.findByText('$3,200')).toBeInTheDocument()
      expect(screen.getByText('€1,900')).toBeInTheDocument()
      expect(screen.queryByText(/₹/)).not.toBeInTheDocument()
    })

    it('renders native currency symbol in api/meta.js instead of Rs.', async () => {
      vi.stubEnv('API_URL', 'http://localhost:5000')
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ([
          { id: 'pkg-usd', name: 'NY Tour', duration: '5 Days', price: 2500, currency: 'USD', description: 'City lights' },
          { id: 'pkg-eur', name: 'Rome Tour', duration: '6 Days', price: 1800, currency: 'EUR', description: 'Colosseum' }
        ])
      }))

      const makeRes = () => ({
        headers: {},
        statusCode: 200,
        body: '',
        setHeader(k, v) { this.headers[k] = v },
        status(code) { this.statusCode = code; return this },
        send(html) { this.body = html; return this },
        redirect() { return this }
      })

      try {
        const usdRes = makeRes()
        await metaHandler({ query: { id: 'pkg-usd' } }, usdRes)
        expect(usdRes.body).toContain('Starting from $2,500.')
        expect(usdRes.body).not.toContain('Rs.')

        const eurRes = makeRes()
        await metaHandler({ query: { id: 'pkg-eur' } }, eurRes)
        expect(eurRes.body).toContain('Starting from €1,800.')
        expect(eurRes.body).not.toContain('Rs.')
      } finally {
        vi.unstubAllEnvs()
      }
    })
  })
})
