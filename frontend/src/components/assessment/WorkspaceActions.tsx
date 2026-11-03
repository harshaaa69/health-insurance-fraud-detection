
import { ArrowLeft, ArrowUpRight, Plus, ShieldCheck } from "lucide-react"
import "../../styles/assessment-insights.css"

export default function WorkspaceActions() {
  return (
    <div className="vy-workspace-actions">
      <a href="/" className="vy-workspace-home" title="Back to VYRA home">
        <ArrowLeft size={17} />
        <span>Home</span>
      </a>

      <a
        href="/workspace/new-assessment"
        className="vy-workspace-assess"
      >
        <span className="vy-workspace-assess-icon">
          <ShieldCheck size={18} />
        </span>
        <span>Assess Provider</span>
        <Plus size={16} className="vy-workspace-plus" />
        <ArrowUpRight size={16} className="vy-workspace-arrow" />
      </a>
    </div>
  )
}
