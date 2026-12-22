# Threat model: kraft-customer-site
<!-- threat-model-format: 1 -->

## System
React 19 + Vite + Tailwind v4 public customer-facing website (`src/App.jsx`, `src/components/**`) plus a Vercel serverless OpenGraph meta handler (`api/meta.js`) and build-time static page generator (`scripts/generate-package-pages.js`).
Deployed on Vercel (`vercel.json`) and consumes public endpoints of `kraft-backend` (`VITE_API_URL`) for packages, navigation, settings, testimonials, weather, and lead/booking/enquiry submissions.
Directory `src/__tests__/` and `src/test/` do not ship in production bundles.

## Principals
- P1 Public visitor / internet user: any unauthenticated user browsing packages, destinations, enquiries, or submitting booking/enquiry/testimonial/lead forms. Controls: URL path/query/hash parameters, form fields, local currency preference, phone/passport/dietary text inputs. Trusted for: nothing.
- P2 Search/social crawler (`WhatsApp`, `Twitterbot`, `facebookexternalhit`, etc.): automated HTTP clients hitting `/package/:id` rewritten to `/api/meta` (`vercel.json`). Controls: `User-Agent` header and `:id` path parameter. Trusted for: nothing.
- P3 Backend API (`kraft-backend`): upstream API returning package catalog, agency settings, navigation, and testimonials. Controls: JSON payloads rendered in UI, `api/meta.js`, and `scripts/generate-package-pages.js`. Trusted for: HTTPS responses from configured `VITE_API_URL` (assumed; note compromises of admin CMS could inject untrusted package text).

## Assets
- A1 Customer-submitted PII in transit/forms (names, emails, E.164 phones, group member passport/dietary/seat details, enquiry IDs).
- A2 Brand integrity & visitor browser safety (preventing XSS, open redirects, tabnabbing, or defacement on `kraftyourtrip.com`).
- A3 Build/SSR integrity (`api/meta.js` OpenGraph responses and `scripts/generate-package-pages.js` static HTML outputs).

## Wanted
- W1 Cross-site scripting (XSS), HTML injection, or unsafe URL/script interpolation in `api/meta.js`, `scripts/generate-package-pages.js`, dynamic `<meta>` tag updates, or markdown/CMS rendering (assumed). Where: S1, S2, S3. Why: executes arbitrary JavaScript in visitor browsers or poisons crawler metadata.
- W2 Open redirect or path injection via `:id`, `?pkg=`, `#enquiry=`, or `api/meta.js` / `BookingPage` / `EnquiryPage` routing parameters (assumed). Where: S1, S2. Why: phishing or unexpected navigation on `kraftyourtrip.com`.
- W3 Unbounded/unvalidated PII submission, client-side validation bypasses, or exposure of cached/enquiry data in `localStorage` or public enquiry status views (assumed). Where: S2, S3. Why: leaks enquiry data or enables spam/malformed data injection.
- W4 Unsafe external link handling (`javascript:` URLs in CMS navigation/social links, missing `rel="noopener noreferrer"`) or permissive CSP/security headers (assumed). Where: S1, S4. Why: enables tabnabbing or script execution via CMS-supplied URLs.

## Not wanted
<!-- Empty for initial draft; populate with owner-reviewed accepted risks after review. -->

## Validation
- V1 Every finding must trace attacker-controlled input (URL, form field, or untrusted CMS/API field) in shipping code (excluding `src/__tests__/` and `src/test/` fixtures) to a concrete DOM, HTML template, `localStorage`, or network sink with user/visitor impact.
- V2 Static review of `src/`, `api/`, `scripts/`, and `vercel.json` is paired with `package.json` / `package-lock.json` OSV dependency checks; `npm test` runs only in an offline sandbox.

## Surfaces
### S1 Serverless OpenGraph handler & static package pre-renderer
- paths: `api/meta.js`, `scripts/generate-package-pages.js`
- reached by: P1, P2, P3
- input: `req.query.id` (`api/meta.js`), backend `/api/packages` JSON (`name`, `duration`, `description`, `heroImage`, `cardImage`, `id`)
- invariants:
  - I1 `api/meta.js` and `scripts/generate-package-pages.js` HTML-escape interpolated strings via `escapeHtml` before embedding into meta tags/HTML, and serialize the JS redirect target with `JSON.stringify`. Enforced: `api/meta.js` `escapeHtml`/line 89, `scripts/generate-package-pages.js` `escapeHtml`.
- sinks: HTML string responses (`res.send(html)`), `<script>window.location.replace(...)`, `fs.writeFileSync` in `dist/`

### S2 Client-side routing, inquiry/booking forms, and customer PII
- paths: `src/App.jsx`, `src/components/BookingPage.jsx`, `src/components/EnquiryPage.jsx`, `src/components/ItineraryDownloadLeadModal.jsx`, `src/components/SubmitStoryModal.jsx`, `src/components/CorporateTours.jsx`, `src/components/PhoneInput.jsx`, `src/utils/validation.js`, `src/utils/detectCountry.js`, `src/utils/dialCodes.js`
- reached by: P1
- input: pathname/hash/query params (`/package/:id`, `/enquiry/:id`, `/destination/:region`, `?search=`), booking/enquiry/lead/story form fields
- invariants:
  - I2 Phone inputs normalize/validate via `libphonenumber-js` and `src/utils/validation.js` before submission. Enforced: `src/components/PhoneInput.jsx`, `src/utils/validation.js`.
- sinks: `POST /api/bookings/inquiry`, `POST /api/enquiries/submit`, `POST /api/corporate-leads`, `POST /api/testimonials/public`, `GET /api/enquiries/:id`, `window.history.pushState`/`replaceState`

### S3 Catalog, markdown, dynamic meta tags, and cached agency context
- paths: `src/context/AgencyContext.jsx`, `src/utils/meta.js`, `src/utils/markdownUtils.jsx`, `src/utils/image.js`, `src/utils/currency.js`, `src/components/PackageDetail.jsx`, `src/components/PackageBrochureModal.jsx`, `src/components/MegaMenu.jsx`, `src/components/MegaNavBar.jsx`, `src/components/Navbar.jsx`, `src/components/Footer.jsx`, `src/components/HeroSection.jsx`, `src/components/FeaturedPackages.jsx`, `src/components/DestinationsPage.jsx`, `src/components/DestinationCategories.jsx`, `src/components/SpecialityCategories.jsx`, `src/components/UpcomingTrips.jsx`, `src/components/LuxuryExperiences.jsx`, `src/components/TestimonialsSection.jsx`, `src/components/TripStoriesPage.jsx`, `src/components/AboutPage.jsx`, `src/components/GiftCardsPage.jsx`, `src/components/CalendarPopup.jsx`, `src/components/OptimizedImage.jsx`, `src/data/**`
- reached by: P1, P3
- input: URL search/region strings, backend package/navigation/settings/testimonial JSON, `localStorage` (`kraft_customer_settings`)
- invariants:
  - I3 Package descriptions and itinerary markdown render via `react-markdown` (`SmartMarkdown`/`SmartMarkdownInline`). Enforced: `src/utils/markdownUtils.jsx` `SmartMarkdown`.
  - I4 Dynamic meta tags update via DOM `setAttribute('content', ...)` rather than HTML string concatenation. Enforced: `src/utils/meta.js` `updatePageMeta`.
- sinks: DOM `<meta>` attributes, external `href`/`window.open` links from `settings.socialLinks` and `navigation`, `localStorage` settings cache

### S4 Hosting, security headers, and build configuration
- paths: `vercel.json`, `public/.htaccess`, `public/_redirects`, `vite.config.js`, `index.html`
- reached by: P1, P2
- input: HTTP requests, `User-Agent` crawler headers
- invariants:
  - I5 Production Vercel config sets `Content-Security-Policy: upgrade-insecure-requests`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `X-Frame-Options: SAMEORIGIN`. Enforced: `vercel.json` `headers`.
- sinks: crawler rewrite to `/api/meta`, HTTP response headers

## Global invariants
- G1 The customer site sends no admin `Authorization` bearer tokens and stores no authentication secrets in browser storage (`src/App.jsx`, `src/context/AgencyContext.jsx`).
