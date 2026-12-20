import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { LangProvider } from "@/components/i18n"
export const metadata: Metadata = {
  title: "Croutone · Know the cost of every promise",
  description:
    "Financial risk platform for technology companies. Turn supplier contracts, uptime promises and money into 12,000 simulated months before you sign.",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="font-sans antialiased">
      <body>
        <ThemeProvider defaultTheme="light" enableSystem={false}>
          <LangProvider>{children}</LangProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
