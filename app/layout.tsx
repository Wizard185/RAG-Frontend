import React, { ReactNode } from "react"
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { Toaster } from "@/components/ui/toaster";
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'

const _inter = Inter({ subsets: ['latin'] })
const _jetbrainsMono = JetBrains_Mono({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'RAG Knowledge Platform',
  description: 'AI-powered knowledge platform with retrieval-augmented generation for intelligent document analysis and Q&A.',
}

export const viewport: Viewport = {
  themeColor: '#0d9668',
  width: 'device-width',
  initialScale: 1,
}


export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
        <Toaster /> {/* <--- Add this line before closing body */}
      </body>
    </html>
  )
}
