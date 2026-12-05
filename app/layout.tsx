import './globals.css'
import { Newsreader, Instrument_Sans } from 'next/font/google'
import Nav from '@/components/Nav'
const serif = Newsreader({ subsets: ['latin'], variable: '--font-serif' })
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans' })
export const metadata = { title: 'SymptomBrief — walk into the appointment prepared', description: 'Log symptoms in plain words. Get a one-page brief for your doctor.' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <Nav />
        <main className="mx-auto max-w-5xl px-5 pb-20">{children}</main>
        <footer className="no-print mx-auto max-w-5xl px-5 pb-10 text-xs text-muted">
          SymptomBrief organizes what you tell it. It does not diagnose or give medical advice. In an emergency, call your local emergency number.
        </footer>
      </body>
    </html>
  )
}
