import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { siteConfig } from '../config/site'
import { getSortedPosts } from '../blog/posts'

export function HomePage() {
  const recentPosts = getSortedPosts().slice(0, 3)

  return (
    <div className="space-y-16">
      {/* Hero / Introduction */}
      <section className="max-w-2xl pt-4 sm:pt-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[#f4f4f5] sm:text-4xl">
          AI Infrastructure &amp; Full-Stack Engineering
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#a1a1aa]">
          Building software, local AI infrastructure, and practical inference
          systems. Focused on how language models map and optimize onto real consumer workloads and
          hardware.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-6 text-sm">
          <Link
            to="/llm-calculator"
            className="inline-flex items-center gap-1.5 font-medium text-[#a1a1aa] hover:text-[#f4f4f5]  bg-black/50 hover:bg-black/75 rounded-none px-4 py-2"
          >
            Try Inference Calculator
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[#a1a1aa] hover:text-[#f4f4f5] bg-black/50 hover:bg-black/75 rounded-none px-4 py-2"
          >
            GitHub
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Calculator Highlight */}
      <section className="border-t border-[#2a2a2f] pt-10">
        <h2 className="text-xs font-medium uppercase tracking-wider text-[#8c8c96]">
          LLM Inference Calculator
        </h2>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#d4d4d8]">
          I built this to test and plan LLMs across different devices without
          spending time guessing what fits. Check weight memory, KV cache
          growth, VRAM vs. system RAM split, and runtime compatibility from
          either your hardware or a target model.
        </p>
        <div className="mt-4">
          <Link
            to="/llm-calculator"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8fb0dc] hover:text-[#b4cceb]"
          >
            Open LLM Inference Calculator
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Active Projects & Portfolio */}
      <section className="border-t border-[#2a2a2f] pt-10">
        <h2 className="text-xs font-medium uppercase tracking-wider text-[#8c8c96]">
          Active Projects &amp; Portfolio
        </h2>
        <div className="mt-6 divide-y divide-[#2a2a2f]">
          {siteConfig.projects.map((project) => (
            <div
              key={project.name}
              className="flex flex-col gap-2 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
            >
              <div className="max-w-xl">
                <div className="flex items-baseline gap-3">
                  <h3 className="text-base font-medium text-[#f4f4f5]">
                    {project.name}
                  </h3>
                  {project.status && (
                    <span className="text-xs text-[#8c8c96]">
                      {project.status}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[#a1a1aa]">
                  {project.description}
                </p>
              </div>
              {project.url && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 text-xs text-[#a1a1aa] hover:text-[#f4f4f5]"
                >
                  {project.repoLabel ?? 'Repository'}
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section className="border-t border-[#2a2a2f] pt-10">
        <h2 className="text-xs font-medium uppercase tracking-wider text-[#8c8c96]">
          About
        </h2>
        <div className="mt-4 max-w-2xl space-y-4 text-[15px] leading-relaxed text-[#d4d4d8]">
          <p>
            I grew up tinkering with PCs and websites since high school. After
            getting a degree in business management, I still ended up doing tech
            for a living and started a PC build services in 2019.
          </p>
          <p>
            By 2024 I shifted more into software, freelancing as a full-stack
            web-app developer. Right now I focus on AI infrastructure
            and LLM works, including LLM integration across devices and systems,
            optimizing local inference, building apps around models, and
            learning how everything fits together more efficiently.
          </p>
        </div>
      </section>

      {/* Blog Highlights */}
      <section className="border-t border-[#2a2a2f] pt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xs font-medium uppercase tracking-wider text-[#8c8c96]">
            Writing
          </h2>
          <Link
            to="/blog"
            className="text-xs text-[#a1a1aa] hover:text-[#f4f4f5]"
          >
            All articles →
          </Link>
        </div>

        {recentPosts.length === 0 ? (
          <p className="mt-4 text-sm text-[#8c8c96]">
            No published articles yet. Technical notes on inference systems and
            hardware will appear here.
          </p>
        ) : (
          <div className="mt-5 divide-y divide-[#2a2a2f]">
            {recentPosts.map((post) => (
              <article key={post.slug} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  <Link
                    to={`/blog/${post.slug}`}
                    className="text-base font-medium text-[#f4f4f5] hover:text-[#8fb0dc]"
                  >
                    {post.title}
                  </Link>
                  <time className="shrink-0 font-mono text-xs text-[#8c8c96]">
                    {post.date}
                  </time>
                </div>
                <p className="mt-1 max-w-2xl text-sm text-[#a1a1aa]">
                  {post.description}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
