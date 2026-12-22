import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import metaHandler from '../../api/meta.js'
import { resolveSafePackageTargetDir } from '../../scripts/generate-package-pages.js'
import Footer from '../components/Footer.jsx'
import { AgencyContext } from '../context/AgencyContext.jsx'

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    redirectUrl: null,
    setHeader(k, v) {
      this.headers[k] = v
      return this
    },
    status(code) {
      this.statusCode = code
      return this
    },
    send(payload) {
      this.body = payload
      return this
    },
    redirect(code, url) {
      this.statusCode = code
      this.redirectUrl = url
      return this
    },
  }
  return res
}

describe('Customer Site Security Hardening', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('rejects malformed or XSS-laden package IDs in api/meta.js with 302 redirect', async () => {
    const maliciousIds = [
      'swiss</script><script>alert(1)</script>',
      '../../etc/passwd',
      'abc?next=https://evil.test',
      '   ',
      'a'.repeat(120),
    ]

    for (const id of maliciousIds) {
      const res = createMockRes()
      await metaHandler({ query: { id } }, res)
      expect(res.statusCode).toBe(302)
      expect(res.redirectUrl).toBe('https://www.kraftyourtrip.com')
      expect(res.body).toBeNull()
    }
  })

  it('renders valid package IDs safely in api/meta.js without unescaped HTML in script tags', async () => {
    const res = createMockRes()
    await metaHandler({ query: { id: 'PKG-SWISS-01' } }, res)
    expect(res.statusCode).toBe(200)
    expect(res.body).toContain('window.location.replace("https://www.kraftyourtrip.com/package/PKG-SWISS-01")')
    expect(res.body).not.toContain('</script><script>')
  })

  it('blocks path traversal and unsafe characters in generate-package-pages.js', () => {
    const root = '/tmp/dist/package'
    expect(resolveSafePackageTargetDir(root, '../secrets')).toBeNull()
    expect(resolveSafePackageTargetDir(root, 'foo/bar')).toBeNull()
    expect(resolveSafePackageTargetDir(root, '..')).toBeNull()
    expect(resolveSafePackageTargetDir(root, 'swiss-alps_01')).toContain('swiss-alps_01')
  })

  it('blocks javascript: and data: URLs in Footer social links while allowing https URLs', () => {
    render(
      <AgencyContext.Provider
        value={{
          settings: {
            socialLinks: {
              instagram: 'javascript:alert(1)',
              facebook: 'data:text/html,<script>alert(1)</script>',
              twitter: 'https://x.com/kraftyourtrip',
            },
          },
        }}
      >
        <Footer onNavigate={() => {}} />
      </AgencyContext.Provider>
    )

    expect(screen.getByLabelText('Instagram').getAttribute('href')).toBe('https://instagram.com')
    expect(screen.getByLabelText('Facebook').getAttribute('href')).toBe('https://facebook.com')
    expect(screen.getByLabelText('Twitter').getAttribute('href')).toBe('https://x.com/kraftyourtrip')
  })
})
