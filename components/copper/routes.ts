// Keep operational and support routes on their independent templates.
const copperPages = new Set([
  '/',
  '/about',
  '/blog',
  '/blog/between-human-and-ai',
  '/blog/operations-intelligence-for-small-teams',
  '/blog/synthetic-intelligence-mentis',
  '/blog/the-case-for-constitutional-synthetic-intelligence',
  '/careers',
  '/company',
  '/governance',
  '/learn',
  '/learn/platform/ai-software-company-for-construction-and-trades',
  '/learn/platform/ai-software-for-construction-and-trades',
  '/learn/platform/ai-vertical-saas-for-the-trades-what-it-is-and-real-examples',
  '/learn/platform/forge-the-ai-operating-system-for-commercial-contractors',
  '/learn/platform/vertical-ai-platform-for-traditional-industries-dominus-foundry',
  '/mentis',
  '/pitch',
  '/press',
  '/pricing',
  '/privacy',
  '/sabina',
  '/sms-terms',
  '/start',
  '/systems',
  '/systems/intake',
  '/systems/ops',
  '/systems/revenue',
  '/technology',
])

export function isCopper(pathname: string | null) {
  return !!pathname && copperPages.has(pathname)
}
