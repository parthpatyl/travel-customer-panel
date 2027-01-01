import { render, screen, fireEvent, within } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import FeaturedPackages from '../components/FeaturedPackages'
import DestinationsPage from '../components/DestinationsPage'
import UpcomingTrips from '../components/UpcomingTrips'
import DestinationCategories from '../components/DestinationCategories'

describe('Luxury Travel Card Redesign (Card 1 & Card 2)', () => {
  beforeEach(() => {
    vi.stubGlobal('scrollTo', vi.fn())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('Card 1 (FeaturedPackages) renders frameless minimal card with overlay-free image, Region · Duration, tax subtitle, and brand blue Details pill', () => {
    const pkg = {
      id: 'masai-mara-2027',
      name: 'Splendid Masai Mara Group Departure 2027',
      region: 'KENYA',
      duration: '8 DAYS / 7 NIGHTS',
      description: 'Witness the Great Migration across the golden savanna.',
      highlights: [
        'Kilimanjaro views & elephant herds',
        'Full-day Masai Mara bush safari',
      ],
      bestMonth: 'Jul – Oct',
      price: 1590,
      currency: 'USD',
      taxRate: 5,
      taxInclusive: false,
      ctaBadge: 'Guaranteed Departure',
      slots: { total: 15, booked: 13 },
      cardImage: '/mara.jpg',
    }

    const onViewPackage = vi.fn()
    render(
      <FeaturedPackages
        packages={[pkg]}
        onViewPackage={onViewPackage}
        settings={{ inrToUsdRate: 83.5, eurToInrRate: 92 }}
      />
    )

    // Title, 2-item metadata row (Region · Duration), price, tax label, Details pill
    expect(screen.getByText('Splendid Masai Mara Group Departure 2027')).toBeInTheDocument()
    expect(screen.getByText('KENYA')).toBeInTheDocument()
    expect(screen.getByText('8 DAYS / 7 NIGHTS')).toBeInTheDocument()
    const primaryPrice = screen.getByText('$1,590')
    expect(primaryPrice).toBeInTheDocument()
    expect(primaryPrice).toHaveClass('text-2xl')
    expect(screen.getByText('Price starting from + 5% GST')).toBeInTheDocument()
    expect(screen.getByText('Details')).toBeInTheDocument()

    // Removed overview, highlights, bestMonth, and overlays
    expect(screen.queryByText(/Witness the Great Migration/i)).not.toBeInTheDocument()
    expect(screen.queryByText('Kilimanjaro views & elephant herds')).not.toBeInTheDocument()
    expect(screen.queryByText('Full-day Masai Mara bush safari')).not.toBeInTheDocument()
    expect(screen.queryByText('Jul – Oct')).not.toBeInTheDocument()
    expect(screen.queryByText('Guaranteed Departure')).not.toBeInTheDocument()
    expect(screen.queryByText(/Only 2 left/i)).not.toBeInTheDocument()
    expect(screen.queryByText('Explore')).not.toBeInTheDocument()

    // Keyboard & click accessibility + outlined card/CTA styling
    const card = screen.getByRole('button', { name: /View Splendid Masai Mara Group Departure 2027/i })
    expect(card).toHaveClass('border', 'border-stone-300', 'rounded-2xl')
    expect(card).not.toHaveClass('bg-white')
    const detailsPill = screen.getByText('Details')
    expect(detailsPill).toHaveClass('border', 'border-amber-500', 'text-amber-600', 'bg-transparent')
    expect(detailsPill.parentElement).toHaveClass('border-t', 'border-stone-200')
    fireEvent.click(card)
    expect(onViewPackage).toHaveBeenCalledWith(pkg)
    expect(card.parentElement).toHaveClass('lg:grid-cols-4')
  })

  it('Card 1 (FeaturedPackages) renders up to 8 packages per page with Previous/Next pagination when > 8', () => {
    const pkgs = Array.from({ length: 18 }, (_, idx) => ({
      id: `pkg-${idx + 1}`,
      name: `Journey ${idx + 1}`,
      region: 'Asia',
      duration: '5 Days',
      price: 50000 + idx * 1000,
      currency: 'INR',
      cardImage: `/img-${idx + 1}.jpg`,
    }))
    render(<FeaturedPackages packages={pkgs} onViewPackage={vi.fn()} />)
    expect(screen.getByText('Journey 8')).toBeInTheDocument()
    expect(screen.queryByText('Journey 9')).not.toBeInTheDocument()

    const nav = screen.getByRole('navigation', { name: 'Featured packages pagination' })
    expect(nav).toHaveTextContent('Page 1 of 3')
    const prevBtn = screen.getByRole('button', { name: 'Previous' })
    const nextBtn = screen.getByRole('button', { name: 'Next' })
    expect(prevBtn).toBeDisabled()
    expect(nextBtn).not.toBeDisabled()

    fireEvent.click(nextBtn)
    expect(nav).toHaveTextContent('Page 2 of 3')
    expect(screen.getByText('Journey 9')).toBeInTheDocument()
    expect(screen.getByText('Journey 16')).toBeInTheDocument()
    expect(screen.queryByText('Journey 8')).not.toBeInTheDocument()
    expect(prevBtn).not.toBeDisabled()

    fireEvent.click(nextBtn)
    expect(nav).toHaveTextContent('Page 3 of 3')
    expect(screen.getByText('Journey 17')).toBeInTheDocument()
    expect(screen.getByText('Journey 18')).toBeInTheDocument()
    expect(nextBtn).toBeDisabled()
  })

  it('Card 1 (FeaturedPackages) hides pagination when packages <= 8', () => {
    const pkgs = Array.from({ length: 8 }, (_, idx) => ({
      id: `pkg-${idx + 1}`,
      name: `Journey ${idx + 1}`,
      region: 'Asia',
      duration: '5 Days',
      price: 50000,
      currency: 'INR',
      cardImage: `/img-${idx + 1}.jpg`,
    }))
    render(<FeaturedPackages packages={pkgs} onViewPackage={vi.fn()} />)
    expect(screen.queryByRole('navigation', { name: 'Featured packages pagination' })).not.toBeInTheDocument()
  })

  it('Card 2 (UpcomingTrips) renders frameless minimal card with no top-left date badge, rose ctaBadge, 2-item metadata, tax subtitle, and Details pill', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation((url) => {
      if (url.includes('/api/group-departures')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([
            {
              id: 'dep-mara-2027',
              packageId: 'pkg-mara',
              packageName: 'Splendid Masai Mara Group Departure 2027',
              packageRegion: 'Kenya',
              packageDuration: '8 Days / 7 Nights',
              packageBasePrice: 1590,
              packageCurrency: 'USD',
              priceModifier: 0,
              ctaBadge: 'Save ₹26,000',
              departureDate: '2027-06-19T00:00:00Z',
              returnDate: '2027-06-26T00:00:00Z',
              slots: { total: 15, booked: 11 },
              status: 'scheduled',
              highlights: [
                'Kilimanjaro views & elephant herds',
                'Full-day Masai Mara bush safari',
              ],
              itinerary: [
                { day: 1, title: 'Arrive Nairobi', desc: 'VIP airport meet and greet' },
              ],
            },
          ]),
        })
      }
      if (url.includes('/api/packages')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([
            {
              id: 'pkg-mara',
              name: 'Splendid Masai Mara Group Departure 2027',
              description: 'Overview text that should not render on card.',
              region: 'Kenya',
              duration: '8 Days / 7 Nights',
              price: 1590,
              currency: 'USD',
              taxRate: 5,
              taxInclusive: true,
            },
          ]),
        })
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve([]) })
    }))

    const onViewPackage = vi.fn()
    render(<UpcomingTrips onBook={vi.fn()} onViewPackage={onViewPackage} />)

    expect(await screen.findByText('Splendid Masai Mara Group Departure 2027')).toBeInTheDocument()

    // Top-left date badge removed; rose top-right ctaBadge retained
    expect(screen.queryByText('19')).not.toBeInTheDocument()
    expect(screen.queryByText('JUN')).not.toBeInTheDocument()
    const badge = screen.getByText('Save ₹26,000')
    expect(badge.parentElement).toHaveClass('bg-rose-600', 'text-white')

    // 2-item metadata (Date · Duration) + price + tax subtitle + outlined Details pill
    expect(screen.getByText('19 Jun')).toBeInTheDocument()
    expect(screen.getByText('8 Days / 7 Nights')).toBeInTheDocument()
    expect(screen.getByText('$1,590')).toBeInTheDocument()
    expect(screen.getByText('Price starting from incl. taxes')).toBeInTheDocument()
    const detailsPill = screen.getByText('Details')
    expect(detailsPill).toHaveClass('border', 'border-amber-500', 'text-amber-600', 'bg-transparent')
    expect(detailsPill.parentElement).toHaveClass('border-t', 'border-stone-200')

    // Removed elements
    expect(screen.queryByText(/Overview text/i)).not.toBeInTheDocument()
    expect(screen.queryByText('Kilimanjaro views & elephant herds')).not.toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Kenya' })).toBeInTheDocument()
    expect(screen.queryByText(/4 of 15 spots left/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'View Itinerary' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Join Departure/i })).not.toBeInTheDocument()

    // Clicking card opens PackageDetail pre-linked to the departure
    const card = screen.getByRole('button', { name: /View details for Splendid Masai Mara Group Departure 2027/i })
    fireEvent.click(card)
    expect(onViewPackage).toHaveBeenCalledWith(expect.objectContaining({
      id: 'pkg-mara',
      departureId: 'dep-mara-2027',
      departureDate: '2027-06-19T00:00:00Z',
    }))
  })

  it('Card 2 (UpcomingTrips) filters by All Destinations dropdown and INR price band pills', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation((url) => {
      if (url.includes('/api/group-departures')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([
            {
              id: 'dep-budget',
              packageId: 'pkg-goa',
              packageName: 'Goa Weekend Escape',
              packageRegion: 'India',
              packageBasePrice: 35000,
              packageCurrency: 'INR',
              departureDate: '2027-02-10T00:00:00Z',
              slots: { total: 15, booked: 2 },
              status: 'scheduled',
            },
            {
              id: 'dep-mid',
              packageId: 'pkg-vietnam',
              packageName: 'Vietnam Explorer',
              packageRegion: 'Asia',
              packageBasePrice: 75000,
              packageCurrency: 'INR',
              departureDate: '2027-03-10T00:00:00Z',
              slots: { total: 15, booked: 2 },
              status: 'scheduled',
            },
            {
              id: 'dep-lux',
              packageId: 'pkg-alps',
              packageName: 'Swiss Alps Grand Tour',
              packageRegion: 'Europe',
              packageBasePrice: 2500, // ~$2500 * 83.5 = ₹2,08,750
              packageCurrency: 'USD',
              departureDate: '2027-05-10T00:00:00Z',
              slots: { total: 15, booked: 2 },
              status: 'confirmed',
            },
          ]),
        })
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve([]) })
    }))

    render(<UpcomingTrips onBook={vi.fn()} onViewPackage={vi.fn()} />)
    expect(await screen.findByText('Goa Weekend Escape')).toBeInTheDocument()
    expect(screen.getByText('Vietnam Explorer')).toBeInTheDocument()
    expect(screen.getByText('Swiss Alps Grand Tour')).toBeInTheDocument()

    // Old status pills removed
    expect(screen.queryByRole('button', { name: 'Scheduled' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Confirmed' })).not.toBeInTheDocument()

    // Price band filtering (including USD -> INR conversion)
    fireEvent.click(screen.getByRole('button', { name: 'Under ₹50K' }))
    expect(screen.getByText('Goa Weekend Escape')).toBeInTheDocument()
    expect(screen.queryByText('Vietnam Explorer')).not.toBeInTheDocument()
    expect(screen.queryByText('Swiss Alps Grand Tour')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '₹50K to ₹1.5L' }))
    expect(screen.getByText('Vietnam Explorer')).toBeInTheDocument()
    expect(screen.queryByText('Goa Weekend Escape')).not.toBeInTheDocument()
    expect(screen.queryByText('Swiss Alps Grand Tour')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '₹1.5L to ₹5L' }))
    expect(screen.getByText('Swiss Alps Grand Tour')).toBeInTheDocument()
    expect(screen.queryByText('Vietnam Explorer')).not.toBeInTheDocument()

    // Destination dropdown combined with empty state + reset
    const destSelect = screen.getByLabelText('Filter departures by destination')
    fireEvent.change(destSelect, { target: { value: 'India' } })
    expect(screen.getByText('No departures match the selected filters.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Reset Filters' }))
    expect(screen.getByText('Goa Weekend Escape')).toBeInTheDocument()
    expect(screen.getByText('Vietnam Explorer')).toBeInTheDocument()
    expect(screen.getByText('Swiss Alps Grand Tour')).toBeInTheDocument()

    // Destination dropdown alone
    fireEvent.change(destSelect, { target: { value: 'Asia' } })
    expect(screen.getByText('Vietnam Explorer')).toBeInTheDocument()
    expect(screen.queryByText('Goa Weekend Escape')).not.toBeInTheDocument()

    // All Upcoming Trips resets price band
    fireEvent.change(destSelect, { target: { value: 'all' } })
    fireEvent.click(screen.getByRole('button', { name: 'All Upcoming Trips' }))
    expect(screen.getByText('Goa Weekend Escape')).toBeInTheDocument()
    expect(screen.getByText('Swiss Alps Grand Tour')).toBeInTheDocument()
  })

  it('Card 2 (UpcomingTrips) renders disabled Sold Out pill when full and omits ctaBadge when unset', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation((url) => {
      if (url.includes('/api/group-departures')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([
            {
              id: 'dep-full',
              packageId: 'pkg-full',
              packageName: 'Sold Out Alpine Trip',
              packageDuration: '5 Days',
              packageBasePrice: 90000,
              packageCurrency: 'INR',
              departureDate: '2027-03-10T00:00:00Z',
              slots: { total: 10, booked: 10 },
              status: 'scheduled',
            },
          ]),
        })
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve([]) })
    }))

    render(<UpcomingTrips onBook={vi.fn()} />)
    expect(await screen.findByText('Sold Out Alpine Trip')).toBeInTheDocument()
    const soldOutBtn = screen.getByRole('button', { name: 'Sold Out' })
    expect(soldOutBtn).toBeDisabled()
    expect(soldOutBtn).toHaveClass('border', 'border-stone-300', 'text-stone-400', 'bg-transparent')
    expect(screen.queryByText('Guaranteed Departure')).not.toBeInTheDocument()
    expect(screen.getByText('Price starting from')).toBeInTheDocument()
  })

  it('DestinationCategories renders full-bleed portrait cards with bottom-left white name and no heading or bottom link', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([
        { id: 'dest-eu', name: 'Switzerland', region: 'Europe', search: 'Switzerland', image: '/swiss.jpg', isActive: true },
        { id: 'dest-as', name: 'Bali', region: 'Asia', image: '/bali.jpg', isActive: true },
      ]),
    }))

    const onExplore = vi.fn()
    render(<DestinationCategories onExplore={onExplore} />)

    const swissBtn = await screen.findByRole('button', { name: /Explore Switzerland destinations/i })
    expect(swissBtn).toHaveClass('rounded-2xl', 'overflow-hidden', 'aspect-[3/4]')
    expect(screen.queryByText(/Browse by Region/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Explore destinations/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/View all destinations/i)).not.toBeInTheDocument()

    const swissLabel = screen.getByText('Switzerland')
    expect(swissLabel).toHaveClass('text-white')

    fireEvent.click(swissBtn)
    expect(onExplore).toHaveBeenCalledWith('Europe', 'Switzerland')
  })

  it('DestinationCategories displays top-left tour count badge when tours exist and Coming soon when 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([
        { id: 'dest-vn', name: 'Vietnam', region: 'Asia', search: 'Vietnam', image: '/vn.jpg', isActive: true },
        { id: 'dest-is', name: 'Iceland', region: 'Europe', search: 'Iceland', image: '/is.jpg', isActive: true },
      ]),
    }))

    const packages = [
      { id: 'pkg-1', name: 'Vietnam Grand Heritage', region: 'Asia', description: 'Explore Vietnam' },
      { id: 'pkg-2', name: 'Hanoi & Halong Bay', region: 'Asia', description: 'Northern Vietnam cruise' },
    ]

    render(<DestinationCategories onExplore={vi.fn()} packages={packages} />)

    await screen.findByRole('button', { name: /Explore Vietnam destinations/i })
    expect(screen.getByText('2 tours')).toBeInTheDocument()
    expect(screen.getByText('Coming soon')).toBeInTheDocument()
  })

  it('DestinationCategories floating scroll buttons call scrollBy smoothly and toggle visibility classes on scroll', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([
        { id: 'd1', name: 'Switzerland', region: 'Europe', image: '/1.jpg', isActive: true },
        { id: 'd2', name: 'Bali', region: 'Asia', image: '/2.jpg', isActive: true },
        { id: 'd3', name: 'Kenya', region: 'Africa', image: '/3.jpg', isActive: true },
        { id: 'd4', name: 'Japan', region: 'Asia', image: '/4.jpg', isActive: true },
      ]),
    }))

    render(<DestinationCategories onExplore={vi.fn()} />)
    await screen.findByRole('button', { name: /Explore Switzerland destinations/i })

    const leftBtn = screen.getByRole('button', { name: 'Scroll destinations left' })
    const rightBtn = screen.getByRole('button', { name: 'Scroll destinations right' })

    // Initially at scrollLeft = 0 and jsdom clientWidth = 0 -> both hidden
    expect(leftBtn).toHaveClass('opacity-0', 'scale-90', 'pointer-events-none')
    expect(rightBtn).toHaveClass('opacity-0', 'scale-90', 'pointer-events-none')

    // Simulate horizontal overflow and scroll event
    const scrollContainer = leftBtn.parentElement.querySelector('.overflow-x-auto')
    const scrollByMock = vi.fn()
    scrollContainer.scrollBy = scrollByMock
    Object.defineProperty(scrollContainer, 'clientWidth', { configurable: true, value: 600 })
    Object.defineProperty(scrollContainer, 'scrollWidth', { configurable: true, value: 1200 })
    Object.defineProperty(scrollContainer, 'scrollLeft', { configurable: true, writable: true, value: 0 })

    fireEvent.scroll(scrollContainer)
    expect(leftBtn).toHaveClass('opacity-0', 'scale-90', 'pointer-events-none')
    expect(rightBtn).toHaveClass('opacity-100', 'scale-100', 'pointer-events-auto')

    fireEvent.click(rightBtn)
    expect(scrollByMock).toHaveBeenCalledWith({ left: 360, behavior: 'smooth' })

    scrollContainer.scrollLeft = 200
    fireEvent.scroll(scrollContainer)
    expect(leftBtn).toHaveClass('opacity-100', 'scale-100', 'pointer-events-auto')
    expect(rightBtn).toHaveClass('opacity-100', 'scale-100', 'pointer-events-auto')

    fireEvent.click(leftBtn)
    expect(scrollByMock).toHaveBeenCalledWith({ left: -360, behavior: 'smooth' })

    scrollContainer.scrollLeft = 600
    fireEvent.scroll(scrollContainer)
    expect(leftBtn).toHaveClass('opacity-100', 'scale-100', 'pointer-events-auto')
    expect(rightBtn).toHaveClass('opacity-0', 'scale-90', 'pointer-events-none')
  })

  it('DestinationsPage renders minimal outlined card matching FeaturedPackages (no overview, highlights, or Best Season)', () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve([]) }))
    const pkg = {
      id: 'dest-japan-01',
      name: 'Kyoto Temples & Mount Fuji',
      region: 'Asia',
      country: 'Japan',
      duration: '7 Days / 6 Nights',
      description: 'Overview sentence that should be hidden.',
      highlights: ['Fushimi Inari shrine', 'Shinkansen bullet train'],
      bestMonth: 'Mar – May',
      ctaBadge: 'Bestseller',
      price: 168000,
      currency: 'INR',
      taxRate: 5,
      taxInclusive: false,
      slots: { total: 10, booked: 9 },
      cardImage: '/kyoto.jpg',
    }

    const onViewPackage = vi.fn()
    render(<DestinationsPage packages={[pkg]} onViewPackage={onViewPackage} />)

    const card = screen.getByRole('button', { name: /View Kyoto Temples & Mount Fuji/i })
    expect(card).toHaveClass('border', 'border-stone-300', 'rounded-2xl')
    expect(within(card).getByText('Kyoto Temples & Mount Fuji')).toBeInTheDocument()
    expect(within(card).getByText('Asia')).toBeInTheDocument()
    expect(within(card).getByText('7 Days / 6 Nights')).toBeInTheDocument()
    expect(within(card).getByText('Price starting from + 5% GST')).toBeInTheDocument()
    const detailsPill = within(card).getByText('Details')
    expect(detailsPill).toHaveClass('border', 'border-amber-500', 'text-amber-600', 'bg-transparent')

    expect(within(card).queryByText(/Overview sentence/i)).not.toBeInTheDocument()
    expect(within(card).queryByText('Fushimi Inari shrine')).not.toBeInTheDocument()
    expect(within(card).queryByText('Shinkansen bullet train')).not.toBeInTheDocument()
    expect(within(card).queryByText('Mar – May')).not.toBeInTheDocument()
    expect(within(card).queryByText('Bestseller')).not.toBeInTheDocument()
    expect(within(card).queryByText(/Only 1 left/i)).not.toBeInTheDocument()
    expect(within(card).queryByText('Explore')).not.toBeInTheDocument()

    fireEvent.click(card)
    expect(onViewPackage).toHaveBeenCalledWith(pkg)
  })
})
