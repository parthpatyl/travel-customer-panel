import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import PromoBannerCarousel from '../components/PromoBannerCarousel'

describe('PromoBannerCarousel', () => {
  it('renders default fallback for after_highlights showcase when no offers match', () => {
    const onNavigate = vi.fn()
    render(
      <PromoBannerCarousel
        offers={[]}
        placement="after_highlights"
        variant="showcase"
        onNavigate={onNavigate}
      />
    )
    expect(screen.getByText('Plan a Custom Trip')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Request Custom Quote'))
    expect(onNavigate).toHaveBeenCalledWith('booking')
  })

  it('auto-hides after_packages compact slot when no active offers are assigned to it', () => {
    const offers = [
      { id: '1', title: 'Top Only', subtitle: 'Sub', placement: 'after_highlights', isActive: true },
      { id: '2', title: 'Hidden Mid', subtitle: 'Sub', placement: 'after_packages', isActive: false }
    ]
    const { container } = render(
      <PromoBannerCarousel
        offers={offers}
        placement="after_packages"
        variant="compact"
      />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders active after_packages banner with custom badge and navigates on click', () => {
    const onNavigate = vi.fn()
    const offers = [
      {
        id: 'mid-1',
        title: 'Winter Group Departures',
        subtitle: 'Limited seats for December departures.',
        badgeText: 'Seasonal Highlight',
        buttonText: 'View Departures',
        linkUrl: 'group-tours',
        placement: 'after_packages',
        isActive: true
      }
    ]
    render(
      <PromoBannerCarousel
        offers={offers}
        placement="after_packages"
        variant="compact"
        onNavigate={onNavigate}
      />
    )
    expect(screen.getByText('Seasonal Highlight')).toBeInTheDocument()
    expect(screen.getByText('Winter Group Departures')).toBeInTheDocument()
    fireEvent.click(screen.getByText('View Departures'))
    expect(onNavigate).toHaveBeenCalledWith('group-tours')
  })
})
