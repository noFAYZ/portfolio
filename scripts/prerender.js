// Runs after both builds. Renders every page to static HTML, so it paints and
// can be read before any JS runs, then writes the files crawlers and agents
// look for: sitemap.xml, robots.txt, llms.txt, and each post as Markdown.
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

const entry = pathToFileURL(path.resolve("dist-ssr/entry-server.js")).href
const { render, pages, posts, profile, projects } = await import(entry)
// The stylesheet goes inline: on a phone, fetching it is a round trip before
// anything can paint.
const template = fs
  .readFileSync("dist/index.html", "utf8")
  .replace(
    /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/,
    (_, href) =>
      `<style>${fs.readFileSync(path.join("dist", href), "utf8")}</style>`
  )
const abs = (src) => new URL(src, profile.url).href

function write(file, text) {
  file = path.join("dist", file)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text)
}

// "/404" matches the catch-all route; Vercel serves 404.html with a real 404
for (const page of [...pages, "/404"]) {
  const html = await render(page)
  // React 19 emits the hoisted <title>/<meta>/<link> tags first; they belong in <head>
  const [, head, body] = html.match(
    /^((?:<title>[\s\S]*?<\/title>|<(?:meta|link)\b[^>]*>)*)([\s\S]*)$/
  )
  const file =
    page === "/"
      ? "index.html"
      : page === "/404"
        ? "404.html"
        : `${page}/index.html`
  // function replacers, so a "$" in the page isn't read as a pattern
  write(
    file,
    template
      .replace("</head>", () => `${head}</head>`)
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
  )
}

const own = posts
  .filter((p) => !p.url)
  .sort((a, b) => b.date.localeCompare(a.date))

for (const post of own) {
  const blocks = (post.content ?? []).map((b) =>
    typeof b === "string"
      ? b
      : "list" in b
        ? b.list.map((item) => `- ${item}`).join("\n")
        : `![${b.caption ?? ""}](${abs(b.image.src)})`
  )
  write(
    `blog/${post.slug}.md`,
    [
      `# ${post.title}`,
      `${profile.name} · ${post.date}`,
      post.description,
      ...blocks,
    ].join("\n\n") + "\n"
  )
}

write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map((page) => {
    const post = own.find((p) => `/blog/${p.slug}` === page)
    return `  <url><loc>${abs(page)}</loc>${post ? `<lastmod>${post.date}</lastmod>` : ""}</url>`
  })
  .join("\n")}
</urlset>
`
)

write(
  "robots.txt",
  `User-agent: *\nAllow: /\n\nSitemap: ${abs("/sitemap.xml")}\n`
)

// https://llmstxt.org — the site in one Markdown file, for agents and LLMs
const link = (title, url) => (url ? `[${title}](${url})` : title)
write(
  "llms.txt",
  [
    `# ${profile.name}`,
    `> ${profile.description}`,
    "## Pages",
    [
      `- [Home](${abs("/")}): selected work, writing and contact`,
      `- [Projects](${abs("/projects")}): apps I design, build and ship`,
      `- [Blog](${abs("/blog")}): case studies and notes`,
    ].join("\n"),
    "## Writing",
    own
      .map(
        (p) => `- [${p.title}](${abs(`/blog/${p.slug}.md`)}): ${p.description}`
      )
      .join("\n"),
    "## Projects",
    projects
      .map(
        (p) =>
          `- ${link(p.title, p.liveUrl ?? p.repoUrl)}: ${p.description} (${p.tags.join(", ")})`
      )
      .join("\n"),
    "## Contact",
    [
      `- Email: ${profile.email}`,
      `- GitHub: ${profile.github}`,
      `- Résumé: ${abs(profile.resume)}`,
    ].join("\n"),
  ].join("\n\n") + "\n"
)
