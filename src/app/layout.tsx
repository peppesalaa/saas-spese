import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'FinSaaS - Gestione Spese',
  description: 'SaaS per la gestione delle spese personali',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="it">
      <body className="bg-gray-50 text-gray-900 font-sans antialiased">
        {children}
      </body>
    </html>
  )
}