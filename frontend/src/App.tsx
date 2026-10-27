
import { useEffect, useState } from "react"
import LandingPage from "./pages/LandingPage"
import WorkspacePage from "./pages/WorkspacePage"
import "./styles/landing.css"

function App() {
  const [pathname, setPathname] = useState(window.location.pathname)

  useEffect(() => {
    const onLocationChange = () => setPathname(window.location.pathname)

    window.addEventListener("popstate", onLocationChange)
    return () => window.removeEventListener("popstate", onLocationChange)
  }, [])

  useEffect(() => {
    document.title = pathname.startsWith("/workspace")
      ? "Workspace | VYRA"
      : "VYRA | Healthcare Fraud Intelligence"
  }, [pathname])

  if (pathname.startsWith("/workspace")) {
    return <WorkspacePage />
  }

  return <LandingPage />
}

export default App
