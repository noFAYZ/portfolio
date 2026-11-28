import { Meta } from "@/components/meta"
import { PostCard } from "@/components/sections/writing"
import { posts, profile } from "@/lib/data"
import { absolute, person } from "@/lib/ui"

const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date))
const description = `Case studies and notes by ${profile.name} on building and shipping apps for desktop, mobile and the web.`

export default function Blog() {
  return (
    <main className="pt-28 sm:pt-36">
      <Meta
        title={`Blog — ${profile.name}`}
        description={description}
        path="/blog"
        ld={{
          "@type": "Blog",
          name: `${profile.name}'s blog`,
          description,
          url: absolute("/blog"),
          author: person,
          blogPost: sorted
            .filter((p) => !p.url)
            .map((p) => ({
              "@type": "BlogPosting",
              headline: p.title,
              description: p.description,
              datePublished: p.date,
              url: absolute(`/blog/${p.slug}`),
              image: p.image && absolute(p.image),
              author: person,
            })),
        }}
      />

      <h1 className="text-[clamp(1.75rem,4.4vw,2.5rem)] leading-none font-medium tracking-[-0.035em]">
        Blog
        <sup className="text-muted-foreground ml-1.5 align-super text-[13px] font-normal tracking-normal tabular-nums">
          {String(sorted.length).padStart(2, "0")}
        </sup>
      </h1>
      <p className="text-muted-foreground mt-3 text-[15px]">
        Notes on building and{" "}
        <em className="text-foreground font-serif text-[1.08em]">shipping</em>.
      </p>

      <ul className="mt-8 flex flex-col gap-2">
        {sorted.map((post) => (
          <li key={post.slug}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
    </main>
  )
}
