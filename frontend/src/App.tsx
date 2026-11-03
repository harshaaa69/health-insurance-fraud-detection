
import { useEffect, useState } from "react"
import LandingPageV2 from "./pages/LandingPageV2"
import WorkspacePage from "./pages/WorkspacePage"
import NewAssessmentPage from "./pages/NewAssessmentPage"
import WorkspaceActions from "./components/assessment/WorkspaceActions"
import "./styles/landing.css"

function App() {
  const [pathname, setPathname] = useState(window.location.pathname)

  useEffect(() => {
    const onLocationChange = () => setPathname(window.location.pathname)

    window.addEventListener("popstate", onLocationChange)

    return () => {
      window.removeEventListener("popstate", onLocationChange)
    }
  }, [])

  useEffect(() => {
    if (pathname === "/workspace/new-assessment") {
      document.title = "New Assessment | VYRA"
    } else if (pathname.startsWith("/workspace")) {
      document.title = "Workspace | VYRA"
    } else {
      document.title = "VYRA | Healthcare Fraud Intelligence"
    }

    window.scrollTo(0, 0)
  }, [pathname])

  if (pathname === "/workspace/new-assessment") {
    return <NewAssessmentPage />
  }

  if (pathname.startsWith("/workspace")) {
    return (
      <>
        <WorkspacePage />
        <WorkspaceActions />
      </>
    )
  }

  return <LandingPageV2 />
}

export default App
