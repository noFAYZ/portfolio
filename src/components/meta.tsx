import { profile } from "@/lib/data"
import { absolute } from "@/lib/ui"

/**
 * A page's head: title, description, canonical URL, social cards and
 * structured data. React 19 hoists the tags into <head>; the prerender
 * (scripts/prerender.js) writes them into each page's HTML. The JSON-LD stays
 * where it's rendered — search engines read it anywhere on the page.
 */
export function Meta({
  title,
  description,
  path,
  image = profile.portrait,
  published,
  ld,
}: {
  title: string
  description: string
  /** "/" for home, otherwise e.g. "/blog" */
  path: string
  image?: string
  /** a post's date: makes the page an article, with a large card */
  published?: string
  ld?: object
}) {
  const url = profile.url + path
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content={profile.name} />
      <meta property="og:type" content={published ? "article" : "website"} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={absolute(image)} />
      {published && (
        <meta property="article:published_time" content={published} />
      )}
      <meta
        name="twitter:card"
        content={published ? "summary_large_image" : "summary"}
      />
      {ld && (
        <script
          type="application/ld+json"
          // "<" escaped, so no string in it can close the script tag early
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              ...ld,
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </>
  )
}
