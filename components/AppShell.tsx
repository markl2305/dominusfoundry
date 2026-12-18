'use client'

import { usePathname } from 'next/navigation'
import CopperShell from './copper/CopperShell'
import { isCopper } from './copper/routes'
import SiteShell from './site/SiteShell'

// Support, redirect and integration pages retain their existing shell.

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (isCopper(pathname)) return <CopperShell key={pathname} pathname={pathname!}>{children}</CopperShell>
  const isHualiOrderInfo = pathname?.startsWith('/huali-order-info')
  const hideHeader = pathname?.startsWith('/voice-concierge/campaign') || isHualiOrderInfo
  const hideFooterCTA = pathname === '/start' || pathname === '/get-started' || isHualiOrderInfo || pathname?.startsWith('/voice-concierge/campaign')

  return (
    <SiteShell variant={hideHeader ? 'bare' : 'legacy'} ribbon={!hideHeader} closingCta={!hideFooterCTA}>
      {children}
    </SiteShell>
  )
}
