import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/layout/Navbar'
import { ThemedLayout } from '@/components/layout/ThemedLayout'
import { AuthProvider } from '@/contexts/AuthContext'
import { AuthGuard } from '@/components/auth/AuthGuard'
import '@/lib/serverInit' // Initialize backup system on server startup

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Wholesale Distribution Platform',
  description: 'Professional wholesale distribution platform for distributors',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/api/theme" />
      </head>
      <body className={inter.className}>
        <AuthProvider>
          <AuthGuard>
            {children}
          </AuthGuard>
        </AuthProvider>
      </body>
    </html>
  )
}