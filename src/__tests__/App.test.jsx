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
});
