// Browser security headers for every route (2026-11-28). The CSP lists what the pages load:
// - script 'unsafe-inline': app/layout.tsx's inline theme/consent scripts and Next's own inline flight data.
// - style 'unsafe-inline': React style attributes. withsabina.ai: the Ask Sabina widget (script, CSS, image, relay).
// - Google hosts: GA4 and its linked cookieless Ads measurement, loaded by public/consent/consent.js.
// microphone=(self): the widget runs in this origin and its voice button records here.
// next/font is self-hosted and every form posts to this origin's /api routes, so neither needs another host.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://withsabina.ai https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline' https://withsabina.ai",
  "img-src 'self' data: https://withsabina.ai https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://www.google.com https://google.com https://*.g.doubleclick.net https://ad.doubleclick.net https://pagead2.googlesyndication.com https://ade.googlesyndication.com https://www.googleadservices.com https://adservice.google.com",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self' https://withsabina.ai https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://www.google.com https://google.com https://*.g.doubleclick.net https://ad.doubleclick.net https://pagead2.googlesyndication.com https://ade.googlesyndication.com https://www.googleadservices.com https://adservice.google.com",
  "frame-src https://www.googletagmanager.com https://td.doubleclick.net",
  "manifest-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ")

const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
  { key: "Content-Security-Policy", value: CSP },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }]
  },
  async redirects() {
    return [
      // Historical questionnaire carries retired commercial terms. Its exact
      // bytes remain in docs/archive; the current front door is the assessment.
      { source: "/Dominus_Pre_Discovery_Questionnaire.pdf", destination: "https://withsabina.ai/evaluate", permanent: false },
      // The retired product name. This 301 is the ONLY handler now: a
      // redundant app/iris/page.tsx calling permanentRedirect was deleted
      // 2026-09-16 — redirects() runs ahead of routing so that route file was
      // already dead code, and its directory name kept the retired name in the
      // tree. ⛔ Do not re-add a route for it; keep the redirect forever.
      //
      // 2026-09-22: the two rules below are NEW. Measured live before adding
      // them, exact status per shape: `/iris` 308 -> /sabina (the rule above);
      // `/iris/` 308 -> /iris, i.e. it already resolved in two hops via Next's
      // own trailing-slash normalisation; `/iris.html` 404; `/iris/anything`
      // 404; `/iris/activate` 404. So the two additions close the 404 shapes
      // and make every old spelling land on /sabina in one hop.
      { source: "/iris/:path*", destination: "/sabina", permanent: true },
      { source: "/iris.html", destination: "/sabina", permanent: true },

      // BANNED PUBLIC NAMES — plan §17, 2026-09-16. Both routes were fully
      // built pages that are now DELETED, not hidden, and both are already
      // indexed, so each keeps a permanent redirect rather than becoming a 404.
      //
      // /dominus-os was a standalone product page for the internal system name
      // (44 literal occurrences, its own title/meta, its own mailto CTA). Its
      // subject — governed authority, attributable action, human oversight — is
      // what /governance now carries on this site, so that is where it lands.
      { source: "/dominus-os", destination: "/governance", permanent: true },
      //
      // FOUND 2026-09-16 (round 4, tree verification): a second public vestige
      // of the same banned name — an 8-page PDF whitepaper titled "Dominus OS /
      // The Human-Governed AI Hypervisor", unreferenced anywhere in source (no
      // link, no code pointer) but LIVE at this path because Next.js serves
      // everything under public/ statically regardless of whether anything
      // links to it. Deleted from public/; same destination and same
      // reasoning as /dominus-os above, because it is the same subject.
      { source: "/Dominus_OS_White_Paper_v1.pdf", destination: "/governance", permanent: true },
      //
      // The HVAC comparison article was positioning as a ServiceTitan
      // alternative in its URL, title, meta, headline and FAQ (plan §6.6/§7.5:
      // Dominus Foundry is not positioned as a ServiceTitan replacement). The
      // framing IS the page, so the page goes and the reference index catches
      // the inbound links.
      {
        source: "/learn/platform/servicetitan-alternatives-for-hvac-what-dominus-foundry-offers",
        destination: "/learn",
        permanent: true,
      },
      // Old index → new systems index
      { source: "/business-tools", destination: "/systems", permanent: true },

      // Front door products → Intake Engine
      { source: "/business-tools/voice-concierge", destination: "/systems/intake", permanent: true },
      { source: "/business-tools/lead-intake-booking", destination: "/systems/intake", permanent: true },

      // Revenue products → Revenue Engine
      { source: "/business-tools/client-onboarding-engine", destination: "/systems/revenue", permanent: true },
      { source: "/business-tools/lead-to-cash", destination: "/systems/revenue", permanent: true },

      // Ops products → Ops Engine
      { source: "/business-tools/support-triage-desk", destination: "/systems/ops", permanent: true },
      { source: "/business-tools/ops-reporting-intelligence", destination: "/systems/ops", permanent: true },
      { source: "/business-tools/document-compliance-automations", destination: "/systems/ops", permanent: true },
      { source: "/business-tools/recruiting-hiring-pipeline", destination: "/systems/ops", permanent: true },
      { source: "/business-tools/vendor-purchasing-workflow", destination: "/systems/ops", permanent: true },

      // Legacy footer shortcut
      { source: "/voice-concierge", destination: "/systems/intake", permanent: true },

      // Retired: Foundry Capital / ventures arm (removed 2026-08-07)
      { source: "/ventures", destination: "/", permanent: true },

      // NOTE: /pricing is NOT retired. It briefly was (the legacy build-fee/per-Engine
      // services sheet), but Mark superseded that on 2026-08-07 — "fix the dominus foundry
      // pricing to discuss forge and be a range (but an accurate one) - its job is not to
      // sell" — and 8cdf937 rewrote it as a canon-sourced Forge reference table. Do not add
      // a /pricing redirect back; it would kill a live, correct page.

      // Retired pre-Forge product pages. Route files DELETED 2026-08-07 (RULED by Mark:
      // "get rid of them - they are nothing more than artifacts and i dont want them
      // fucking with seo"). These 301s must stay even though the pages are gone — they
      // catch already-indexed URLs so search engines see a permanent move instead of a
      // 404, which is what actually protects the SEO. Mirrors f462e8e (2026-07-13).
      // Mentis intentionally NOT redirected — it remains a current public brand.
      { source: "/voice-concierge/campaign", destination: "/systems/intake", permanent: true },
      { source: "/invoiceflow", destination: "/systems/revenue", permanent: true },
      { source: "/orderline", destination: "/systems/ops", permanent: true },
      { source: "/voice-ordering", destination: "/systems/ops", permanent: true },
    ]
  },
}

module.exports = nextConfig
