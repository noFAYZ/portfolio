import { StrictMode } from "react"
import { renderToString } from "react-dom/server"
import {
  StaticRouterProvider,
  createStaticHandler,
  createStaticRouter,
} from "react-router"
import { posts, profile, projects } from "@/lib/data"
import { routes } from "./router"

export { posts, profile, projects }

/** Every page there is — prerendered, and listed in the sitemap. */
export const pages = [
  "/",
  "/projects",
  "/blog",
  ...posts.filter((p) => !p.url).map((p) => `/blog/${p.slug}`),
]

/** A page's markup; React 19 puts its <title>, <meta> and <link> tags first. */
export async function render(path: string) {
  const { query, dataRoutes } = createStaticHandler(routes)
  const context = await query(new Request(profile.url + path))
  if (context instanceof Response) throw context
  return renderToString(
    <StrictMode>
      <StaticRouterProvider
        router={createStaticRouter(dataRoutes, context)}
        context={context}
        // no loaders, so no data to hand over — and no stray <script> to mismatch
        hydrate={false}
      />
    </StrictMode>
  )
}
