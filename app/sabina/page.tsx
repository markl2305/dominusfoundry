import type { Metadata } from 'next'
import SabinaContent from '@/components/foundry/SabinaContent'

export const metadata: Metadata = {
  title: "Sabina — Your Company's Own AI",
  description: "Dominus Foundry sets up and runs Sabina, your managed private AI. Beta is $500/month for 60 days. Your data and authority limit learning, prep and ongoing work.",
  alternates: { canonical: 'https://dominusfoundry.com/sabina' },
}

export default function SabinaPage() {
  return <SabinaContent />
}
