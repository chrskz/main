import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { siteConfig } from '../config/site'

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'LLM Calculator', to: '/llm-calculator' },
  { label: 'Blog', to: '/blog' },
]

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    [
      'text-sm transition-colors',
      isActive
        ? 'text-[#f4f4f5] font-medium'
        : 'text-[#a1a1aa] hover:text-[#f4f4f5]',
    ].join(' ')

  return (
    <header className="border-b border-[#2a2a2f]/25 bg-[#141416]/75 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
        <Link
          to="/"
          className="font-mono text-sm font-medium tracking-tight text-[#f4f4f5] hover:text-white"
        >
          {siteConfig.wordmark}
        </Link>

        <nav className="hidden items-center gap-6 sm:flex" aria-label="Primary">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}
          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm text-[#a1a1aa] transition-colors hover:text-[#f4f4f5]"
          >
            GitHub
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>

        <button
          type="button"
          className="inline-flex items-center justify-center p-1.5 text-[#e4e4e7] sm:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <nav
          className="border-t border-[#2a2a2f]/5 bg-[#141416]/25 backdrop-blur-sm px-8 py-6 sm:hidden"
          aria-label="Mobile"
        >
          <div className="flex flex-col gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={linkClass}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sm text-[#a1a1aa] hover:text-[#f4f4f5]"
              onClick={() => setMenuOpen(false)}
            >
              GitHub
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}
