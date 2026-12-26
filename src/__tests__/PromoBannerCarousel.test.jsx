import { render, screen, fireEvent, within } from '@testing-library/react'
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

  it('renders default fallback for after_packages when no offers are configured', () => {
    const onNavigate = vi.fn()
    render(
      <PromoBannerCarousel
        offers={[]}
        placement="after_packages"
        variant="showcase"
        standalone
        onNavigate={onNavigate}
      />
    )
    expect(screen.getByText('Join a Scheduled Group Departure')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Explore Group Tours'))
    expect(onNavigate).toHaveBeenCalledWith('group-tours')
  })

  it('auto-hides after_packages slot when default-2 is explicitly hidden in CRM', () => {
    const offers = [
      { id: '1', title: 'Top Only', subtitle: 'Sub', placement: 'after_highlights', isActive: true },
      { id: 'default-2', title: 'Default Mid', subtitle: 'Sub', placement: 'after_packages', isDefault: true, isActive: false }
    ]
    const { container } = render(
      <PromoBannerCarousel
        offers={offers}
        placement="after_packages"
        variant="showcase"
        standalone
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
        style: 'showcase',
        isActive: true
      }
    ]
    render(
      <PromoBannerCarousel
        offers={offers}
        placement="after_packages"
        variant="showcase"
        standalone
        onNavigate={onNavigate}
      />
    )
    expect(screen.getByText('Seasonal Highlight')).toBeInTheDocument()
    expect(screen.getByText('Winter Group Departures')).toBeInTheDocument()
    fireEvent.click(screen.getByText('View Departures'))
    expect(onNavigate).toHaveBeenCalledWith('group-tours')
  })

  it('renders zero-margin full-bleed peek carousel with infinite loop controls for multiple after_packages slides', () => {
    const onNavigate = vi.fn()
    const offers = [
      {
        id: 'p1',
        title: 'Northern Lights Russia',
        subtitle: 'Bucket list aurora journey.',
        imageUrl: '/russia.jpg',
        placement: 'after_packages',
        linkUrl: 'destinations',
        isActive: true
      },
      {
        id: 'p2',
        title: '',
        subtitle: '',
        imageUrl: '/image-only.jpg',
        placement: 'after_packages',
        linkUrl: 'group-tours',
        isActive: true
      }
    ]

    render(
      <PromoBannerCarousel
        offers={offers}
        placement="after_packages"
        variant="showcase"
        standalone
        onNavigate={onNavigate}
      />
    )

    const section = screen.getByLabelText('Featured Promotion')
    expect(section).toHaveClass('py-4', 'sm:py-6', 'my-0')

    // Content clamping & padding classes on active slide
    const activeSlide = screen.getByRole('button', { name: 'View offer: Northern Lights Russia' })
    const titleEl = within(activeSlide).getByText('Northern Lights Russia')
    expect(titleEl).toHaveClass('line-clamp-2')
    expect(titleEl.parentElement).toHaveClass('px-6', 'py-6', 'sm:px-12', 'sm:py-8', 'lg:py-9', 'overflow-hidden')
    const subtitleEl = within(activeSlide).getByText('Bucket list aurora journey.')
    expect(subtitleEl).toHaveClass('line-clamp-1', 'sm:line-clamp-2')

    // Controls above carousel: dots + always-enabled Previous / Next + sliding transform track
    const prevBtn = screen.getByRole('button', { name: 'Previous Slide' })
    const nextBtn = screen.getByRole('button', { name: 'Next Slide' })
    expect(prevBtn).not.toBeDisabled()
    expect(nextBtn).not.toBeDisabled()
    expect(screen.getByRole('button', { name: 'Go to slide 1' })).toHaveClass('bg-amber-500', 'w-5')
    const track = section.querySelector('.transition-transform')
    expect(track).toBeInTheDocument()
    const initialTransform = track.style.transform
    expect(initialTransform).toContain('translate3d(')

    // Active slide 1 has HTML overlay text & dark gradient scrim
    expect(screen.getByRole('button', { name: 'View offer: Northern Lights Russia' })).toBeInTheDocument()

    // Click Next -> slides track & switches to slide 2 (image-only, NO dark gradient scrim or overlaid text)
    fireEvent.click(nextBtn)
    expect(track.style.transform).not.toBe(initialTransform)
    const imageOnlySlide = screen.getByRole('button', { name: 'View featured promotion' })
    expect(imageOnlySlide).toBeInTheDocument()
    expect(imageOnlySlide.querySelector('.bg-gradient-to-r')).toBeNull()
    expect(screen.getByRole('button', { name: 'Go to slide 2' })).toHaveClass('bg-amber-500', 'w-5')

    // Click Next again -> wraps infinitely back to slide 1 (with transition end snapping clone to real slide 0)
    fireEvent.click(nextBtn)
    fireEvent.transitionEnd(track)
    expect(screen.getByRole('button', { name: 'View offer: Northern Lights Russia' })).toBeInTheDocument()

    // Click Previous from slide 1 -> wraps infinitely to slide 2
    fireEvent.click(prevBtn)
    fireEvent.transitionEnd(track)
    expect(screen.getByRole('button', { name: 'View featured promotion' })).toBeInTheDocument()
  })

  it('hides controls row when after_packages has only 1 active slide', () => {
    render(
      <PromoBannerCarousel
        offers={[
          {
            id: 'solo',
            title: '',
            subtitle: '',
            imageUrl: '/solo.jpg',
            placement: 'after_packages',
            isActive: true
          }
        ]}
        placement="after_packages"
        variant="showcase"
        standalone
      />
    )
    expect(screen.queryByRole('button', { name: 'Previous Slide' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next Slide' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Featured Promotion')).toHaveClass('py-4', 'sm:py-6', 'my-0')
    const singleCard = screen.getByRole('button', { name: 'View featured promotion' }).parentElement
    expect(singleCard).toHaveClass('w-[86%]', 'sm:w-[88%]', 'lg:w-[90%]', 'mx-auto', 'rounded-2xl')
  })

  it('hides scheduled banners outside their startDate and endDate window', () => {
    const offers = [
      {
        id: 'default-2',
        title: 'Default Mid',
        subtitle: 'Sub',
        placement: 'after_packages',
        isDefault: true,
        isActive: false
      },
      {
        id: 'future-1',
        title: 'Future Promo',
        subtitle: 'Starts later',
        placement: 'after_packages',
        startDate: '2099-01-01',
        isActive: true
      },
      {
        id: 'expired-1',
        title: 'Expired Promo',
        subtitle: 'Ended earlier',
        placement: 'after_packages',
        endDate: '2000-01-01',
        isActive: true
      }
    ]
    const { container } = render(
      <PromoBannerCarousel
        offers={offers}
        placement="after_packages"
        variant="showcase"
        standalone
      />
    )
    expect(container.firstChild).toBeNull()
  })
})
