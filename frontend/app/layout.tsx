import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"
import Link from "next/link"
import { ENV } from "@/config"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Banker AI - Acquirer Discovery",
  description: "AI-powered acquirer discovery for investment banking",
  generator: 'Kester Nkese'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  console.info(`Rendering RootLayout (environment: ${ENV})`)
  return (
    <html lang="en">
      <body className={inter.className + " bg-obrGray min-h-screen"}>
        <div className="fixed top-6 left-8 z-30">
          <Link href="/">
            <img src="/OBR_Partners%20logo.png" alt="OBR Partners Logo" className="h-28 w-auto drop-shadow-2xl cursor-pointer" />
          </Link>
        </div>
        <Toaster />
        <main className="flex flex-col items-center justify-center w-full min-h-screen pt-20 pb-10 px-4">
          <div className="w-full max-w-4xl">{children}</div>
        </main>
      </body>
    </html>
  )
}
