
import PremiumHeader from "../components/layout/PremiumHeader"
import PremiumFooter from "../components/layout/PremiumFooter"
import ResearchLandingContent from "./ResearchLandingContent"
import "../styles/premium-shell.css"

export default function LandingPageV2() {
  return (
    <div className="vp-shell">
      <PremiumHeader />
      <ResearchLandingContent />
      <PremiumFooter />
    </div>
  )
}
