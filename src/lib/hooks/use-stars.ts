import { useEffect, useState } from "react"

const STARS_KEY = "gh-stars:"
const STARS_TTL = 6 * 60 * 60 * 1000

/** The last count we saw for a repo, and when; null if none or storage is blocked. */
function cachedStars(repo: string): { n: number; at: number } | null {
  try {
    const hit = JSON.parse(localStorage.getItem(STARS_KEY + repo) ?? "null")
    return typeof hit?.n === "number" ? hit : null
  } catch {
    return null
  }
}

/*
 * GitHub's unauthenticated API allows 60 calls an hour per IP, and every
 * reload spent one per repo — so a busy afternoon (or a dev server's hot
 * reloads) hit the limit, got a 403 and the badge silently vanished. Now a
 * count is cached for six hours and shown at once, and when there is nothing
 * cached and GitHub says no, the snapshot in data.ts stands in.
 */
// one request per repo per page load: the hero and its card both ask for Zuno
const requests = new Map<string, Promise<number | null>>()
function fetchStars(repo: string) {
  let request = requests.get(repo)
  if (!request) {
    request = fetch(`https://api.github.com/repos/${repo}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const n = data?.stargazers_count
        if (typeof n !== "number") return null
        try {
          localStorage.setItem(
            STARS_KEY + repo,
            JSON.stringify({ n, at: Date.now() })
          )
        } catch {
          // private mode — this visit still shows the live count
        }
        return n
      })
      .catch(() => null)
    requests.set(repo, request)
  }
  return request
}

export function useStars(repoUrl?: string, fallback?: number) {
  const repo = repoUrl?.match(/github\.com\/([^/]+\/[^/?#]+)/)?.[1]
  // the snapshot first, as the prerendered page has it; the cache once hydrated
  const [stars, setStars] = useState<number | null>(fallback ?? null)

  useEffect(() => {
    if (!repo) return
    const hit = cachedStars(repo)
    if (hit) setStars(hit.n)
    if (hit && Date.now() - hit.at < STARS_TTL) return
    let active = true
    // after load: a third-party round trip shouldn't compete with the first paint
    const run = () =>
      fetchStars(repo).then((n) => {
        if (active && n !== null) setStars(n)
      })
    if (document.readyState === "complete") run()
    else addEventListener("load", run, { once: true })
    return () => {
      active = false
      removeEventListener("load", run)
    }
  }, [repo])

  return stars
}
