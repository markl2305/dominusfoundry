import type { Metadata } from 'next'
import SabinaContent from '@/components/foundry/SabinaContent'

export const metadata: Metadata = {
  title: "Sabina — Your Company's Own AI",
  description: "Dominus Foundry sets up and runs your managed private AI. Sabina’s beta is $500/month for 60 days. Scope her work to your company’s information and authority.",
  alternates: { canonical: 'https://dominusfoundry.com/sabina' },
}

export default function SabinaPage() {
  return <SabinaContent />
}
