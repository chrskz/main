import { BriefcaseBusiness, Code2 } from 'lucide-react'
import { siteConfig } from '../config/site'

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#2a2a2f]">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-8 text-xs text-[#a1a1aa]">
        <span>{siteConfig.name} © 2026</span>
        <div className="flex items-center gap-4">
          <a
            href={siteConfig.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="text-[#a1a1aa] transition-colors hover:text-[#f4f4f5]"
          >
            <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="text-[#a1a1aa] transition-colors hover:text-[#f4f4f5]"
          >
            <Code2 className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}
