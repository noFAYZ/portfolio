import { useState } from "react"
import { MotionConfig } from "motion/react"
import { Outlet, ScrollRestoration } from "react-router"
import { CommandMenu } from "@/components/command-menu"
import { Dock } from "@/components/dock"
import { LocalTime } from "@/components/local-time"
import { profile } from "@/lib/data"
import { useHydrated } from "@/lib/ui"

const year = new Date().getFullYear()

export default function RootLayout() {
  const [commandOpen, setCommandOpen] = useState(false)
  // the clock and the palette (it portals into <body>) only exist in a browser
  const hydrated = useHydrated()

  return (
    <MotionConfig reducedMotion="user">
      {/* one narrow column */}
      <div className="mx-auto max-w-[640px] px-5 pb-12">
        <Outlet />

        <footer className="text-muted-foreground mt-20 flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <span>
            © {year} {profile.name}
          </span>
          {hydrated && <LocalTime />}
        </footer>
      </div>

      <Dock onCommand={() => setCommandOpen(true)} />
      {hydrated && (
        <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
      )}
      <ScrollRestoration />
    </MotionConfig>
  )
}
