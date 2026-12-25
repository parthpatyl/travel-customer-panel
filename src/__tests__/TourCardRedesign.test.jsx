import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import FeaturedPackages from '../components/FeaturedPackages'
import UpcomingTrips from '../components/UpcomingTrips'
import DestinationCategories from '../components/DestinationCategories'

describe('Luxury Travel Card Redesign (Card 1 & Card 2)', () => {
  beforeEach(() => {
    vi.stubGlobal('scrollTo', vi.fn())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('Card 1 (FeaturedPackages) keeps image clean without badges and displays eyebrow, title, description, single native price, and Explore link', () => {
    const pkg = {
      id: 'masai-mara-2027',
      name: 'Splendid Masai Mara Group Departure 2027',
      region: 'KENYA',
      duration: '8 DAYS / 7 NIGHTS',
      description: 'Witness the Great Migration across the golden savanna.',
      highlights: [
        'Kilimanjaro views & elephant herds',
        'Full-day Masai Mara bush safari',
        'Third highlight omitted on discovery card',
      ],
      bestMonth: 'Jul – Oct',
      price: 1590,
      currency: 'USD',
      ctaBadge: 'Guaranteed Departure',
      slots: { total: 15, booked: 13 },
      cardImage: '/mara.jpg',
    }

    render(
      <FeaturedPackages
        packages={[pkg]}
        onViewPackage={vi.fn()}
        settings={{ inrToUsdRate: 83.5, eurToInrRate: 92 }}
      />
    )

    expect(screen.getByText(/KENYA · 8 DAYS \/ 7 NIGHTS/i)).toBeInTheDocument()
    expect(screen.getByText('Splendid Masai Mara Group Departure 2027')).toBeInTheDocument()
    expect(screen.getByText(/Witness the Great Migration/i)).toBeInTheDocument()
    expect(screen.getByText('Kilimanjaro views & elephant herds')).toBeInTheDocument()
    expect(screen.getByText('Full-day Masai Mara bush safari')).toBeInTheDocument()
    expect(screen.queryByText('Third highlight omitted on discovery card')).not.toBeInTheDocument()
    expect(screen.getByText('Jul – Oct')).toBeInTheDocument()
    const primaryPrice = screen.getByText('$1,590')
    expect(primaryPrice).toBeInTheDocument()
    expect(primaryPrice).toHaveClass('text-2xl')
    expect(primaryPrice.parentElement).toHaveClass('flex', 'flex-row', 'items-baseline', 'whitespace-nowrap')
    expect(primaryPrice.parentElement).not.toHaveClass('overflow-x-auto')
    expect(screen.queryByText('₹1,32,765')).not.toBeInTheDocument()
    expect(screen.queryByText('€1,443')).not.toBeInTheDocument()
    expect(screen.queryByText(/≈/)).not.toBeInTheDocument()
    expect(screen.getByText('Explore')).toBeInTheDocument()

    // Photo remains clean: no overlay badge or low-slot chip inside the card
    expect(screen.queryByText('Guaranteed Departure')).not.toBeInTheDocument()
    expect(screen.queryByText(/Only 2 left/i)).not.toBeInTheDocument()
  })

  it('Card 2 (UpcomingTrips) renders clean overlays, vertical highlights with expandable toggle, scarcity bar, and actions', async () => {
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
              departureDate: '2027-06-19T00:00:00Z',
              returnDate: '2027-06-26T00:00:00Z',
              slots: { total: 15, booked: 11 },
              status: 'scheduled',
              highlights: [
                'Kilimanjaro views & elephant herds',
                'Full-day Masai Mara bush safari',
                'Great Rift Valley hippo boat ride',
                'Lake Nakuru flamingo sanctuary',
                'Private sundowner in the bush',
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
              region: 'Kenya',
              duration: '8 Days / 7 Nights',
              price: 1590,
              currency: 'USD',
            },
          ]),
        })
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve([]) })
    }))

    render(<UpcomingTrips onBook={vi.fn()} />)

    expect(await screen.findByText('Splendid Masai Mara Group Departure 2027')).toBeInTheDocument()

    // Strictly 2 image overlays: Guaranteed Departure pill & date range pill
    expect(screen.getByText('Guaranteed Departure')).toBeInTheDocument()
    expect(screen.getByText(/Jun 19, 2027 – Jun 26, 2027/)).toBeInTheDocument()
    expect(screen.queryByText(/Days Itinerary/i)).not.toBeInTheDocument()

    // Metadata & first 2 highlights shown
    expect(screen.getByText('Kenya')).toBeInTheDocument()
    expect(screen.getByText('8 Days / 7 Nights')).toBeInTheDocument()
    expect(screen.getByText('Kilimanjaro views & elephant herds')).toBeInTheDocument()
    expect(screen.getByText('Full-day Masai Mara bush safari')).toBeInTheDocument()
    expect(screen.queryByText('Great Rift Valley hippo boat ride')).not.toBeInTheDocument()
    expect(screen.queryByText('Lake Nakuru flamingo sanctuary')).not.toBeInTheDocument()

    // Expand remaining highlights inline
    const moreBtn = screen.getByRole('button', { name: /\+3 more highlights/i })
    fireEvent.click(moreBtn)
    expect(screen.getByText('Great Rift Valley hippo boat ride')).toBeInTheDocument()
    expect(screen.getByText('Lake Nakuru flamingo sanctuary')).toBeInTheDocument()
    expect(screen.getByText('Private sundowner in the bush')).toBeInTheDocument()

    // Footer pricing, scarcity progressbar, and action buttons
    expect(screen.getByText('TOTAL PRICE')).toBeInTheDocument()
    expect(screen.getByText('$1,590')).toBeInTheDocument()
    expect(screen.getByText(/4 of 15 spots left/i)).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: /4 of 15 spots left/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'View Itinerary' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Join Departure/i })).toBeInTheDocument()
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
})
