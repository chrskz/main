import type { ReactNode } from 'react'
import { AsciiBackground } from './AsciiBackground'
import { Header } from './Header'
import { Footer } from './Footer'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#141416] text-[#e4e4e7]">
      <AsciiBackground />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Header />
        <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12 sm:py-16">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  )
}
