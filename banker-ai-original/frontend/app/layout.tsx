// ORIGINAL VERSION - Basic app layout before fixed logo positioning, Toaster notifications,
// and complex body class configuration were added.
import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Banker AI - Acquirer Discovery",
  description: "AI-powered acquirer discovery for investment banking",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      {/* Basic body - no fixed logo, no Toaster, no complex bg classes */}
      <body className={inter.className} style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
        <main style={{ padding: "20px" }}>
          {children}
        </main>
      </body>
    </html>
  )
}
