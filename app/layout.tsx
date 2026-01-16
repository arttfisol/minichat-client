import type { Metadata } from 'next'
import { PT_Sans } from 'next/font/google'
import './globals.css'
import ClientWrapper from './ClientWrapper'

const ptSans = PT_Sans({
  weight: ['400', '700'],
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'MiniChat',
  description: 'A simple chat application',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={ptSans.className}>
        <ClientWrapper>{children}</ClientWrapper>
      </body>
    </html>
  )
}

