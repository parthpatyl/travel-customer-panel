import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import BookingPage from '../components/BookingPage'
import { getImgUrl, getImgSrcSet } from '../utils/image'

const samplePackage = {
  id: 'pkg-swiss',
  name: 'Swiss Alps Luxury Explorer',
  duration: '7 Days',
  region: 'Europe',
  price: 150000,
  currency: 'INR',
  departureId: 'dep-swiss-1',
  departureDate: '2027-06-10',
  returnDate: '2027-06-16',
  priceModifier: 0
}

describe('Custom Enquiry Enhancements (Child Ages & Notifications)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.stubGlobal('fetch', vi.fn((url) => {
      if (String(url).includes('/api/bookings/inquiry')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ message: 'Confirmed', booking: { id: 'BK-99' } })
        })
      }
      return Promise.resolve({ ok: true, json: async () => [] })
    }))
    Element.prototype.scrollIntoView = vi.fn()
    window.scrollTo = vi.fn()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('shows 0-17 years old subtitle and dynamically renders/preserves child age dropdowns (Under 1 yr to 17 yrs)', async () => {
    await act(async () => {
      render(<BookingPage packages={[samplePackage]} selectedPackage={samplePackage} />)
    })

    expect(screen.getByText('0-17 years old')).toBeInTheDocument()
    const stackedRows = screen.getByTestId('travellers-stacked-rows')
    expect(stackedRows.className).toContain('space-y-2')
    expect(stackedRows.className).not.toContain('grid-cols-2')
    expect(screen.getByRole('button', { name: 'Decrease adults' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Increase adults' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Decrease children' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Child 1 age')).not.toBeInTheDocument()

    // Increment to 1 child -> defaults to 1 (1 yr)
    fireEvent.click(screen.getByRole('button', { name: 'Increase children' }))
    const child1Select = screen.getByLabelText('Child 1 age')
    expect(child1Select).toBeInTheDocument()
    expect(child1Select.value).toBe('1')

    // Verify all 18 options: Under 1 yr (0), 1 yr (1), ..., 17 yrs (17)
    const options = Array.from(child1Select.options).map((o) => ({ value: o.value, label: o.text }))
    expect(options).toHaveLength(18)
    expect(options[0]).toEqual({ value: '0', label: 'Under 1 yr' })
    expect(options[1]).toEqual({ value: '1', label: '1 yr' })
    expect(options[2]).toEqual({ value: '2', label: '2 yrs' })
    expect(options[17]).toEqual({ value: '17', label: '17 yrs' })

    // Change Child 1 age to 7 yrs, then add Child 2
    fireEvent.change(child1Select, { target: { value: '7' } })
    fireEvent.click(screen.getByRole('button', { name: 'Increase children' }))

    const child2Select = screen.getByLabelText('Child 2 age')
    expect(screen.getByLabelText('Child 1 age').value).toBe('7')
    expect(child2Select.value).toBe('1')

    // Decrement back to 1 child -> Child 1 age (7) is preserved, Child 2 removed
    fireEvent.click(screen.getByRole('button', { name: 'Decrease children' }))
    expect(screen.getByLabelText('Child 1 age').value).toBe('7')
    expect(screen.queryByLabelText('Child 2 age')).not.toBeInTheDocument()

    // Switching to corporate hides child age dropdowns
    fireEvent.click(screen.getByRole('button', { name: /Business \/ Company Trip/i }))
    expect(screen.queryByLabelText('Child 1 age')).not.toBeInTheDocument()
  })

  it('sends childAges in POST /api/bookings/inquiry payload and displays them on confirmation card', async () => {
    await act(async () => {
      render(<BookingPage packages={[samplePackage]} selectedPackage={samplePackage} />)
    })

    fireEvent.click(screen.getByRole('button', { name: 'Increase children' }))
    fireEvent.click(screen.getByRole('button', { name: 'Increase children' }))

    fireEvent.change(screen.getByLabelText('Child 1 age'), { target: { value: '0' } })
    fireEvent.change(screen.getByLabelText('Child 2 age'), { target: { value: '6' } })

    fireEvent.change(screen.getByPlaceholderText(/e\.g\. Jane Doe/i), { target: { value: 'Priya Sharma' } })
    fireEvent.change(screen.getByPlaceholderText(/jane@example\.com/i), { target: { value: 'priya@example.com' } })
    fireEvent.change(document.getElementById('bk-phone'), { target: { value: '9876543210' } })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Send Trip Inquiry/i }))
    })

    const inquiryCall = globalThis.fetch.mock.calls.find(([url]) =>
      String(url).includes('/api/bookings/inquiry')
    )
    expect(inquiryCall).toBeDefined()
    const payload = JSON.parse(inquiryCall[1].body)
    expect(payload).toMatchObject({
      adults: 2,
      children: 2,
      childAges: [0, 6]
    })

    // Confirmation card and success toast + top scroll
    expect(await screen.findByText(/Inquiry Received/i)).toBeInTheDocument()
    expect(screen.getByText('Child 1: Under 1 yr, Child 2: 6 yrs')).toBeInTheDocument()
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })

    const statusToast = screen.getByRole('status')
    expect(statusToast.className).toContain('top-16')
    expect(statusToast.className).toContain('lg:top-28')
    expect(statusToast.firstElementChild.className).toContain('bg-emerald-600')
  })

  it('omits childAges when children count is 0', async () => {
    await act(async () => {
      render(<BookingPage packages={[samplePackage]} selectedPackage={samplePackage} />)
    })

    fireEvent.change(screen.getByPlaceholderText(/e\.g\. Jane Doe/i), { target: { value: 'Priya Sharma' } })
    fireEvent.change(screen.getByPlaceholderText(/jane@example\.com/i), { target: { value: 'priya@example.com' } })
    fireEvent.change(document.getElementById('bk-phone'), { target: { value: '9876543210' } })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Send Trip Inquiry/i }))
    })

    const inquiryCall = globalThis.fetch.mock.calls.find(([url]) =>
      String(url).includes('/api/bookings/inquiry')
    )
    const payload = JSON.parse(inquiryCall[1].body)
    expect(payload.children).toBe(0)
    expect(payload).not.toHaveProperty('childAges')
    expect(screen.queryByText('Child Ages')).not.toBeInTheDocument()
  })

  it('shows visible error toast below navbar and scrolls smoothly to first error on validation failure', async () => {
    await act(async () => {
      render(<BookingPage packages={[samplePackage]} />)
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Send Trip Inquiry/i }))
    })

    const errorToastText = screen.getByText('Please review the highlighted fields before sending.')
    expect(errorToastText).toBeInTheDocument()

    const toastWrapper = errorToastText.closest('[role="alert"]')
    expect(toastWrapper).toBeInTheDocument()
    expect(toastWrapper.className).toContain('top-16')
    expect(toastWrapper.className).toContain('lg:top-28')
    expect(toastWrapper.className).toContain('z-50')
    expect(toastWrapper.firstElementChild.className).toContain('bg-rose-600')

    expect(screen.getByText('Please complete the highlighted fields above and try again.')).toBeInTheDocument()
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'center'
    })
  })

  it('resolves legacy bespoke destination images to HTTPS Unsplash URLs instead of /_vercel/image', () => {
    vi.stubEnv('MODE', 'production')
    for (const path of [
      '/assets/unsplash-maldives.webp',
      '/assets/unsplash-kyoto.webp',
      '/assets/unsplash-safari.webp'
    ]) {
      const resolved = getImgUrl(path)
      expect(resolved).toMatch(/^https:\/\/images\.unsplash\.com\//)
      expect(resolved).not.toContain('/_vercel/image')

      const srcSet = getImgSrcSet(path, [320, 640])
      expect(srcSet).toContain('https://images.unsplash.com/')
      expect(srcSet).not.toContain('/_vercel/image')
    }
  })

  it('binds htmlFor/id labels, applies scroll-mt-28 offsets, and meets stepper target sizing', async () => {
    await act(async () => {
      render(<BookingPage packages={[samplePackage]} />)
    })

    // Page heading has scroll-mt-28
    expect(screen.getByRole('heading', { name: /Plan Your Trip/i }).className).toContain('scroll-mt-28')

    // Explicit label-input bindings
    expect(screen.getByLabelText(/Full Name/i)).toHaveAttribute('id', 'bk-name')
    expect(screen.getByLabelText(/Email Address/i)).toHaveAttribute('id', 'bk-email')
    expect(screen.getByLabelText(/Phone Number/i)).toHaveAttribute('id', 'bk-phone')

    // Expand guest preferences (special requests field removed)
    fireEvent.click(screen.getByRole('button', { name: /Guest preferences/i }))
    expect(screen.queryByLabelText(/Special Requests or Notes/i)).not.toBeInTheDocument()

    // Select custom destination -> htmlFor/id binding
    fireEvent.click(screen.getByText(/Select a package or destination/i))
    fireEvent.click(screen.getByText(/Custom \/ Other Destination/i))
    expect(screen.getByLabelText(/Custom Destination/i)).toHaveAttribute('id', 'bk-custom-destination')

    // Stepper buttons have >= 28px sizing and focus-visible rings
    const incChildren = screen.getByRole('button', { name: 'Increase children' })
    expect(incChildren.className).toContain('w-7')
    expect(incChildren.className).toContain('h-7')
    expect(incChildren.className).toContain('focus-visible:ring-2')

    // Corporate toggle exposes Company Name binding
    fireEvent.click(screen.getByRole('button', { name: /Business \/ Company Trip/i }))
    expect(screen.getByLabelText(/Company Name/i)).toHaveAttribute('id', 'bk-company-name')

    // Trigger validation -> [data-booking-error] wrappers and inline alert banner have scroll-mt-28
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Send Trip Inquiry/i }))
    })
    const errorWrappers = document.querySelectorAll('[data-booking-error="true"]')
    expect(errorWrappers.length).toBeGreaterThan(0)
    errorWrappers.forEach((el) => {
      expect(el.className).toContain('scroll-mt-28')
    })
    const inlineAlert = screen.getByText('Please complete the highlighted fields above and try again.')
    expect(inlineAlert.className).toContain('scroll-mt-28')
  })
})
