import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'NexusChat — Free AI Chat',
  description: 'Chat with 15+ free AI models powered by OpenRouter',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
