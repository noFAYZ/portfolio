import { Navigate, type RouteObject } from "react-router"
import RootLayout from "@/routes/root"
import Home from "@/routes/home"
import Blog from "@/routes/blog"
import PostPage from "@/routes/post"
import Projects from "@/routes/projects"

// shared by the browser (main.tsx) and the prerender (entry-server.tsx)
export const routes: RouteObject[] = [
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "blog", element: <Blog /> },
      { path: "blog/:slug", element: <PostPage /> },
      { path: "projects", element: <Projects /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]
