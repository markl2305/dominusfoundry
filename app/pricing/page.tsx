import type { Metadata } from 'next'
import PricingContent from '@/components/foundry/PricingContent'
import { HUMAN_COST } from '@/app/pitch/claims'

export const metadata: Metadata = {
  title: 'What Forge costs | Dominus Foundry™',
  description:
    `A reference, not an offer. A fully-loaded office coordinator runs about ${HUMAN_COST.monthly}/mo. Sabina’s beta is $500/month for 60 days. Forge products are custom quoted for each company. Discuss the responsibilities, products and services you need, then review the scope and terms before committing.`,
  alternates: { canonical: 'https://dominusfoundry.com/pricing' },
}

export default function PricingPage() {
  return <PricingContent />
}
