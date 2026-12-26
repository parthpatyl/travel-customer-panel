/* global global */
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';

describe('Customer Site App Component', () => {
  let storage;

  beforeEach(() => {
    const map = new Map();
    storage = {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      removeItem: (k) => map.delete(k),
      clear: () => map.clear(),
    };
    vi.stubGlobal('localStorage', storage);
    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.includes('/api/settings')) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
    });
  });

  it('renders the brand navigation title', async () => {
    render(<App />);
    const brandElements = await screen.findAllByText(/KRAFT/i);
    expect(brandElements.length).toBeGreaterThan(0);
  });

  it('does not show hardcoded packages or testimonials when the backend returns empty arrays', async () => {
    render(<App />);
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/packages'),
        expect.any(Object)
      );
    });
    expect(screen.queryByText(/Swiss Alps & Glacier Wonders Odyssey/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Explore Vietnam/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Ananya & Vikram Sharma/i)).not.toBeInTheDocument();
  });

  it('invalidates cached packages when kraft_customer_cache_api_url points to a different backend', async () => {
    localStorage.setItem('kraft_customer_cache_api_url', 'https://old-render-backend.example.com');
    localStorage.setItem('kraft_customer_packages', JSON.stringify([
      { id: 'OLD-1', name: 'Stale Render Package', duration: '5 Days', price: 99000, region: 'Europe' }
    ]));

    render(<App />);
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/packages'),
        expect.any(Object)
      );
    });

    expect(screen.queryByText(/Stale Render Package/i)).not.toBeInTheDocument();
  });

  it('hides the bottom CTA section completely with no fallback copy when fields and bgImage are empty', async () => {
    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.includes('/api/settings')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            ctaSection: { bgImage: '', badgeText: '', heading: '', description: '', buttonText: '', showContent: true }
          })
        });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
    });

    render(<App />);
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/api/settings'), expect.any(Object));
    });

    expect(screen.queryByText(/Your Next Chapter/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Ready to start planning your escape\?/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Request custom quote' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Homepage banner')).not.toBeInTheDocument();
  });

  it('renders a clean bright image-only banner when showContent is false and bgImage is set', async () => {
    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.includes('/api/settings')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            ctaSection: {
              bgImage: '/cta-clean.jpg',
              badgeText: 'Keep Saved Badge',
              heading: 'Keep Saved Heading',
              description: 'Keep Saved Desc',
              buttonText: 'Keep Saved Button',
              showContent: false
            }
          })
        });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
    });

    render(<App />);
    const banner = await screen.findByLabelText('Homepage banner');
    expect(banner).toHaveClass('h-72', 'sm:h-96', 'lg:h-[420px]');
    const img = banner.querySelector('img');
    expect(img).toHaveClass('opacity-100', 'object-cover', 'object-center');
    expect(screen.queryByText('Keep Saved Heading')).not.toBeInTheDocument();
    expect(screen.queryByText('Keep Saved Button')).not.toBeInTheDocument();
    expect(screen.queryByText(/Ready to start planning your escape\?/i)).not.toBeInTheDocument();
  });

  it('renders only non-empty CTA fields without fallback text for cleared fields', async () => {
    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.includes('/api/settings')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            ctaSection: {
              bgImage: '',
              badgeText: '',
              heading: 'Only Heading Shown',
              description: '   ',
              buttonText: '',
              showContent: true
            }
          })
        });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
    });

    render(<App />);
    const headingEl = await screen.findByText('Only Heading Shown');
    expect(headingEl).toBeInTheDocument();
    expect(headingEl.closest('section')).toHaveClass('min-h-[320px]', 'sm:min-h-[400px]', 'py-16', 'sm:py-24');
    expect(screen.queryByText(/Your Next Chapter/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Request custom quote' })).not.toBeInTheDocument();
  });
});
