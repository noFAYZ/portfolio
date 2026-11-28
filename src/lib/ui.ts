// lib/utils.ts is owned by beUI (`shadcn add` rewrites it), so site helpers live here.
import { useSyncExternalStore } from "react"
import { profile } from "@/lib/data"

/** The one focus ring. Never inline a variation of it. */
export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
/** For elements flush inside a container, where an outset ring would be clipped. */
export const FOCUS_RING_INSET =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"

export function scrollToId(id: string) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" })
}

/** "2026-08-13" → "Aug 2026" — read as UTC so it never slips a day. */
export const formatMonth = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })

/** A path or asset on this site, as the full URL that canonical links and structured data need. */
export const absolute = (src: string) => new URL(src, profile.url).href

/** Me, as structured data — the author of every page. */
export const person = {
  "@type": "Person",
  name: profile.name,
  url: absolute("/"),
}

const noSubscribe = () => () => {}
/**
 * False in the prerender and the render that hydrates it, true after. Gate
 * anything that differs by browser (the time, the OS) on it, or hydration
 * finds markup that doesn't match.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false
  )
