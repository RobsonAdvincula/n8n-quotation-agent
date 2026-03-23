import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Cabeceiras — Orçamentos',
  description: 'Backoffice de Orçamentos Cabeceiras',
  icons: {
    icon: '/logo.jpg',
    shortcut: '/logo.jpg',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt">
      <body>
        {children}
      </body>
    </html>
  )
}
