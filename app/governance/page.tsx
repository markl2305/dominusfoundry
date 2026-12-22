import type { Metadata } from 'next'
import GovernanceContent from '@/components/foundry/GovernanceContent'

export const metadata: Metadata = {
  title: 'Governance — Responsibility Within Authority',
  description: 'Company-defined permissions, approvals, revocation and records of permitted work. Sabina can learn more. Her authority comes from what the company grants.',
  alternates: { canonical: 'https://dominusfoundry.com/governance' },
}

export default function GovernancePage() {
  return <GovernanceContent />
}
