import { Link } from 'react-router-dom'
import { getSortedPosts } from '../blog/posts'

export function BlogPage() {
  const posts = getSortedPosts()

  return (
    <div className="max-w-2xl">
      <header className="border-b border-[#2a2a2f] pb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[#f4f4f5]">
          Blog
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#a1a1aa]">
          Notes on AI infrastructure, local LLM inference, software engineering,
          and hardware systems.
        </p>
      </header>

      {posts.length === 0 ? (
        <div className="py-12">
          <p className="text-sm text-[#a1a1aa]">No articles published yet.</p>
          <p className="mt-2 text-xs text-[#8c8c96]">
            New entries will be added as research notes and write-ups are
            completed.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#2a2a2f]">
          {posts.map((post) => (
            <article key={post.slug} className="py-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8c8c96]">
                <time className="font-mono">{post.date}</time>
                {post.category && (
                  <>
                    <span className="text-[#4a4a52]">·</span>
                    <span>{post.category}</span>
                  </>
                )}
              </div>
              <h2 className="mt-1.5 text-lg font-medium text-[#f4f4f5]">
                <Link
                  to={`/blog/${post.slug}`}
                  className="hover:text-[#8fb0dc]"
                >
                  {post.title}
                </Link>
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#a1a1aa]">
                {post.description}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
