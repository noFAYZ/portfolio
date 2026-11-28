import { Meta } from "@/components/meta"
import { Hero } from "@/components/sections/hero"
import { Work } from "@/components/sections/work"
import { Writing } from "@/components/sections/writing"
import { Contact } from "@/components/sections/contact"
import { profile } from "@/lib/data"
import { absolute, person } from "@/lib/ui"

export default function Home() {
  return (
    <main>
      <Meta
        title={`${profile.name} — Software Engineer`}
        description={profile.description}
        path="/"
        ld={{
          // the site's name in search results, and who it's about
          "@graph": [
            { "@type": "WebSite", name: profile.name, url: absolute("/") },
            {
              ...person,
              jobTitle: "Full-stack software engineer",
              description: profile.description,
              image: absolute(profile.portrait),
              email: `mailto:${profile.email}`,
              sameAs: [profile.github],
            },
          ],
        }}
      />
      <Hero />
      <Work />
      <Writing />
      <Contact />
    </main>
  )
}
