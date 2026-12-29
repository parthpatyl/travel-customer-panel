import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import FloatingWhatsApp from '../components/FloatingWhatsApp'
import Footer from '../components/Footer'

describe('FloatingWhatsApp & Footer contact link', () => {
  it('renders the floating WhatsApp link with default number and pre-filled message', () => {
    render(<FloatingWhatsApp settings={{}} />)
    const link = screen.getByRole('link', { name: /Chat on WhatsApp/i })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    const href = link.getAttribute('href')
    expect(href).toContain('https://wa.me/917046704693')
    expect(new URL(href).searchParams.get('text')).toBe("Hi Kraft Your Trip, I'd like to enquire about a trip.")
  })

  it('uses custom settings.socialLinks.whatsapp when provided while keeping pre-filled message', () => {
    render(
      <FloatingWhatsApp
        settings={{ socialLinks: { whatsapp: 'https://wa.me/919999999999' } }}
      />
    )
    const link = screen.getByRole('link', { name: /Chat on WhatsApp/i })
    const href = link.getAttribute('href')
    expect(href).toContain('https://wa.me/919999999999')
    expect(new URL(href).searchParams.get('text')).toBe("Hi Kraft Your Trip, I'd like to enquire about a trip.")
  })

  it('does not render the WhatsApp chat link inside Footer', () => {
    render(<Footer onNavigate={vi.fn()} settings={{}} />)
    expect(screen.queryByRole('link', { name: /Chat on WhatsApp/i })).not.toBeInTheDocument()
  })
})
