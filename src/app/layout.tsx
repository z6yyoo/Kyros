import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Kyros — News Sentiment & Market Correlation Research",
  description: "Research tool for analyzing news sentiment correlation with prediction market probability changes across Polymarket, Kalshi, and Opinion platforms.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
