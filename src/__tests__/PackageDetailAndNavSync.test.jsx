import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import MegaNavBar from '../components/MegaNavBar'
import PackageDetail from '../components/PackageDetail'
import { formatDurationDisplay, resolvePackagePrices } from '../utils/currency'

vi.mock('../context/AgencyContext', () => ({
  useAgencySettings: () => ({
    settings: {
      agencyName: 'KRAFT YOUR TRIP',
      agencyAddress: '42 Marine Drive, Mumbai, India',
      agencyPhone: '+91 7046704693',
      agencyEmail: 'info@kraftyourtrip.com',
      inrToUsdRate: 85,
      eurToInrRate: 92
    },
    loading: false,
    refreshSettings: vi.fn()
  })
}))

describe('Customer Site Group Departure Sync & PackageDetail Fixes', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    if (typeof localStorage?.clear === 'function') {
      localStorage.clear()
    }
  })

  it('syncs live group departures into Popular Group Expeditions in MegaNavBar', async () => {
    global.fetch = vi.fn((url) => {
      if (String(url).includes('/api/navigation')) {
        return Promise.resolve({
          ok: true,
          json: async () => ([
            {
              id: 'group_tours',
              label: 'Group Tours',
              type: 'dropdown',
              visible: true,
              tourHighlights: [{ id: 'th-old', title: 'Old Static Tour', region: 'Asia', active: true }]
            }
          ])
        })
      }
      if (String(url).includes('/api/group-departures')) {
        return Promise.resolve({
          ok: true,
          json: async () => ([
            {
              id: 101,
              packageId: 'PKG-SA',
              packageName: 'Splendind South Africa Group Departure 2027',
              packageRegion: 'Africa',
              title: 'Splendind South Africa Group Departure 2027'
            }
          ])
        })
      }
      return Promise.resolve({ ok: true, json: async () => [] })
    })

    render(<MegaNavBar activePage="home" onNavigate={vi.fn()} />)

    await waitFor(() => {
      fireEvent.mouseEnter(screen.getByText('Group Tours').closest('div'))
      expect(screen.getAllByText('Splendind South Africa Group Departure 2027').length).toBeGreaterThan(0)
    })
  })

  it('shows empty state instead of seeded static tours when /api/group-departures is empty', async () => {
    global.fetch = vi.fn((url) => {
      if (String(url).includes('/api/navigation')) {
        return Promise.resolve({
          ok: true,
          json: async () => ([
            {
              id: 'group_tours',
              label: 'Group Tours',
              type: 'dropdown',
              visible: true,
              tourHighlights: [{ id: 'th-1', title: 'Vietnam Group tour', region: 'Asia', active: true }]
            }
          ])
        })
      }
      if (String(url).includes('/api/group-departures')) {
        return Promise.resolve({ ok: true, json: async () => [] })
      }
      if (String(url).includes('/api/packages')) {
        return Promise.resolve({ ok: true, json: async () => [{ id: 'PKG-BESPOKE', name: 'Private Bali Villa' }] })
      }
      return Promise.resolve({ ok: true, json: async () => [] })
    })

    render(<MegaNavBar activePage="home" onNavigate={vi.fn()} />)

    await waitFor(() => {
      fireEvent.mouseEnter(screen.getByText('Group Tours').closest('div'))
      expect(screen.getByText(/No group tours scheduled yet\./i)).toBeInTheDocument()
      expect(screen.queryByText('Vietnam Group tour')).not.toBeInTheDocument()
      expect(screen.queryByText('Private Bali Villa')).not.toBeInTheDocument()
    })
  })

  it('renders 08 Days / 07 Nights, dynamic agencyAddress, and Special Notes in PackageDetail', () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] })

    const pkg = {
      id: 'PKG-SA',
      name: 'Splendind South Africa Group Departure 2027',
      duration: '7 Days',
      region: 'Africa',
      price: 157900,
      currency: 'INR',
      slots: { booked: 0, total: 15 },
      description: 'Explore Cape Town and Kruger.',
      highlights: ['Table Mountain'],
      inclusions: ['Hotel'],
      exclusions: ['Flights'],
      specialNotes: 'Yellow fever vaccination is mandatory for travelers visiting Africa.',
      itinerary: Array.from({ length: 8 }, (_, i) => ({ day: i + 1, title: `Day ${i + 1}`, desc: 'Touring' }))
    }

    render(<PackageDetail pkg={pkg} onBack={vi.fn()} />)

    expect(screen.getAllByText('08 Days / 07 Nights').length).toBeGreaterThan(0)
    expect(screen.getByText(/Mumbai/i)).toBeInTheDocument()
    expect(screen.queryByText(/456 Sandstone Ave/i)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Inclusions & Exclusions/i }))
    expect(screen.getByText(/Important Information \/ Special Notes/i)).toBeInTheDocument()
  })

  it('formats duration and converts EUR/USD package prices to INR and USD', () => {
    expect(formatDurationDisplay('7 Days', new Array(8).fill({}))).toBe('08 Days / 07 Nights')
    const eurResolved = resolvePackagePrices({ basePrice: 1000, currency: 'EUR' }, { inrToUsdRate: 85, eurToInrRate: 92 })
    expect(eurResolved.inrPrice).toBe(92000)
    expect(eurResolved.usdPrice).toBe(1082.35)
  })

  it('renders itinerary days as a multi-open accordion collapsed by default with expand/collapse all', () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] })

    const pkgA = {
      id: 'PKG-ACC-1',
      name: 'Alpine Escape',
      duration: '3 Days',
      region: 'Europe',
      price: 120000,
      currency: 'INR',
      slots: { booked: 0, total: 10 },
      description: 'Swiss Alps journey.',
      highlights: ['Scenic train'],
      inclusions: ['Hotel'],
      exclusions: ['Flights'],
      itinerary: [
        { day: 1, title: 'Arrive in Zurich', desc: 'Airport transfer and hotel check-in.' },
        { day: 2, title: 'Interlaken Excursion', desc: 'Mountain railway and lake cruise.' },
        { day: 3, title: 'Departure', desc: 'Return flight home.' }
      ]
    }

    const { rerender } = render(<PackageDetail pkg={pkgA} onBack={vi.fn()} />)

    const day1Btn = screen.getByRole('button', { name: /Day 1\s*Arrive in Zurich/i })
    const day2Btn = screen.getByRole('button', { name: /Day 2\s*Interlaken Excursion/i })
    const day3Btn = screen.getByRole('button', { name: /Day 3\s*Departure/i })

    // Collapsed by default
    expect(day1Btn).toHaveAttribute('aria-expanded', 'false')
    expect(day2Btn).toHaveAttribute('aria-expanded', 'false')
    expect(day3Btn).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('itinerary-day-panel-0')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('button', { name: /Expand all/i })).toBeInTheDocument()

    // Multi-open: opening day 2 keeps day 1 open
    fireEvent.click(day1Btn)
    fireEvent.click(day2Btn)
    expect(day1Btn).toHaveAttribute('aria-expanded', 'true')
    expect(day2Btn).toHaveAttribute('aria-expanded', 'true')
    expect(day3Btn).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('itinerary-day-panel-0')).toHaveAttribute('aria-hidden', 'false')

    // Toggle individual day closed
    fireEvent.click(day1Btn)
    expect(day1Btn).toHaveAttribute('aria-expanded', 'false')
    expect(day2Btn).toHaveAttribute('aria-expanded', 'true')

    // Expand all / Collapse all
    fireEvent.click(screen.getByRole('button', { name: /Expand all/i }))
    expect(day1Btn).toHaveAttribute('aria-expanded', 'true')
    expect(day2Btn).toHaveAttribute('aria-expanded', 'true')
    expect(day3Btn).toHaveAttribute('aria-expanded', 'true')
    const collapseBtn = screen.getByRole('button', { name: /Collapse all/i })

    fireEvent.click(collapseBtn)
    expect(day1Btn).toHaveAttribute('aria-expanded', 'false')
    expect(day2Btn).toHaveAttribute('aria-expanded', 'false')
    expect(day3Btn).toHaveAttribute('aria-expanded', 'false')

    // Open day 1, then switch package -> resets to collapsed
    fireEvent.click(day1Btn)
    expect(day1Btn).toHaveAttribute('aria-expanded', 'true')
    const pkgB = { ...pkgA, id: 'PKG-ACC-2', name: 'Nordic Escape' }
    rerender(<PackageDetail pkg={pkgB} onBack={vi.fn()} />)
    expect(screen.getByRole('button', { name: /Day 1\s*Arrive in Zurich/i })).toHaveAttribute('aria-expanded', 'false')
  })

  it('hides expand/collapse all toggle when itinerary is empty', () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] })
    const pkg = {
      id: 'PKG-EMPTY-ITIN',
      name: 'Custom Escape',
      duration: '3 Days',
      region: 'Asia',
      price: 50000,
      currency: 'INR',
      slots: { booked: 0, total: 10 },
      description: 'Flexible trip.',
      highlights: [],
      inclusions: [],
      exclusions: [],
      itinerary: []
    }
    render(<PackageDetail pkg={pkg} onBack={vi.fn()} />)
    expect(screen.queryByRole('button', { name: /Expand all|Collapse all/i })).not.toBeInTheDocument()
  })

  it('renders Inclusions & Exclusions tab sections as multi-open accordions collapsed by default and keeps Reserve This Journey active', () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => [] })
    const pkg = {
      id: 'PKG-INC-ACC',
      name: 'Bali Retreat',
      duration: '5 Days',
      region: 'Asia',
      price: 62000,
      currency: 'INR',
      slots: { booked: 1, total: 10 },
      description: 'Calm tropical journey.',
      highlights: ['Ubud rice terraces'],
      inclusions: ['4-star villa', 'Breakfast daily'],
      exclusions: ['International flights'],
      specialNotes: 'Valid passport required.',
      termsAndConditions: '50% deposit on confirmation.',
      itinerary: []
    }
    render(<PackageDetail pkg={pkg} onBack={vi.fn()} />)

    // Trip Highlights collapsed by default on white card; Reserve This Journey active by default
    const highlightsBtn = screen.getByRole('button', { name: /Trip Highlights/i })
    expect(highlightsBtn).toHaveAttribute('aria-expanded', 'false')
    expect(highlightsBtn.parentElement).toHaveClass('bg-white')
    expect(screen.getByRole('button', { name: /Reserve This Journey/i })).toHaveAttribute('aria-expanded', 'true')

    // Switch to Inclusions & Exclusions tab
    fireEvent.click(screen.getByRole('button', { name: /Inclusions & Exclusions/i }))

    const includedBtn = screen.getByRole('button', { name: /What's Included/i })
    const excludedBtn = screen.getByRole('button', { name: /What's Excluded/i })
    const notesBtn = screen.getByRole('button', { name: /Important Information \/ Special Notes/i })
    const termsBtn = screen.getByRole('button', { name: /Terms & Conditions/i })

    expect(includedBtn).toHaveAttribute('aria-expanded', 'false')
    expect(excludedBtn).toHaveAttribute('aria-expanded', 'false')
    expect(notesBtn).toHaveAttribute('aria-expanded', 'false')
    expect(termsBtn).toHaveAttribute('aria-expanded', 'false')

    // Multi-open works
    fireEvent.click(includedBtn)
    fireEvent.click(excludedBtn)
    expect(includedBtn).toHaveAttribute('aria-expanded', 'true')
    expect(excludedBtn).toHaveAttribute('aria-expanded', 'true')
    expect(notesBtn).toHaveAttribute('aria-expanded', 'false')
  })
})
