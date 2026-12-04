import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"
import { Analytics } from "@vercel/analytics/react"
import { routes } from "./router"
import "./index.css"

const app = (
  <StrictMode>
    <RouterProvider router={createBrowserRouter(routes)} />
    <Analytics />
  </StrictMode>
)

// a built page arrives prerendered (scripts/prerender.js); the dev server's is empty
const root = document.getElementById("root")!
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
