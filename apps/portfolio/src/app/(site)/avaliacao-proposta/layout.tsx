import type { Metadata } from 'next'
import type React from 'react'

export const metadata: Metadata = {
  title: 'Avalie minha proposta | Adriano Maringolo',
  description:
    'Conte como foi receber minha proposta: clareza, detalhamento e o que posso melhorar.',
  robots: { index: false, follow: false },
}

export default function ProposalFeedbackLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
