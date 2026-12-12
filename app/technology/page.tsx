import type { Metadata } from 'next'
import TechnologyContent from '@/components/foundry/TechnologyContent'

export const metadata: Metadata = {
  title: 'The System Behind Sabina — Dominus Foundry',
  description: "How Sabina works: a trained core operated by Foundry, company memory and teaching shaped around each company, with permissions that define what she may do.",
  alternates: { canonical: 'https://dominusfoundry.com/technology' },
}

export default function TechnologyPage() {
  return <TechnologyContent />
}
