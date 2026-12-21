import type { BlogPost } from './types'

/**
 * Local blog articles. Keep empty until real articles are authored.
 * Do not add placeholder or fabricated entries here.
 */
export const blogPosts: BlogPost[] = []

export function getSortedPosts(): BlogPost[] {
  return [...blogPosts].sort((a, b) => (a.date < b.date ? 1 : -1))
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug)
}
