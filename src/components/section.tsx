import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion } from "motion/react"
import { ArrowRight } from "lucide-react"
import { Link } from "react-router"
import { sections } from "@/lib/data"
import { EASE_OUT } from "@/lib/ease"
import { FOCUS_RING } from "@/lib/ui"
import { cn } from "@/lib/utils"

/**
 * A home section in a frame: a hairline on all four sides, its one-word name
 * in a tab rising out of the middle of the top edge, and — when there's
 * somewhere further to go — a link dropping out of the bottom edge the same
 * way. `wide` lets the frame break out of the column like the work grid.
 */
export function Section({
  id,
  link,
  wide,
  children,
}: {
  id: string
  /** a page on this site, e.g. { label: "All projects", to: "/projects" } */
  link?: { label: string; to: string }
  wide?: boolean
  children: ReactNode
}) {
  // the name is the dock's label for it: one word
  const label = sections.find((s) => s.id === id)?.label ?? id

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mt-20 scroll-mt-24 sm:mt-24"
    >
      <Reveal className={cn(wide && "md:-mx-10 lg:-mx-20")}>
        <div className="border-border relative rounded-[28px] border px-3 pt-6 pb-3 sm:px-4 sm:pb-4">
          <Tab side="top">
            <h2 id={`${id}-title`} className="text-[13px] font-medium">
              {label}
            </h2>
          </Tab>

          {children}

          {link && (
            <Tab side="bottom">
              <Link
                to={link.to}
                viewTransition
                className={cn(
                  "group text-muted-foreground hover:text-foreground inline-flex items-center gap-1 rounded-full text-[13px] transition-colors duration-150",
                  FOCUS_RING
                )}
              >
                {link.label}
                <ArrowRight
                  aria-hidden
                  className="size-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
                />
              </Link>
            </Tab>
          )}
        </div>
      </Reveal>
    </section>
  )
}

const SHOWN = { opacity: 1, y: 0, filter: "blur(0px)" }
const HIDDEN = { opacity: 0, y: 12, filter: "blur(6px)" }

/**
 * Rises in as it scrolls into view — unless it's already on screen when the
 * page loads. Pages arrive prerendered, so a section in the first screen
 * paints with the HTML instead of waiting on JS to fade it in (on a phone the
 * work cards are the largest paint, LCP). One below the fold is hidden once
 * hydrated, out of sight, and revealed when 15% of it is in view.
 */
function Reveal({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let first = true
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (first) {
          first = false
          if (entry.isIntersecting) observer.disconnect()
          else setHidden(true)
        } else if (entry.intersectionRatio >= 0.15) {
          setHidden(false)
          observer.disconnect()
        }
      },
      { threshold: [0, 0.15] }
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={hidden ? HIDDEN : SHOWN}
      transition={hidden ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/**
 * A tab grown out of the frame's edge: concave fillets join it to the line,
 * which runs on up its sides and over its rounded end. Filled with the page's
 * background so the frame's own line doesn't show through beneath it. Placed
 * against the padding edge, which is where the 1px border's inner side is.
 */
function Tab({
  side,
  children,
}: {
  side: "top" | "bottom"
  children: ReactNode
}) {
  const top = side === "top"
  return (
    <div
      className={cn(
        "absolute left-1/2 z-10 flex -translate-x-1/2",
        top ? "bottom-full items-end" : "top-full items-start"
      )}
    >
      <Fillet className={top ? undefined : "-scale-y-100"} />
      <div className="bg-background relative flex h-8 items-center px-3.5">
        <span
          aria-hidden
          className={cn(
            "border-border pointer-events-none absolute inset-x-0 border",
            top
              ? "top-0 bottom-[13px] rounded-t-[14px] border-b-0"
              : "top-[13px] bottom-0 rounded-b-[14px] border-t-0"
          )}
        />
        <div className="relative">{children}</div>
      </div>
      <Fillet className={top ? "-scale-x-100" : "-scale-x-100 -scale-y-100"} />
    </div>
  )
}

/** The left fillet of a top tab; mirrored for the others. */
function Fillet({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 13 13"
      className={cn("size-[13px] shrink-0 overflow-visible", className)}
    >
      <path
        d="M0 13V12.5A13.5 13.5 0 0 0 13.5 -1V13Z"
        className="fill-background"
      />
      <path
        d="M0 12.5A13.5 13.5 0 0 0 13.5 -1"
        className="stroke-border fill-none"
      />
    </svg>
  )
}
