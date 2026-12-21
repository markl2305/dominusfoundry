import type { Metadata } from 'next'
import PricingContent from '@/components/foundry/PricingContent'

export const metadata: Metadata = {
  title: 'What Forge costs | Dominus Foundry™',
  description:
    "See how Dominus Foundry scopes Sabina’s managed AI service and quotes independent Forge tools. Your written proposal sets out the work and terms.",
  alternates: { canonical: 'https://dominusfoundry.com/pricing' },
}

export default function PricingPage() {
  return <PricingContent />
}
