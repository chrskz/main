import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getPostBySlug } from '../blog/posts'

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>()
  const post = slug ? getPostBySlug(slug) : undefined

  if (!post) {
    return (
      <div className="max-w-2xl py-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-[#a1a1aa] hover:text-[#f4f4f5]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to blog
        </Link>
        <h1 className="mt-8 text-2xl font-semibold text-[#f4f4f5]">
          Article not found
        </h1>
        <p className="mt-2 text-sm text-[#a1a1aa]">
          The requested article does not exist or has not been published.
        </p>
      </div>
    )
  }

  return (
    <article className="max-w-2xl">
      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-sm text-[#a1a1aa] hover:text-[#f4f4f5]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to blog
      </Link>

      <header className="mt-8 border-b border-[#2a2a2f] pb-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8c8c96]">
          <time className="font-mono">{post.date}</time>
          {post.updatedDate && (
            <>
              <span className="text-[#4a4a52]">·</span>
              <span>Updated {post.updatedDate}</span>
            </>
          )}
          {post.category && (
            <>
              <span className="text-[#4a4a52]">·</span>
              <span>{post.category}</span>
            </>
          )}
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#f4f4f5]">
          {post.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#a1a1aa]">
          {post.description}
        </p>
      </header>

      <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-[#d4d4d8] whitespace-pre-wrap">
        {post.content}
      </div>
    </article>
  )
}
